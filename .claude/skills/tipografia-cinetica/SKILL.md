---
name: tipografia-cinetica
description: Reedita um vídeo de alguém falando (corte, podcast, entrevista, discurso) no estilo "tipografia cinética" da referência do usuário — cartões preto/vermelho/creme, orador em P&B com super zoom e moldura, palavras que surgem do desfoque no ritmo da fala, palavra-chave gigante em Inter Display Black, vermelho correndo letra a letra, riscos, círculos, tarjas, peões, moedas, comprimidos e "a tela vira". Use SEMPRE que o usuário mandar um vídeo de uma pessoa falando para "editar", "aplicar esse estilo", "editar nesse estilo" ou "fazer igual à referência de tipografia".
---

# Tipografia cinética sobre o vídeo do orador

**Sempre que o usuário mandar um vídeo para editar nesse estilo, siga esta skill.**

Para ilustração animada sem o orador, a skill é a outra, `fato-resumido-animacao`.

Leia `references/estilo.md` antes de começar. Ele traz:
- paleta;
- fontes;
- vocabulário de técnicas;
- ritmo.

## Regras fixas

1. **Formato:** vertical 1080×1920, 30 fps. O vídeo final é **só o cartão**, em tela cheia.
2. **Nunca imite a moldura do anúncio da referência.** Isso inclui:
   - os textos "Editado pelo… / Clique em Saiba mais";
   - a interface de editor (chat, timeline, forma de onda, miniaturas, relógio);
   - o monitor 3D;
   - o botão final.
3. **Áudio original** da fala, sem cortes. Os efeitos vão por baixo, via `scripts/sfx.py`, com volume de 0,3 a 0,35.
4. **Orador em P&B:** recorte só a pessoa. Tire legendas queimadas, tarjas, QR codes, gráficos, logos e marcas d'água do vídeo original.
5. **Texto = fala:** cada palavra aparece no instante em que é dita, saindo do desfoque. Não invente frases nem números, e corrija só erros claros da transcrição.
6. **Cada plano tem uma técnica** da tabela do guia, escolhida pelo sentido da palavra-chave.
7. **Alterne os cartões** (preto, vermelho, creme) com cortes secos no ritmo das palavras.

## Fluxo

Organize numa pasta no scratchpad. Copie para lá:
- `assets/engine.js`
- `assets/brasil.js`
- `assets/fonts/`
- `assets/template.html` (troque `SCENES_FILE` pelo arquivo de cenas)

1. **Transcrever com tempo por palavra:**
   - `pip install faster-whisper` (se faltar).
   - Rode `HF_HUB_DISABLE_XET=1 python3 scripts/transcrever.py video.mp4 tr.json`.
   - Precisa de `huggingface.co` e `us.aws.cdn.hf.co` liberados na rede do ambiente.
   - Se o vídeo já tem legenda queimada, use-a para conferir nomes e números.
2. **Achar o enquadramento do orador:**
   - `ffmpeg -vf cropdetect` mostra a faixa de vídeo útil.
   - Veja alguns quadros e anote onde fica o rosto.
   - Se o original alterna layouts (gráfico de um lado, pessoa do outro), meça os instantes da troca pelo brilho de uma região e use um recorte diferente em cada trecho.
3. **Extrair os quadros:** `scripts/quadros.sh video.mp4 pasta W:H:X:Y`. Gera `frames/%05d.jpg` em P&B e `quadros.js`.
4. **Roteiro de planos:** liste cada frase com:
   - a palavra-chave;
   - o cartão;
   - a técnica;
   - o enquadramento do orador.

   Cada plano dura de 0,6 a 3 s, e os cortes caem no tempo da primeira palavra da ideia.
5. **Arquivo de cenas** (modelo em `assets/exemplo_cenas.js`): `window.TOTAL` e `window.SHOTS=[{t0,t1,draw(ctx,L,t)}]`. As funções de `K.*` se dividem assim:
   - **Fundos:** `bg(ctx,'black'|'red'|'cream')`
   - **Orador:** `video(ctx,t,{x,y,w,h,src:[sx,sy,sw,sh],cx,cy,zoom,r,border,blur,dim,shadow})`
   - **Texto:**
     - `line(ctx,t,[[palavra,t0,(cor)],...],x,y,{size,kind:'light'|'med'|'black',color})` para a frase que surge palavra a palavra.
     - `text(...)` e `fit(...)` para a palavra gigante, com `run:{k,color}` para o vermelho que corre letra a letra.
     - `inBlur(k)` para a entrada saindo do desfoque.
   - **Anotações:** `strike`, `ring`, `tarja`, `underline`, `xmark`
   - **Ícones:** `pawn`, `pill`, `coin`, `gift`, `plane`, `seesaw`, `brasil`, `blocks`. Crie novos no mesmo traço: simples, com sombra suave, em branco, preto ou vermelho.
   - **Câmera:** `push`, `shake`, `flip`
6. **Revisar:** rode `node scripts/snap.js pagina.html pasta t1 t2 ...` e monte uma folha com `ffmpeg tile`. Confira:
   - o texto bate com a fala?
   - o orador aparece sem sobras do original (QR, legenda)?
   - nada foi cortado?
   - os cartões alternam?
7. **Renderizar:** `scripts/render_partes.sh pagina.html saida TOTAL_QUADROS 4 150`. É retomável e deve rodar em segundo plano.
8. **Som:** monte `deixas.json` com whoosh nos cortes, pop nos ícones, tick nas contagens e thud/drum no impacto. Rode `python3 scripts/sfx.py deixas.json sfx.wav DURACAO 0` (o 0 desliga a trilha; ligue se o vídeo não tiver música). Mixe com o comando do topo do `sfx.py`.
9. **Entregar:**
   - Gere uma folha de contato final.
   - Confira os quadros com `ffprobe`.
   - Envie com SendUserFile.
   - Diga em poucas linhas o que foi feito e avise que a pasta é temporária.
