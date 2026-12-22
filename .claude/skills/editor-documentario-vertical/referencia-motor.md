# Referência do motor (`video-senna-monaco/`, versão mais nova em `video-rei-de-monaco/`)

## Preparar a máquina (ela é temporária)

```bash
pip install faster-whisper onnxruntime opencv-python-headless numpy
# modelo de segmentação (pessoas e carros com máscara), saída crua da cabeça, decodificado em tools/det.py
mkdir -p ~/models && curl -L -o ~/models/yolov8m-seg.onnx \
  https://huggingface.co/Kalray/yolov8m-seg/resolve/main/yolov8m-seg.optimized.onnx
```
Chromium + Playwright e ffmpeg já vêm instalados. Fontes em `assets/fonts/` (Anton, Inter, Poppins 500/700/800) estão no Git.

## Arquivos

| Arquivo | Papel |
|---|---|
| `roteiro.txt` | texto exato da narração |
| `align.py` | faster-whisper → `timing.json` / `timing.js` (tempo de cada palavra) |
| `scenes.js` | cenas por índice de palavra (`w`) |
| `engine.js` + `index.html` | motor determinístico `renderAt(t)`: câmera, cenas, títulos, gráficos, legenda, HUD, eventos de som |
| `render.mjs` | Playwright tira print de cada quadro → ffmpeg; `--needs` lista os quadros da fonte usados |
| `frames.py` | extrai só os quadros usados da fonte (recorte 9:16, 2x lanczos + nitidez), rastreia sujeito (YOLO), salva máscaras e `tracks.js` |
| `photos.py` | fotos de `assets/fotos/*.jpg` → `hd/` (altura 2160) + máscara `_m.png` + `photos.js` |
| `sfx_banco.py` | recorta o banco de efeitos `assets/sfx/` dos vídeos de referência (tabela `CORTES`) |
| `sfx.py` | mixa voz + efeitos (eventos do motor) com ducking; `USAR_MUSICA`/`USAR_MOTOR` = False |
| `stills.mjs` | quadros soltos para conferência |
| `capa.html` | capa 1080x1920 |
| `tools/det.py` | detector YOLOv8-seg em CPU |
| `tools/center_check.py` | acha trechos com o sujeito fora do centro no vídeo final |

O Chromium precisa de `--allow-file-access-from-files` (já em `render.mjs`/`stills.mjs`), senão as máscaras CSS
(`-webkit-mask-image`) não carregam em `file://`.

## Comandos

```bash
cd video-senna-monaco
HF_HUB_DISABLE_XET=1 python3 align.py assets/narracao.mp3
node render.mjs --needs && python3 frames.py assets/fonte.mov && python3 photos.py
node stills.mjs /caminho/da/pasta 2 6 14 30          # conferir antes do render completo
node render.mjs build/video_sem_audio.mp4 --workers 4
python3 sfx.py build/video_sem_audio.mp4 build/mix.mp4
ffmpeg -i build/mix.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 256k -movflags +faststart final.mp4
python3 tools/center_check.py final.mp4
```

## `scenes.js` (cada cena vai da palavra `w` até a próxima cena)

```js
{ w: 0, video: { src: 0.6, speed: 1, track: "w", ww: 1750, z0: 1.08, z1: 1.0 },   // imagem inteira, bordas desfocadas
  em: [5, 10],                                                                      // palavras em destaque (vermelho)
  titles: [{ at: 10, text: "normalizar", size: 240, y: 1270 }] },                   // palavra gigante ao fundo
{ w: 11, poster: { photo: "senna_oculos1", meta: "AYRTON SENNA\n...", r: 360, cy: 1000, h: 1500 },
  titles: [{ at: 19, text: "1988", size: 440, y: 1100, style: "red" }] },          // style: red | outline
{ w: 75, video: { photo: "senna_prost_close", pcx: 0.24, behind: true } },         // foto em tela cheia, centrada em pcx
{ w: 87, video: { src: 140.5, track: "p", dim: true, cuts: [{ at: 96, src: 143.2, track: "p" }] },
  speaker: { name: "Alain Prost", role: "Sobre Senna" } },                           // fala de piloto
{ w: 135, video: { file: "batida", src: 8.0, speed: 0.6, track: "w", ww: 2100, freeze: 141 },
  fx: [{ type: "stamp", at: 141, text: "ABANDONO" }] },
{ w: 303, end: true },                                                              // tela final "Senna Fanpage"
```

### Recursos novos (vídeo "O garoto que Mônaco ignorou", em `video-rei-de-monaco/`)

```js
{ w: 0, open: true, hud: ["MONACO GRAND PRIX", "MONTE CARLO · 03.06.1984", "A. SENNA — TOLEMAN TG184"],
  video: { src: 12.6, track: "w", ww: 1500, nopull: true,                 // nopull: quadro 0 nítido (sem foco de entrada)
    cuts: [{ atT: 1.12, photo: "trofeu_monaco_sorriso", flash: true }] }, // atT: corte em segundos (relance do final)
  fx: [{ type: "hook", lines: ["Eles ignoraram", "esse garoto"], y: 1190, until: 5 },   // gancho escrito no quadro 0
       { type: "circle", atT: 0.2, untilT: 1.1, x: 870, y: 760, rx: 125, ry: 160 }] }, // círculo vermelho desenhado
{ w: 5, muffle: true, ... },                        // som abafado (passa-baixa em filmagem + efeitos; voz limpa)
{ w: 23, open: true, ... },                         // o som abre de uma vez: heavy hit + energy shot + motor
{ w: 121, enter: { type: "portal", x: 540, y: 820 }, ... },                       // a cena abre num círculo a partir de um ponto
{ w: 197, enter: { type: "reflex", x: 540, y: 760, w: 760, h: 300, r: 150 }, ... }, // aparece espelhada no visor/retrovisor e cresce
```
- **Mural com câmera contínua** (`board`): `{ w, board: { items: [...], cam: [...] } }`. Itens no papel de 4000x6000:
  `video` (src, w, gray, speed), `photo` (photo, w, h), `cut` (recorte sobre círculo vermelho), `text` (size, style
  red/outline), `label`, `line` (from, to, bend, dash). Cada item entra na palavra `at`. `cam`: `{ at, x, y, z }`
  (a câmera vai até lá em 0,85 s) e por último `{ at, item: "id" }`, que mergulha no vídeo até ele ter 1750 px de
  largura; a cena seguinte com `video: { cont: true }` continua do mesmo quadro, sem corte. Conteúdo do mural fica na
  faixa de cima (a legenda desce para 1500 px nessas cenas): com zoom z, cabem 960/z px de largura.
- `fx` `cutin`, `streaks`, `split`, `cards`; `enter: { type: "band" }`.
- `gray: true` no vídeo ou num corte: flashback em preto e branco. `hud: [topo, data, rodapé]` troca a moldura por cena.
- `counter` aceita `dec: 3` (ex.: `to: 1427, dec: 3` → "+1,427s"); `year` aceita `prefix` e `label` (ex.: P13 → P2, "POSIÇÃO").
- Títulos aceitam `atT` / `untilT` (segundos).
- Som original: o motor grava um evento `src` por trecho de filmagem; `sfx.py` toca o áudio da fonte no mesmo tempo da
  imagem. Trechos com narrador de TV ou entrevista (detecção de voz Silero do faster-whisper) não entram como estão:
  em cena de carro entra o motor limpo de `assets/costas.mp4`; com pessoas, vira murmúrio grave de público.
- Recorte limpo para pôster: `python3 tools/mascara_limpa.py nome` (uma foto por vez; BiRefNet usa muita memória e o
  kernel mata o processo se rodar duas juntas). Confira `scratchpad/recorte/<nome>_check.jpg` (vermelho e branco).
- O id de arquivo extra não pode ter "_" (a chave do quadro usa "_" como separador): `costas.mp4`, não `mclaren_costas88.mp4`.
- Fonte nova: zere `LETTERBOX` e ajuste `EXTRA` em `frames.py`.

- `track`: `p` pessoa, `c` carro, `a` qualquer um (rastreados, com máscara para texto atrás), `x` recorte fixo em `cx`,
  `w` quadro inteiro com cópia desfocada nas bordas e carro centralizado.
- `behind: true` põe os títulos atrás do sujeito recortado. `ramp: [w0, w1, vel]` câmera lenta entre palavras.
- `fx`: `counter`, `ring`, `map`, `stamp`, `lower`, `track` (retícula), `chip`, `year`, `reticle`.
- Outras fontes: `file: "batida"` lê `assets/batida.mp4`; registre a faixa útil em `EXTRA` no `frames.py`.
- Fontes com faixas pretas: registre em `LETTERBOX` no `frames.py`.

## Problemas já resolvidos

- Imagem nítida do modo `w` sumia: em CSS, `inset: auto` depois de `left/top` anula o `left: 50%`. Ponha `inset` antes.
- Detector não achava F1 como "car": confiança 0,12–0,15 e classes de veículo (2, 3, 4, 5, 7, 8).
- Tracker pegando outra pessoa: troque para `track: "x"` com `cx` medido na folha de contato.
- Primeiro quadro borrado derruba a retenção: na cena 0, desligue o desfoque de entrada (`pull`) e ponha o gancho
  escrito já em t = 0.
