#!/usr/bin/env bash
# Abre a "pausa do título" na narração: corta a narração no ponto indicado e insere silêncio,
# para o cartão de título rodar só com a música em destaque, como nos vídeos de referência.
# Uso: pausa_titulo.sh narracao.(mp3|wav) segundo_do_corte duracao_da_pausa saida.wav
# Ex.: pausa_titulo.sh narracao.mp3 10.62 5.5 narracao_pausa.wav
# Depois: some a duração da pausa a todos os tempos de fala depois do corte (legenda e cortes).
set -euo pipefail
IN="$1"; T="$2"; G="$3"; OUT="$4"
ffmpeg -v error -y -i "$IN" -filter_complex "
[0:a]aresample=48000,asplit=2[a][b];
[a]atrim=0:$T,asetpts=PTS-STARTPTS,afade=t=out:st=$(python3 -c "print(max(0,$T-0.04))"):d=0.04[a1];
[b]atrim=start=$T,asetpts=PTS-STARTPTS[b1];
anullsrc=r=48000:cl=mono,atrim=0:$G[s];
[a1][s][b1]concat=n=3:v=0:a=1[o]" -map "[o]" -ac 1 -ar 48000 "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
