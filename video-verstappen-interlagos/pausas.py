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
BEAT = 60 / 103.3                     # música do Verstappen: 103,3 BPM, primeira batida em 0,32 s
BAR = 4 * BEAT
# (pausa antes da palavra w, duração, tipo[, extra]) — "musica": a voz para e a música abre limpa com o compilado;
# "galvao": a voz para e entra a narração original do Galvão Bueno (extra = segundo do .mov)
PAUSAS = [
    (0, 2.95, "intro"),                # INTERLAGOS: imagem desfocando para nítida, música abafada + estrondo
    (21, 15.4, "galvao", 129.1),      # "...lembrar do Senna." -> Galvão: "lado a lado... show de Max Verstappen"
    (64, 3 * BAR, "orig", 20.4),      # VIRADA da música (seg. 40 da faixa): Max passa o Rosberg por fora, narração em inglês
    (142, 2 * BAR, "musica"),         # "Não acabou."
    (159, 2 * BAR, "musica"),         # compilado antes de "Em quinze voltas"
    (203, 9.4, "galvao", 158.5),      # "os mecânicos eram apaixonados pelo Ayrton Senna..."
]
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
    info.append({"t": round(corte + desl, 3), "dur": round(d, 3), "tipo": tipo, "w": w, "src": P[3] if len(P) > 3 else None})
    desl += d; a = i
partes.append(voz[a:])
with wave.open(str(HERE / "assets/narracao_pausas.wav"), "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(np.concatenate(partes).tobytes())

novo = []
for i, x in enumerate(W):
    s = sum(P[1] for P in PAUSAS if i >= P[0])
    novo.append({**x, "s": round(x["s"] + s, 3), "e": round(x["e"] + s, 3)})
VIRADA = 0.32 + 68 * BEAT                       # o ponto de virada da faixa (~39,8 s)
off = max(0.0, next(p["t"] for p in info if p["tipo"] == "orig") - VIRADA)   # a faixa começa adiantada por off
out = {**orig, "words": novo, "duration": round(orig["duration"] + desl, 3), "pauses": info,
       "beat": {"b0": round((0.32 - off) % BEAT, 4), "dt": BEAT}, "music_offset": round(off, 3)}
(HERE / "timing.json").write_text(json.dumps(out, ensure_ascii=False))
(HERE / "timing.js").write_text("window.TIMING=" + json.dumps(out, ensure_ascii=False) + ";")
(HERE / "build").mkdir(exist_ok=True)
(HERE / "build/pausas.json").write_text(json.dumps(info))
print("música adiantada", round(off, 2), "s");print(f"{len(PAUSAS)} pausas, +{desl:.1f}s; duração nova {out['duration']:.1f}s")
for p in info: print(f"  pausa {p['tipo']:8s} em {p['t']:6.1f}s por {p['dur']:.1f}s (antes de '{W[p['w']]['w']}')")
