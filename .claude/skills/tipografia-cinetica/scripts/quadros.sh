#!/bin/bash
# Extrai os quadros do orador em P&B para pasta/frames/%05d.jpg (30 fps).
# uso: quadros.sh video.mp4 pasta_projeto [crop=W:H:X:Y]   (use o crop para tirar tarjas/legendas do vídeo original)
V="$1";O="$2";CR=${3:+crop=$3,};mkdir -p "$O/frames"
ffmpeg -y -loglevel error -i "$V" -vf "${CR}fps=30,format=gray" -q:v 3 "$O/frames/%05d.jpg"
n=$(ls "$O/frames" | wc -l);echo "window.NFRAMES=$n;window.FPS_SRC=30;" > "$O/quadros.js";echo "$n quadros"
