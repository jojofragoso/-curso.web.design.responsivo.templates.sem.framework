#!/usr/bin/env bash
# Gera o vídeo completo. Coloque antes (opcional) em assets/:
#   narracao.mp3  -> a narração (define o tempo de tudo)
#   filmagem.mp4  -> a filmagem de Mônaco (16 s, horizontal)
# Sem esses arquivos, sai uma prévia com tempo estimado e cartões provisórios.
set -euo pipefail
cd "$(dirname "$0")"

if [ -f assets/narracao.mp3 ]; then
  python3 align.py assets/narracao.mp3
else
  python3 align.py
fi

if [ -f assets/filmagem.mp4 ]; then
  rm -rf assets/frames && mkdir -p assets/frames
  ffmpeg -loglevel error -i assets/filmagem.mp4 -vf "fps=30,scale=1080:-2" -q:v 3 assets/frames/f_%05d.jpg
  N=$(ls assets/frames | wc -l)
  echo "window.FOOTAGE={n:$N,fps:30,dur:$(python3 -c "print($N/30)")};" > footage.js
else
  rm -f footage.js
fi

node render.mjs build/video_sem_audio.mp4 --workers "${WORKERS:-4}"
python3 sfx.py build/video_sem_audio.mp4 build/senna_monaco.mp4
