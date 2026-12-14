# Decisões de UX — comentários do cliente × padrões GESIS

Quando um pedido do cliente (ou uma ideia nossa) esbarra no padrão GESIS, a decisão e o motivo ficam aqui.

## 10/12/2026 — Ações das tabelas

**Pedido do cliente:** as ações mudam de forma entre telas (lápis e etiqueta em Programas, menu "⋮" em Iniciativas);
em Iniciativas dá para inativar direto da lista, em Indicadores é preciso entrar, inativar e salvar; faltam o
"Visualizar" e o nome clicável.

**Descartado:** adotar o menu "⋮" em todas as listas (o formato de Iniciativas, que o cliente citou como o melhor para inativar).

**Motivo:** o GESIS 7.5 pede, na coluna de ações, **só ícones**, à direita, na ordem **Edição → Visualização →
Exclusão → outras**, com **no máximo 4**; o menu entra só acima disso. Com 2 ou 3 ações, o menu esconderia o que cabe
como ícone.

**Adotado:** ícones em todas as listas (lápis, olho, inativar/reativar, etiqueta), na ordem acima; com mais de 4 ações,
os três primeiros ícones e o menu com as demais. O pedido do cliente (inativar direto da lista, ver sem editar,
mesmo formato nas telas) é atendido sem sair do padrão.

**Consequência:** o menu "⋮" de Iniciativas, que estava fora do padrão, vira ícones.

## 10/12/2026 — Nome clicável e etiquetas com nome

Não encontramos restrição no GESIS (conferido nos itens registrados em `validacao-ux.html`).

- O nome do registro é link para a visualização.
- A etiqueta mostra o nome, em até 2 por linha, e "+N" com as demais, em vez de bolinhas de ícone idêntico.

## 10/12/2026 — Limite de 6 colunas

Máximo de **6 colunas por tabela de listagem**, contando Ações, caixa de seleção e botão de expandir.

- **Indicadores (cadastro):** o número foi para junto do nome ("001 - Nome").
- **Etiquetas:** a Descrição saiu da lista; continua na visualização e na dica.
- **Programas do setorial:** o expandir vai na célula do Programa e as pendências sob a Participação.
- **IPOFs:** fontes sob o nome; na tabela interna, Iniciativa e Programa sob a Entrega e os anos numa coluna.
- **Projetos GOMAP:** Programas e IPOFs passaram para o detalhe.
- **Indicadores do planejamento:** os anos do ciclo numa coluna "Metas por ano".

**Não revisto:** relatórios e as tabelas por ano dentro das fichas e formulários.

## 10/12/2026 — Botões de ação sempre visíveis

Nas colunas de ações, todo botão aparece em todas as linhas; o que não vale agora fica em cinza, com o motivo na dica.
Até 4 ações, ícones; acima disso, três ícones e o menu "⋮" com as demais (GESIS 7.5). Em Iniciativas (Central):
Visualizar, Ver pendências e Iniciar revisão em ícone; Reavaliar, Etiquetas e Inativar/Reativar no menu (11/12/2026:
Ver pendências trocou de lugar com Inativar).

## 10/12/2026 — Ação negativa em vermelho

**Pedido do cliente:** a lixeira das metas aparecia em verde, a cor das ações positivas, e removia sem confirmar.

**Regra adotada:** o botão que **tira, desativa ou recusa** algo é vermelho: Excluir, Remover, Desvincular, Inativar,
Reprovar e Marcar sem contribuição. Remover o que já foi preenchido pede confirmação.

**Não fica vermelho:**

- **Cancelar e o X de fechar janela:** só abandonam a tela, não apagam nada.
- **Reativar, Reconsiderar e Aprovar:** são ações positivas.
- **Botão bloqueado:** fica cinza, para não parecer disponível.
- **Botões da janela de confirmação:** continuam secundário e primário, como pede o GESIS 3.3. O vermelho está no
  botão que **inicia** a ação.

**Exemplo:** em Cadastros → Indicadores → Metas, cada linha tem uma lixeira. Em verde, a mesma cor de **Salvar** e
**Adicionar meta**, ela parecia um botão seguro: um clique apagava a meta de 2028, sem pergunta. Agora a lixeira é
vermelha e abre "Remover meta? A meta de 2028 será removida.", com **Cancelar** e **Remover**. A cor avisa antes do
clique, e a janela permite desistir depois dele.

**Por que a janela não é vermelha:** quem chega nela já escolheu a ação e lê o título e o texto que a descrevem. Manter
os dois botões do padrão deixa toda confirmação do sistema com o mesmo formato.

**Exceção (11/12/2026) — janela de reprovação de usuário:** o botão **Reprovar** dentro dela continua **vermelho**.
Não é a confirmação simples do GESIS 3.3: é uma janela em que se escreve a justificativa, e o botão final é o próprio
ato de recusar o acesso. Exemplo: em Gestão → Usuários, clicar em Reprovar abre a janela, a pessoa explica o motivo e
confirma no botão vermelho.

## 14/12/2026 — Perfil por aba, com a sigla no endereço

**Problema:** o perfil morava só no `localStorage`, compartilhado entre as abas. Trocar de perfil numa aba mudava as
outras, e quem estava no perfil central caía em telas de outro perfil ao navegar.

**Adotado:** cada aba tem o seu perfil, e o endereço mostra a sigla como primeiro item da busca, sem rótulo:
`central-usuarios.html?ADC`, `central-usuarios/editar.html?CON&id=us-2`. Siglas: PLS, AGS, ADC, ANC, AGC, CON.

- Vale a sigla do endereço; sem ela, o perfil da aba; sem ele, o último perfil usado (só para abas novas).
- Os links internos levam a sigla adiante, para abrir em outra aba sem perder o perfil.
- Trocar de perfil no menu do usuário muda só a aba atual.

**Por que não `ADC/Usuarios/Criar`:** o protótipo é estático (GitHub Pages) e não reescreve caminhos; trocar a estrutura
de pastas por perfil quebraria os caminhos de imagens e scripts. Com um servidor, a forma por caminho entra sem refazer
a lógica.

## Caixas de seleção com contraste (14/12/2026)

Pedido do cliente: a caixa de seleção da tabela quase não aparecia. O contorno padrão do Inspinia é quase da cor do
fundo. Em `assets/css/siplam.css`, `.form-check-input` desmarcada ganha contorno de cerca de **4:1** contra o fundo
(mínimo de 3:1 do WCAG 1.4.11), e marcada ou indeterminada segue na cor principal. Vale para todas as caixas e
botões de escolha do sistema, não só para a lista de Etiquetas.

## Botão "Voltar" em toda tela de visualização (14/12/2026)

Pedido do cliente (Izael, 14/12): ao detalhar a Iniciativa faltava um botão para voltar à tela anterior. Virou padrão
para **toda tela de visualização e toda ficha**: botão "Voltar" **no topo, à direita**, no grupo de botões da tela — o
cabeçalho do cartão nos formulários, o cabeçalho da ficha nas fichas — **antes dos demais**: secundário (contorno) à
esquerda, primário à direita (GESIS 5.4). Quando for a única ação da tela, é o botão primário. O lugar é o mesmo em
todas as páginas; **não vai para o rodapé** (decidido com o usuário em 14/12, depois de testar um rodapé).

O botão leva à tela de onde a pessoa veio (lista, programa, painel); se a tela foi aberta direto pelo endereço, sem tela
anterior do sistema, leva à lista do cadastro.

Como usar: `botaoVoltar("lista.html", { primario })`, em `assets/js/shell.js`, dentro do grupo de botões da tela. Em
"Novo" e "Editar" não há Voltar: o botão da tela é o "Cancelar".

Telas com o padrão: fichas de Iniciativa (setorial e central), Entrega (setorial e central) e Programa; visualizar
usuário, PPA, membro da equipe, Programa e Iniciativa (cadastros) e todos os cadastros gerais (Eixo, Objetivo, Problema,
Causa, Indicador, Etiqueta, Grupo, Dimensão).

## Trilha da Iniciativa: depende de por onde se chegou (14/12/2026)

Pedido do cliente (Izael, 14/12) e decisão do usuário: **Iniciativas > Nova** e **Iniciativas > Editar** (ou
**Visualizar**, quando a ficha está bloqueada). "Iniciativas" é link para a lista. O Cancelar de "Nova Iniciativa",
depois da confirmação, volta para a lista de Iniciativas.

Quem chega **pelos Programas** (a lista de Programas ou a ficha do Programa) tem outra trilha: **Programas > Programa >
Iniciativa**. O link dessas telas leva `&de=programa`, que a ficha lê para escolher a trilha. Sem esse parâmetro (lista de
Iniciativas, busca, notificações, e-mail), vale Iniciativas > Editar.

Vale para a ficha do órgão (`iniciativa.html`). A ficha de análise da Central e a da Entrega seguem como estavam.

Complemento (14/12/2026): o botão **"Nova Iniciativa" da ficha do Programa** abre a tela de criar **já com aquele Programa
escolhido** (`iniciativa/criar.html?programa=<id>`). Nesse caminho a trilha é **Programas > Programa > Nova** e o
Cancelar, depois da confirmação, volta para a ficha do Programa. Pela lista de Iniciativas continua Iniciativas > Nova.

## Visualizar e Editar não são a mesma tela (14/12/2026)

O olho e a caneta das listas de **Iniciativas** e **Entregas** (visão do órgão) abriam a mesma ficha. Agora o olho abre com
`ver=1`: a ficha fica **só para consulta**, com os campos travados, e um botão **Editar**
(quando a situação e o perfil permitem) que leva à mesma ficha para edição. A caneta abre direto para edição. A trilha da
Iniciativa mostra Iniciativas > Visualizar ou > Editar. Na visão da Central o olho segue abrindo a ficha de análise.

## Filtro de Etiqueta: lista em árvore com caixas de seleção (14/12/2026)

**Pedido do cliente (Izael, 14/12):** ao escolher no filtro de Etiqueta um nível hierárquico superior (uma Dimensão, um
Tipo) com muitos registros, todas as etiquetas dele eram selecionadas uma a uma e o campo se desfigurava (a "Dimensão de
governança" tem 45).

**Descartado:** a opção "(todas)" no nome do nível, que ainda deixava a escolha misturada com as etiquetas avulsas.

**Adotado:** o filtro vira uma lista em árvore com caixas — Dimensão > Tipo > Etiqueta. Marcar o pai marca todos os
filhos; marcar só alguns deixa o pai em estado parcial. O campo mostra só "N selecionadas" (ou o nome, se for uma), então
continua de uma linha. Dentro da lista há busca própria (por etiqueta, tipo ou dimensão; os grupos com resultado abrem
sozinhos), "Limpar seleção" e a contagem "N de M". O botão Limpar do filtro também zera a árvore. A lista tem sombra e
uma animação curta de abertura (respeita "reduzir movimento"). Vale em Programas, Iniciativas e Cadastro de Programas.
Em `assets/js/filtros.js` (`tipo: "arvore"`) e `assets/js/cadastros/marcador.js`.
