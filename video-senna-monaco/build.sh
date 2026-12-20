#!/usr/bin/env bash
# Gera o vídeo completo. Coloque antes (opcional) em assets/:
#   narracao.mp3  -> a narração (define o tempo de tudo)
#   fonte.mov     -> a filmagem (horizontal; as cenas apontam os segundos dela)
#   filmagem.mp4  -> só o áudio de motor de fundo
# Sem esses arquivos, sai uma prévia com tempo estimado e cartões provisórios.
set -euo pipefail
cd "$(dirname "$0")"

if [ -f assets/narracao.mp3 ]; then
  python3 align.py assets/narracao.mp3
else
  python3 align.py
fi

# filmagem: assets/fonte.mov (horizontal). Extrai só os quadros que as cenas usam, já na vertical.
node render.mjs --needs
python3 frames.py assets/fonte.mov

node render.mjs build/video_sem_audio.mp4 --workers "${WORKERS:-4}"
python3 sfx.py build/video_sem_audio.mp4 build/senna_monaco.mp4
