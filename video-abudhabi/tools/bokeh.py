"""Máscara do 'modo cinema' (sujeito nítido, fundo desfocado) para os quadros w listados em build/bokeh.json
({chave: x do sujeito na fonte, 0..1}). Grava assets/masks/b_<chave>.png com borda suave. Pula as que já existem."""
import json, sys
from pathlib import Path
import numpy as np, cv2
HERE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HERE / "tools"))
from det import Det
OUT = HERE / "assets/masks"; OUT.mkdir(parents=True, exist_ok=True)
need = json.loads((HERE / "build/bokeh.json").read_text())
det = Det(); prev = {}
for key in sorted(need, key=lambda k: (need[k], k)):
    dst = OUT / f"b_{key}.png"
    if dst.exists(): continue
    f = cv2.imread(str(HERE / f"assets/frames/f_{key}.jpg"))
    if f is None: continue
    H, W = f.shape[:2]; tx = float(need[key])
    ps = [d for d in det(f, 0.2) if d["cls"] == "person"]
    m = np.zeros((H, W), np.float32)
    if ps:
        def score(d):
            b = d["box"]; cx = (b[0] + b[2]) / 2 / W; area = (b[2] - b[0]) * (b[3] - b[1]) / (W * H)
            return np.exp(-((cx - tx) / 0.12) ** 2) * (0.3 + area)
        d = max(ps, key=score); m = (d["mask"] > 0.5).astype(np.float32)
    m = cv2.dilate(m, np.ones((15, 15), np.uint8)); m = cv2.GaussianBlur(m, (0, 0), 9)
    a8 = (np.clip(m, 0, 1) * 255).astype(np.uint8)
    small = cv2.resize(np.dstack([np.full_like(a8, 255)] * 3 + [a8]), (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(dst), small)
print("bokeh:", len(need), "máscaras")
