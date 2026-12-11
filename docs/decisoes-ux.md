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
