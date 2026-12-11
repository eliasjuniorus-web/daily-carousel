#!/usr/bin/env bash
# Finish a rendered reel: check the picture for broken frames, then bring the audio to -14 LUFS
# (true peak -1.5 dB) with two-pass loudnorm. The video stream is copied untouched.
# Usage: ./master.sh out/name-raw.mp4 out/name.mp4
# A Reel that is meant to have bright frames (a white card, a white flash on a cut) lists them in
# EXPECT_BRIGHT, as frame ranges like "30-53,590-594"; those frames, and the frame after each range,
# skip the brightness test. The pure-black test still applies to every frame.
set -euo pipefail
in="$1"; out="$2"

# A broken frame is blank white, or a sudden jump in brightness. The motion blur can produce these
# if it falls back badly, which is why renders use --preferred-effect-backend=webgl2.
bad=$(ffmpeg -hide_banner -nostats -i "$in" -vf "signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-" -f null - 2>/dev/null |
  EXPECT_BRIGHT="${EXPECT_BRIGHT:-}" awk '
       BEGIN{k=split(ENVIRON["EXPECT_BRIGHT"],r,","); for(i=1;i<=k;i++){split(r[i],ab,"-"); lo[i]=ab[1]+0; hi[i]=(ab[2]==""?ab[1]:ab[2])+1}}
       function ok(n,  i){for(i=1;i<=k;i++) if(n>=lo[i] && n<=hi[i]) return 1; return 0}
       /^frame:/{for(i=1;i<=NF;i++) if($i ~ /^frame:/){split($i,b,":"); n=b[2]}}
       /YAVG/{split($0,c,"="); y=c[2]+0; if (!ok(n) && (y>250 || (n>0 && (y-p>60 || p-y>60)))) printf "frame %d brightness %.0f (before %.0f)\n", n, y, p; p=y}')
# A frame where part of a scene failed to draw has a patch of pure black, which the design never uses
# (good frames stay under 0.5%).
black=$(ffmpeg -hide_banner -nostats -i "$in" -vf "lutyuv=y='if(lt(val\,6)\,255\,0)',signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-" -f null - 2>/dev/null |
  grep -o "YAVG=[0-9.]*" | cut -d= -f2 | awk '{v=$1/255*100; if (v>1) printf "frame %d is %.1f%% pure black\n", NR-1, v}')
bad="$bad$black"
if [ -n "$bad" ]; then echo "Broken frames in $in, not mastering:"; echo "$bad"; exit 1; fi

stats=$(ffmpeg -hide_banner -nostats -i "$in" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$stats" | python3 -I -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$in" -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000" -c:a aac -b:a 192k -movflags +faststart "$out"
ffmpeg -hide_banner -nostats -i "$out" -af ebur128=peak=true -f null - 2>&1 | grep -E '^\s+(I:|LRA:|Peak:)' | tr -s ' ' | tr '\n' ' '; echo
