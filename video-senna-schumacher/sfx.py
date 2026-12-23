"""Mixa a trilha final: narração + efeitos do banco gravado + som original da filmagem, sincronizado com a imagem.

Lê build/events.json (gerado pelo render.mjs):
  - "src": trecho de filmagem na tela ({dur, src, speed, file}) -> toca o áudio original daquele trecho, no mesmo tempo
    da imagem (câmera lenta = som mais grave), baixo sob a voz, subindo nos cortes e nas pausas;
  - "muffle": trecho abafado (passa-baixa, como dentro do capacete); "open": o som abre de uma vez com impacto;
  - os outros eventos viram efeitos do banco assets/sfx (whoosh nos cortes, impacto nos títulos, flash, catraca...).
Nada é sintetizado: só sons gravados. Sem música e sem motor em loop.
Uso:  python3 sfx.py build/video_sem_audio.mp4 build/mix.mp4
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
HERE = Path(__file__).parent

# tipo de evento -> (sons, ganho, alinhamento: "peak" põe o pico no instante; "end" termina no instante)
MAPA = {
    "whip": (["js_short_whoosh", "quick_whoosh", "short_whoosh", "whoosh_c", "short_whoosh_b", "js_smooth_whoosh"], 0.24, "peak"),
    "cut": (["js_short_whoosh", "short_whoosh2", "whoosh_low", "low_whoosh"], 0.20, "peak"),
    "whoosh": (["soft_whoosh", "low_slow_whoosh", "hollow_whoosh", "whoosh_b"], 0.26, "peak"),
    "swish": (["js_smooth_whoosh", "soft_whoosh", "hollow_whoosh"], 0.16, "peak"),
    "impact": (["js_click1", "js_click2"], 0.12, "start"),
    "impact_soft": (["js_click1", "js_click2"], 0.10, "start"),
    "hit": (["low_slow_whoosh", "hollow_whoosh"], 0.20, "peak"),
    "heavy": (["low_rise"], 0.0, "end"),
    "open": (["cinematic_whoosh", "low_slow_whoosh"], 0.30, "peak"),
    "slam": (["soft_whoosh"], 0.0, "start"),
    "crash": (["cinematic_whoosh"], 0.40, "peak"),
    "ratchet":     ([f"tooth_{i:02d}" for i in range(12)], 0.30, "start"),
    "tick":        ([f"click5_{i}" for i in range(1, 6)], 0.22, "start"),
    "beep":        (["digital_counting", "digital_counting2", "counting_sound"], 0.26, "start"),
    "click":       (["click_1", "click_2", "mouse_click"], 0.55, "start"),
    "pop": (["bloop"], 0.0, "start"),
    "lock":        (["lens_adjust", "gear"], 0.30, "start"),
    "freeze": (["camera_shutter_c"], 0.30, "start"),
    "rise":        (["riser", "riser_metallic", "low_rise", "inertia_ramp"], 0.24, "end"),
    "rise_short":  (["riser_1", "riser_2", "riser_sound", "metallic_riser"], 0.30, "end"),
    "shine": (["glass_shine", "js_scifi1"], 0.26, "start"),
    "thunder": (["thunder"], 0.0, "start"),
    "charge":      (["camera_charge", "camera_charging"], 0.26, "start"),
    "flash": (["camera_flash", "lens_capture"], 0.26, "start"),
    "glitch":      (["glitch"], 0.25, "start"),
    "draw": (["js_pop1", "js_pop2", "papel_2"], 0.22, "start"),
    "type":        ([f"itap_{i}" for i in range(8)] + [f"key_{i:02d}" for i in range(6)], 0.24, "start"),
}
MIN_GAP = {"rise": 3.0, "rise_short": 1.0, "shine": 1.2, "swish": 0.6, "cut": 0.25, "impact": 0.45, "impact_soft": 0.5,
           "beep": 1.0, "type": 0.07, "hit": 0.9, "whoosh": 0.35, "heavy": 2.0, "open": 2.0, "flash": 0.3, "draw": 0.8}
PRIORIDADE_BAIXA = {"impact", "impact_soft", "type", "tick", "swish"}
# "open" chega junto do "rise_short" da transição: o riser termina no instante da abertura
FONTES = {None: HERE / "assets/fonte.mov", "costas": HERE / "assets/costas.mp4"}


def load_wav(path):
    with wave.open(str(path)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32767
        return x.reshape(-1, w.getnchannels()).mean(1) if w.getnchannels() > 1 else x


def load_audio(path, start=0.0, sec=None):
    cmd = ["ffmpeg", "-loglevel", "error"] + (["-ss", f"{start:.3f}"] if start else []) + ["-i", str(path)]
    if sec: cmd += ["-t", f"{sec:.3f}"]
    raw = subprocess.run(cmd + ["-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def place_fx(events, n):
    bank, cache, rot, last, starts = HERE / "assets/sfx", {}, {}, {}, []
    fx = np.zeros(n)
    for e in events:
        k, t = e["k"], e["t"]
        if k not in MAPA or MAPA[k][1] <= 0: continue
        if t - last.get(k, -9) < MIN_GAP.get(k, 0): continue
        if k in PRIORIDADE_BAIXA and any(abs(t - s0) < 0.16 for s0 in starts[-6:]): continue
        names, gain, align = MAPA[k]
        name = names[rot.get(k, 0) % len(names)]; rot[k] = rot.get(k, 0) + 1
        if name not in cache:
            p = bank / f"{name}.wav"
            if not p.exists(): continue
            x = load_wav(p); env = np.convolve(np.abs(x), np.ones(480) / 480, mode="same")
            cache[name] = (x, int(np.argmax(env)))
        x, pk = cache[name]
        i = int(t * SR) - (pk if align == "peak" else len(x) if align == "end" else 0)
        if i < 0: x = x[-i:]; i = 0
        j = min(n, i + len(x)); fx[i:j] += x[: j - i] * gain
        last[k] = t; starts.append(t)
    return fx


def speech_ratio(x48):
    """Fração do trecho com fala (narrador da TV, entrevista): esses trechos não vão para a trilha como estão."""
    from faster_whisper.vad import get_speech_timestamps, VadOptions
    x16 = x48[::3].astype(np.float32)
    if len(x16) < 1600: return 0.0
    ts = get_speech_timestamps(x16, VadOptions(min_silence_duration_ms=200, threshold=0.45))
    return sum(t["end"] - t["start"] for t in ts) / len(x16)


def place_source(events, n):
    """Som original de cada trecho de filmagem, no mesmo tempo da imagem.
    Trecho com fala: em cena de carro entra o motor limpo da McLaren (assets/costas.mp4, sem narrador);
    nas outras, a fala vira um murmúrio grave de público (passa-baixa), bem baixo."""
    bed = np.zeros(n); cache = {}
    engine = load_audio(FONTES["costas"]); epos = 0
    lowv = butter(4, 260, "lowpass", fs=SR, output="sos")
    segs = [e for e in events if e["k"] == "src" and e["v"]["dur"] > 0.05]
    for e in segs:
        v, t = e["v"], e["t"]
        path = HERE / v["file"] if v.get("file") else FONTES[None]
        need = v["dur"] * v["speed"]
        key = (str(path), round(v["src"], 3), round(need, 3))
        if key not in cache:
            x = load_audio(path, v["src"], need + 0.05)
            cache[key] = (x, speech_ratio(x))
        x, sr_ = cache[key]
        m = int(v["dur"] * SR)
        if len(x) < 10 or m < 10: continue
        y = np.interp(np.linspace(0, len(x) - 1, m), np.arange(len(x)), x)       # câmera lenta = som mais grave
        level = 0.05
        if sr_ > 0.15:
            if v.get("car"):             # carro na tela: motor limpo
                k = int(need * SR); seg = np.take(engine, np.arange(epos, epos + k), mode="wrap"); epos = (epos + k + SR) % len(engine)
                y = np.interp(np.linspace(0, len(seg) - 1, m), np.arange(len(seg)), seg)
            else:                                                                  # pessoas: murmúrio grave
                y = sosfilt(lowv, y); level = 0.022
        rms = np.sqrt(np.mean(y ** 2)) + 1e-6
        y = y / rms * level
        f = min(int(0.04 * SR), m // 4); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
        g = np.ones(m); a = min(m, int(0.45 * SR)); g[:a] = np.linspace(2.4, 1.0, a)   # o som da cena nova entra forte no corte
        i = int(t * SR); j = min(n, i + m); bed[i:j] += (y * g)[: j - i]
    print(f"som original: {len(segs)} trechos")
    return bed


def muffle_mask(events, n):
    mk = np.zeros(n)
    for e in events:
        if e["k"] != "muffle": continue
        mk[int(e["t"] * SR):min(n, int((e["t"] + e["v"]) * SR))] = 1
    k = int(0.12 * SR)                                     # entra macio, sai seco (a abertura é o impacto)
    sm = np.convolve(mk, np.ones(k) / k, mode="same")
    return np.where(mk > 0, np.clip(sm, 0, 1), 0)


# ------------------------------------------------------------------ trilha ("Back To Black", mandada pelo usuário)
# A música conversa com a narração: baixa sob a voz, cheia nas pausas (build/pausas.json, feitas por pausas.py),
# com a virada caindo no tempo forte exatamente quando a voz para. Trechos da faixa por palavra (timing.json).
MUSIC = {
    "file": "assets/musica/musica.wav",
    "bar0": 0.20, "bar": 4 * 0.486,           # tempo forte do compasso na faixa (medido) e duração do compasso
    # (começa na pausa nº k | ou na palavra w, segundo da faixa onde entrar) — sempre ajustado ao compasso
    "plano": [("t0", 0.0), ("p0", 15.0), ("p2", 124.0), ("w235", 157.0), ("p4", 194.0)],
    "gain": 1.0, "duck": 0.62,                # sob a voz a música fica em ~38%; nas pausas, 100%
}


def music_bed(n, sp, mk, events):
    f = HERE / MUSIC["file"]
    if not f.exists(): return np.zeros((n, 2))
    W = json.loads((HERE / "timing.json").read_text())["words"]
    P = json.loads((HERE / "build/pausas.json").read_text()) if (HERE / "build/pausas.json").exists() else []
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(f), "-af", "aresample=48000:resampler=soxr",
                          "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    Y = np.frombuffer(raw, np.float32).astype(np.float64).reshape(-1, 2)
    Y = Y / (np.sqrt((Y[int(60 * SR):int(150 * SR)] ** 2).mean()) + 1e-9) * 0.085
    b0, bar = MUSIC["bar0"], MUSIC["bar"]
    def when(k):
        if k == "t0": return 0.0
        if k[0] == "p": return P[int(k[1:])]["t"]
        return W[int(k[1:])]["s"] - 0.25
    plano = [(when(k), b0 + round((src - b0) / bar) * bar) for k, src in MUSIC["plano"]]
    m = np.zeros((n, 2)); xf = int(0.06 * SR)
    for idx, (t0, src) in enumerate(plano):
        t1 = plano[idx + 1][0] if idx + 1 < len(plano) else n / SR
        i0, i1 = int(t0 * SR), min(n, int(t1 * SR) + xf)
        seg = Y[int(src * SR):int(src * SR) + (i1 - i0)].copy()
        if len(seg) < i1 - i0: seg = np.r_[seg, np.zeros((i1 - i0 - len(seg), 2))]
        if idx: seg[:xf] *= np.linspace(0, 1, xf)[:, None]; m[i0:i0 + xf] *= np.linspace(1, 0, xf)[:, None]
        m[i0 + (xf if idx else 0):i1] = seg[(xf if idx else 0):]
        if idx: m[i0:i0 + xf] += seg[:xf]
        print(f"música: {t0:6.1f}s -> faixa {src:6.2f}s")
    g = np.ones(n)
    for p in P:                                             # pausas: a música sobe cheia (ou some, no silêncio)
        i0, i1 = int(p["t"] * SR), int((p["t"] + p["dur"]) * SR)
        if p["tipo"] == "silencio":
            a = int((p["t"] - 2.6) * SR)                    # some durante "E a rivalidade terminou ali. Para sempre."
            g[a:i0] = np.linspace(1, 0.0, i0 - a) ** 1.6; g[i0:i1] = 0
        else:
            sp[i0:i1] = 0                                   # sem voz: nada de ducking (a virada aparece inteira)
            r = int(0.12 * SR); boost = np.ones(i1 - i0) * 1.8; boost[:r] = np.linspace(1, 1.8, r); boost[-r:] = np.linspace(1.8, 1, r)
            g[i0:i1] *= boost                               # a música toma conta na pausa
    # depois do silêncio de Ímola a música volta baixinha e cresce até o choro em Monza
    for p in P:
        if p["tipo"] == "silencio":
            i1 = int((p["t"] + p["dur"]) * SR); k = int(6.0 * SR); g[i1:i1 + k] *= np.linspace(0.15, 1, k) ** 1.3
    pump = np.ones(n); rel = int(0.35 * SR); env = 1 - 0.12 * np.exp(-np.arange(rel) / (0.12 * SR))
    for e in events:
        if e["k"] in ("cut", "whip", "whoosh", "flash"):
            i = int((e["t"] + 0.02) * SR); j = min(n, i + rel)
            if 0 <= i < n: pump[i:j] = np.minimum(pump[i:j], env[: j - i])
    lp = np.stack([sosfilt(butter(4, 600, "lowpass", fs=SR, output="sos"), m[:, c]) for c in (0, 1)], 1) * 1.4
    m = m * (1 - mk)[:, None] + lp * (mk * 0.85)[:, None]
    fin = np.ones(n); k = int((n / SR - 4.0) * SR); fin[k:] = np.linspace(1, 0, n - k) ** 1.4
    duck = 1 - MUSIC["duck"] * np.clip(sp, 0, 1)
    return m * (g * pump * fin * duck * MUSIC["gain"])[:, None]


def main():
    data = json.loads((HERE / "build/events.json").read_text())
    dur = data["duration"]; n = int(SR * dur); ev = data["events"]
    pz = HERE / "build/pausas.json"
    if pz.exists():                                            # riser suave chegando em cada virada da música
        ev = sorted(ev + [{"t": p["t"] - 1.1, "k": "rise_short", "v": None} for p in json.loads(pz.read_text()) if p["tipo"] == "musica"],
                    key=lambda e: e["t"])
    fx = place_fx(ev, n)
    bed = place_source(ev, n)

    narr = HERE / "assets/narracao_pausas.wav"
    voice = load_audio(narr) if narr.exists() else np.zeros(n)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]

    # ducking: filmagem e efeitos abaixam onde há voz e sobem nas pausas
    win = int(SR * 0.08)
    lvl = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode="same"))
    sp = np.clip(lvl / (lvl.max() * 0.3 + 1e-9), 0, 1)
    sp = np.convolve(sp, np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")     # não respira a cada sílaba
    duck_bed = 1 - 0.6 * sp
    duck_fx = 1 - 0.4 * sp
    voice = voice / (np.abs(voice).max() + 1e-9) * 0.9

    # abafado: passa-baixa em filmagem + efeitos (a voz continua limpa)
    mk = muffle_mask(ev, n)
    sos = butter(4, 520, "lowpass", fs=SR, output="sos")
    bed_fx = bed * duck_bed + fx * duck_fx
    if mk.any():
        lp = sosfilt(sos, bed_fx) * 1.6
        bed_fx = bed_fx * (1 - mk) + lp * mk

    # fim: a filmagem some na tela escura
    fade = np.ones(n); k = int((dur - 3.2) * SR)
    if 0 < k < n: fade[k:] = np.linspace(1, 0.15, n - k)
    if pz.exists():                                            # silêncio de Ímola: o som da filmagem também some
        for p in json.loads(pz.read_text()):
            if p["tipo"] == "silencio":
                a, i0, i1 = int((p["t"] - 1.5) * SR), int(p["t"] * SR), int((p["t"] + p["dur"]) * SR)
                bed_fx[a:i0] *= np.linspace(1, 0, i0 - a); bed_fx[i0:i1] = 0
    mus = music_bed(n, sp, mk, ev)
    mix = (voice + bed_fx * fade * 0.75)[:, None] + mus
    pk = np.abs(mix).max()
    if pk > 0.97: mix = mix * (0.97 / pk)      # sem saturação (o loudnorm final acerta o volume)
    out = HERE / "build/audio.wav"
    with wave.open(str(out), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes())
    print(f"audio: {out} ({dur:.1f}s, {len(ev)} eventos, {sum(e['k'] == 'src' for e in ev)} trechos de som original)")
    if len(sys.argv) >= 3:
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", sys.argv[1], "-i", str(out), "-c:v", "copy", "-c:a", "aac",
                        "-b:a", "256k", "-shortest", "-movflags", "+faststart", sys.argv[2]], check=True)
        print("vídeo:", sys.argv[2])


if __name__ == "__main__":
    main()
