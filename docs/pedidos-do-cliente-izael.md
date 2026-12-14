# Pedidos do cliente — Izael

Recebidos em 14/12/2026, depois dos testes do cliente. Os pedidos do Achiles já foram atendidos.
Todos feitos e aprovados em 14/12/2026 (testados no perfil Planejamento setorial e na Central).

- [x] **1. Perfil "Analista central" fora das opções de perfil.** A planilha `matriz_siplam.xlsx` lista o perfil
  ANC, e a escolha de perfil não o mostrava.
  *Situação:* o perfil foi criado em 14/12/2026 como provisório, em construção, com o usuário de exemplo Renata Alves.
  Ainda não foi publicado. O que ele faz depende do requisito (`docs/perguntas-analista-central.md`).
  **Decisão:** mantido o perfil provisório, "em construção"; o que ele faz aguarda o requisito (`docs/perguntas-analista-central.md`).
- [x] **2. Administrador central e Alta gestão central sem os menus de Entregas e Indicadores.**
  *A conferir:* na versão de desenvolvimento os dois menus existem para esses perfis (Entregas em Planejamento e
  Indicadores em Cadastros). Confirmar com o cliente em que versão e em que perfil ele não viu.
  **Decisão:** já existiam na versão de desenvolvimento e na produção (conferido no `shell.js` da `producao`); só não foi enviado antes ao cliente. Nenhuma mudança de código.
- [x] **3. A ação "Inativar" da Iniciativa não pede confirmação.**
  **Decisão:** toda ação de inativar abre uma janela de confirmação ("Inativar" / "Cancelar"; Cancelar só fecha, sem efetuar nada). Na lista e na ficha da Iniciativa. Reativar não pede confirmação.
- [x] **4. Ao detalhar a Iniciativa falta um botão para voltar à tela anterior.**
  **Decisão:** botão **Voltar** em toda tela de visualização e formulário, **no topo, à direita** do cartão (padrão da casa; a tentativa de pôr no rodapé foi descartada). Volta à tela de origem, ou à listagem se não houver histórico.
- [x] **5. Nova Iniciativa: o breadcrumb e o "Cancelar" voltam para Programa.** Deveriam voltar para a tela inicial de
  Iniciativas e mostrar a navegação dela.
  **Decisão:** a trilha é Iniciativas > Nova e o Cancelar volta para Iniciativas. Se a pessoa veio pelo Programa (botão "Nova Iniciativa" da ficha, que já traz o programa escolhido), a trilha é Programas > Programa > Nova e o Cancelar volta ao Programa. Idem Editar/Visualizar: a trilha depende de por onde se chegou.
- [x] **6. Filtro de "Etiqueta" desconfigura a tela.** Ao escolher um nível hierárquico superior com muitos registros,
  todas as etiquetas dele são selecionadas e a tela perde o formato. Melhorar a apresentação.
  **Decisão:** o filtro vira lista em árvore com caixas (Dimensão > Tipo > Etiqueta), com busca interna, contagem "N selecionadas", sombra e animação. Detalhes em `docs/decisoes-ux.md`.

## Ajustes pedidos junto (Felipe, 14/12/2026)

- Ícones distintos para Grupos (`ti-folders`) e Dimensão (`ti-ruler-measure`) no menu.
- Caixas de seleção com mais contraste, borda de 1 px e mesmo tamanho (16 px) em toda a lista.
- Visualizar e Editar deixam de ser a mesma tela nas listas de Iniciativas e Entregas; sai o texto "Modo de visualização".
