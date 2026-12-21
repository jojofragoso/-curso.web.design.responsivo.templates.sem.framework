"""Sintetiza os efeitos sonoros e mixa a trilha final.

Lê build/events.json (gerado pelo render.mjs) e cria build/audio.wav com:
  - efeitos (whoosh, impacto, clique, catraca, digitação, bipes...) sintetizados aqui;
  - ronco de motor de fundo, baixo (do áudio da filmagem, se existir; senão sintetizado);
  - a narração (assets/narracao.mp3), se existir, com os efeitos abaixando sob a voz.
Depois junta com o vídeo:  python3 sfx.py build/video_sem_audio.mp4 build/senna_monaco.mp4
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
HERE = Path(__file__).parent
rng = np.random.default_rng(7)


def lp(x, a):  # passa-baixa de um polo (a entre 0 e 1; menor = mais grave)
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y


def env(n, att, rel_pow=3.0):
    t = np.linspace(0, 1, n)
    a = np.clip(t / max(att, 1e-4), 0, 1)
    return a * (1 - t) ** rel_pow


def noise(sec):
    return rng.standard_normal(int(SR * sec))


def sweep_noise(sec, a0, a1, att=0.5, pw=1.5):
    n = int(SR * sec); x = noise(sec); y = np.empty(n); acc = 0.0
    a = np.geomspace(a0, a1, n)
    for i in range(n):
        acc += a[i] * (x[i] - acc); y[i] = acc
    return y * env(n, att, pw)


def tone(f, sec, att=0.002, pw=4.0, harm=(1,)):
    t = np.arange(int(SR * sec)) / SR
    s = sum(np.sin(2 * np.pi * f * h * t) / (k + 1) for k, h in enumerate(harm))
    return s * env(len(t), att / sec, pw)


def norm(x, peak):
    return x / (np.abs(x).max() + 1e-9) * peak


def make_bank():
    b = {}
    b["whip"] = norm(sweep_noise(0.32, 0.02, 0.6, 0.55, 2.0), 0.55)
    b["whoosh"] = norm(sweep_noise(0.45, 0.01, 0.35, 0.6, 1.6), 0.45)
    b["swish"] = norm(sweep_noise(0.18, 0.05, 0.5, 0.4, 2.0), 0.22)
    t = np.arange(int(SR * 0.6)) / SR
    thump = np.sin(2 * np.pi * (48 + 90 * np.exp(-t * 18)) * t) * np.exp(-t * 7)
    crack = lp(noise(0.6), 0.25) * np.exp(-t * 40)
    b["impact"] = norm(thump + 0.5 * crack, 0.75)
    b["impact_soft"] = norm(np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 20)) * t) * np.exp(-t * 10) + 0.2 * crack, 0.45)
    b["slam"] = norm(lp(noise(0.5), 0.08) * np.exp(-np.arange(int(SR * 0.5)) / SR * 9), 0.5)
    c = noise(0.03) * np.exp(-np.arange(int(SR * 0.03)) / SR * 300)
    b["click"] = norm(c + 0.6 * tone(2200, 0.03, pw=8), 0.5)
    r = noise(0.025) * np.exp(-np.arange(int(SR * 0.025)) / SR * 260)
    b["ratchet"] = norm(r + 0.5 * tone(1400, 0.025, pw=10), 0.28)
    b["tick"] = norm(tone(2600, 0.02, pw=10), 0.15)
    b["beep"] = norm(tone(1760, 0.035, pw=2, harm=(1, 3)), 0.12)
    ty = noise(0.04) * np.exp(-np.arange(int(SR * 0.04)) / SR * 160)
    b["type"] = norm(lp(ty, 0.5) + 0.3 * tone(3200, 0.04, pw=12), 0.22)
    b["pop"] = norm(tone(520, 0.12, pw=3) + tone(780, 0.12, pw=5), 0.3)
    g = noise(0.35); g = np.sign(g) * (np.abs(g) > 1.2)
    b["glitch"] = norm(g * (np.sin(np.arange(len(g)) / SR * 2 * np.pi * 37) > 0) * env(len(g), 0.02, 1), 0.2)
    t2 = np.arange(int(SR * 0.22)) / SR
    b["lock"] = norm(np.sin(2 * np.pi * 1320 * t2) * (np.sin(2 * np.pi * 24 * t2) > 0) * np.exp(-t2 * 9), 0.18)
    b["freeze"] = norm(sweep_noise(0.25, 0.4, 0.02, 0.05, 2.5) + tone(880, 0.25, pw=3), 0.3)
    return b


# ---------------------------------------------------------------- banco gravado (assets/sfx)
# tipo de evento -> (lista de sons, ganho, alinhamento: "peak" põe o pico do som no instante do evento)
MAPA = {
    "whip":        (["quick_whoosh", "short_whoosh", "whoosh_a", "short_whoosh2", "whoosh_b"], 0.42, "peak"),
    "whoosh":      (["soft_whoosh", "low_slow_whoosh", "hollow_whoosh"], 0.30, "peak"),
    "impact":      (["shutter_click", "shutter_1", "shutter_2"], 0.26, "start"),
    "impact_soft": (["shutter_2", "shutter_1"], 0.18, "start"),
    "hit":         (["blast_whoosh", "attack_whoosh"], 0.40, "peak"),
    "crash":       (["cinematic_whoosh"], 0.62, "peak"),
    "slam":        (["shutter_click"], 0.45, "start"),
    "ratchet":     ([f"tooth_{i:02d}" for i in range(12)], 0.30, "start"),
    "tick":        ([f"click5_{i}" for i in range(1, 6)], 0.22, "start"),
    "beep":        (["digital_counting"], 0.28, "start"),
    "click":       (["click_1", "click_2"], 0.55, "start"),
    "pop":         (["phone_tap"], 0.40, "start"),
    "lock":        (["gear"], 0.30, "start"),
    "freeze":      (["shutter_click"], 0.45, "start"),
    "cut":         (["short_whoosh2", "quick_whoosh", "low_whoosh"], 0.30, "peak"),
    "swish":       (["soft_whoosh", "short_whoosh", "hollow_whoosh"], 0.14, "peak"),
    "rise":        (["riser", "low_rise", "inertia_ramp"], 0.22, "end"),
    "shine":       (["glass_shine"], 0.26, "start"),
    "thunder":     (["thunder"], 0.30, "start"),
    "charge":      (["camera_charge"], 0.24, "start"),
    "flash":       (["camera_flash"], 0.40, "start"),
    "glitch":      (["glitch"], 0.25, "start"),
    "type":        ([f"itap_{i}" for i in range(8)] + [f"key_{i:02d}" for i in range(6)], 0.26, "start"),
}
MIN_GAP = {"rise": 3.0, "shine": 2.0, "swish": 0.6, "cut": 0.3, "impact": 0.5, "impact_soft": 0.5, "beep": 1.2, "type": 0.07, "hit": 1.5, "whoosh": 0.35}
PRIORIDADE_BAIXA = {"impact", "impact_soft", "type", "tick", "swish"}


def load_wav(path):
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32767


def place_events(events, n):
    bank_dir = HERE / "assets/sfx"
    cache, rot, last = {}, {}, {}
    fx = np.zeros(n); eng_gain = np.full(n, 0.45)
    starts = []
    for e in events:
        k, t = e["k"], e["t"]
        if k == "eng":                      # filmagem em tela cheia: motor sobe
            i, j = int(t * SR), min(n, int((t + e["v"]) * SR))
            ramp = np.ones(max(0, j - i)) * 1.6; m = min(len(ramp) // 2, int(0.15 * SR))
            if m: ramp[:m] = np.linspace(0.45, 1.6, m); ramp[-m:] = np.linspace(1.6, 0.45, m)
            eng_gain[i:j] = ramp
            continue
        if k not in MAPA: continue
        if t - last.get(k, -9) < MIN_GAP.get(k, 0): continue
        if k in PRIORIDADE_BAIXA and any(abs(t - s0) < 0.16 for s0 in starts[-6:]): continue
        names, gain, align = MAPA[k]
        name = names[rot.get(k, 0) % len(names)]; rot[k] = rot.get(k, 0) + 1
        if name not in cache:
            x = load_wav(bank_dir / f"{name}.wav")
            env = np.convolve(np.abs(x), np.ones(480) / 480, mode="same")
            cache[name] = (x, int(np.argmax(env)))
        x, pk = cache[name]
        i = int(t * SR) - (pk if align == "peak" else len(x) if align == "end" else 0)
        if i < 0: x = x[-i:]; i = 0
        j = min(n, i + len(x)); fx[i:j] += x[: j - i] * gain
        last[k] = t; starts.append(t)
    return fx, eng_gain


def engine_rumble(sec):
    t = np.arange(int(SR * sec)) / SR
    rpm = 1 + 0.15 * np.sin(2 * np.pi * 0.09 * t) + 0.05 * np.sin(2 * np.pi * 0.31 * t)
    ph = 2 * np.pi * np.cumsum(95 * rpm) / SR
    x = sum(np.sin(ph * h + h) / h for h in (1, 2, 3, 4.5, 6))
    x = x * (0.7 + 0.3 * np.sin(2 * np.pi * 13 * t)) + 0.3 * lp(rng.standard_normal(len(t)), 0.05)
    return norm(x, 0.06)


def load_audio(path, sec):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    n = int(SR * sec)
    return np.pad(x, (0, max(0, n - len(x))))[:n]


MUSIC = HERE / "assets/musica.wav"
USAR_MUSICA = False         # o usuário pediu sem música
USAR_MOTOR = False          # e sem o ronco de motor constante no fundo
MUSIC_START = 277.75          # trecho do fim da música; a batida final (382,75 s) cai na tela de encerramento


def load_audio_at(path, start, sec):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", f"{start:.3f}", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64); n = int(SR * sec)
    return np.pad(x, (0, max(0, n - len(x))))[:n]


def main():
    data = json.loads((HERE / "build/events.json").read_text())
    dur = data["duration"]; n = int(SR * dur)
    fx, eng_gain = place_events(data["events"], n)

    narr_p = HERE / "assets/narracao.mp3"
    voice = load_audio(narr_p, dur) if narr_p.exists() else np.zeros(n)
    eng_p = HERE / "assets/filmagem.mp4"
    try:
        eng = load_audio(eng_p, 16) if eng_p.exists() else None
    except subprocess.CalledProcessError:
        eng = None
    if eng is not None and np.abs(eng).max() > 1e-3:
        eng = norm(np.tile(eng, int(dur / 16) + 1)[:n], 0.08)
    else:
        eng = engine_rumble(dur)
    # o motor some no final (tela escura)
    end_t = data.get("events")[-1]["t"] if data["events"] else dur
    fade = np.ones(n); k = int((dur - 3.4) * SR); fade[k:] = np.linspace(1, 0, n - k) if k < n else 1
    eng *= fade * eng_gain

    # ducking: efeitos e motor abaixam onde há voz
    if np.abs(voice).max() > 0:
        win = int(SR * 0.08)
        lvl = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode="same"))
        duck = 1 - 0.45 * np.clip(lvl / (lvl.max() * 0.3 + 1e-9), 0, 1)
        voice = norm(voice, 0.9)
    else:
        duck = 1.0
    music = np.zeros(n)
    if USAR_MUSICA and MUSIC.exists():
        music = load_audio_at(MUSIC, MUSIC_START, dur)
        music = music / (np.sqrt(np.mean(music[: int(SR * 100)] ** 2)) + 1e-9) * 0.07     # leito bem abaixo da voz
        k = int(0.6 * SR); music[:k] *= np.linspace(0, 1, k)
        mduck = 1 - 0.5 * (1 - duck) / 0.45 if np.ndim(duck) else 1.0                       # abaixa ~ -6 dB sob a voz
        music *= mduck
        eng *= 0.5
    if not USAR_MOTOR: eng = eng * 0
    mix = voice + (fx * 0.9 + eng) * duck + music
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    stereo = np.stack([mix, mix], 1)
    out = HERE / "build/audio.wav"
    with wave.open(str(out), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(stereo, -1, 1) * 32767).astype("<i2").tobytes())
    print(f"audio: {out} ({dur:.1f}s, {len(data['events'])} efeitos, narração={'sim' if narr_p.exists() else 'não'})")

    if len(sys.argv) >= 3:
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", sys.argv[1], "-i", str(out),
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", sys.argv[2]], check=True)
        print("vídeo final:", sys.argv[2])


if __name__ == "__main__":
    main()
