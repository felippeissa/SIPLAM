# Pedidos do cliente — Achiles

Comentários dos testes do cliente (dezembro de 2026). Cada item traz o pedido e a decisão. Onde a decisão já está
detalhada, o texto aponta para `docs/decisoes-ux.md`. Os itens marcados **(sem decisão registrada)** foram atendidos
no código nos commits `9f65348` e `7bab2c1`, mas o motivo não foi escrito em documento — conferir antes de usar este
arquivo como registro final.

## Ações e listas

| Pedido | Decisão |
|---|---|
| Ações mudam de forma entre telas (lápis e etiqueta em Programas, "⋮" em Iniciativas; inativar direto numa tela e só dentro da ficha em outra). | **Ícones em todas as listas**, na ordem Edição → Visualização → Exclusão → outras, no máximo 4; acima disso, 3 ícones e o menu "⋮". O "⋮" só em Iniciativas **foi descartado** por contrariar o GESIS 7.5. Inativar fica ao alcance da lista em todas. |
| Só o nome do Programa é link; Iniciativas e outras listas não têm "Visualizar", só editar. | O **nome é link** para a visualização em todas as listas e há o ícone de Visualizar. |
| Etiquetas são bolinhas idênticas; sem o mouse não se sabe o que são; cinco por linha viram ruído. | A etiqueta **mostra o nome**, até 2 por linha, e "+N" com as demais. |
| Botões de ação somem conforme a linha. | **Sempre visíveis**; o que não vale no momento fica cinza com o motivo na dica. |
| Tabelas com colunas demais. | **Máximo de 6 colunas** por listagem (detalhe das telas em `decisoes-ux.md`). |
| Usuários: aprovar só clicando na linha, pouco intuitivo; deveria ter "⋮" em ações. | **Aprovar e Reprovar viram botões na coluna de ações** (ícones, padrão GESIS 7.5), não mais o clique na linha. A janela de reprovação pede justificativa e o botão **Reprovar** fica vermelho. |
| Ícone de lixeira das metas é verde e não pede confirmação. | **Ação negativa em vermelho** (Excluir, Remover, Desvincular, Inativar, Reprovar). Remover meta abre "Remover meta?" com Cancelar e Remover. |

## Indicadores

| Pedido | Decisão |
|---|---|
| Aviso diz vinculado a 2 programas, mas o campo é de seleção única e mostra "Selecione". | A vinculação aceita **vários Programas ou Iniciativas**. |
| "Referência temporal" da meta é texto livre; deveria ser lista dos anos do PPA. | **Ano e órgão da meta em lista**, só com os anos do plano. |
| Inativar indicador exige entrar, escolher e salvar. | Inativar sai pela **coluna de ações da lista**, como nas demais (ver Ações e listas). |
| "Indicador vinculado *" é obrigatório mas deixou salvar sem informar. **(sem decisão registrada)** | |
| Salvar/Cancelar só no topo do formulário longo; sugestão de barra fixa no rodapé. **(sem decisão registrada)** | Ver a decisão do **Voltar**, que ficou no topo, à direita, em todas as telas. |

## PPA e Programa

| Pedido | Decisão |
|---|---|
| Plano vigente tem só "visualizar" no Cadastro de PPA, mas a página inicial mostra "Editar". Pode editar? | A **situação do plano é alterada sem entrar na tela**, e os demais campos **travam** quando ele sai da elaboração; só se altera um plano vigente por alteração. |
| Detalhe do Programa não tem botão de voltar nem de editar. | **Voltar no topo, à direita** em toda ficha e formulário (14/12/2026); a ficha do Programa traz também o botão de Nova Iniciativa. |

## Página inicial, menu e demais telas

Conferido no código em 14/12/2026. "Feito" = o pedido está aplicado como o cliente sugeriu.

| Pedido | O que foi feito |
|---|---|
| Menu Cadastros: "Programa" no singular. | **Feito.** "Programas". |
| Ordem do menu Cadastros fora do método. | **Feito**, na ordem sugerida: PPA, Eixos, Objetivos estratégicos, Problemas, Causas, Programas, Indicadores. |
| Ícone de Programa igual ao de Eixos. | **Feito.** Programa usa `ti-stack-2`; Eixos usa `ti-layout-grid`. |
| "Adicionar ▾" sem a opção Documento. | **Feito.** O menu tem "Documento" (só para o Administrador central, que gerencia os documentos). |
| Bloco "2024" mostrava só o ano de início. | **Feito.** Mostra "2024–2027" (vigência do plano). |
| Cards coloridos repetem as abas e não são clicáveis. | **Feito.** O card abre a aba correspondente. |
| Logo "SIPLAM" azul-marinho sobre fundo escuro. | **Feito.** Logo trocada por SVG (commit `3aada06`). |
| Chat e Atena com ícones parecidos. | **Parcial.** A Atena usa `ti-message-chatbot` (robô com balão) e o chat da equipe `ti-message-circle`. Não ganhou faísca nem robô puro. |
| Documentos com descrição e download. | **Feito** (commit `23d3cde`). |
| Busca diferencia acento ("saude" × "Saúde"). | **Feito.** Os filtros e a busca do catálogo comparam sem acento (`filtros.js`, `catalogo.js`). |
| Texto longo cortado nas células. | **Feito** nas tabelas: duas linhas, reticências e ícone que abre o texto completo. |

## Não conferido, para verificar com o cliente

Não achei no código nem nos commits a prova de que estes foram tratados: coluna "Eixo" alinhada à direita na tabela da
página inicial; nomes cortados no menu lateral ("Relatório final da lei do…") e sem dica; siglas ou mais largura no
gráfico "Contribuição por órgão"; botão de exportar/imprimir nesse gráfico; dois "X" lado a lado na busca;
"Indicador vinculado *" obrigatório mas aceito vazio; Salvar e Cancelar fixos no rodapé do indicador.
