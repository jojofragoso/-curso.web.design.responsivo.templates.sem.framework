#!/usr/bin/env bash
# Mixagem no padrão da referência: voz na frente, música emocional por baixo com ducking,
# efeitos discretos, saída em -14 LUFS / -1 dBTP.
# Uso: mix.sh narracao.wav musica.(mp3|wav) efeitos.wav saida.wav [ganho_musica_db]
#   efeitos.wav pode ser "-" quando não houver efeitos.
#   ganho_musica_db: nível da música antes do ducking (padrão -16 dB).
# A automação de volume da música (por exemplo, subir na pausa do título) deve vir pronta no arquivo de música,
# salvo em WAV float (-c:a pcm_f32le) para não estourar. Pausa do título: fator ~4,8x (+13,6 dB) deixa a música
# cerca de 6 dB acima da fala, como na referência.
# A normalização final é LINEAR (ganho fixo + limitador): ela não achata a subida da música na pausa do título.
set -euo pipefail
VOZ="$1"; MUS="$2"; FX="$3"; OUT="$4"; MG="${5:--16}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VOZ")
END=$(python3 -c "print($DUR+2.5)")
FADE=$(python3 -c "print($DUR+0.5)")
TMP=$(mktemp --suffix=.wav)
if [ "$FX" = "-" ]; then FXIN="-f lavfi -t 1 -i anullsrc=r=48000:cl=stereo"; else FXIN="-i $FX"; fi
ffmpeg -v error -y -i "$VOZ" -i "$MUS" $FXIN -filter_complex "
[0:a]aresample=48000,highpass=f=80,lowpass=f=14000,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,loudnorm=I=-16:TP=-2:LRA=9,asplit=2[voz][chave];
[1:a]aresample=48000,atrim=0:$END,volume=${MG}dB,afade=t=in:d=0.4,afade=t=out:st=$FADE:d=2[m];
[m][chave]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=450:makeup=1[mduck];
[2:a]aresample=48000,volume=-6dB[fx];
[voz][mduck][fx]amix=inputs=3:normalize=0:duration=longest[out]" -map "[out]" -ar 48000 -ac 2 -c:a pcm_f32le "$TMP"
I=$(ffmpeg -v info -i "$TMP" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | grep -o "I: *[-0-9.]*" | grep -o "[-0-9.]*$")
GAIN=$(python3 -c "print(round(-14-($I),2))")
ffmpeg -v error -y -i "$TMP" -af "volume=${GAIN}dB,alimiter=limit=0.89:attack=5:release=50:level=false" -ar 48000 -ac 2 "$OUT"
rm -f "$TMP"
ffmpeg -v info -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
