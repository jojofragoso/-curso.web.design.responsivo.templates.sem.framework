# Aprendizados por vídeo

Uma entrada por vídeo: data, título, o que funcionou, o que o usuário pediu para mudar e o que deu errado. Os agentes atualizam as próprias regras a partir daqui.

## 2027-01-01 · Teste: Ronaldo Angelim (Flamengo 2009)
- **Pedido de mudança**: narração "horrível" e sem relação com a referência. Saiu sensacionalista, com frases-soco e suspense de filme. A referência é conversa explicativa e reflexiva com o público. Virou regra no agente-roteiro.
- **Preferências do usuário**: vídeo curto para teste (cerca de 30 s); a frase que ele manda incluir entra exatamente como ele mandou e onde ele mandou (aqui, abrindo o vídeo).
- **Material**: o usuário forneceu um clipe de 66 s com a marca ZICOPAGE e tem permissão de uso. A narração veio do ElevenLabs, na voz "Joeliton meia idade", modelo eleven_v4.

- **Música**: o usuário mandou a trilha (um vídeo com áudio) e disse que o pico fica em 1:16. Eu coloquei o pico no gol, e ele corrigiu: **o pico vai na apresentação do jogador** (cartão de título). Virou regra no agente-som e na skill.
- **Técnico**: a granulação do grade deixa o arquivo enorme com CRF 18 (175 MB para 33 s). A exportação agora usa taxa de bits fixa de 14 a 16 Mbps (58 MB).
- **Nomes longos no título** ("RONALDO ANGELIM") estouravam a largura. O `legenda.py` agora ajusta o tamanho da fonte pelo número de letras.
- **Pausa do título** (o usuário mostrou o vídeo "BARÇA" do mesmo criador): o narrador para, a música sobe e o título aparece; depois a narração volta. Medido: pausa de 7,7 s e música +11 dB. Aplicado na versão 2 do teste (pausa de 5,5 s depois de "Ronaldo Angelim"). Na mixagem, a normalização final virou linear para não achatar a subida, e a música é salva em WAV float para não estourar.
- **Volume da música sob a voz**: o usuário pediu +10% durante a narração; o ganho passou de -17 para -16,2 dB e virou o padrão.
