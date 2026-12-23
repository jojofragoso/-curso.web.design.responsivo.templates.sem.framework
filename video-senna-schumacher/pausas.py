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
BAR = 4 * 0.486                       # compasso da música (123,5 BPM): pausas em compassos inteiros
# (pausa antes da palavra de índice w, duração, tipo) — tipo "musica": a música sobe cheia; "silencio": tudo some
PAUSAS = [
    (19, 2 * BAR, "musica"),          # depois do gancho (como no vídeo de referência)
    (59, 1 * BAR, "musica"),          # "...eram iguais."
    (192, 2 * BAR, "musica"),         # "O rei contra o herdeiro."
    (235, 2.6, "silencio"),           # "...Para sempre." (Ímola: silêncio respeitoso, tela preta)
    (279, 2 * BAR, "musica"),         # "...desabou na frente do mundo inteiro." (o choro)
    (294, 1 * BAR, "musica"),         # "...o único rival que importava."
]

orig = json.loads((HERE / "timing_orig.json").read_text())
W = orig["words"]
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(HERE / "assets/narracao.mp3"), "-ac", "1", "-ar", str(SR),
                      "-f", "s16le", "-"], capture_output=True, check=True).stdout
voz = np.frombuffer(raw, "<i2")

partes, a, desl, info = [], 0, 0.0, []
for w, d, tipo in PAUSAS:
    corte = (W[w - 1]["e"] + W[w]["s"]) / 2           # no meio do respiro entre as duas palavras
    i = int(corte * SR)
    partes += [voz[a:i], np.zeros(int(d * SR), "<i2")]
    info.append({"t": round(corte + desl, 3), "dur": round(d, 3), "tipo": tipo, "w": w})
    desl += d; a = i
partes.append(voz[a:])
with wave.open(str(HERE / "assets/narracao_pausas.wav"), "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(np.concatenate(partes).tobytes())

novo = []
for i, x in enumerate(W):
    s = sum(d for w, d, _ in PAUSAS if i >= w)
    novo.append({**x, "s": round(x["s"] + s, 3), "e": round(x["e"] + s, 3)})
out = {**orig, "words": novo, "duration": round(orig["duration"] + desl, 3)}
(HERE / "timing.json").write_text(json.dumps(out, ensure_ascii=False))
(HERE / "timing.js").write_text("window.TIMING=" + json.dumps(out, ensure_ascii=False) + ";")
(HERE / "build").mkdir(exist_ok=True)
(HERE / "build/pausas.json").write_text(json.dumps(info))
print(f"{len(PAUSAS)} pausas, +{desl:.1f}s; duração nova {out['duration']:.1f}s")
for p in info: print(f"  pausa {p['tipo']:8s} em {p['t']:6.1f}s por {p['dur']:.1f}s (antes de '{W[p['w']]['w']}')")
