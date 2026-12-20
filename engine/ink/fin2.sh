# fin.sh DIR PREFIX MUSICDB VIDEO
set -e; cd /home/claude/shorts-media/engine/ink/$1; P=$2
ffmpeg -y -loglevel error -i ${P}_raw.wav -af "highpass=f=60,lowpass=f=9000,equalizer=f=140:t=q:w=1:g=3,equalizer=f=4500:t=q:w=1.5:g=-3,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=3,aecho=0.85:0.5:45|90:0.18|0.10,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000" ${P}_voice.wav
ffmpeg -y -loglevel error -i ${P}_voice.wav -i ${P}_sfx.wav -i ${P}_music.wav -filter_complex "[0:a]asplit=2[v][k];[1:a]volume=0.5[s];[2:a]volume=$3dB[m0];[m0][k]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95[a]" -map "[a]" -c:a pcm_s16le ${P}_mix.wav
V=/home/claude/shorts-media/videos/$4
ffmpeg -y -loglevel error -i $V -i ${P}_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart /tmp/rv_$4
mv /tmp/rv_$4 $V; ffprobe -v error -show_entries format=duration -of csv=p=0 $V
