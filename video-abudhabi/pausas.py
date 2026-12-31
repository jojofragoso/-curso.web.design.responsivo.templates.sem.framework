"""Abre pausas na narração para a música respirar (a "virada"): a voz para, a música entra cheia e a voz volta.
Lê timing_orig.json (alinhamento da narração original) e assets/narracao.mp3; grava:
  - assets/narracao_pausas.wav (a voz com os silêncios inseridos)
  - timing.json / timing.js (tempos deslocados: o vídeo todo segue as pausas)
  - build/pausas.json (onde cada pausa começa no vídeo, duração e tipo, para a trilha em sfx.py)
Uso: python3 pausas.py"""
import json, subprocess, wave
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
SR = 48000
# (pausa antes da palavra w, tipo, arquivo, [(segundo na fonte, duração), ...]) — a voz para e entra o som original:
# o rádio da Red Bull (gancho) e a narração da Band (largada, Pérez segurando o Hamilton, última volta, bandeirada)
RADIO, BAND = "assets/clipes/clip01.mp4", "assets/clipes/corrida_band.mp4"
PAUSAS = [
    (0, "radio", RADIO, [(23.0, 6.3)]),                                   # "Max Verstappen, you are the world champion!"
    (150, "band", BAND, [(5.6, 9.0)]),                                    # "largou bem Hamilton... toma a ponta"
    (197, "band", BAND, [(126.6, 5.2), (189.6, 7.2)]),                    # "Pérez está ajudando demais ao Max..."
    (267, "band", BAND, [(340.1, 6.2), (357.0, 11.2), (416.2, 12.2), (434.2, 7.2)]),   # a última volta e a bandeirada
    (267, "musica", None, [(0, 3.0)]),     # voz e Band param: entra cheia a parte mais forte da música ("Crawlin' back to you")
]
DROP = 185.4   # segundo da música onde começa o refrão forte; cai no início da pausa "musica"
PAUSAS = [(w, sum(d for _, d in segs), tipo, arq, segs) for w, tipo, arq, segs in PAUSAS]
orig = json.loads((HERE / "timing_orig.json").read_text())
W = orig["words"]
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(HERE / "assets/narracao.mp3"), "-ac", "1", "-ar", str(SR),
                      "-f", "s16le", "-"], capture_output=True, check=True).stdout
voz = np.frombuffer(raw, "<i2")

partes, a, desl, info = [], 0, 0.0, []
for P in PAUSAS:
    w, d, tipo = P[:3]
    corte = 0.0 if w == 0 else (W[w - 1]["e"] + W[w]["s"]) / 2           # no meio do respiro entre as duas palavras
    i = int(corte * SR)
    partes += [voz[a:i], np.zeros(int(d * SR), "<i2")]
    info.append({"t": round(corte + desl, 3), "dur": round(d, 3), "tipo": tipo, "w": w, "file": P[3], "segs": P[4]})
    desl += d; a = i
partes.append(voz[a:])
with wave.open(str(HERE / "assets/narracao_pausas.wav"), "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(np.concatenate(partes).tobytes())

novo = []
for i, x in enumerate(W):
    s = sum(P[1] for P in PAUSAS if i >= P[0])
    novo.append({**x, "s": round(x["s"] + s, 3), "e": round(x["e"] + s, 3)})
mt = next(p["t"] for p in info if p["tipo"] == "musica")
out = {**orig, "words": novo, "duration": round(orig["duration"] + desl, 3), "pauses": info, "music_offset": round(DROP - mt, 3)}
(HERE / "timing.json").write_text(json.dumps(out, ensure_ascii=False))
(HERE / "timing.js").write_text("window.TIMING=" + json.dumps(out, ensure_ascii=False) + ";")
(HERE / "build").mkdir(exist_ok=True)
(HERE / "build/pausas.json").write_text(json.dumps(info))
print(f"{len(PAUSAS)} pausas, +{desl:.1f}s; duração nova {out['duration']:.1f}s")
for p in info: print(f"  pausa {p['tipo']:8s} em {p['t']:6.1f}s por {p['dur']:.1f}s (antes de '{W[p['w']]['w']}')")
