"""Extrai da fonte horizontal só os quadros pedidos (build/needs.json), já na vertical 9:16.
Chave de cada quadro: <n>_<modo><cx>  (n = instante n/30 s da fonte; cx = centro sugerido 0..100)
  modo x: recorte fixo em cx
  modo p / c / a: enquadramento automático seguindo pessoa / carro / qualquer um (YOLOv8-seg),
                  suavizado dentro de cada plano; grava também a máscara do objeto (recorte de silhueta)
                  e a caixa dele (build/tracks.js) para os gráficos que acompanham o objeto.
Saída: assets/frames/f_<chave>.jpg (1216x2160, lanczos + nitidez) e assets/masks/m_<chave>.png."""
import json, subprocess, sys
from pathlib import Path
import numpy as np, cv2
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "tools"))
src = sys.argv[1] if len(sys.argv) > 1 else str(HERE / "assets/fonte.mov")
OUT = HERE / "assets/frames"; MASK = HERE / "assets/masks"
OUT.mkdir(parents=True, exist_ok=True); MASK.mkdir(parents=True, exist_ok=True)
SW, SH = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                                   "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip().split(","))
LETTERBOX = []       # trechos da fonte com faixas pretas: (de s, até s, y0, y1)
def geom(n):
    t = n / 30
    for a, b, y0, y1 in LETTERBOX:
        if a <= t < b: return y0, y1, round((y1 - y0) * 9 / 16 / 2) * 2
    return 0, SH, round(SH * 9 / 16 / 2) * 2
CW = geom(10**9)[2]
OW, OH = 1216, 2160
STEP = 3                                  # detecção YOLO a cada 3 quadros (suavizado depois)
TRK = HERE / "build/tracks.json"
tracks = json.loads(TRK.read_text()) if TRK.exists() else {}

def read_run(a, b, src=src):
    W_, H_ = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                                      "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip().split(","))
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-ss", f"{a / 30:.4f}", "-i", src, "-frames:v", str(b - a + 1),
                          "-vf", "fps=30", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
    fr = []
    while True:
        buf = p.stdout.read(W_ * H_ * 3)
        if len(buf) < W_ * H_ * 3: break
        fr.append(np.frombuffer(buf, np.uint8).reshape(H_, W_, 3))
    p.wait(); return fr

def finish(img, x, n):
    y0, y1, cw = geom(n)
    c = img[y0:y1, x:x + cw]
    c = cv2.resize(c, (OW, OH), interpolation=cv2.INTER_LANCZOS4)
    bl = cv2.GaussianBlur(c, (0, 0), 1.6)
    return cv2.addWeighted(c, 1.45, bl, -0.45, 0)

# outras fontes: chave "<arquivo>-<n>_<modo><cx>" (assets/<arquivo>.mp4) com a faixa útil (y0, y1)
EXTRA = {"costas": (0, 524)}
need = {}
for k in json.load(open(HERE / "build/needs.json")):
    n, rest = k.split("_"); need.setdefault(rest, set()).add(n)
det = None
for rest, allns in need.items():
  for fileid in sorted({n.split("-")[0] if "-" in n else "" for n in allns}):
      ns = sorted(int(n.split("-")[-1]) for n in allns if (n.split("-")[0] if "-" in n else "") == fileid)
      pre = f"{fileid}-" if fileid else ""
      mode, hint = rest[0], int(rest[1:]) / 100
      ns = [n for n in ns if not (OUT / f"f_{pre}{n}_{rest}.jpg").exists()
            or (mode == "w" and not fileid and f"wx_{n}_{rest}" not in tracks)]
      runs, a, b = [], None, None
      for n in ns:
          if a is None: a = b = n
          elif n <= b + 3: b = n
          else: runs.append((a, b)); a = b = n
      if a is not None: runs.append((a, b))
      for a, b in runs:
          frames = read_run(a, b, str(HERE / f"assets/{fileid}.mp4") if fileid else src)
          if mode == "w":                 # imagem inteira (o motor põe a cópia desfocada nas bordas)
              if not fileid:              # posição do carro (para o motor manter o carro no centro)
                  if det is None:
                      from det import Det; det = Det()
                  cx, ref = [], 0.5
                  for fi, f in enumerate(frames):
                      if fi % STEP and fi != len(frames) - 1: cx.append(ref); continue      # detecção a cada STEP quadros
                      cs = [d for d in det(f, 0.12) if d["cls"] == "car"]
                      if cs:
                          b_ = max(cs, key=lambda d: d["score"] * np.sqrt((d["box"][2] - d["box"][0]) * (d["box"][3] - d["box"][1]))
                                   * np.exp(-((((d["box"][0] + d["box"][2]) / 2 / SW) - ref) / 0.3) ** 2))["box"]
                          ref = (b_[0] + b_[2]) / 2 / SW
                      cx.append(ref)
                  k = np.exp(-0.5 * (np.arange(-36, 37) / 14.0) ** 2); k /= k.sum()     # câmera suave
                  sm = np.convolve(np.pad(np.array(cx), 36, mode="edge"), k, mode="same")[36:-36]
                  for i in range(len(frames)): tracks[f"wx_{a + i}_{rest}"] = round(float(sm[i]), 4)
              for i, f in enumerate(frames):
                  y0, y1 = EXTRA[fileid] if fileid else geom(a + i)[:2]
                  c = f[y0:y1]; c = cv2.resize(c, (1920, round(1920 * c.shape[0] / c.shape[1])), interpolation=cv2.INTER_LANCZOS4)
                  bl = cv2.GaussianBlur(c, (0, 0), 1.6); c = cv2.addWeighted(c, 1.35, bl, -0.35, 0)
                  cv2.imwrite(str(OUT / f"f_{pre}{a + i}_{rest}.jpg"), c, [cv2.IMWRITE_JPEG_QUALITY, 95])
              print(f"{rest} {a}-{b}: {len(frames)} quadros (inteiro)", flush=True)
              TRK.write_text(json.dumps(tracks))
              continue
          if mode == "x":
              for i, f in enumerate(frames):
                  cw = geom(a + i)[2]; x = int(min(max(0, hint * SW - cw / 2), SW - cw))
                  cv2.imwrite(str(OUT / f"f_{pre}{a + i}_{rest}.jpg"), finish(f, x, a + i), [cv2.IMWRITE_JPEG_QUALITY, 96])
              continue
          if det is None:
              from det import Det; det = Det()
          want = {"p": {"person"}, "c": {"car"}, "a": {"person", "car"}}[mode]
          # 1) detecção + escolha do objeto, com continuidade e reinício a cada corte de plano
          cxs, picks, shot, sid, prev_g, ref = [], [], [], 0, None, hint
          last = None
          for fi, f in enumerate(frames):
              g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (64, 36)).astype(np.float32)
              if prev_g is not None and np.abs(g - prev_g).mean() > 28: sid += 1; ref = hint
              prev_g = g
              newshot = len(shot) and sid != shot[-1]
              if fi % STEP and fi != len(frames) - 1 and not newshot and last is not None:
                  cxs.append(cxs[-1]); picks.append(picks[-1]); shot.append(sid); continue
              cand = [d for d in det(f, 0.15) if d["cls"] in want]; last = fi
              best, bs = None, 0
              for d in cand:
                  x0, y0, x1, y1 = d["box"]; area = (x1 - x0) * (y1 - y0) / (SW * SH)
                  c = (x0 + x1) / 2 / SW
                  s = d["score"] * np.sqrt(area) * np.exp(-((c - ref) / 0.22) ** 2)
                  if s > bs: best, bs = d, s
              if best is not None:
                  x0, y0, x1, y1 = best["box"]
                  c = (x0 + x1) / 2 / SW
                  if best["cls"] == "person" and (y1 - y0) > 0.5 * SH:      # pessoa grande: centra o rosto/tronco superior
                      m = best["mask"][: int(y0 + (y1 - y0) * 0.45)]
                      cols = m.sum(0)
                      if cols.sum() > 0: c = float((cols * np.arange(SW)).sum() / cols.sum()) / SW
                  ref = c
              cxs.append(ref if best is None else c); picks.append(best); shot.append(sid)
          # 2) suavização dentro de cada plano
          cxs, shot = np.array(cxs), np.array(shot); sm = cxs.copy()
          for s_ in set(shot.tolist()):
              idx = np.nonzero(shot == s_)[0]; v = cxs[idx]
              k = np.exp(-0.5 * (np.arange(-15, 16) / 6.0) ** 2); k /= k.sum()
              vp = np.pad(v, 15, mode="edge"); sm[idx] = np.convolve(vp, k, mode="same")[15:-15]
          # 3) recorte, máscara e caixa
          for i, f in enumerate(frames):
              key = f"{pre}{a + i}_{rest}"
              y0, y1, cw = geom(a + i)
              x = int(min(max(0, sm[i] * SW - cw / 2), SW - cw))
              cv2.imwrite(str(OUT / f"f_{key}.jpg"), finish(f, x, a + i), [cv2.IMWRITE_JPEG_QUALITY, 96])
              d = picks[i]
              if d is not None:
                  m = cv2.GaussianBlur(d["mask"][y0:y1, x:x + cw].astype(np.float32), (0, 0), 2.0)
                  m = (np.clip((m - 0.35) / 0.3, 0, 1) * 255).astype(np.uint8)
                  rgba = np.dstack([np.full_like(m, 255)] * 3 + [m])
                  cv2.imwrite(str(MASK / f"m_{key}.png"), cv2.resize(rgba, (608, 1080), interpolation=cv2.INTER_AREA))
                  x0, y0, x1, y1 = d["box"]
                  bx0, by0, bx1, by1 = d["box"]
                  tracks[key] = [round(max(0, (bx0 - x) / cw), 4), round(max(0, (by0 - y0) / (y1 - y0)), 4), round(min(1, (bx1 - x) / cw), 4), round(min(1, (by1 - y0) / (y1 - y0)), 4)]
          print(f"{rest} {a}-{b}: {len(frames)} quadros", flush=True)
          TRK.write_text(json.dumps(tracks))
(HERE / "tracks.js").write_text("window.TRACKS=" + json.dumps(tracks) + ";")
print("pronto")
