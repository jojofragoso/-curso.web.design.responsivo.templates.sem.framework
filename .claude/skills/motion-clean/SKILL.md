---
name: motion-clean
description: Edita QUALQUER vídeo que o usuário mandar no estilo "motion graphic clean" estudado nas 11 referências dele — fundo claro (ou preto) com formas 3D gigantes desfocadas, objetos 3D flutuando com sombra (cérebro, relógio, cadeado, moeda, globo, pílula, peão, celular…), pessoa recortada com texto atrás dela, tipografia sans pesada + serifa itálica, palavras entrando com desfoque de movimento, cursor clicando, caixas de seleção, chips, janelas de diálogo, zoom blur a cada corte, e o kit de efeitos sonoros (swish, whoosh, click, pop, impact, riser, shimmer). Use SEMPRE que o usuário mandar um vídeo para editar, a menos que ele peça outro estilo (ilustrado = fato-resumido-animacao; cartões vermelho/preto = tipografia-cinetica).
---

# Motion Clean: editar vídeos no estilo motion graphic

**Este é o estilo padrão sempre que o usuário mandar um vídeo para editar.**

Leia `references/estilo.md` antes de começar. Ele traz:
- fundo;
- objetos 3D;
- tipografia;
- interface (UI);
- câmera;
- sons medidos.

## Regras fixas

1. **Formato:** vertical 1080×1920, 30 fps, H.264 CRF 17.
2. **Áudio:**
   - Voz/áudio **original** do vídeo do usuário, sem cortes.
   - Por baixo vai o kit de `scripts/sfx_motion.py`, com volume de cerca de 0,42.
   - A trilha é ligada só se o vídeo original não tiver música.
3. **Texto = fala:**
   - Cada palavra entra no instante em que é dita.
   - Não invente frases, números ou textos de botão que contradigam a fala.
4. **A cada 0,6–2,5 s, um plano novo**, sempre com:
   - entrada em zoom blur (o motor já faz);
   - algo mexendo (objeto girando, zoom lento, cursor).
5. **Cada palavra-chave ganha uma imagem literal:**
   - um objeto 3D (`MG.prop`);
   - ou um elemento de UI (chip, diálogo, busca, interruptor, barra, contador);
   - ou a pessoa com texto atrás.
6. **Não copie das referências:**
   - logos, @, marcas e produtos delas;
   - cartões finais do TikTok;
   - personagens de filmes.
7. **Pessoa:**
   - Recorte com `scripts/recortar.py`.
   - Tire do quadro legendas queimadas, tarjas, QR codes e marcas d'água do original, ajustando o recorte de origem (`src`).

## Fluxo

1. **Preparar a pasta de trabalho no scratchpad:**
   - Copie `assets/*` (motor `mg.js`, `template.html`, `fonts/`, `globo.jpg`, `exemplo_cenas.js`) e `scripts/*`.
   - Rode `npm install three@0.169.0`.
   - Na página, troque `SCENES_FILE` pelo arquivo de cenas.
2. **Dependências**, se faltarem:
   - `pip install faster-whisper mediapipe librosa`
   - `apt-get install -y libegl1 libgles2` (o MediaPipe precisa)
   - O modelo `selfie_multiclass_256x256.tflite` fica em storage.googleapis.com (`mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/`).
3. **Transcrever com tempo por palavra:**
   - `HF_HUB_DISABLE_XET=1 python3 scripts/transcrever.py video.mp4 tr.json`
   - Precisa de `huggingface.co` e `us.aws.cdn.hf.co` liberados.
   - Confira nomes e números pela legenda queimada, se houver.
4. **Quadros e recorte:**
   - Rode `ffmpeg -i video.mp4 -vf "crop=…,scale=…" -q:v 3 frames/%05d.jpg` (em cor, tirando barras pretas e tarjas).
   - Rode `python3 scripts/recortar.py frames cut selfie_multiclass.tflite`.
   - Crie `quadros.js` com `window.NFRAMES=…;window.FPS_SRC=30;window.HAS_CUT=true;`.
   - Se o original muda de layout (gráfico de um lado, pessoa do outro), meça os instantes da troca e use `src` diferente em cada trecho.
5. **Roteiro de planos:** para cada ideia da fala, anote:
   - as palavras com os tempos;
   - a palavra-chave (que vai em serifa itálica);
   - a imagem (prop, UI ou pessoa);
   - o tema (claro/escuro).

   Alterne claro e escuro nas viradas.
6. **Arquivo de cenas** (modelo real em `assets/exemplo_cenas.js`): `window.TOTAL` e `window.SHOTS=[{t0,t1,theme,blobs,props(L,t),under(L,t),draw(L,t),over(L,t),cam}]`.
   - **Camadas:** `under` desenha atrás (texto atrás da pessoa), `draw` desenha na frente e `props` posiciona o 3D.
   - **3D:** `MG.prop(nome,{x,y,s,rx,ry,rz,layer:'back'|'mid'|'front',color,id})`. Com `id` o objeto é clonado para ter vários iguais. Os nomes disponíveis são `pilula`, `moeda`, `celular`, `relogio` (use `MG.clock(t,g)`), `cadeado`, `ampulheta`, `globo`, `lente`, `pontos`, `banco`, `cerebro`, `cubo`, `lupa`, `chave` e `peao`. Crie novos em `buildProps()` com o mesmo acabamento fosco.
   - **Pessoa:** `MG.person(t,{mode:'cut'|'card', src, hgt, bottom, cx | x,y,w,h,r, zoom, gray, blur, shadow})`
   - **Texto:**
     - `MG.line(t,[[palavra,t0,{k:'serifI',s,mark,strike}],...],x,y,{s,k,c,mode:'up'|'blur'|'scale'})`
     - `MG.word(...)` e `MG.fitS(...)`
     - fontes `k`: `sans`, `black`, `semi`, `med`, `serif`, `serifI`, `play`
   - **UI:** `cursor`, `selection`, `chip`, `dialog`, `search`, `toggle`, `bar`, `underline`, `circleMark`, `counter`
7. **Revisar:**
   - Rode `node scripts/snap.js pagina.html pasta t1 t2 ...` e monte uma folha com `ffmpeg tile`.
   - Confira: texto igual à fala; nada cortado; a pessoa sem sobras do original; um objeto ou UI por ideia; o ritmo.
8. **Renderizar:** `scripts/run.sh pagina.html saida TOTAL_QUADROS 4 150`. É retomável; rode em segundo plano.
9. **Som:**
   - Monte `deixas.json`:
     - `whoosh` em cada corte;
     - `swish` em cada palavra-chave e texto que entra;
     - `click` com o cursor;
     - `pop` em cada objeto/ícone, subindo o tom em sequência;
     - `impact` nas revelações, com `riser` antes;
     - `shimmer` no destaque;
     - `tick` com relógio;
     - `typing` na busca.
   - Rode `python3 scripts/sfx_motion.py deixas.json sfx.wav DURACAO [0=sem trilha]`.
   - Mixe com o comando do topo do script.
10. **Entregar:**
    - Gere a folha de contato final.
    - Confira os quadros com `ffprobe`.
    - Envie com SendUserFile.
    - Resuma em poucas linhas e avise que a pasta é temporária.
