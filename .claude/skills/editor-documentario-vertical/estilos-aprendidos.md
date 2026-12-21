# Estilos aprendidos (o usuário treina a skill com vídeos de referência)

Cada vez que o usuário mandar um vídeo de estilo ("gostei desse estilo, usa no meu vídeo"):
1. Analise: folha de contato (1 quadro/s), cortes por segundo (`select='gt(scene,0.3)'`), quadros de perto das legendas
   e dos gráficos, fontes, cores, posição do texto, como as coisas entram e saem, e os sons (picos de áudio).
2. Escreva aqui uma entrada nova: **de onde veio, o que copiar (técnicas, não o material), como fazer no motor**.
3. Aplique as partes principais no próximo vídeo, junto com o que já foi aprovado. Nunca copie marca, logo ou
   imagens do vídeo de referência; só a técnica.
4. Se a técnica nova contradiz uma regra da SKILL.md (ex.: itálico), pergunte ou siga a regra e avise.
5. Atualize a SKILL.md quando o usuário aprovar ou recusar algo, e faça commit.

---

## 1. Pôster suíço / editorial (vídeo de referência do Senna, "tem que ficar exatamente nesse estilo")
- Recortes sem fundo sobre círculo vermelho; palavras gigantes atrás do sujeito; texto limpo em dois tamanhos
  (linha pequena em cima, grande embaixo) revelado palavra por palavra; micro-UI (linhas, código de barras, micro-texto).
- No motor: `poster:` em `scenes.js`, `titles` com `behind`, HUD.

## 2. Legenda dinâmica do CapCut (gravação de tela "legendas cap cut")
- 1–3 palavras; ligação fina em cima, principal enorme e grossa embaixo; cada palavra sobe ao ser falada;
  texto pode ficar atrás da mão/sujeito. Fonte escolhida pelo usuário: **Poppins**.
- A referência usava destaque em itálico com serifa: **não usar** (o usuário proibiu itálico).
- No motor: `renderSubs` em `engine.js`, CSS `.subs` v5/v6 em `index.html`.

## 3. Vídeos de "sound effects breakdown" (6 vídeos + aura.fx)
- Sons reais gravados em vez de sintetizados; um som para cada ação visível (whoosh no corte, catraca no contador,
  shutter/flash no congelamento, riser antes da revelação, thunder no impacto).
- No motor: `sfx_banco.py` (CORTES) → `assets/sfx/`, mapa `MAPA` em `sfx.py`, eventos `ev(t, "nome")` no `engine.js`.

## 4. Primeira referência de motion (estilo "documentário de arquivo" do plugin edit-labs-ai)
- Câmera sempre se movendo (zoom lento, deriva), whip pan entre cenas, contadores de número, mapa animado.
- Janela de sistema com cursor clicando: **recusada** pelo usuário.
