#!/usr/bin/env python3
"""lines.json のセリフを「春日部つむぎ」の声（VOICEVOX）で作り、shared/voice/<パック名>.bin にまとめる。

使い方：python tools/voice/build.py <VOICEVOX の置き場所> [作るパック名 …（省略すると全部）]
置き場所に要るもの（どれも GitHub の Releases で配布）：
  0.vvm                          VOICEVOX/voicevox_vvm
  open_jtalk_dic_utf_8-1.11/     r9y9/open_jtalk
  libvoicevox_onnxruntime.so*    VOICEVOX/onnxruntime-builder
ほかに voicevox_core（wheel）、numpy、ffmpeg。

パックの形：[見出しの長さ uint32 LE][見出し JSON {セリフ: [位置, 長さ]}][mp3 をつないだもの]
"""
import io
import json
import re
import struct
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from voicevox_core import UserDictWord
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, UserDict, VoiceModelFile

from readings import ACCENTS, reading

HERE = Path(__file__).parent
OUT = HERE / '../../shared/voice'
STYLE = 8  # 春日部つむぎ ノーマル
RATE = 24000

# 子どもに話しかける調子。文ごとに終わりの記号で変える
#            速さ   高さ   抑揚
TONE = {
    '。': (0.79, 0.04, 1.25),
    '！': (0.86, 0.07, 1.40),
    '？': (0.79, 0.05, 1.35),
}
NIGHT = (0.72, -0.02, 1.05)  # ねんねの場面は、ゆっくり低く、おだやかに
NIGHT_RE = re.compile('おやすみ|ねんね|すやすや|夜になった|またあした|こんばんは')
MAX_PITCH = 6.45  # これより高いと裏返って聞こえる（log Hz）


def make_synth(home):
    lib = next(home.rglob('libvoicevox_onnxruntime.so*'))
    jtalk = OpenJtalk(next(home.rglob('open_jtalk_dic_utf_8-1.11')))
    words = UserDict()
    for surface, (yomi, accent) in ACCENTS.items():
        words.add_word(UserDictWord(surface, yomi, accent, priority=9))
    jtalk.use_user_dict(words)
    synth = Synthesizer(Onnxruntime.load_once(filename=str(lib)), jtalk, acceleration_mode='CPU', cpu_num_threads=2)
    with VoiceModelFile.open(next(home.rglob('0.vvm'))) as model:
        synth.load_voice_model(model)
    return synth


def shape(query, text, mark):
    """話しかける調子に整える。"""
    speed, pitch, inton = NIGHT if NIGHT_RE.search(text) else TONE[mark]
    query.speed_scale = speed
    moras = [m for p in query.accent_phrases for m in p.moras]
    voiced = [m for m in moras if m.pitch > 0]
    mean = sum(m.pitch for m in voiced) / len(voiced)
    # 語尾の「ね・よ・な・にゃ」は、のばして少し持ち上げる（語りかけの「〜だね↗」）
    last = moras[-1]
    if mark != '？' and re.search('[ねよなにゃ]$', text) and len(moras) > 2:
        last.vowel_length *= 1.3
        if last.pitch > 0:
            last.pitch += 0.09 if text.endswith('ね') else 0.05
    for m in voiced:
        m.pitch = min(MAX_PITCH, mean + (m.pitch - mean) * inton + pitch)
    # 文のなかの間は、赤ちゃんが追えるように少し長く
    for p in query.accent_phrases:
        if p.pause_mora:
            pause = p.pause_mora  # voicevox_core 0.17 では dict で返る
            if isinstance(pause, dict):
                pause['vowel_length'] = max(0.26, pause['vowel_length'])
            else:
                pause.vowel_length = max(0.26, pause.vowel_length)
    query.pre_phoneme_length = 0.04
    query.post_phoneme_length = 0.08
    return query


def speak(synth, text):
    out = []
    for body, mark in re.findall(r'([^。！？]+)([。！？]?)', text):
        mark = mark or '。'
        query = synth.create_audio_query(body + ('？' if mark == '？' else ''), STYLE)
        wav = synth.synthesis(shape(query, body, mark), STYLE)
        with wave.open(io.BytesIO(wav)) as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if out:
            out.append(np.zeros(int(RATE * 0.22), np.float32))
        out.append(pcm)
    pcm = np.concatenate(out)
    # 声の大きさをそろえる（声の出ているところの平均で合わせる）
    frames = pcm[:len(pcm) // 480 * 480].reshape(-1, 480)
    rms = np.sqrt((frames ** 2).mean(1))
    level = np.sqrt((rms[rms > rms.max() * 0.1] ** 2).mean())
    return pcm * min(0.14 / level, 0.95 / np.abs(pcm).max())


def mp3(pcm):
    return subprocess.run(
        ['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-',
         '-b:a', '32k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'],
        input=pcm.astype('<f4').tobytes(), capture_output=True, check=True).stdout


def main():
    synth = make_synth(Path(sys.argv[1]))
    OUT.mkdir(exist_ok=True)
    cache = {}
    packs = json.loads((HERE / 'lines.json').read_text())
    for name in sys.argv[2:] or packs:
        lines = packs[name]
        index, blobs, at = {}, [], 0
        for line in lines:
            text = reading(line)
            if text not in cache:
                cache[text] = mp3(speak(synth, text))
            data = cache[text]
            index[line] = [at, len(data)]
            blobs.append(data)
            at += len(data)
        head = json.dumps(index, ensure_ascii=False, separators=(',', ':')).encode()
        (OUT / f'{name}.bin').write_bytes(struct.pack('<I', len(head)) + head + b''.join(blobs))
        print(name, len(lines), f'{at // 1024}KB', flush=True)


if __name__ == '__main__':
    main()
