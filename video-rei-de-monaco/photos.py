"""Prepara as fotos de assets/fotos/: cópia ampliada (altura mínima 2160, lanczos + nitidez) em assets/fotos/hd/
e máscara do recorte (pessoas; nas fotos de carro, carro + piloto) em assets/fotos/hd/<nome>_m.png."""
import sys, json
from pathlib import Path
import numpy as np, cv2
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "tools"))
from det import Det
SRC = HERE / "assets/fotos"; OUT = SRC / "hd"; OUT.mkdir(exist_ok=True)
CARRO = {"monaco_carro", "senna_1993"}
det = Det(); info = {}
for p in sorted(SRC.glob("*.jpg")):
    img = cv2.imread(str(p)); h, w = img.shape[:2]
    k = max(1.0, 2160 / h)
    if k > 1:
        img = cv2.resize(img, (round(w * k), round(h * k)), interpolation=cv2.INTER_LANCZOS4)
        bl = cv2.GaussianBlur(img, (0, 0), 1.4); img = cv2.addWeighted(img, 1.4, bl, -0.4, 0)
    H, W = img.shape[:2]
    ds = det(img, 0.35)
    keep = [d for d in ds if d["cls"] == "person" and (d["box"][3] - d["box"][1]) > 0.25 * H]
    if p.stem in CARRO: keep += [d for d in ds if d["cls"] == "car"]
    m = np.zeros((H, W), np.float32)
    for d in keep: m = np.maximum(m, d["mask"])
    m = cv2.GaussianBlur(m, (0, 0), 2.0); m = (np.clip((m - 0.35) / 0.3, 0, 1) * 255).astype(np.uint8)
    cv2.imwrite(str(OUT / f"{p.stem}.jpg"), img, [cv2.IMWRITE_JPEG_QUALITY, 95])
    cv2.imwrite(str(OUT / f"{p.stem}_m.png"), np.dstack([np.full_like(m, 255)] * 3 + [m]))
    ys, xs = np.nonzero(m > 128)
    box = [float(xs.min() / W), float(ys.min() / H), float(xs.max() / W), float(ys.max() / H)] if len(xs) else None
    info[p.stem] = {"w": W, "h": H, "box": box}
    print(p.stem, W, H, len(keep), box)
(HERE / "photos.js").write_text("window.PHOTOS=" + json.dumps(info) + ";")
