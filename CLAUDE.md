# Projeto: vídeos de futebol para o TikTok

Página de histórias emocionantes e inspiradoras do futebol, em vídeos verticais 9:16, no estilo do vídeo de referência do usuário. O estilo é modelado a partir da referência, sem copiar o conteúdo do outro criador.

## Equipe de agentes (`.claude/agents/`)
1. **agente-roteiro**: escolhe a história, checa os fatos e escreve a narração marcada.
2. **agente-video**: escolhe clipes e fotos, monta, reenquadra em 9:16 com o personagem centralizado, faz o motion graphic e a legenda central.
3. **agente-som**: música, narração, efeitos de transição e corte, mixagem equilibrada.
4. **agente-imagem**: qualidade, tratamento de cor cinematográfico e exportação final.
5. **agente-revisor**: confere o vídeo final contra a referência antes da entrega.

Skill de produção: `.claude/skills/video-futebol/` (passo a passo, análise da referência em `referencia.md`, ferramentas em `scripts/` e fontes em `fonts/`). Use-a sempre que o usuário mandar um tema, uma ideia ou um MP3.

Fluxo de cada vídeo: roteiro → aprovação do usuário → narração → vídeo (montagem e lista de cortes) → som (mixagem alinhada aos cortes) → imagem (tratamento e exportação) → legenda e título → revisor → entrega ao usuário.

## Regra de melhoria contínua
Ao fim de cada vídeo:
1. Registre em `aprendizados.md` o que funcionou, o que o usuário pediu para mudar e o que deu errado (uma entrada por vídeo, com data).
2. Atualize a seção "Aprendizados" de cada agente envolvido com regras novas e concretas. Exemplo: "legenda com no máximo 3 palavras por vez".
3. Quando uma regra nova contradisser uma antiga, substitua a antiga em vez de acumular as duas.
4. Preferências que o usuário repetir viram regra fixa na seção principal do agente.

## Regras gerais
- Pessoas reais: nada de fatos, falas ou números inventados.
- Direitos autorais: clipes e músicas do usuário, livres de direitos ou gerados. Não baixar transmissões nem vídeos de outros criadores.
- Vídeo entregue sem legenda extra além da legenda central do estilo, salvo pedido diferente.
