#!/usr/bin/env python3
"""Alinha o texto da narração ao áudio e gera os cartões de legenda (2 a 5 palavras) com tempos.

Não precisa de reconhecimento de voz: usa as pausas do áudio (silencedetect) e distribui
as palavras de cada trecho falado pelo tamanho delas. Funciona bem para narração limpa
(TTS ou gravação sem música).

Uso:
  python3 alinhar.py narracao.mp3 roteiro.txt falas.json [--max-palavras 4]

Saída falas.json: {"falas": [{"t0":..,"t1":..,"texto":".."}], "frases": [...], "duracao": ..}
"""
import argparse
import json
import re
import subprocess


def pausas(audio, ruido="-35dB", dur=0.18):
    err = subprocess.run(["ffmpeg", "-v", "info", "-i", audio, "-af", f"silencedetect=noise={ruido}:d={dur}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio], capture_output=True, text=True).stdout)
    return list(zip(st, en)), d


def peso(t):
    return max(1, len(re.sub(r"[^\wÀ-ú]", "", t)))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("audio"); ap.add_argument("roteiro"); ap.add_argument("saida")
    ap.add_argument("--max-palavras", type=int, default=4)
    a = ap.parse_args()
    texto = re.sub(r"\s+", " ", open(a.roteiro, encoding="utf-8").read()).strip()
    frases = [f.strip() for f in re.split(r"(?<=[.?!…])\s+", texto) if f.strip()]
    sil, dur = pausas(a.audio)
    sil = [(s, e) for s, e in sil if s > 0.15]
    if not sil or sil[-1][1] < dur - 0.05:
        sil.append((dur, dur))
    inicio = 0.0
    r0 = subprocess.run(["ffmpeg", "-v", "info", "-i", a.audio, "-af", "silencedetect=noise=-35dB:d=0.05", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"silence_start: 0(?:\.0+)?\n.*?silence_end: ([\d.]+)", r0, re.S)
    if m: inicio = float(m.group(1))
    L = [peso(f) for f in frases]
    fala_total = dur - sum(e - s for s, e in sil) - inicio
    r = fala_total / sum(L)
    N, S = len(frases), len(sil)
    ini = [inicio] + [e for s, e in sil]; fim = [s for s, e in sil]
    INF = 1e18
    best = [[INF] * (S + 1) for _ in range(N + 1)]; prev = [[None] * (S + 1) for _ in range(N + 1)]; best[0][0] = 0
    for i in range(1, N + 1):
        exp = L[i - 1] * r
        for j in range(1, S + 1):
            for jp in range(max(0, j - 10), j):
                if best[i - 1][jp] >= INF: continue
                d = fim[j - 1] - ini[jp]
                if d <= 0: continue
                dentro = sum(sil[q][1] - sil[q][0] for q in range(jp, j - 1))
                c = ((d - dentro) - exp) ** 2 / (exp + 1) - 1.2 * (sil[j - 1][1] - sil[j - 1][0])
                if best[i - 1][jp] + c < best[i][j]: best[i][j] = best[i - 1][jp] + c; prev[i][j] = jp
    j = S; tempos = []
    for i in range(N, 0, -1):
        jp = prev[i][j]; tempos.append((ini[jp], fim[j - 1], jp, j)); j = jp
    tempos.reverse()
    falas, lista_frases = [], []
    for f, (t0, t1, jp, j) in zip(frases, tempos):
        lista_frases.append({"t0": round(t0, 2), "t1": round(t1, 2), "texto": f})
        # trechos falados dentro da frase (entre pausas internas)
        trechos = [(ini[q], fim[q]) for q in range(jp, j)]
        palavras = f.split()
        # quebra em cartões de até N palavras, preferindo quebrar depois de vírgula
        # não termina cartão em artigo/preposição ("e um dia o" -> "e um dia" | "o mundo...")
        LIGA = {"o", "a", "os", "as", "um", "uma", "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas",
                "que", "e", "pra", "pro", "por", "pelo", "pela", "com", "se", "ao", "à", "el", "la", "los", "las", "del", "y"}
        cartoes, atual = [], []
        for w in palavras:
            atual.append(w)
            if w.endswith((",", ";", ":")):
                cartoes.append(atual); atual = []
            elif len(atual) >= a.max_palavras:
                if atual[-1].lower() in LIGA and len(atual) > 1:
                    cartoes.append(atual[:-1]); atual = [atual[-1]]
                else:
                    cartoes.append(atual); atual = []
        if atual:
            if cartoes and len(atual) == 1 and len(cartoes[-1]) < a.max_palavras + 1: cartoes[-1] += atual
            else: cartoes.append(atual)
        # distribui os cartões no tempo falado (ignorando as pausas internas)
        falado = sum(b - a_ for a_, b in trechos); pesos = [sum(peso(w) for w in c) for c in cartoes]; tot = sum(pesos)
        acc = 0.0
        def em(x):
            for a_, b in trechos:
                if x <= b - a_: return a_ + x
                x -= b - a_
            return trechos[-1][1]
        for c, p in zip(cartoes, pesos):
            s0 = em(acc); acc += falado * p / tot; s1 = em(acc)
            falas.append({"t0": round(s0, 2), "t1": round(max(s1, s0 + 0.25), 2), "texto": " ".join(c)})
    json.dump({"falas": falas, "frases": lista_frases, "duracao": round(dur, 2)}, open(a.saida, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(frases)} frases, {len(falas)} cartões de legenda, {dur:.1f}s")


if __name__ == "__main__":
    main()
