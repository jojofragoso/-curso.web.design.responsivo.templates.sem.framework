// Legenda no estilo pedido: branca, grossa e arredondada (Poppins ExtraBold), contorno escuro suave, poucas palavras por vez,
// no meio da tela (fora da área da interface do TikTok). Cada bloco entra com um pulinho.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import WORDS from "./words.json";

const { fontFamily } = loadFont("normal", { weights: ["800"], subsets: ["latin", "latin-ext"] });
type W = { w: string; s: number; e: number };
const words = WORDS as W[];

// blocos de até 3 palavras / 16 letras, quebrando na pontuação
const CHUNKS: { text: string; s: number; e: number }[] = [];
{
  let cur: W[] = [];
  const flush = () => { if (cur.length) CHUNKS.push({ text: cur.map((x) => x.w).join(" "), s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  for (const x of words) {
    const len = cur.map((c) => c.w).join(" ").length + x.w.length + 1;
    if (cur.length >= 3 || (cur.length && len > 17)) flush();
    cur.push(x);
    if (/[.,?!:]$/.test(x.w)) flush();
  }
  flush();
  // cada bloco fica até o próximo começar (no máximo 0,5 s depois da última palavra)
  CHUNKS.forEach((c, i) => { const nx = CHUNKS[i + 1]; c.e = nx ? Math.min(nx.s, c.e + 0.5) : c.e + 0.6; });
}

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const c = CHUNKS.find((k) => t >= k.s - 0.03 && t < k.e);
  if (!c) return null;
  const u = Math.min(1, (t - (c.s - 0.03)) / 0.16);
  const k = 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; // sobe passando um pouco do ponto
  const scale = 0.82 + 0.18 * k;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          marginTop: 260, maxWidth: 900, textAlign: "center", fontFamily, fontWeight: 800, fontSize: 86, lineHeight: 1.12,
          color: "#ffffff", letterSpacing: -0.5, transform: `scale(${scale})`, opacity: Math.min(1, u * 3),
          textShadow: "0 0 3px rgba(0,0,0,.95), 0 0 10px rgba(0,0,0,.75), 0 4px 14px rgba(0,0,0,.6), 0 2px 2px rgba(0,0,0,.9)",
          WebkitTextStroke: "1.5px rgba(0,0,0,.35)",
        }}
      >
        {c.text}
      </div>
    </AbsoluteFill>
  );
};
