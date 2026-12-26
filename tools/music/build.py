#!/usr/bin/env python3
"""toys/music/band.bin（がっきの音のパック）を作る。

使うもの: fluidsynth, ffmpeg, FluidR3_GM.sf2（MIT ライセンス。Ubuntu なら apt install fluidsynth fluid-soundfont-gm ffmpeg）
使いかた: python3 tools/music/build.py [FluidR3_GM.sf2 の場所]

がっきごとに数音だけ録り、あいだの高さは再生の速さを変えて出す（曲そのものは toys/music/songs.js の楽譜）。
形は shared/voice の .bin と同じ：[見出しの長さ uint32][見出し JSON {"なまえ/音の高さ": [位置, 長さ]}][mp3 …]
"""
import concurrent.futures as cf
import json, os, struct, subprocess, sys, tempfile

SF2 = sys.argv[1] if len(sys.argv) > 1 else '/usr/share/sounds/sf2/FluidR3_GM.sf2'
OUT = os.path.join(os.path.dirname(__file__), '../../toys/music/band.bin')

# なまえ: (GM の音色番号, 録る高さ, 長さ秒, 録る強さ)
TONES = {
    'musicbox': (10, [67, 74, 81, 88], 1.6, 110),
    'glock':    (9,  [76, 83, 90], 1.4, 100),
    'marimba':  (12, [55, 62, 69, 76], 0.8, 110),
    'xylo':     (13, [67, 74, 81, 88], 0.5, 110),
    'recorder': (74, [64, 70, 76, 82], 1.6, 100),
    'fiddle':   (110, [60, 66, 72, 78], 1.6, 105),
    'trumpet':  (56, [60, 66, 72, 78], 1.4, 105),
    'accordion': (21, [60, 66, 72, 78], 1.6, 100),
    'harmonica': (22, [62, 68, 74], 1.8, 105),
    'banjo':    (105, [60, 66, 72, 78], 1.0, 110),
    'piano':    (0,  [48, 55, 62, 69, 76], 1.2, 105),
    'pizz':     (45, [48, 55, 62, 69], 0.6, 110),
    'bass':     (32, [36, 43, 50], 0.9, 115),
    'tuba':     (58, [36, 43, 50], 0.7, 110),
}
# なまえ: (GM ドラムの番号, 長さ秒)
DRUMS = {
    'kick': (36, 0.35), 'snare': (38, 0.3), 'hat': (42, 0.15), 'tamb': (54, 0.45), 'clap': (39, 0.3),
    'wood': (76, 0.25), 'castanet': (85, 0.25), 'bell': (83, 0.7), 'triangle': (81, 1.6),
    'cymbal': (49, 1.8), 'guiro': (73, 0.3),
}


def midi(prog, note, dur, vel, drum):
    ch = 9 if drum else 0
    tick = int(dur * 960)  # 120BPM, 480tick/拍
    vlq = bytes([0x80 | (tick >> 7), tick & 0x7f])
    ev = b'' if drum else bytes([0, 0xC0, prog])
    ev += bytes([0, 0x90 | ch, note, vel]) + vlq + bytes([0x80 | ch, note, 0]) + bytes([0x87, 0x40, 0xFF, 0x2F, 0])
    return b'MThd' + struct.pack('>IHHH', 6, 0, 1, 480) + b'MTrk' + struct.pack('>I', len(ev)) + ev


def one(job):
    key, prog, note, dur, vel, drum = job
    with tempfile.TemporaryDirectory() as d:
        mid, wav, mp3 = (os.path.join(d, 'a.' + x) for x in ('mid', 'wav', 'mp3'))
        open(mid, 'wb').write(midi(prog, note, dur, vel, drum))
        subprocess.run(['fluidsynth', '-ni', '-g', '0.8', '-r', '44100', '-R', '0', '-C', '0', '-F', wav, SF2, mid],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        # 頭の無音を取り、最後をすっと消し、大きさをそろえる
        peak = subprocess.run(['ffmpeg', '-i', wav, '-af', 'volumedetect', '-f', 'null', '-'],
                              check=True, capture_output=True, text=True).stderr
        gain = -3 - float(peak.split('max_volume:')[1].split('dB')[0])
        af = (f'silenceremove=start_periods=1:start_threshold=-50dB,volume={gain}dB,atrim=0:{dur},'
              f'afade=t=out:st={dur * 0.75}:d={dur * 0.25}')
        subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-af', af, '-ac', '1', '-ar', '32000',
                        '-c:a', 'libmp3lame', '-b:a', '48k', '-map_metadata', '-1', mp3], check=True)
        return key, open(mp3, 'rb').read()


jobs = [(f'{n}/{p}', prog, p, dur, vel, False) for n, (prog, ps, dur, vel) in TONES.items() for p in ps]
jobs += [(f'{n}/0', 0, p, dur, 115, True) for n, (p, dur) in DRUMS.items()]
jobs += [('taiko/0', 116, 48, 1.0, 120, False)]
with cf.ThreadPoolExecutor(os.cpu_count()) as ex:
    got = list(ex.map(one, jobs))
index, data = {}, b''
for k, b in got:
    index[k] = [len(data), len(b)]
    data += b
head = json.dumps(index, separators=(',', ':')).encode()
with open(OUT, 'wb') as f:
    f.write(struct.pack('<I', len(head)) + head + data)
print(len(got), 'sounds', os.path.getsize(OUT) // 1024, 'KB')
