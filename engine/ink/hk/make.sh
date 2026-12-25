#!/bin/bash
# make.sh N nom_sortie  → rend l'épisode N (3 processus) et assemble videos/nom_sortie.mp4
set -e; N=$1; OUT=$2; E=$(cd "$(dirname "$0")/../.." && pwd); T=${TMPDIR:-/tmp}/hkr$N; mkdir -p $T; cd $E
D=$(python3 -c "import json;print(json.load(open('films/hk_ep$N'+'_timing.json'))['duration']+0.1)")
A=$(python3 -c "print(round($D/3,2))"); B=$(python3 -c "print(round(2*$D/3,2))")
python3 capture.py "films/hk.html?ep=$N" $T/p0.mp4 0 $A 30 1080 1920 > $T/p0.log 2>&1 &
python3 capture.py "films/hk.html?ep=$N" $T/p1.mp4 $A $B 30 1080 1920 > $T/p1.log 2>&1 &
python3 capture.py "films/hk.html?ep=$N" $T/p2.mp4 $B $D 30 1080 1920 > $T/p2.log 2>&1 &
wait; printf "file p0.mp4\nfile p1.mp4\nfile p2.mp4\n" > $T/l.txt
ffmpeg -y -loglevel error -f concat -i $T/l.txt -i ink/hk/hk_ep${N}_mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart ../videos/$OUT.mp4
ffprobe -v error -show_entries format=duration,size -of csv=p=0 ../videos/$OUT.mp4
