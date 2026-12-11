"""Cut a voiceover into its sentences at the pauses, write one wav per line,
and print each line's length in frames (30 fps).

python -I cut_vo.py voice.wav outdir N [join]
`join` (optional) lists pieces, counted from 1, to join to the piece after them, for a line
whose comma made its own pause: "11" joins pieces 11 and 12 into one line."""
import sys, re, json, math, subprocess, os
src, outdir, expected = sys.argv[1], sys.argv[2], int(sys.argv[3])
FPS = 30
dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",src],capture_output=True,text=True,check=True).stdout)
log = subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",src,"-af","silencedetect=noise=-40dB:d=0.15","-f","null","-"],capture_output=True,text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
# also find speech onset and offset with a short window
log2 = subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",src,"-af","silencedetect=noise=-45dB:d=0.02","-f","null","-"],capture_output=True,text=True).stderr
s2 = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log2)]
e2 = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log2)]
onset = e2[0] if s2 and s2[0] < 0.01 else 0.0
offset = s2[-1] if s2 and (len(e2) < len(s2)) else dur
segs, cur = [], onset
for s, e in zip(starts, ends):
    if s <= onset + 0.05: cur = e; continue
    segs.append([cur, s]); cur = e
segs.append([cur, offset])
if len(sys.argv) > 4:
    for k in sorted((int(x) for x in sys.argv[4].split(",")), reverse=True):
        segs[k - 1] = [segs[k - 1][0], segs[k][1]]
        del segs[k]
assert len(segs) == expected, f"found {len(segs)} lines, expected {expected}: {segs}"
os.makedirs(outdir, exist_ok=True)
out = []
for k, (a, b) in enumerate(segs):
    a0 = max(0.0, a - 0.03); b0 = min(dur, b + 0.10)
    path = os.path.join(outdir, f"{k+1:02d}.wav")
    subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{a0:.3f}","-to",f"{b0:.3f}","-i",src,
                    "-af","afade=t=in:d=0.01,areverse,afade=t=in:d=0.04,areverse","-ar","48000",path],check=True)
    out.append(math.ceil((b0 - a0) * FPS))
    print(f"{k+1:02d}  {a:6.2f} – {b:6.2f}  ({b-a:.2f}s)  -> {out[-1]} frames")
print(json.dumps(out))
