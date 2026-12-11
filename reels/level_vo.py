#!/usr/bin/env python3
"""Even out the loudness of the voice lines in a folder of cut clips (01.wav, 02.wav ...).

Each clip is moved most of the way (70%) towards the folder's middle loudness, by at most
3.5 dB, and never so far that it would clip. That keeps the natural rise and fall of the
voice but stops single lines from sounding noticeably quieter than their neighbours.
The clips are rewritten in place; their length does not change.

Usage: python3 -I level_vo.py public/vo/hours-holden [more folders ...]
"""
import array, math, os, sys, wave

def load(path):
    with wave.open(path, "rb") as w:
        params = w.getparams()
        assert params.sampwidth == 2, "16-bit wav expected"
        a = array.array("h"); a.frombytes(w.readframes(params.nframes))
    return params, a

def active_db(a, ch, sr):
    """Loudness of the spoken part: RMS of the 20 ms windows above -42 dBFS."""
    mono = a if ch == 1 else array.array("h", [(a[i] + a[i + 1]) // 2 for i in range(0, len(a) - 1, 2)])
    win = int(sr * 0.02); thr = 10 ** (-42 / 20) * 32768
    sq = []
    for k in range(0, len(mono) - win, win):
        e = sum(v * v for v in mono[k:k + win]) / win
        if math.sqrt(e) >= thr: sq.append(e)
    return 10 * math.log10(sum(sq) / len(sq) / 32768 ** 2) if sq else -99.0

for folder in sys.argv[1:]:
    files = sorted(f for f in os.listdir(folder) if f.endswith(".wav"))
    clips = []
    for f in files:
        params, a = load(os.path.join(folder, f))
        clips.append((f, params, a, active_db(a, params.nchannels, params.framerate)))
    levels = sorted(c[3] for c in clips)
    target = levels[len(levels) // 2]
    before = levels[-1] - levels[0]; after = []
    for f, params, a, lvl in clips:
        gain = max(-3.5, min(3.5, 0.7 * (target - lvl)))
        peak = max(1, max(abs(v) for v in a))
        gain = min(gain, 20 * math.log10(32768 * 10 ** (-1 / 20) / peak))  # keep peaks under -1 dBFS
        k = 10 ** (gain / 20)
        out = array.array("h", [max(-32768, min(32767, round(v * k))) for v in a])
        with wave.open(os.path.join(folder, f), "wb") as w:
            w.setparams(params); w.writeframes(out.tobytes())
        after.append(lvl + gain)
    print(f"{folder}: {len(clips)} lines, spread {before:.1f} dB -> {max(after) - min(after):.1f} dB")
