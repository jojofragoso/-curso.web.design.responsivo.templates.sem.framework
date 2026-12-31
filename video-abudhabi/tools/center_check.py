"""Confere se o sujeito (piloto/carro) está no centro do vídeo final.
Uso: python3 tools/center_check.py video.mp4   → lista (segundo, posição x) onde o sujeito está a mais de 14% do meio."""
import sys, cv2
sys.path.insert(0, "tools"); from det import Det
d = Det(); cap = cv2.VideoCapture(sys.argv[1]); res = []
dur = cap.get(cv2.CAP_PROP_FRAME_COUNT) / (cap.get(cv2.CAP_PROP_FPS) or 30)
for k in range(int(dur * 2)):
    t = k * 0.5; cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000); ok, f = cap.read()
    if not ok: break
    A = f.shape[0] * f.shape[1]
    dets = [x for x in d(f, 0.25) if (x["box"][3] - x["box"][1]) * (x["box"][2] - x["box"][0]) > 0.04 * A]
    if not dets: continue
    b = max(dets, key=lambda x: (x["box"][3] - x["box"][1]) * (x["box"][2] - x["box"][0]) * x["score"])["box"]
    cx = (b[0] + b[2]) / 2 / f.shape[1]
    if abs(cx - 0.5) > 0.14: res.append((t, round(float(cx), 2)))
print(res)
