# Fluxo dos vídeos verticais (TikTok/Reels/Shorts)

- O usuário manda **um MP3 de narração** por vídeo; o vídeo é gerado a partir dele.
- **Todo vídeo final tem de passar de 1 minuto** (monetização do TikTok). Se a narração tiver menos, avise antes de montar.
- Formato: 1080x1920, 30 fps, H.264 + AAC.
- Projeto modelo: `video-senna-monaco/` (motor HTML + Playwright + ffmpeg):
  1. `assets/narracao.mp3`, `assets/fonte.mov` (filmagem horizontal que o usuário manda) e `assets/filmagem.mp4` (só o ronco de motor)
  2. `roteiro.txt` com o texto exato da narração
  3. `HF_HUB_DISABLE_XET=1 python3 align.py assets/narracao.mp3` (faster-whisper; tempo de cada palavra)
  4. `scenes.js`: cenas por índice de palavra; misture filmagem em tela cheia (`video:`) com papel quadriculado e gráficos
  5. `node render.mjs --needs` + `python3 frames.py assets/fonte.mov` (extrai só os quadros usados, recorte 9:16 por `cx`, 2x lanczos),
     depois `node render.mjs` e depois `python3 sfx.py build/video_sem_audio.mp4 build/final.mp4`
- **Efeitos sonoros: só os gravados** do banco `assets/sfx/` (recortado por `sfx_banco.py` a partir dos vídeos de
  "sound effects breakdown" que o usuário mandou). Nunca use efeitos sintetizados: o usuário achou artificiais.
  Poucos efeitos, bem abaixo da voz.
- O repositório é público: narração, filmagem, banco de efeitos e vídeos finais não vão para o Git.
- Plugin instalado: `edit-labs-ai` (skills de edição vertical); setup em `~/.local/share/edit-labs-ai`.

## Retorno do usuário sobre o vídeo do Senna (para a próxima versão)
- Tirar a janela de notificação com cursor clicando ("Erro na curva Portier").
- Tirar os cartões de citação com letra cursiva/itálica e qualquer fonte itálica: só fonte reta, profissional.
- Falas de pilotos: foto ou vídeo do piloto em tela cheia, fundo escurecido e levemente desfocado, fala como legenda embaixo.
- Filmagem em tela cheia em todas as cenas; gráficos por cima; muitos efeitos do banco gravado; máxima qualidade de imagem.
- O usuário vai mandar mais vídeos e imagens do Senna e do Prost (batidas etc.) para usar.

## Preferências do usuário sobre a filmagem (vídeo do Drive, Mônaco 1988)
- Priorizar a McLaren do Senna vista de costas (abertura do vídeo, 0–16 s) e a sequência dele saindo do carro,
  tirando capacete, balaclava branca e protetores de ouvido (20–66 s). Encaixar conforme a narração.
- Não usar as cenas de chuva / chão molhado neste vídeo (Mônaco 1988 foi no seco). Não é regra geral: em roteiro com chuva, pode usar.
- Evitar trechos com legenda queimada na imagem (68–91 s da fonte) e logos/sobreposições da F1.

## Estilo atual dos vídeos (versão 5 do Senna)
- Editorial "pôster": recortes do piloto sem fundo sobre círculo vermelho, palavras gigantes atrás do piloto,
  depois corte para filmagem em tela cheia. Cor permitida (não precisa ser preto e branco). Sem placar.
- Piloto (rosto) ou carro sempre no centro da tela (rastreamento YOLO em `frames.py`, modos p/c/a).
- McLaren de costas (abertura): imagem nítida no meio com bordas desfocadas (modo `w`), nunca faixas pretas.
- Legenda dinâmica estilo CapCut (referência do usuário): 1–3 palavras, finas em cima, principal enorme e grossa
  embaixo, cada palavra sobe no instante em que é falada; nunca palavra fraca sozinha embaixo; fonte reta.
- Sem ronco de motor constante em loop (o usuário achou estranho). Música só quando o usuário mandar a faixa (aí com tratamento cinematográfico: abafar, sumir antes da virada, crescer na glória). Mas o vídeo não pode ficar mudo: use o som original do material (motor passando etc.) sincronizado com a cena na tela, baixo sob a voz.
- Legenda em Poppins (fonte escolhida pelo usuário no CapCut). Final: barra de busca com "Senna Fanpage" (nome da página).
- Banco de efeitos inclui o vídeo aura.fx (riser, glass shine, camera flash/charge, glitch, thunder).

## Retorno do vídeo "O garoto que Mônaco ignorou"
- Vídeo limpo: nada nos cantos/bordas (sem moldura, código de barras, timecode, contador). Pouca informação por vez.
- Sons suaves (nada de soco/pancada). Banco novo "Just Sfx" (`js_*`).
- Câmera não pode cortar cabeça/carro: modo `w` (imagem inteira no meio, desfoque nas bordas), zoom leve.
- Recorte sem fundo só de foto com o sujeito inteiro (nada encostando na borda da foto).
- Motion graphics: mural com câmera contínua que mergulha num vídeo e vira tela cheia (sem corte seco, a informação
  continua na tela cheia). Tela cheia é a maior parte do vídeo; alguns trechos de papel branco com círculo vermelho.
- Recusado: transição de retrovisor/reflexo; "relance" de foto que não combina com a frase.
