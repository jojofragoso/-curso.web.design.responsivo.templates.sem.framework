"""Troca a máscara YOLO das fotos de pôster por um recorte limpo (BiRefNet via rembg, borda refinada).
Uso: python3 tools/mascara_limpa.py nome1 nome2 ...   (fotos já preparadas por photos.py em assets/fotos/hd/)
Grava assets/fotos/hd/<nome>_m.png e atualiza a caixa do recorte em photos.js. Uma foto por vez (pouca memória)."""
import sys, json, re
from pathlib import Path
import numpy as np, cv2
from PIL import Image
from rembg import remove, new_session
HERE = Path(__file__).resolve().parent.parent
HD = HERE / "assets/fotos/hd"
info = json.loads(re.sub(r"^window.PHOTOS=|;$", "", (HERE / "photos.js").read_text().strip()))
sess = new_session("birefnet-general")
for name in sys.argv[1:]:
    keep_x = None
    if ":" in name: name, kx = name.split(":"); keep_x = [float(v) for v in kx.split("-")]   # faixa horizontal a manter (0..1)
    img = Image.open(HD / f"{name}.jpg").convert("RGB")
    small = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)
    m = np.array(remove(small, session=sess, only_mask=True, post_process_mask=False)).astype(np.float32) / 255
    m = cv2.resize(m, img.size, interpolation=cv2.INTER_CUBIC)
    if keep_x: W = m.shape[1]; m[:, : int(keep_x[0] * W)] = 0; m[:, int(keep_x[1] * W):] = 0
    hard = (m > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(hard, 8)
    if n > 1:
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); a = st[big, cv2.CC_STAT_AREA]
        ok = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 0.03 * a])
        ok = cv2.dilate(ok.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
        m = m * ok
    m = cv2.erode(m, np.ones((3, 3), np.uint8), 1); m = cv2.GaussianBlur(m, (3, 3), 0.8)
    m[m < 0.04] = 0; m[m > 0.96] = 1
    a8 = (m * 255).astype(np.uint8)
    cv2.imwrite(str(HD / f"{name}_m.png"), np.dstack([np.full_like(a8, 255)] * 3 + [a8]))
    ys, xs = np.nonzero(a8 > 128); H, W = a8.shape
    info.setdefault(name, {})["box"] = [float(xs.min() / W), float(ys.min() / H), float(xs.max() / W), float(ys.max() / H)]
    # conferência: recorte sobre vermelho e branco
    rgb = np.array(img).astype(np.float32); al = m[..., None]
    tiles = [(rgb * al + np.array(bg) * (1 - al)).astype(np.uint8) for bg in [(216, 38, 28), (241, 240, 236)]]
    sheet = np.hstack([cv2.resize(t, (int(W * 700 / H), 700)) for t in tiles])
    Image.fromarray(sheet).save(f"/tmp/claude-0/s/694025052893/scratchpad/recorte/{name}_check.jpg", quality=88)
    print("ok", name, info[name]["box"]); del m
(HERE / "photos.js").write_text("window.PHOTOS=" + json.dumps(info) + ";")
