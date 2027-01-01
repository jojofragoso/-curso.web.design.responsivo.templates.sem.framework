---
name: video-futebol
description: Produz os vídeos da página de TikTok de histórias emocionantes e inspiradoras do futebol, no estilo do vídeo de referência do usuário (gancho com paradoxo, narrador na câmera, cartão de título com NOME + frase manuscrita, legenda pequena no centro, cortes rápidos, cor escura e dramática, música emocional por baixo da voz). Use sempre que o usuário mandar um tema, uma ideia, um jogador ou um áudio MP3 para virar vídeo de futebol.
---

# Vídeo de futebol no estilo da referência

Leia primeiro `referencia.md` (nesta pasta): é a análise medida do vídeo-modelo.
Depois leia `aprendizados.md` na raiz do projeto: são as correções de vídeos anteriores, que valem mais do que este arquivo quando contradizem algo aqui.

## Entradas possíveis
1. **Tema ou ideia** (ex.: "a história do Cafu"): começa no passo 1.
2. **Áudio MP3 pronto**: pule o roteiro. Peça o texto falado se ele não veio junto (o alinhamento precisa do texto) e comece no passo 3.
3. **Roteiro pronto**: comece no passo 2.

## Passo a passo (cada passo tem um agente dono)
1. **Roteiro** (`agente-roteiro`)
   - Pesquisa e checagem dos fatos.
   - Roteiro marcado com as partes: gancho → narrador → título → tese → origem → escalada → reflexão → legado → fechamento.
   - **Mostre o roteiro ao usuário e espere aprovação antes de seguir.**
2. **Narração**
   - Se o conector do ElevenLabs estiver disponível, gere com a voz que o usuário escolheu e registre a voz em `aprendizados.md`.
   - Senão, peça o MP3 ao usuário.
   - Não gaste créditos sem o roteiro aprovado.
2b. **Pausa do título**: o MP3 de narração quase sempre vem corrido. Abra a pausa: `bash scripts/pausa_titulo.sh narracao.mp3 FIM_DO_GANCHO 5.5 narracao_pausa.wav` (corte logo depois da frase que apresenta o jogador, se houver). Some a pausa a todos os tempos de fala depois do corte.
3. **Alinhamento**: `python3 scripts/alinhar.py narracao.mp3 roteiro.txt falas.json --max-palavras 4`. Gera os cartões de legenda com tempos e os tempos de cada frase.
4. **Material visual** (`agente-video`)
   - Liste por frase qual imagem entra: clipe, foto ou narrador.
   - Use material do usuário, banco livre de direitos ou imagens geradas. Informe os trechos sem material.
   - Clipe horizontal: `python3 scripts/reenquadrar.py clipe.mp4 clipe_9x16.mp4 --zoom 1.3` (segue o rosto ou a pessoa e deixa o jogador centralizado).
   - Foto: `bash scripts/foto_motion.sh foto.jpg foto.mp4 DURACAO in|out|esq|dir`.
   - Narrador na câmera: só se o usuário mandar gravações dele. Senão, esses trechos viram close do protagonista.
5. **Montagem** (`agente-video`): escreva a lista de edição (`edl.json`) e rode `python3 scripts/montar.py edl.json montagem.mp4`. O script corta, aplica velocidade, zoom lento e cor por plano e junta tudo.
   - Planos de 0,5 a 1,5 s (mediana de cerca de 0,8 s), com rajadas curtas no clímax. Corte seco como padrão e desfoque de movimento em poucas transições.
   - Cada cena é cortada exatamente no tempo do cartão de legenda ou da frase.
   - Gere a lista de cortes (`cortes.json`) para o som.
6. **Som** (`agente-som`)
   - Música emocional sem letra, livre de direitos ou do usuário.
   - **O pico da música cai na apresentação do jogador** (cartão de título), no começo da pausa do título. Durante a pausa a música sobe cerca de 4,8x (+13,6 dB) e fica uns 6 a 8 dB acima da fala. Faça isso com automação de volume no arquivo da música, salvo em WAV float. Se o usuário disser onde está o pico, comece a música em (pico − tempo da apresentação). Suba a música ali. Efeitos só nas transições fortes.
   - Mixagem: `bash scripts/mix.sh narracao.wav musica.mp3 efeitos.wav audio_final.wav -16`.
7. **Imagem** (`agente-imagem`)
   - `bash scripts/grade.sh montagem.mp4 tratado.mp4 padrao`. Use `dor` na infância e nas derrotas, `gloria` nos títulos e `arquivo` em fotos e vídeos antigos. Pode tratar cada trecho com um preset antes de juntar.
8. **Legenda e título**
   - Monte `legenda.json` com as `falas` do passo 3 e o `titulo` (NOME em maiúsculas + frase-tema curta em maiúsculas, nos tempos do cartão de título, cobrindo toda a pausa). O título pode ser o jogador ou o time.
   - `python3 scripts/legenda.py legenda.json legenda.ass`.
   - Queime com `ffmpeg -i tratado.mp4 -i audio_final.wav -vf "ass=legenda.ass:fontsdir=<pasta da skill>/fonts" -map 0:v -map 1:a -c:v libx264 -b:v 14M -maxrate 16M -bufsize 32M -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -r 30 -shortest final.mp4`.
9. **Revisão** (`agente-revisor`): confere o vídeo final contra `referencia.md` e a lista de verificação dele. Só entregue depois de aprovado.
10. **Entrega e aprendizado**
    - Mande ao usuário o MP4 final, a faixa de música e efeitos separada e a legenda do post com hashtags.
    - Depois do retorno do usuário, registre em `aprendizados.md` e atualize os agentes (regra de melhoria contínua do `CLAUDE.md`).

## Padrões técnicos
- Vídeo 1080×1920, 30 fps, H.264, yuv420p.
- Áudio AAC 48 kHz, cerca de -14 LUFS, pico até -1 dBTP.
- Legenda: Inter Display SemiBold, cerca de 80 px, branca, centro exato (y = 960), de 2 a 5 palavras, sem contorno, sombra suave.
- Título: Anton gigante + Permanent Marker (fontes em `fonts/`).
- Fontes: Inter e Anton e Permanent Marker têm licença OFL, livres para uso.

## Dependências
Instale se faltar: `ffmpeg`, `pip install "opencv-python-headless<5" numpy`. A versão 5 do OpenCV removeu o detector de rosto usado.
