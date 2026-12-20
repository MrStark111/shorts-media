#!/bin/bash
# usage: ZL_final.sh (depuis engine/ink/sm) : voix traitee + mix + concat /tmp/zl_out/p0.mp4 p1.mp4 -> videos/roblox_24_zero_lies.mp4
set -e
cd "$(dirname "$0")"
ffmpeg -y -loglevel error -i ZL_raw.wav -af "highpass=f=70,equalizer=f=220:t=q:w=1:g=2,equalizer=f=3800:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=3,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000" ZL_voice.wav
ffmpeg -y -loglevel error -i ZL_voice.wav -i ZL_sfx.wav -i ZL_music.wav -filter_complex "[0:a]asplit=2[v][k];[1:a]volume=0.5[s];[2:a]volume=-24dB[m0];[m0][k]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95[a]" -map "[a]" -c:a pcm_s16le ZL_mix.wav
printf "file '/tmp/zl_out/p0.mp4'\nfile '/tmp/zl_out/p1.mp4'\n" > /tmp/zl_out/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i /tmp/zl_out/list.txt -c copy /tmp/zl_out/video.mp4
ffmpeg -y -loglevel error -i /tmp/zl_out/video.mp4 -i ZL_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart ../../../videos/roblox_24_zero_lies.mp4
