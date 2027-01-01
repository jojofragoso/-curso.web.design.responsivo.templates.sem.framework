# Guia de estilo: tipografia cinética sobre o vídeo do orador

Este guia saiu da análise quadro a quadro da referência do usuário. É um short de 24,7 s, 720×1280, em que o trecho de uma fala é reeditado com tipografia cinética.

**Importante:** a referência era um **anúncio**. A moldura em volta **não faz parte do estilo** e nunca deve ser imitada. Isso inclui:
- os textos do topo ("Editado pelo… / Clique em Saiba mais");
- a interface de editor (chat lateral, timeline, forma de onda, miniaturas, relógio);
- o monitor 3D;
- a tela final com o botão "Saiba mais".

O estilo é só o **cartão central 9:16**. O vídeo final ocupa a tela inteira, 1080×1920, com esse cartão.

## 1. A ideia

- A fala original, com o áudio original, é recortada em **planos curtos** de 0,6 a 3 s, com **cortes secos no ritmo das palavras**.
- Cada plano mostra **a frase escrita** e **uma imagem literal** da palavra-chave: ícone, gráfico ou o próprio orador.
- O texto é o protagonista. Não existe uma legenda separada, porque a tipografia **é** a legenda.

## 2. Paleta (três cartões)

| Cartão | Cor | Uso |
|---|---|---|
| Preto | `#121212` com vinheta | Drama, o orador em P&B, ícones escuros. Destaque em vermelho `#ff2a55`. |
| Vermelho | `#b3102f` com linhas de varredura finas e brilho central | Impacto. Texto em branco. |
| Creme | `#ebe8e0` | Explicação, ícones desenhados, listas. Texto em preto `#151515`, destaque em vermelho. |

- Alterne os cartões a cada plano, nunca dois iguais seguidos quando dá para evitar.
- Por cima de tudo vai grão leve de filme.

## 3. Tipografia

- **Inter Display Black** para a **palavra-chave**. É gigante (150–330 px), em caixa baixa, com espaçamento normal e sombra suave no escuro e no vermelho.
- **Inter Display Light Italic** (60–100 px) para as palavras de ligação: "Toda vez que", "possivelmente fosse", "pelos", "que são".
- **Medium Italic** para frases curtas inteiras.
- **Entrada:** cada palavra surge **no instante em que é falada**, saindo do **desfoque** (blur de 18–26 px até 0, com fade, em cerca de 0,2 s).
- **"O vermelho corre letra a letra":** a palavra-chave nasce branca (ou preta) e as letras viram vermelhas uma a uma.
- **Hierarquia por linha:**
  - linha pequena em itálico em cima;
  - palavra-chave gigante no meio;
  - complemento pequeno embaixo.

## 4. Vídeo do orador

- **Sempre em P&B**, com contraste alto e vinheta.
- **Tira** tudo o que veio no vídeo original: legendas queimadas, tarjas, QR codes, gráficos e logos. Recorte só o orador.
- **Formas de uso:**
  - **Super zoom** de abertura: tela cheia, zoom de 2,1 para 1,5 e escurecido, com o texto por cima.
  - **Encolhe num cartão** de cantos arredondados sobre o fundo vermelho ou preto, com zoom lento.
  - **Moldura no rosto:** cartão com borda branca ou vermelha.
  - **Desfoca** o vídeo quando o texto precisa de foco.

## 5. Técnicas de animação (vocabulário da referência)

| Técnica | Quando usar |
|---|---|
| Risco na palavra (linha vermelha ou preta atravessando) | Negação, algo proibido, "não pode", "combater" |
| Círculo desenhado em volta da palavra | Rótulo forte, acusação ("traficantes", "mendigo") |
| Tarja preta que esconde a palavra | Algo que some, não se deve mostrar ou gastar |
| Bonecos (peões) surgindo um a um; um fica vermelho | Pessoas, multidão, "um entre muitos" |
| Um peão só, no escuro | Pessoa isolada, vilão, exceção |
| Gangorra ou balança pendendo | Comparação, "mais", "menos", "mais fácil" |
| Comprimidos flutuando e girando | Drogas, remédio, caos, "estourou" |
| Moeda "R$" girando | Dinheiro, conta, preço, rendimento |
| Mapa do Brasil | "Internamente", "no país" |
| Blocos que se acendem em sequência | Contagem ("seis meses"), progresso |
| A tela vira (giro do cartão) na palavra | Virada, "uma troca", "por outro lado" |
| Empilhar frases, com as anteriores ficando cinza | Listas, "vende / compra", enumerações |
| Contador animado | Números e porcentagens |
| Tremida curta | Impacto, palavra de choque |

## 6. Ritmo

- **Corte seco no começo de cada ideia** (no primeiro tempo da palavra), com whoosh curto.
- Cada plano tem um **zoom lento** de 1,00 para 1,05, ou um movimento do ícone. Nada fica parado.
- Um plano novo a cada 0,6–3 s.
- **Fim:** o orador num cartão com moldura, ou a última palavra gigante, e fade curto.

## 7. Som

- Sempre o **áudio original** da fala.
- Por baixo, efeitos discretos:
  - whoosh nos cortes;
  - pop nos ícones;
  - tick no vermelho que corre e nos contadores;
  - thud ou drum nas palavras de impacto;
  - "err" nos X.
- Trilha suave opcional, em volume baixo (o `sfx.py` gera).
