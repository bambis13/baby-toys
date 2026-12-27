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
import difflib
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

from acted import ACTED, SAID
from readings import ACCENTS, LINES, reading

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
# 間のとりかた（秒）：読点の間、文と文の間
GAPS = (0.26, 0.22)

# でんわごっこは、おとなが子どもに電話で話しかけるお手本の録音から測った調子で話す（talk_act）。
# お手本は：文のなかは ふつうの速さで さらっと話す。声は高すぎず、抑揚はひかえめ。
#   「。」「？」は、さいごの音を低めから長くのばしながら大きく上げる（「〜ね↗」「〜の？↗」）
#   「！」は、下げずに高いまま。のばす音（「ばいばーい」「そうなんだー」「たのしそう」）は、うたうように長く保つ
#   読点の間は約0.4秒、文と文の間は約0.7秒
TALK_PACKS = {'phone'}
TALK = {
    #      高さ   さいごの音：はじまりの上限  おわり（文の高さから）  おわり（はじまりから。どちらか高いほう）  おわりの上限（Hz）
    '。': (0.00, 0.00, 0.20, 0.28, 520),
    '？': (0.02, -0.30, 0.50, 0.40, 610),
    '！': (0.04, None, None, None, None),
}
TALK_SPEED = 0.9
TALK_LEAD = -0.18  # 読点の前のことば（「いま、」「くまさん、」）は、低くおさえる
TALK_INTONATION = 1.3
TALK_GAPS = (0.34, 0.46, 0.45)  # 読点の間（これより短くしない、長くしない）、文と文の間（秒。声の前後の余白が足されて、聞こえる間は約0.7秒）
TALK_RISE = (0.24, ((0, 0), (.33, 0), (.55, .3), (.75, .65), (.95, 1)))  # 上げる音の長さ（秒）と上げかた。はじめは低いまま
TALK_HOLD = 0.45  # 「！」の文で、のばす音を保つ長さ（秒）
TALK_LONG = 0.22  # そのほかの「ー」の長さ（秒）
# えほんの ひとこと（絵をタップしたときの声）も、同じお手本の調子で話す。ちがうところ：
#   「ね」「よ」「かな」などで終わる文だけ、さいごの音をのばして上げる（「おいしいね↗」）。ほかの文（「りんご」「ごめんなさい」）は上げない
#   ことばの くりかえし（「にげろ にげろ」）は、短い間で区切って、1回ずつ言う。前のことばを低くおさえない
#   のばす音（「ばんざーい」「すとーん」）は、でんわより長く保つ
READ_PREFIX = 'ehon-'
READ_RISE = re.compile('(ね|ねえ|よ|かな|なあ)$')
READ_REPEAT = re.compile(r'(\S+) (?=\1(?: |$))')
READ_GAPS = (0.18, 0.30, 0.30)
READ_LONG = 0.34
# acted.py のセリフ用
LEAD = 0.04      # 声が出るまでの間（秒）
MIN_HZ = 280     # のばす音をこれより低く作ると声がかすれるので、この高さで作ってから下げる
FRAME = 0.005    # 高さを付けなおす細かさ（秒）
LONG = 0.30      # 母音をこれより長くのばすと声がかすれるので、短めに作ってからのばす（秒）
FADE = 0.06      # のばした音の おわりで、声が弱まっていく長さ（秒。acted.py で firm のセリフ）
TAIL = 0.10      # 間や おわりの手前の音を、長めに作る分（秒。firm のセリフ）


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


def shape(query, text, mark):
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
                pause['vowel_length'] = max(GAPS[0], pause['vowel_length'])
            else:
                pause.vowel_length = max(GAPS[0], pause.vowel_length)
    query.pre_phoneme_length = 0.04
    query.post_phoneme_length = 0.08
    return query


def talk_act(query, text, mark, longs=(), read=False):
    """お手本の録音の特徴に合わせて、電話で子どもに話しかける調子の言い方（acted.py と同じ形）をつくる。

    longs は「ー」の音の番号。read は、えほんの ひとこと。
    """
    if read and mark != '！' and mark != '？':
        mark = '。' if READ_RISE.search(text) else ''
    lift, start_max, end_min, rise, top_max = TALK[mark or '。']
    gaps, long = (READ_GAPS, READ_LONG) if read else (TALK_GAPS, TALK_LONG)
    if read:  # くりかえしは、1回ずつ同じ山をつくる。2回めは少しだけ高く（どうぶつの なきごえの お手本と同じ）
        for first, again in zip(query.accent_phrases, query.accent_phrases[1:]):
            if [m.text for m in first.moras] == [m.text for m in again.moras]:
                for a, b in zip(first.moras, again.moras):
                    if a.pitch > 0:
                        b.pitch = a.pitch + 0.03
    night = bool(NIGHT_RE.search(text))  # ねんねの話は、ゆっくり低く、上げ下げも小さく
    speed = TALK_SPEED * (0.9 if night else 1)
    lift -= 0.05 * night
    # 1音は [子音, 母音, 子音の秒, 母音の秒, [(母音のなかの位置 0〜1, 高さ log Hz), …]]
    moras, items, leads, ends = [], [], [], []
    for p in query.accent_phrases:
        phrase = [[m.consonant, m.vowel, (m.consonant_length or 0) / speed, m.vowel_length / speed,
                   [(.5, m.pitch)] if m.pitch > 0 else []] for m in p.moras]
        moras += phrase
        items += phrase
        if p.pause_mora:
            leads += phrase
            ends.append(phrase)
            pause = p.pause_mora  # voicevox_core 0.17 では dict で返る
            length = pause['vowel_length'] if isinstance(pause, dict) else pause.vowel_length
            items.append([None, 'pau', 0, min(gaps[1], max(gaps[0], length)), []])
    tail = moras[-len(query.accent_phrases[-1].moras):]
    voiced = [m for m in moras if m[4]]
    mean = sum(m[4][0][1] for m in voiced) / len(voiced)
    center = mean + lift
    for m in voiced:
        lead = TALK_LEAD if not read and any(m is x for x in leads) else 0
        pitch = clamp(mean + (m[4][0][1] - mean) * TALK_INTONATION + lift + lead)
        m[4] = [(.5, pitch)]
        if any(m is p[-1] for p in ends):  # 読点の前は、少し下げておわる
            m[4] = [(.3, pitch), (.9, pitch - 0.06)]
    high = lambda m: m[4][0][1]
    longs = [moras[i] for i in longs if 0 < i < len(moras) and moras[i][4] and moras[i - 1][4]]
    for m in longs:  # 「ー」は前の音と同じ高さに寄せて、うたうようにのばす
        m[3] = max(m[3], long)
        m[4] = [(.5, (high(m) + high(moras[moras.index(m) - 1])) / 2)]
    last = tail[-1]
    if last[4] and mark == '！':
        # 下げずに、高いまま。のばす音（さいごの「ー」か、「そう」「ばあ」のように前の音からつづく さいごの音）は、長く保つ
        hold = clamp(max(high(last), center + 0.06))
        peak = max(range(len(tail)), key=lambda i: high(tail[i]) if tail[i][4] else 0)
        for m in tail[peak:]:
            if m[4]:
                m[4] = [(.5, max(high(m), hold - 0.04))]
        held = [m for m in tail if any(m is x for x in longs)]
        before = moras[-2] if len(moras) > 1 else None
        if not held and before and not last[0] and last[1] == before[1] and last[1] != 'N':
            held = [last]
        if held:
            held[-1][3] = TALK_HOLD * (0.8 if night else 1)
            held[-1][4] = [(.1, high(held[-1])), (.9, high(held[-1]))]
        if last[1] != 'N':  # さいごは、ほんの少し上げておわる（「わんわん！」のような「ん」は そのまま下ろす）
            last[3] = max(last[3], 0.14)
            last[4] = [(pos, clamp(max(pitch, hold))) for pos, pitch in last[4][:-1] or [(.3, hold)]] + [(.9, clamp(hold + 0.08))]
    elif last[4] and not mark:
        last[3] = max(last[3], 0.14)  # 上げない文。さいごの音は、あわてずに言いきる
    elif last[4]:
        # 低めからはじめて、のばしながら大きく上げる
        start = min(high(last), center + start_max)
        if night:
            end_min, rise = end_min / 2, rise / 2
        top = min(max(center + end_min, start + rise), np.log(top_max))
        last[3] = TALK_RISE[0] * (1.15 if night else 1)
        last[4] = [(pos, clamp(start + (top - start) * part)) for pos, part in TALK_RISE[1]]
    # 同じ母音がつづくところ（「だ」「ー」）は、ひとつの長い音にまとめる
    sounds, pitch, at = [], [], 0.0
    for consonant, vowel, before, length, points in items:
        pitch += [(at + before + length * pos, float(np.exp(p))) for pos, p in points]
        at += before + length
        if points and not consonant and sounds and sounds[-1][1] == vowel and sounds[-1][4]:
            sounds[-1][3] += length
        else:
            sounds.append([consonant, vowel, before, length, bool(points)])
    return {'sounds': [tuple(x[:4]) for x in sounds], 'pitch': pitch, 'firm': True}


def long_vowels(synth, body, query):
    """「ー」「〜」でのばしている音が、何番めの音かを調べる（のばさない文と くらべる）。"""
    if 'ー' not in body:
        return ()
    with_long = [m.text for p in query.accent_phrases for m in p.moras]
    plain = [m.text for p in synth.create_audio_query(body.replace('ー', ''), STYLE).accent_phrases for m in p.moras]
    out = []
    for op, a, b, _, _ in difflib.SequenceMatcher(None, with_long, plain, autojunk=False).get_opcodes():
        if op == 'delete':
            out += range(a, b)
    return out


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
    """お手本の長さ・高さをなぞって話す。声はできるだけ VOICEVOX のまま使う（どうぶつタッチ、でんわごっこ）。

    長くのばす音はそのまま作ると途中で声がかすれるので、短めに作ってから、声色を保ったまま のばす。
    """
    times, hz = zip(*act['pitch'])
    pitch_at = lambda t: float(np.interp(t, times, np.log(hz)))
    sounds = list(act['sounds'])
    if act.get('firm'):
        # 間や おわりの手前の音は、作った声が早めに弱まる。上げたり高く保ったりする語尾が聞こえにくくなるので、
        # 少し長く作って、弱まるところを間のほうへ送る（下げておわる音は そのまま。のばす音は、あとで おわりまで声を保つ）
        at = 0.0
        for j, (consonant, vowel, before, length) in enumerate(sounds):
            rest = sounds[j + 1] if j + 1 < len(sounds) else None
            at += before + length
            if (vowel in VOWELS and length <= LONG and (not rest or rest[1] == 'pau')
                    and pitch_at(at) > pitch_at(at - length) - 0.03):
                sounds[j] = (consonant, vowel, before, length + TAIL)
                if rest:
                    sounds[j + 1] = rest[:3] + (max(0.05, rest[3] - TAIL),)
    moras, spans, real, short = [], [], [0.0], [0.0]  # real と short は、のばしたあと・前の時刻の対応
    for consonant, vowel, before, length in sounds:
        made = LONG + (length - LONG) * 0.3 if vowel in VOWELS and length > LONG else length
        real += [real[-1] + before, real[-1] + before + length]
        short += [short[-1] + before, short[-1] + before + made]
        if vowel not in VOWELS:  # 間（pau）、「っ」（cl）、声を出さない母音（I・U。「たのしかった」の「し」など）
            moras.append(Mora(text={'pau': '、', 'cl': 'ッ'}.get(vowel, 'ウ'), vowel=vowel, vowel_length=length, pitch=0.0,
                              consonant=consonant, consonant_length=before if consonant else None))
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
        points = list(zip(real, short))
        if act.get('firm'):
            # 間や おわりの手前でのばす音は、作った声が早めに弱まる。弱まるところは のばさずに短くまとめ、
            # しっかり出ているところだけを のばして、お手本のように おわりまで声を保つ
            for j, (_, vowel, _, length) in enumerate(sounds):
                if vowel in VOWELS and length > LONG and (j + 1 == len(sounds) or sounds[j + 1][1] == 'pau'):
                    part = pcm[int((short[j * 2 + 1] + LEAD) * RATE):int((short[j * 2 + 2] + LEAD) * RATE)]
                    loud = np.sqrt((part[:len(part) // 120 * 120].reshape(-1, 120) ** 2).mean(1))
                    firm = (np.flatnonzero(loud >= loud.max() / 2)[-1] + 1) * 120 / RATE
                    if short[j * 2 + 2] - short[j * 2 + 1] - firm > FADE:
                        points.append((real[j * 2 + 2] - FADE, short[j * 2 + 1] + firm))
            points.sort()
        # 間で区切って、のばす音のある区切りだけを のばす（ほかは VOICEVOX の声のまま）。区切るのは、間のおわりの少し前
        ends = [i * 2 + 2 for i, x in enumerate(sounds) if x[1] == 'pau' and x[3] >= 0.2]
        marks = [(-LEAD, -LEAD)] + [(real[i] - 0.15, short[i] - 0.15) for i in ends] + [(None, None)]
        parts = []
        for (r0, s0), (r1, s1) in zip(marks, marks[1:]):
            last = r1 is None
            piece = pcm[int((s0 + LEAD) * RATE):None if last else int((s1 + LEAD) * RATE)]
            if (real[-1] - r0 if last else r1 - r0) > (short[-1] - s0 if last else s1 - s0) + 1e-6:
                here = [(r - r0, s - s0) for r, s in points if last or r < r1] + ([] if last else [(r1 - r0, s1 - s0)])
                piece = stretch(piece, *zip(*here), [(a - r0, b - r0) for a, b in spans if a > r0 and (last or a < r1)],
                                lambda t, r0=r0: pitch_at(t + r0))
                if not last:
                    piece = piece[:int((r1 - r0) * RATE)]
            parts.append(piece)
        pcm = np.concatenate(parts)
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


def play(synth, act):
    return (perform if 'volume' in act else act_out)(synth, act)


def speak(synth, text, talk=''):
    """talk は、'talk'（でんわごっこ）、'read'（えほん）、''（そのほか）。"""
    out = []
    for body, mark in re.findall(r'([^。！？]+)([。！？]?)', text):
        said = SAID.get(body + mark) if talk == 'read' else None
        mark = mark or '。'
        query = None if said else synth.create_audio_query(body, STYLE)
        if said:
            pcm = play(synth, said)
        elif talk:
            pcm = act_out(synth, talk_act(query, body, mark, long_vowels(synth, body, query), talk == 'read'))
        else:
            with wave.open(io.BytesIO(synth.synthesis(shape(query, body, mark), STYLE))) as w:
                pcm = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if out:
            out.append(np.zeros(int(RATE * (READ_GAPS[2] if talk == 'read' else TALK_GAPS[2] if talk else GAPS[1])), np.float32))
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
    text, talk, act = job
    if act:
        return mp3(play(SYNTH, ACTED[act]))
    return mp3(speak(SYNTH, text, talk))


def main():
    packs = json.loads((HERE / 'lines.json').read_text())
    names = sys.argv[2:] or list(packs)
    # お手本のあるセリフは、そのパックだけのもの。ほかは同じ読みなら使いまわす
    mode = lambda name: 'talk' if name in TALK_PACKS else 'read' if name.startswith(READ_PREFIX) else ''
    said = lambda name, line: READ_REPEAT.sub(r'\1、', line) if mode(name) == 'read' and line not in LINES else line
    job = lambda name, line: (reading(said(name, line)), mode(name), (name, line) if (name, line) in ACTED else ())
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
