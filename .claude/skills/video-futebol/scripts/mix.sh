#!/usr/bin/env bash
# Mixagem no padrão da referência: voz na frente, música emocional por baixo com ducking,
# efeitos discretos, saída em -14 LUFS / -1 dBTP.
# Uso: mix.sh narracao.wav musica.mp3 efeitos.wav saida.wav [ganho_musica_db]
#   efeitos.wav pode ser "-" quando não houver efeitos.
#   ganho_musica_db: nível da música antes do ducking (padrão -16 dB).
set -euo pipefail
VOZ="$1"; MUS="$2"; FX="$3"; OUT="$4"; MG="${5:--16}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VOZ")
END=$(python3 -c "print($DUR+2.5)")
FADE=$(python3 -c "print($DUR+0.5)")
if [ "$FX" = "-" ]; then FXIN="-f lavfi -t 1 -i anullsrc=r=48000:cl=stereo"; else FXIN="-i $FX"; fi
ffmpeg -v error -y -i "$VOZ" -i "$MUS" $FXIN -filter_complex "
[0:a]aresample=48000,highpass=f=80,lowpass=f=14000,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,loudnorm=I=-16:TP=-2:LRA=9,asplit=2[voz][chave];
[1:a]aresample=48000,atrim=0:$END,volume=${MG}dB,afade=t=in:d=0.4,afade=t=out:st=$FADE:d=2[m];
[m][chave]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=450:makeup=1[mduck];
[2:a]aresample=48000,volume=-6dB[fx];
[voz][mduck][fx]amix=inputs=3:normalize=0:duration=longest,loudnorm=I=-14:TP=-1:LRA=11[out]" \
  -map "[out]" -ar 48000 -ac 2 "$OUT"
ffmpeg -v info -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
