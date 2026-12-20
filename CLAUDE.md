# Fluxo dos vídeos verticais (TikTok/Reels/Shorts)

- O usuário manda **um MP3 de narração** por vídeo; o vídeo é gerado a partir dele.
- **Todo vídeo final tem de passar de 1 minuto** (monetização do TikTok). Se a narração tiver menos, avise antes de montar.
- Formato: 1080x1920, 30 fps, H.264 + AAC.
- Projeto modelo: `video-senna-monaco/` (motor HTML + Playwright + ffmpeg):
  1. `assets/narracao.mp3` e, se houver, `assets/filmagem.mp4`
  2. `roteiro.txt` com o texto exato da narração
  3. `HF_HUB_DISABLE_XET=1 python3 align.py assets/narracao.mp3` (faster-whisper; tempo de cada palavra)
  4. `scenes.js`: cenas por índice de palavra; misture filmagem em tela cheia (`video:`) com papel quadriculado e gráficos
  5. `node render.mjs` e depois `python3 sfx.py build/video_sem_audio.mp4 build/final.mp4`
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
