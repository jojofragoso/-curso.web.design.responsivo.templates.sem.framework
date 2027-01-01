#!/usr/bin/env bash
# Transforma uma foto em clipe 9:16 com movimento (Ken Burns), como a referência faz com fotos de infância e arquivo.
# Uso: foto_motion.sh foto.jpg saida.mp4 duracao [in|out|esq|dir]
#   in : aproximação lenta (padrão)   out : afastamento lento
#   esq/dir : panorâmica lateral lenta
set -euo pipefail
IMG="$1"; OUT="$2"; DUR="${3:-2}"; MOV="${4:-in}"
FR=30; N=$(python3 -c "print(int(round($DUR*$FR)))")
case "$MOV" in
  in)  Z="min(1.0+0.12*on/$N,1.12)"; X="iw/2-(iw/zoom/2)"; Y="ih/2-(ih/zoom/2)" ;;
  out) Z="max(1.12-0.12*on/$N,1.0)"; X="iw/2-(iw/zoom/2)"; Y="ih/2-(ih/zoom/2)" ;;
  esq) Z="1.12"; X="(iw-iw/zoom)*(1-on/$N)"; Y="ih/2-(ih/zoom/2)" ;;
  dir) Z="1.12"; X="(iw-iw/zoom)*on/$N"; Y="ih/2-(ih/zoom/2)" ;;
esac
# fundo: a própria foto ampliada e desfocada (preenche o 9:16 sem barras); frente: foto inteira com movimento
ffmpeg -v error -y -loop 1 -i "$IMG" -filter_complex "
[0:v]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,gblur=sigma=40,eq=brightness=-0.12[bg];
[0:v]scale=2160:3840:force_original_aspect_ratio=decrease[fg];
[bg][fg]overlay=(W-w)/2:(H-h)/2,zoompan=z='$Z':x='$X':y='$Y':d=$N:s=1080x1920:fps=$FR,format=yuv420p[v]" \
  -map "[v]" -frames:v "$N" -c:v libx264 -preset medium -crf 16 "$OUT"
