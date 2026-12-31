"""Acha as vinhetas/transições da transmissão (logo F1 passando, wipes) em cada fonte: trechos em que a imagem
muda muito vários quadros seguidos (um corte seco muda em 1 quadro só). Grava build/banidos.json {id: [[a,b],...]}."""
import json, subprocess, sys, re, numpy as np
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent
src = (HERE / "scenes.js").read_text()
FILES = json.loads(re.search(r"window\.FILES = (\{.*?\n\});", src, re.S).group(1))
FPS = 25; W, H = 64, 36
out = {}
for k, f in FILES.items():
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(HERE / f["path"]), "-vf", f"fps={FPS},scale={W}:{H},format=gray",
                          "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    d = np.abs(np.diff(x, axis=0)).mean((1, 2))
    hi = d > max(9.0, np.percentile(d, 90))
    bad = []; i = 0
    while i < len(hi):
        if hi[i]:
            j = i
            while j + 1 < len(hi) and (hi[j + 1] or (j + 2 < len(hi) and hi[j + 2])): j += 1
            if j - i >= 3: bad.append([round(i / FPS - 0.25, 2), round((j + 1) / FPS + 0.25, 2)])
            i = j + 1
        else: i += 1
    # cortes secos dentro da fonte (1 quadro de mudança grande): marcados como trecho mínimo, para nenhum
    # segmento do vídeo atravessar um corte da fonte ("tremida"/troca de imagem do nada)
    for i in np.where(d > max(18.0, np.percentile(d, 97)))[0]:
        t = (i + 1) / FPS
        if not any(a <= t <= b for a, b in bad): bad.append([round(t - 0.06, 2), round(t + 0.06, 2)])
    bad.sort()
    out[k] = bad
    print(k, len(bad), bad[:40])
(HERE / "build/banidos.json").write_text(json.dumps(out))
