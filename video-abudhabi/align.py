"""Gera timing.json: o tempo (s) de cada palavra do roteiro.

Uso:
  python3 align.py                      # estimativa pelo texto (sem áudio), ~105 s
  python3 align.py assets/narracao.mp3  # transcreve com faster-whisper e alinha ao roteiro

A saída sempre tem uma entrada por palavra de roteiro.txt, na mesma ordem,
para que as cenas (scenes.js) possam apontar para as palavras por índice.
"""
import difflib, json, re, sys, unicodedata
from pathlib import Path

HERE = Path(__file__).parent
TOTAL_ESTIMADO = 105.0


def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)


def script_words():
    return (HERE / "roteiro.txt").read_text(encoding="utf-8").split()


def estimate(words):
    # peso por sílabas aproximadas + pausa extra em pontuação
    weights = []
    for w in words:
        n = max(1, len(re.findall(r"[aeiouáéíóúâêôãõà]+", w.lower())))
        pause = 1.4 if w[-1] in ".:?”\"" else (0.5 if w[-1] in ",;" else 0)
        weights.append((n, pause))
    unit = TOTAL_ESTIMADO / sum(n + p for n, p in weights)
    t, out = 0.3, []
    for w, (n, p) in zip(words, weights):
        d = n * unit
        out.append({"w": w, "s": round(t, 3), "e": round(t + d, 3)})
        t += d + p * unit
    return out


def transcribe(audio, words):
    from faster_whisper import WhisperModel

    model = WhisperModel("small", device="cpu", compute_type="int8")
    import subprocess, numpy as np
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", audio, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    segs, _ = model.transcribe(
        np.frombuffer(raw, dtype=np.float32), language="pt", word_timestamps=True,
        condition_on_previous_text=False,
    )
    heard = [(x.word.strip(), x.start, x.end) for s in segs for x in s.words]
    a = [norm(w) for w in words]
    b = [norm(w) for w, _, _ in heard]
    out = [None] * len(words)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
            for k in range(i2 - i1):
                _, s, e = heard[j1 + k]
                out[i1 + k] = {"w": words[i1 + k], "s": round(s, 3), "e": round(e, 3)}
        elif tag == "replace" and j2 > j1:
            s, e = heard[j1][1], heard[j2 - 1][2]
            step = (e - s) / (i2 - i1)
            for k in range(i2 - i1):
                out[i1 + k] = {"w": words[i1 + k], "s": round(s + k * step, 3),
                               "e": round(s + (k + 1) * step, 3)}
    # preenche buracos interpolando entre vizinhos
    for i, x in enumerate(out):
        if x is None:
            prev = next((out[j]["e"] for j in range(i - 1, -1, -1) if out[j]), 0.0)
            nxt = next((out[j]["s"] for j in range(i + 1, len(out)) if out[j]), prev + 0.3)
            out[i] = {"w": words[i], "s": prev, "e": max(prev + 0.05, min(nxt, prev + 0.3))}
    missing = sum(1 for k in range(len(a)) if a[k] not in b)
    print(f"{len(heard)} palavras ouvidas, {len(words)} no roteiro, ~{missing} sem par exato")
    return out


if __name__ == "__main__":
    words = script_words()
    timing = transcribe(sys.argv[1], words) if len(sys.argv) > 1 else estimate(words)
    duration = timing[-1]["e"] + 3.2  # tempo para o encerramento @seucanal
    data = {"duration": round(duration, 2), "audio": len(sys.argv) > 1, "words": timing}
    (HERE / "timing.json").write_text(json.dumps(data, ensure_ascii=False, indent=0))
    (HERE / "timing.js").write_text("window.TIMING=" + json.dumps(data, ensure_ascii=False) + ";")
    print(f"timing.json: {len(timing)} palavras, duração {duration:.1f}s")
