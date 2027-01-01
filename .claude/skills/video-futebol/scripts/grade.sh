#!/usr/bin/env bash
# Tratamento de imagem no estilo da referência: pretos esmagados, contraste alto,
# saturação contida, brilho suave nas luzes, vinheta e granulação fina.
# Uso: grade.sh entrada.mp4 saida.mp4 [padrao|dor|gloria|arquivo]
#   padrao  : visual base da referência (escuro, contrastado, levemente frio nas sombras)
#   dor     : mais frio e dessaturado (derrota, infância difícil, perda)
#   gloria  : mais quente e vivo (título, gol decisivo, conquista)
#   arquivo : para fotos/vídeos antigos de baixa qualidade (mais limpeza e nitidez)
set -euo pipefail
IN="$1"; OUT="$2"; P="${3:-padrao}"
case "$P" in
  padrao)  CB="colorbalance=rs=-0.03:bs=0.04:rh=0.03:bh=-0.02"; SAT=0.9; CON=1.08; BR=0.025 ;;
  dor)     CB="colorbalance=rs=-0.06:bs=0.08:rm=-0.03:bm=0.04"; SAT=0.72; CON=1.07; BR=0.01 ;;
  gloria)  CB="colorbalance=rs=0.02:bs=-0.03:rh=0.07:gh=0.03:bh=-0.06"; SAT=1.06; CON=1.1; BR=0.03 ;;
  arquivo) CB="colorbalance=rs=0.02:bh=-0.03"; SAT=0.95; CON=1.05; BR=0.02 ;;
  *) echo "preset desconhecido: $P"; exit 1 ;;
esac
DEN="hqdn3d=1.5:1.5:6:6"; [ "$P" = "arquivo" ] && DEN="hqdn3d=3:3:8:8"
ffmpeg -v error -y -i "$IN" -filter_complex "
[0:v]scale=1080:1920:flags=lanczos,fps=30,format=yuv420p,$DEN,
eq=contrast=$CON:brightness=$BR:saturation=$SAT,
curves=all='0/0 0.07/0.03 0.5/0.52 0.9/0.93 1/0.98',
$CB,format=gbrp,
split[b][g];[g]gblur=sigma=18,curves=all='0/0 0.6/0.1 1/0.8'[gl];[b][gl]blend=all_mode=screen:all_opacity=0.35,format=yuv420p,
unsharp=5:5:0.45,
vignette=angle=PI/7,
noise=alls=5:allf=t,format=yuv420p[v]" \
  -map "[v]" -map 0:a? -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p -c:a copy "$OUT"
