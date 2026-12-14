# Pedidos do cliente — Achiles e Izael

Marque `[x]` quando a correção estiver feita e conferida. Detalhes das decisões de UX em `docs/decisoes-ux.md`.
Conferido no código em 14/12/2026.

## Izael (14/12/2026)

- [x] **1 - Perfil "Analista central" fora das opções de perfil.**
  Decisão: perfil provisório, "em construção"; o que faz aguarda o requisito (`docs/perguntas-analista-central.md`). Ainda não publicado.
- [x] **2 - Administrador central e Alta gestão central sem os menus Entregas e Indicadores.**
  Decisão: já existiam em desenv e producao; sem mudança de código.
- [x] **3 - "Inativar" da Iniciativa não pede confirmação.**
  Decisão: toda inativação abre a janela "Inativar" / "Cancelar" (Cancelar só fecha). Na lista e na ficha. Reativar não pede confirmação.
- [x] **4 - Detalhe da Iniciativa sem botão de voltar.**
  Decisão: botão Voltar no topo, à direita, em toda ficha e formulário.
- [x] **5 - Nova Iniciativa: breadcrumb e Cancelar voltam para Programa.**
  Decisão: trilha Iniciativas > Nova e Cancelar volta a Iniciativas; vindo do Programa, traz o programa e volta a ele.
- [x] **6 - Filtro de Etiqueta desconfigura a tela.**
  Decisão: lista em árvore com caixas (Dimensão > Tipo > Etiqueta), busca interna, "N selecionadas", sombra e animação.
- [x] **7 - Ícones iguais para Grupos e Dimensão; caixas de seleção com pouco contraste; Visualizar igual a Editar.**
  Decisão: ícones distintos; caixas com borda de 1 px e 16 px; Visualizar abre a ficha travada, com botão Editar.

## Achiles — ações e listas

- [x] **8 - Ações mudam de forma entre telas (lápis e etiqueta em Programas, "⋮" em Iniciativas).**
  Decisão: ícones em todas as listas (Edição → Visualização → Exclusão → outras), no máximo 4; acima disso, 3 ícones e "⋮". O "⋮" só em Iniciativas foi descartado (GESIS 7.5).
- [x] **9 - Só o nome do Programa é link; falta "Visualizar".**
  Decisão: nome é link em todas as listas, com ícone Visualizar.
- [x] **10 - Etiquetas são bolinhas idênticas, só ruído visual.**
  Decisão: mostram o nome, até 2 por linha, e "+N".
- [x] **11 - Botões de ação somem conforme a linha.**
  Decisão: sempre visíveis; o que não vale fica cinza, com o motivo na dica.
- [x] **12 - Tabelas com colunas demais.**
  Decisão: máximo de 6 colunas.
- [x] **13 - Usuários: aprovar só clicando na linha; deveria ter "⋮" em ações.**
  Decisão: Aprovar e Reprovar na coluna de ações; Reprovar pede justificativa.
- [x] **14 - Lixeira das metas verde e sem confirmação.**
  Decisão: ação negativa em vermelho; "Remover meta?" com Cancelar e Remover.
- [x] **15 - Inativar indicador exige entrar, inativar e salvar.**
  Decisão: inativar sai pela coluna de ações da lista.

## Achiles — Indicadores

- [x] **16 - Vinculado a 2 programas, mas o campo é de seleção única.**
  Decisão: aceita vários Programas ou Iniciativas.
- [x] **17 - "Referência temporal" da meta é texto livre.**
  Decisão: ano e órgão da meta em lista, só com os anos do plano.
- [ ] **18 - "Indicador vinculado *" é obrigatório, mas salva vazio.**
  Decisão: a definir — validar ao salvar.
- [x] **19 - Salvar e Cancelar só no topo do formulário longo (sugestão: barra fixa no rodapé).**
  Decisão: a barra de ações (Salvar, Cancelar, Excluir) fica no topo e é flutuante: acompanha a tela ao rolar, então não precisa de barra no rodapé.

## Achiles — PPA, Programa e página inicial

- [x] **20 - Plano vigente: "visualizar" no cadastro e "Editar" na página inicial. Pode editar?**
  Decisão: situação alterada sem entrar na tela; demais campos travam fora da elaboração.
- [x] **21 - Detalhe do Programa sem botão de voltar nem de editar.**
  Decisão: Voltar no topo, à direita.
- [x] **22 - Menu Cadastros: "Programa" no singular.**
  Decisão: "Programas".
- [x] **23 - Ordem do menu Cadastros não segue o método.**
  Decisão: PPA, Eixos, Objetivos, Problemas, Causas, Programas, Indicadores.
- [x] **24 - Ícone de Programa igual ao de Eixos.**
  Decisão: Programa `ti-stack-2`; Eixos `ti-layout-grid`.
- [x] **25 - "Adicionar ▾" sem a opção Documento.**
  Decisão: opção "Documento" incluída (Administrador central).
- [x] **26 - Bloco "2024" mostra só o ano de início.**
  Decisão: mostra "2024–2027".
- [x] **27 - Cards coloridos repetem as abas e não são clicáveis.**
  Decisão: o card abre a aba correspondente.
- [x] **28 - Logo "SIPLAM" ilegível no fundo escuro.**
  Decisão: logo trocada por SVG.
- [x] **29 - Busca diferencia acento ("saude" × "Saúde").**
  Decisão: filtros das listas e busca global (Ctrl K) comparam sem acento e sem diferenciar maiúsculas: "saude" acha "Saúde Integral".
- [x] **30 - Texto longo cortado nas células.**
  Decisão: duas linhas, reticências e ícone com o texto completo.
- [x] **31 - Chat e Atena com ícones parecidos.**
  Decisão: a Atena usa o ícone de robô (`ti-robot`); o chat da equipe segue com o balão (`ti-message-circle`).
- [x] **32 - Coluna "Eixo" alinhada à direita na página inicial.**
  Decisão: a coluna "Eixo" (abas Eixos e Objetivos da página inicial) fica alinhada à esquerda, como todo texto; só valores numéricos ficam à direita.
- [x] **33 - Nomes cortados no menu lateral, sem dica.**
  Decisão: cada item do menu lateral tem dica (`title`) com o nome completo; o texto longo continua cortado com reticências.
- [x] **34 - Gráfico "Contribuição por órgão": nomes cortados e sem exportar/imprimir.**
  Decisão: o eixo mostra a sigla do órgão (SEDS, SES, SEDUC…) e a dica mostra o nome completo; o gráfico ganhou o botão de baixar (PNG, SVG, CSV).
- [x] **35 - Dois "X" lado a lado na busca.**
  Decisão: um só X, o de fechar a janela; o X nativo do campo de busca fica oculto.
