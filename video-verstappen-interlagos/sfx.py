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
    "intro": (["intro_capcut"], 0.55, "start"),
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
    "beatcut": (["js_short_whoosh", "quick_whoosh", "short_whoosh", "whoosh_c", "short_whoosh_b", "short_whoosh2"], 0.30, "peak"),
    "sub":         (["js_tick", "js_tick2", "js_pop1", "js_pop2", "click5_1", "click5_3"], 0.16, "start"),
    "type":        ([f"itap_{i}" for i in range(8)] + [f"key_{i:02d}" for i in range(6)], 0.24, "start"),
}
MIN_GAP = {"sub": 0.22, "pop": 0.6, "tick": 0.05, "rise": 3.0, "rise_short": 1.0, "shine": 1.2, "swish": 0.6, "cut": 0.25, "impact": 0.45, "impact_soft": 0.5,
           "beep": 1.0, "type": 0.07, "hit": 0.9, "whoosh": 0.35, "heavy": 2.0, "open": 2.0, "intro": 5.0, "flash": 0.3, "draw": 0.8}
PRIORIDADE_BAIXA = {"impact", "impact_soft", "type", "tick", "swish"}
# "open" chega junto do "rise_short" da transição: o riser termina no instante da abertura
FONTES = {None: HERE / "assets/fonte.mov"}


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
        if sr_ > 0.15: continue          # trecho com narrador/entrevista: sem som original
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
MUSIC = {"file": "assets/musica/musica.wav", "gain": 0.95, "duck": 0.55}


def music_bed(n, sp, events):
    """Música corrida do começo ao fim (sem cortes): abafada sob a voz, abre limpa e cheia nas viradas (pausas
    "musica"), baixa e abafada sob o Galvão; o volume respira um pouco nos cortes."""
    f = HERE / MUSIC["file"]
    if not f.exists(): return np.zeros((n, 2))
    P = json.loads((HERE / "build/pausas.json").read_text())
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(f), "-af", "aresample=48000:resampler=soxr",
                          "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    Y = np.frombuffer(raw, np.float32).astype(np.float64).reshape(-1, 2)
    Y = Y / (np.sqrt((Y[int(20 * SR):int(100 * SR)] ** 2).mean()) + 1e-9) * 0.085
    off = int(json.loads((HERE / "timing.json").read_text()).get("music_offset", 0) * SR); Y = Y[off:]
    m = np.zeros((n, 2)); k = min(n, len(Y)); m[:k] = Y[:k]
    # abafada só no começo (intro + primeira frase); no 1º Galvão a música "cai" e segue normal até o fim
    drop = next(p["t"] for p in P if p["tipo"] == "galvao")
    clean = np.ones(n); clean[: int(drop * SR)] = 0; gal = np.zeros(n); vir = np.zeros(n)
    for p in P:
        i0, i1 = int(p["t"] * SR), min(n, int((p["t"] + p["dur"]) * SR))
        if p["tipo"] == "galvao": gal[i0:i1] = 1
        if p["tipo"] in ("musica", "orig"): vir[i0:i1] = 1
    def smooth(x, a): k = int(a * SR); return np.convolve(x, np.ones(k) / k, mode="same")
    cl = np.clip(smooth(clean, 0.12), 0, 1); cl = np.maximum(cl, clean)        # abre seco no tempo forte
    gl = np.clip(smooth(gal, 0.4), 0, 1)
    lp = np.stack([sosfilt(butter(4, 700, "lowpass", fs=SR, output="sos"), m[:, c]) for c in (0, 1)], 1) * 2.0
    mu = 1 - cl
    m = m * (1 - mu)[:, None] + lp * mu[:, None]
    pump = np.ones(n); rel = int(0.3 * SR); env = 1 - 0.1 * np.exp(-np.arange(rel) / (0.1 * SR))
    for e in events:
        if e["k"] in ("cut", "whip", "whoosh", "flash"):
            i = int((e["t"] + 0.02) * SR); j = min(n, i + rel)
            if 0 <= i < n: pump[i:j] = np.minimum(pump[i:j], env[: j - i])
    fin = np.ones(n); k = int((n / SR - 3.0) * SR); fin[k:] = np.linspace(1, 0, n - k) ** 1.4
    vl = np.clip(smooth(vir, 0.2), 0, 1)
    g = (1 - MUSIC["duck"] * np.clip(sp, 0, 1) * (1 - 0.7 * vl)) * (1 - 0.45 * gl) * (0.85 + 0.25 * vl)
    return m * (g * pump * fin * MUSIC["gain"])[:, None]


def galvao(n):
    """A narração original do Galvão Bueno nas pausas "galvao" (áudio do .mov, mesmo nível da voz)."""
    out = np.zeros(n)
    for p in json.loads((HERE / "build/pausas.json").read_text()):
        if p["tipo"] not in ("galvao", "orig"): continue
        arq = "copy_DCBC8B0E-79B1-4D57-84E9-7364B46E0EFF.mov" if p["tipo"] == "galvao" else "91Cue3m2iwd7rCV.mp4"
        x = load_audio(HERE / "assets/drive" / arq, p["src"], p["dur"])
        x = sosfilt(butter(2, 90, "highpass", fs=SR, output="sos"), x)
        x = x / (np.percentile(np.abs(x), 99.5) + 1e-9) * (0.8 if p["tipo"] == "galvao" else 0.62)
        f = int(0.15 * SR); x[:f] *= np.linspace(0, 1, f); x[-f * 2:] *= np.linspace(1, 0, f * 2)
        i = int(p["t"] * SR); j = min(n, i + len(x)); out[i:j] += x[: j - i]
    return out


def main():
    data = json.loads((HERE / "build/events.json").read_text())
    dur = data["duration"]; n = int(SR * dur); ev = data["events"]
    P = json.loads((HERE / "build/pausas.json").read_text())
    # riser chegando em cada virada e a abertura com impacto no tempo forte
    ev = sorted(ev + [{"t": p["t"] - 1.1, "k": "rise_short", "v": None} for p in P if p["tipo"] in ("musica", "orig") and p["t"] > 1]
                + [{"t": p["t"] + 0.02, "k": "open", "v": None} for p in P if p["tipo"] in ("musica", "orig")]
                + [{"t": 0.0, "k": "intro", "v": None}]
                + [{"t": next(p["t"] for p in P if p["tipo"] == "galvao") - 0.9, "k": "rise_short", "v": None},
                   {"t": next(p["t"] for p in P if p["tipo"] == "galvao") + 0.02, "k": "open", "v": None}], key=lambda e: e["t"])
    fx = place_fx(ev, n)
    bed = place_source(ev, n)
    win_mask = np.zeros(n)                                  # som dos clipes só nos compilados (viradas)
    for p in P:
        if p["tipo"] == "musica": win_mask[int(p["t"] * SR):min(n, int((p["t"] + p["dur"]) * SR))] = 1
    k = int(0.1 * SR); win_mask = np.convolve(win_mask, np.ones(k) / k, mode="same")
    bed *= win_mask

    voice = load_audio(HERE / "assets/narracao_pausas.wav")
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    voice = voice / (np.abs(voice).max() + 1e-9) * 0.9
    gv = galvao(n)
    both = voice + gv
    win = int(SR * 0.08)
    lvl = np.sqrt(np.convolve(both ** 2, np.ones(win) / win, mode="same"))
    sp = np.clip(lvl / (lvl.max() * 0.3 + 1e-9), 0, 1)
    sp = np.convolve(sp, np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
    duck_fx = 1 - 0.2 * sp
    mus = music_bed(n, sp, ev)
    mix = (voice + gv * 0.95 + (bed * 2.2 + fx) * duck_fx)[:, None] + mus
    pk = np.abs(mix).max()
    if pk > 0.97: mix = mix * (0.97 / pk)
    out = HERE / "build/audio.wav"
    with wave.open(str(out), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes())
    print(f"audio: {out} ({dur:.1f}s, {len(ev)} eventos)")
    if len(sys.argv) >= 3:
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", sys.argv[1], "-i", str(out), "-c:v", "copy", "-c:a", "aac",
                        "-b:a", "320k", "-shortest", "-movflags", "+faststart", sys.argv[2]], check=True)
        print("vídeo:", sys.argv[2])


if __name__ == "__main__":
    main()
