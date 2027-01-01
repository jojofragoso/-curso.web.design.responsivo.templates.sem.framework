#!/usr/bin/env python3
"""Gera a legenda .ass no estilo do vídeo de referência.

Uso:
  python3 legenda.py entrada.json saida.ass

entrada.json:
{
  "titulo": {"t0": 5.1, "t1": 10.1, "nome": "RONALDO", "subtitulo": "EXEMPLO PARA O MUNDO"},   (opcional)
  "falas": [ {"t0": 0.0, "t1": 1.6, "texto": "Para ser o ditador"}, ... ]
}

Estilo medido na referência (576x1024, convertido para 1080x1920):
- legenda: Inter Display SemiBold, ~80 px (peso semibold + negrito sintético), branca, sem contorno, sombra suave,
  espaçamento entre letras apertado, centro exato da tela (y = 960),
  2 a 5 palavras por cartão, troca seca (fade de 60 ms), sem destaque de palavra;
- cartão de título: nome em Anton gigante (~330 px, largura 116%) + subtítulo manuscrito
  (Permanent Marker) logo abaixo, os dois brancos, no centro da tela.
"""
import json
import sys


def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


HEADER = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Fala,Inter Display SemiBold,80,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,-1,0,0,0,100,100,-7.5,0,1,0,2.6,5,60,60,0,1
Style: Titulo,Anton,330,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,116,86,0,0,1,0,3,5,20,20,0,1
Style: Subtitulo,Permanent Marker,90,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,94,112,-9,0,1,0,2.5,5,20,20,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def main(src, dst):
    d = json.load(open(src, encoding="utf-8"))
    out = [HEADER]
    tit = d.get("titulo")
    if tit:
        # o nome ocupa a largura: nomes longos diminuem a fonte para caber (RONALDO = tamanho cheio)
        fs = round(330 * min(1.0, 8.8 / max(1, len(tit["nome"]))))
        ty = round(960 - fs * 0.17); sy = round(ty + fs * 0.47)
        out.append(f"Dialogue: 1,{ts(tit['t0'])},{ts(tit['t1'])},Titulo,,0,0,0,,{{\\pos(540,{ty})\\fs{fs}\\fad(120,200)}}{tit['nome']}\n")
        if tit.get("subtitulo"):
            out.append(f"Dialogue: 1,{ts(tit['t0'])},{ts(tit['t1'])},Subtitulo,,0,0,0,,{{\\pos(540,{sy})\\fs{round(90 * max(0.72, fs / 330))}\\fax-0.18\\frz1.5\\fad(120,200)}}{tit['subtitulo']}\n")
    for f in d.get("falas", []):
        # a fala não aparece por cima do cartão de título
        if tit and f["t0"] < tit["t1"] and f["t1"] > tit["t0"]:
            continue
        out.append(f"Dialogue: 0,{ts(f['t0'])},{ts(f['t1'])},Fala,,0,0,0,,{{\\pos(540,960)\\fsp-3\\fscx96\\blur0.6\\fad(60,60)}}{f['texto']}\n")
    open(dst, "w", encoding="utf-8").write("".join(out))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
