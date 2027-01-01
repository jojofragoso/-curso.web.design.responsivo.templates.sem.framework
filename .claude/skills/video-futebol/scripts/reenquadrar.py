#!/usr/bin/env python3
"""Reenquadra um clipe horizontal para 9:16 (1080x1920) com o personagem principal centralizado.

Detecta rostos (e, se não houver rosto, pessoas) a cada poucos quadros, suaviza o
movimento do recorte e aplica um "zoom de corte" como no vídeo de referência
(o jogador ocupa boa parte da tela).

Uso:
  python3 reenquadrar.py entrada.mp4 saida.mp4 [--zoom 1.0] [--alvo x_relativo]

  --zoom   >1 aproxima mais (1.0 = altura inteira do clipe original)
  --alvo   força um centro horizontal fixo (0 a 1) quando a detecção falhar
Requer: opencv-python-headless<5 (a 5.x removeu o CascadeClassifier), numpy, ffmpeg.
"""
import argparse
import subprocess
import json

import cv2
import numpy as np

OUT_W, OUT_H = 1080, 1920


def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height,r_frame_rate", "-of", "json", path], capture_output=True, text=True)
    s = json.loads(r.stdout)["streams"][0]
    n, d = s["r_frame_rate"].split("/")
    return s["width"], s["height"], float(n) / float(d)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("entrada"); ap.add_argument("saida")
    ap.add_argument("--zoom", type=float, default=1.0)
    ap.add_argument("--alvo", type=float, default=None)
    a = ap.parse_args()

    w, h, fps = probe(a.entrada)
    frames = []
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", a.entrada, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
    size = w * h * 3
    while True:
        buf = dec.stdout.read(size)
        if len(buf) < size:
            break
        frames.append(np.frombuffer(buf, np.uint8).reshape(h, w, 3))
    dec.wait()
    if not frames:
        raise SystemExit("clipe vazio")

    face = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    prof = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_profileface.xml")
    hog = cv2.HOGDescriptor(); hog.setSVMDetector(cv2.HOGDescriptor_getDefaultPeopleDetector())

    step = max(1, int(fps / 5))
    xs = np.full(len(frames), np.nan)
    for i in range(0, len(frames), step):
        g = cv2.cvtColor(frames[i], cv2.COLOR_BGR2GRAY)
        sc = 640 / w
        gs = cv2.resize(g, (640, int(h * sc)))
        det = list(face.detectMultiScale(gs, 1.1, 5, minSize=(24, 24))) + list(prof.detectMultiScale(gs, 1.1, 5, minSize=(24, 24)))
        if det:
            x, y, fw, fh = max(det, key=lambda r: r[2] * r[3])
            xs[i] = (x + fw / 2) / sc
        else:
            rects, _ = hog.detectMultiScale(cv2.resize(frames[i], (640, int(h * sc))), winStride=(8, 8))
            if len(rects):
                x, y, rw, rh = max(rects, key=lambda r: r[2] * r[3])
                xs[i] = (x + rw / 2) / sc
    if a.alvo is not None:
        xs[:] = a.alvo * w
    idx = np.arange(len(frames)); ok = ~np.isnan(xs)
    xs = np.interp(idx, idx[ok], xs[ok]) if ok.any() else np.full(len(frames), w / 2)
    # suavização (média móvel de ~0,8 s) para o recorte não tremer
    k = max(1, int(fps * 0.8)); ker = np.ones(k) / k
    xs = np.convolve(np.pad(xs, (k, k), mode="edge"), ker, mode="same")[k:-k]

    crop_h = min(h, int(h / a.zoom)); crop_w = int(crop_h * OUT_W / OUT_H)
    if crop_w > w:
        crop_w = w; crop_h = int(w * OUT_H / OUT_W)
    y0 = (h - crop_h) // 2

    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{OUT_W}x{OUT_H}", "-r", str(fps), "-i", "-",
                            "-i", a.entrada, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest", a.saida], stdin=subprocess.PIPE)
    for f, cx in zip(frames, xs):
        x0 = int(np.clip(cx - crop_w / 2, 0, w - crop_w))
        c = f[y0:y0 + crop_h, x0:x0 + crop_w]
        enc.stdin.write(cv2.resize(c, (OUT_W, OUT_H), interpolation=cv2.INTER_LANCZOS4).tobytes())
    enc.stdin.close(); enc.wait()


if __name__ == "__main__":
    main()
