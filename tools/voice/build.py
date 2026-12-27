#!/usr/bin/env python3
"""lines.json のセリフを「春日部つむぎ」の声（VOICEVOX）で作り、shared/voice/<パック名>.bin にまとめる。

使い方：python tools/voice/build.py <VOICEVOX の置き場所> [作るパック名 …（省略すると全部）]
置き場所に要るもの（どれも GitHub の Releases で配布）：
  0.vvm                          VOICEVOX/voicevox_vvm
  open_jtalk_dic_utf_8-1.11/     r9y9/open_jtalk
  libvoicevox_onnxruntime.so*    VOICEVOX/onnxruntime-builder
ほかに voicevox_core（wheel）、numpy、pyworld、ffmpeg。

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
import pyworld
from voicevox_core import Mora, UserDictWord
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, UserDict, VoiceModelFile

from acted import ACTED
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
# acted.py のセリフ用
LEAD = 0.04      # 声が出るまでの間（秒）
MIN_HZ = 280     # のばす音をこれより低く作ると声がかすれるので、この高さで作ってから下げる
FRAME = 0.005    # 高さを付けなおす細かさ（秒）
LONG = 0.30      # 母音をこれより長くのばすと声がかすれるので、短めに作ってからのばす（秒）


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


def repitch(pcm, voiced, attacks, pitch_at):
    """声色はそのままで、高さだけをお手本どおりに付けなおす。

    voiced は声の出ているところ、attacks は子音とその直後（どちらも [(はじめ, おわり), …] 秒）。
    """
    x = pcm.astype(np.float64)
    f0, t = pyworld.harvest(x, RATE, f0_floor=150, f0_ceil=800, frame_period=FRAME * 1000)
    f0 = pyworld.stonemask(x, f0, t, RATE)
    sure = f0 > 0
    on = np.zeros(len(t), bool)
    for start, end in voiced:
        on |= (t >= start + LEAD) & (t < end + LEAD + 0.08)  # おわりは余韻まで
    want = np.array([np.exp(pitch_at(s - LEAD)) for s in t])
    f0 = np.where(on & ~sure, np.maximum(want, MIN_HZ), f0)
    color = pyworld.cheaptrick(x, f0, t, RATE)
    breath = pyworld.d4c(x, f0, t, RATE)
    # のばした音のかすれをおさえる：声色を前後となじませ、息の量はきれいに出ているところまでにする
    # （子音のところは、「ば」が「あ」に聞こえないよう、なじませない）
    soft = np.exp(np.stack([np.log(color[max(0, i - 3):i + 4]).mean(0) for i in range(len(t))]))
    sharp = np.zeros(len(t), bool)
    for start, end in attacks:
        sharp |= (t >= start + LEAD - 0.02) & (t < end + LEAD)
    color = np.where(sharp[:, None], color, soft)
    breath = np.where(on[:, None], np.minimum(breath, np.median(breath[on & sure], axis=0)), breath)
    return pyworld.synthesize(np.where(on, want, 0.0), color, breath, RATE, FRAME * 1000).astype(np.float32)


def perform(synth, act):
    """お手本の長さ・高さ・強さをなぞって話す（acted.py）。"""
    times, hz = zip(*act['pitch'])
    pitch_at = lambda t: float(np.interp(t, times, np.log(hz)))
    moras, voiced, attacks, at = [], [], [], 0.0
    for consonant, vowel, before, length in act['sounds']:
        if vowel == 'pau':
            moras.append(Mora(text='、', vowel='pau', vowel_length=length, pitch=0.0))
            at += length
            continue
        # 高さは1音に1つしか持てないので、母音を細かく分けて（つながって聞こえる）高さをなめらかに動かす
        steps = max(1, round(length / 0.03))
        end = at + before + length
        if consonant:
            attacks.append((at, at + before + 0.05))
        if voiced and moras[-1].vowel != 'pau':
            voiced[-1][1] = end
        else:
            voiced.append([at, end])
        for i in range(steps):
            first = consonant if i == 0 else None
            lead = before if first else 0.0
            step = length / steps
            pitch = max(np.log(MIN_HZ), pitch_at(at + lead + step / 2))
            moras.append(Mora(text=VOWELS[vowel], vowel=vowel, vowel_length=step, pitch=pitch,
                              consonant=first, consonant_length=lead if first else None))
            at += lead + step
    query = synth.create_audio_query('ア', STYLE)
    query.accent_phrases[0].moras = moras
    query.pre_phoneme_length = LEAD
    query.post_phoneme_length = 0.08
    with wave.open(io.BytesIO(synth.synthesis(query, STYLE))) as w:
        pcm = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    pcm = repitch(pcm, voiced, attacks, pitch_at)
    # 強さをお手本に合わせる（10ミリ秒ごとに、今の強さとの差だけ上げ下げする）
    hop = RATE // 100
    now = np.sqrt(np.convolve(pcm ** 2, np.ones(hop * 3) / (hop * 3), 'same')[::hop])
    now = 20 * np.log10(np.maximum(now, 1e-5) / now.max())
    want = np.interp(np.arange(len(now)) / 100 - LEAD, *zip(*act['volume']))
    gain = np.convolve(np.pad(np.clip(want - now, -30, 9), 2, 'edge'), np.ones(5) / 5, 'valid')
    pcm = pcm * 10 ** (np.interp(np.arange(len(pcm)) / hop, np.arange(len(gain)), gain) / 20)
    return level(pcm)


def act_out(synth, act):
    """お手本の長さ・高さをなぞって話す。声はできるだけ VOICEVOX のまま使う（どうぶつタッチ）。

    長くのばす音はそのまま作ると途中で声がかすれるので、短めに作ってから、声色を保ったまま のばす。
    """
    times, hz = zip(*act['pitch'])
    pitch_at = lambda t: float(np.interp(t, times, np.log(hz)))
    moras, spans, real, short = [], [], [0.0], [0.0]  # real と short は、のばしたあと・前の時刻の対応
    for consonant, vowel, before, length in act['sounds']:
        made = LONG + (length - LONG) * 0.3 if vowel in VOWELS and length > LONG else length
        real += [real[-1] + before, real[-1] + before + length]
        short += [short[-1] + before, short[-1] + before + made]
        if vowel not in VOWELS:  # 間（pau）と「っ」（cl）
            moras.append(Mora(text='、' if vowel == 'pau' else 'ッ', vowel=vowel, vowel_length=length, pitch=0.0))
            continue
        spans.append((real[-2], real[-1]))
        steps = max(1, round(made / 0.04))
        for i in range(steps):
            first = consonant if i == 0 else None
            pitch = pitch_at(real[-2] + length * (i + 0.5) / steps)
            moras.append(Mora(text=VOWELS[vowel], vowel=vowel, vowel_length=made / steps, pitch=pitch,
                              consonant=first, consonant_length=before if first else None))
    query = synth.create_audio_query('ア', STYLE)
    query.accent_phrases[0].moras = moras
    query.pre_phoneme_length = LEAD
    query.post_phoneme_length = 0.12
    with wave.open(io.BytesIO(synth.synthesis(query, STYLE))) as w:
        pcm = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if real[-1] > short[-1]:
        # なまえと なきごえの間で切って、なきごえだけを のばす
        rest = next(i for i, s in enumerate(act['sounds']) if s[1] == 'pau')
        cut = real[rest * 2 + 2] - 0.15
        head = int((cut + LEAD) * RATE)
        cry = stretch(pcm[head:], [r - cut for r in real], [s - cut for s in short],
                      [(a - cut, b - cut) for a, b in spans if a > cut], lambda t: pitch_at(t + cut))
        pcm = np.concatenate([pcm[:head], cry])
    return level(pcm)


def stretch(pcm, real, short, vowels, pitch_at):
    """short の時刻で作った声を、声色はそのままで real の時刻まで のばす。"""
    x = pcm.astype(np.float64)
    f0, t = pyworld.harvest(x, RATE, f0_floor=150, f0_ceil=800, frame_period=FRAME * 1000)
    f0 = pyworld.stonemask(x, f0, t, RATE)
    color = pyworld.cheaptrick(x, f0, t, RATE)
    breath = pyworld.d4c(x, f0, t, RATE)
    now = np.arange(int((real[-1] + 0.12) / FRAME)) * FRAME
    # real の最後より後ろ（余韻）は、のばさずにそのまま続ける
    at = np.where(now <= real[-1], np.interp(now, real, short), short[-1] + now - real[-1])
    k = np.clip(np.round(at / FRAME).astype(int), 0, len(t) - 1)
    on = f0[k] > 0
    for start, end in vowels:
        on |= (now >= start + 0.01) & (now < end + 0.02)
    f0, color, breath = np.where(on, [np.exp(pitch_at(s)) for s in now], 0.0), color[k], breath[k]
    # 母音なのに息だけになったところは、きれいに出ているところの息の量にそろえる
    clean = np.median(breath[on], axis=0)
    breath = np.where(on[:, None], np.minimum(breath, clean), breath)
    out = pyworld.synthesize(f0, np.ascontiguousarray(color), np.ascontiguousarray(breath), RATE, FRAME * 1000)
    # のばしている途中で弱くなったところを、前後の強さまで持ち上げる
    hop = int(RATE * FRAME)
    loud = np.sqrt(np.convolve(out ** 2, np.ones(hop * 4) / (hop * 4), 'same')[::hop][:len(now)])
    loud = 20 * np.log10(np.maximum(loud, 1e-5))
    gain = np.zeros(len(loud))
    for start, end in vowels:  # 1音ずつ。子音の弱いところまで持ち上げると、「ぶー」が「うー」に聞こえる
        i = np.flatnonzero((now >= start + 0.02) & (now < end - 0.02))
        part = loud[i]
        ridge = np.minimum(np.maximum.accumulate(part), np.maximum.accumulate(part[::-1])[::-1])
        gain[i] = np.clip(ridge - part, 0, 15)
    gain = np.convolve(np.pad(gain, 4, 'edge'), np.ones(9) / 9, 'valid')
    return (out * 10 ** (np.interp(np.arange(len(out)) / hop, np.arange(len(gain)), gain) / 20)).astype(np.float32)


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
    return level(np.concatenate(out))


def level(pcm):
    # 声の大きさをそろえる（声の出ているところの平均で合わせる）
    frames = pcm[:len(pcm) // 480 * 480].reshape(-1, 480)
    rms = np.sqrt((frames ** 2).mean(1))
    loud = np.sqrt((rms[rms > rms.max() * 0.1] ** 2).mean())
    return pcm * min(0.14 / loud, 0.95 / np.abs(pcm).max())


def mp3(pcm):
    return subprocess.run(
        ['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-',
         '-b:a', '32k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'],
        input=pcm.astype('<f4').tobytes(), capture_output=True, check=True).stdout


def start(home):
    global SYNTH
    SYNTH = make_synth(home)


def render(job):
    text, gap, act = job
    if act:
        return mp3((perform if 'volume' in ACTED[act] else act_out)(SYNTH, ACTED[act]))
    return mp3(speak(SYNTH, text, GAPS[gap]))


def main():
    packs = json.loads((HERE / 'lines.json').read_text())
    names = sys.argv[2:] or list(packs)
    gap = lambda name: 'slow' if name in SLOW_PACKS else 'normal'
    # お手本のあるセリフは、そのパックだけのもの。ほかは同じ読みなら使いまわす
    job = lambda name, line: (reading(line), gap(name), (name, line) if (name, line) in ACTED else ())
    jobs = sorted({job(name, line) for name in names for line in packs[name]})
    with Pool(os.cpu_count(), start, (Path(sys.argv[1]),)) as pool:
        made = dict(zip(jobs, pool.map(render, jobs, chunksize=4)))
    OUT.mkdir(exist_ok=True)
    for name in names:
        index, blobs, at = {}, [], 0
        for line in packs[name]:
            data = made[job(name, line)]
            index[line] = [at, len(data)]
            blobs.append(data)
            at += len(data)
        head = json.dumps(index, ensure_ascii=False, separators=(',', ':')).encode()
        (OUT / f'{name}.bin').write_bytes(struct.pack('<I', len(head)) + head + b''.join(blobs))
        print(name, len(index), f'{at // 1024}KB', flush=True)


if __name__ == '__main__':
    main()
