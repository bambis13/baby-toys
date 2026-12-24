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
import os
import re
import struct
import subprocess
import sys
import wave
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from voicevox_core import Mora, UserDictWord
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, UserDict, VoiceModelFile

from readings import ACCENTS, reading

HERE = Path(__file__).parent
OUT = HERE / '../../shared/voice'
STYLE = 8  # 春日部つむぎ ノーマル
RATE = 24000

# 子ども番組のおにいさん・おねえさんのような、抑揚の大きい話し方。文ごとに終わりの記号で変える
#            速さ   高さ   抑揚   語尾のあがり（log Hz。0.12 で約2半音）
TONE = {
    '。': (0.80, 0.03, 1.60, 0.26),
    '！': (0.86, 0.06, 1.75, 0.28),
    '？': (0.80, 0.04, 1.65, 0.38),
}
NIGHT = (0.72, -0.02, 1.25, 0.14)  # ねんねの場面は、ゆっくり低く、おだやかに
NIGHT_RE = re.compile('おやすみ|ねんね|すやすや|夜になった|またあした|こんばんは')
PITCH_RANGE = (5.25, 6.50)  # つむぎの声が自然に聞こえる高さ（log Hz。約190〜665Hz）
VOWELS = {'a': 'ア', 'i': 'イ', 'u': 'ウ', 'e': 'エ', 'o': 'オ', 'N': 'ン'}
# 間のとりかた。でんわごっこは耳だけで聞くので、文節・読点・文の間をゆっくりめにする
#              文節の間  読点の間  文と文の間（秒）
GAPS = {'normal': (0.00, 0.26, 0.22), 'slow': (0.10, 0.40, 0.55)}
SLOW_PACKS = {'phone'}


def make_synth(home):
    lib = next(home.rglob('libvoicevox_onnxruntime.so*'))
    jtalk = OpenJtalk(next(home.rglob('open_jtalk_dic_utf_8-1.11')))
    words = UserDict()
    for surface, (yomi, accent) in ACCENTS.items():
        words.add_word(UserDictWord(surface, yomi, accent, priority=9))
    jtalk.use_user_dict(words)
    synth = Synthesizer(Onnxruntime.load_once(filename=str(lib)), jtalk, acceleration_mode='CPU', cpu_num_threads=1)
    with VoiceModelFile.open(next(home.rglob('0.vvm'))) as model:
        synth.load_voice_model(model)
    return synth


def clamp(pitch):
    return min(PITCH_RANGE[1], max(PITCH_RANGE[0], pitch))


def shape(query, text, mark, gaps=GAPS['normal']):
    """子どもに話しかける調子に整える。"""
    speed, pitch, inton, rise = NIGHT if NIGHT_RE.search(text) else TONE[mark]
    query.speed_scale = speed
    moras = [m for p in query.accent_phrases for m in p.moras]
    voiced = [m for m in moras if m.pitch > 0]
    mean = sum(m.pitch for m in voiced) / len(voiced)
    for m in voiced:
        m.pitch = clamp(mean + (m.pitch - mean) * inton + pitch)
    # 語尾は、最後の音をのばしながら上げる（「〜だね↗」）。「っ」で終わるときはその前の音を上げる
    tail = query.accent_phrases[-1].moras
    last = tail[-1]
    vowel = last.vowel.lower() if last.vowel != 'N' else 'N'
    if vowel in VOWELS:
        base = max(last.pitch or voiced[-1].pitch, mean + pitch - 0.15)
        if last.pitch > 0:
            last.pitch = clamp(base)
        top = clamp(base + rise)
        for step, length in ((0.5, 0.07), (1, 0.13)):
            tail.append(Mora(text=VOWELS[vowel], vowel=vowel, vowel_length=length,
                             pitch=clamp(base + (top - base) * step)))
        query.accent_phrases[-1].moras = tail
    elif len(moras) > 1:
        voiced[-1].pitch = clamp(voiced[-1].pitch + rise / 2)
    # 文のなかの間は、赤ちゃんが追えるように少し長く
    for i, p in enumerate(query.accent_phrases):
        if p.pause_mora:
            pause = p.pause_mora  # voicevox_core 0.17 では dict で返る
            if isinstance(pause, dict):
                pause['vowel_length'] = max(gaps[1], pause['vowel_length'])
            else:
                pause.vowel_length = max(gaps[1], pause.vowel_length)
        elif gaps[0] and i < len(query.accent_phrases) - 1:
            p.pause_mora = Mora(text='、', vowel='pau', vowel_length=gaps[0], pitch=0.0)
    query.pre_phoneme_length = 0.04
    query.post_phoneme_length = 0.08
    return query


def speak(synth, text, gaps=GAPS['normal']):
    out = []
    for body, mark in re.findall(r'([^。！？]+)([。！？]?)', text):
        mark = mark or '。'
        query = synth.create_audio_query(body, STYLE)
        wav = synth.synthesis(shape(query, body, mark, gaps), STYLE)
        with wave.open(io.BytesIO(wav)) as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if out:
            out.append(np.zeros(int(RATE * gaps[2]), np.float32))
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


def start(home):
    global SYNTH
    SYNTH = make_synth(home)


def render(job):
    text, gap = job
    return mp3(speak(SYNTH, text, GAPS[gap]))


def main():
    packs = json.loads((HERE / 'lines.json').read_text())
    names = sys.argv[2:] or list(packs)
    gap = lambda name: 'slow' if name in SLOW_PACKS else 'normal'
    jobs = sorted({(reading(line), gap(name)) for name in names for line in packs[name]})
    with Pool(os.cpu_count(), start, (Path(sys.argv[1]),)) as pool:
        made = dict(zip(jobs, pool.map(render, jobs, chunksize=4)))
    OUT.mkdir(exist_ok=True)
    for name in names:
        index, blobs, at = {}, [], 0
        for line in packs[name]:
            data = made[(reading(line), gap(name))]
            index[line] = [at, len(data)]
            blobs.append(data)
            at += len(data)
        head = json.dumps(index, ensure_ascii=False, separators=(',', ':')).encode()
        (OUT / f'{name}.bin').write_bytes(struct.pack('<I', len(head)) + head + b''.join(blobs))
        print(name, len(index), f'{at // 1024}KB', flush=True)


if __name__ == '__main__':
    main()
