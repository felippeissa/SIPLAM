# Checklist de telas por perfil

Atualizado em 14/12/2026. Mostra o que cada perfil **vê no menu e faz em cada tela**, para validar uma a uma.

**Como usar:** marque `☐` quando conferir a tela com o perfil. Abra com a sigla na URL, por exemplo
`central-usuarios.html?ADC`. Siglas: **PLS** Planejamento setorial · **AGS** Alta gestão setorial ·
**ADC** Administrador central · **ANC** Analista central · **AGC** Alta gestão central · **CON** Consulta.

**Legenda:** ☐ Edita = cria e altera · ☐ Vê = só leitura · ☐ Analisa = aprova, devolve ou valida ·
— não aparece = fora do menu do perfil · 🚧 = perfil em construção (sem menu, cai na tela provisória).

> O que vale aqui é o **menu**, ou seja, o que cada perfil encontra navegando. O protótipo não bloqueia o endereço
> direto: veja "Achados" no fim.

## Acesso e entrada (todos os perfis)

| Tela | Endereço | PLS | AGS | ADC | ANC | AGC | CON |
|---|---|---|---|---|---|---|---|
| Entrar | index.html | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita |
| Termos de uso | termos.html | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita |
| Permissões | permissoes.html | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita |
| Escolha de perfil, órgão e plano | perfil.html | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita |
| Recuperar senha | recuperar-senha.html | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita |
| Solicitar acesso | registrar.html | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita | ☐ Edita |
| Em construção (tela provisória) | em-construcao.html | — não aparece | — não aparece | — não aparece | ☐ Cai aqui | — não aparece | ☐ Cai aqui |

## Início e plano

| Tela | Endereço | PLS | AGS | ADC | ANC | AGC | CON |
|---|---|---|---|---|---|---|---|
| Visão do PPA (página inicial) | ppa-detalhe.html | ☐ Vê (visão do órgão) | ☐ Vê (visão do órgão) | ☐ Edita (situação, documentos, equipe, adicionar) | 🚧 | ☐ Edita (sem documentos) | 🚧 |
| Equipe do PPA (lista, criar, editar) | ppa-equipe*.html | a conferir | a conferir | ☐ Edita | 🚧 | ☐ Edita | 🚧 |
| Cadastro do PPA (lista, criar, editar, ver) | central-ppa*.html | — não aparece | — não aparece | ☐ Edita (cria, altera situação) | 🚧 | ☐ Edita (cria, altera situação) | 🚧 |

## Planejamento do órgão (visão setorial)

| Tela | Endereço | PLS | AGS | ADC | ANC | AGC | CON |
|---|---|---|---|---|---|---|---|
| Programas | programas.html | ☐ Edita (participação, etiquetas) | ☐ Edita (participação, etiquetas) | — não aparece | 🚧 | — não aparece | 🚧 |
| Ficha do Programa | programa.html | ☐ Vê | ☐ Vê | ☐ Vê + Editar | 🚧 | ☐ Vê + Editar | 🚧 |
| Iniciativas | iniciativas.html | ☐ Edita | ☐ Edita | — não aparece | 🚧 | — não aparece | 🚧 |
| Nova Iniciativa | iniciativa/criar.html | ☐ Edita | ☐ Edita | — não aparece | 🚧 | — não aparece | 🚧 |
| Ficha da Iniciativa (preencher e enviar) | iniciativa.html | ☐ Edita | ☐ Edita | ☐ Vê | 🚧 | ☐ Vê | 🚧 |
| Entregas | entregas.html | ☐ Edita | ☐ Edita | — não aparece | 🚧 | — não aparece | 🚧 |
| Ficha da Entrega (preencher e enviar) | entrega.html | ☐ Edita | ☐ Edita | ☐ Vê | 🚧 | ☐ Vê | 🚧 |
| Indicadores (metas por ano) | indicadores.html | ☐ Edita | ☐ Edita | — não aparece | 🚧 | — não aparece | 🚧 |

## Cadastros estratégicos (visão central)

| Tela | Endereço | PLS | AGS | ADC | ANC | AGC | CON |
|---|---|---|---|---|---|---|---|
| Eixos (lista, criar, editar, ver) | central-eixo*.html | — não aparece | — não aparece | ☐ Edita | 🚧 | ☐ Edita | 🚧 |
| Objetivos estratégicos | central-objetivo*.html | — não aparece | — não aparece | ☐ Edita | 🚧 | ☐ Edita | 🚧 |
| Problemas | central-problema*.html | — não aparece | — não aparece | ☐ Edita | 🚧 | ☐ Edita | 🚧 |
| Causas (com Subcausas) | central-causa*.html | — não aparece | — não aparece | ☐ Edita | 🚧 | ☐ Edita | 🚧 |
| Programas (cadastro) | central-programas*.html | — não aparece | — não aparece | ☐ Edita | 🚧 | ☐ Edita | 🚧 |
| Indicadores (cadastro e metas) | central-indicador*.html | — não aparece | — não aparece | ☐ Edita | 🚧 | ☐ Edita | 🚧 |

## Análise e planejamento (visão central)

| Tela | Endereço | PLS | AGS | ADC | ANC | AGC | CON |
|---|---|---|---|---|---|---|---|
| Iniciativas (análise) | central-iniciativas.html | — não aparece | — não aparece | ☐ Analisa | 🚧 | ☐ Analisa | 🚧 |
| Ficha de análise da Iniciativa | central-iniciativa.html | — não aparece | — não aparece | ☐ Analisa (aprova, devolve, valida, inativa) | 🚧 | ☐ Analisa (aprova, devolve, valida, inativa) | 🚧 |
| Entregas (análise) | central-entregas.html | — não aparece | — não aparece | ☐ Analisa | 🚧 | ☐ Analisa | 🚧 |
| Ficha de análise da Entrega | central-entrega.html | — não aparece | — não aparece | ☐ Analisa (aprova, devolve, valida) | 🚧 | ☐ Analisa (aprova, devolve, valida) | 🚧 |
| IPOFs (não está no menu; abre por link) | central-ipofs.html | — não aparece | — não aparece | ☐ Vê | 🚧 | ☐ Vê | 🚧 |
| Projetos GOMAP (não está no menu; abre por link) | central-projetos.html | — não aparece | — não aparece | ☐ Vê | 🚧 | ☐ Vê | 🚧 |

## Gestão

| Tela | Endereço | PLS | AGS | ADC | ANC | AGC | CON |
|---|---|---|---|---|---|---|---|
| Usuários (lista, ver, editar, aprovar, reprovar) | central-usuarios*.html | — não aparece | — não aparece | ☐ Edita | 🚧 | — não aparece (menu oculto) | 🚧 |
| Etiquetas | central-marcador*.html | ☐ Edita (as suas) | ☐ Edita (as suas) | ☐ Edita (todas) | 🚧 | ☐ Edita (todas) | 🚧 |
| Grupos de etiquetas | central-grupo*.html | — não aparece | — não aparece | ☐ Edita | 🚧 | ☐ Edita | 🚧 |
| Dimensões de etiquetas | central-dimensao*.html | — não aparece | — não aparece | ☐ Edita | 🚧 | ☐ Edita | 🚧 |

## Relatórios

| Tela | Endereço | PLS | AGS | ADC | ANC | AGC | CON |
|---|---|---|---|---|---|---|---|
| Relatório final da lei do PPA | central-relatorio-lei.html | — não aparece | — não aparece | ☐ Vê | 🚧 | ☐ Vê | 🚧 |
| Relatório consolidado de finalísticas | central-relatorio-finalisticas.html | — não aparece | — não aparece | ☐ Vê | 🚧 | ☐ Vê | 🚧 |
| Relatório de etiquetas | central-relatorio-etiquetas.html | — não aparece | — não aparece | ☐ Vê | 🚧 | ☐ Vê | 🚧 |

## Achados da conferência de 14/12/2026

Abri as telas de lista, ficha e cadastro com cada perfil pela sigla na URL e comparei com o menu.

1. **O endereço direto não é bloqueado.** Qualquer perfil abre qualquer tela se souber o endereço. O CLAUDE.md diz que
   abrir tela da outra visão devolve a pessoa para a dela; hoje isso não acontece.
2. **Botão "Novo" ativo onde não deveria**, ao abrir por endereço: o PLS e o AGS veem "Novo" e salvam em Eixos, Objetivos,
   Problemas, Causas, Programas (cadastro), Indicadores (cadastro), Usuários, Entregas (central), Etiquetas, Grupos e
   Dimensões. O ANC, que está em construção, também. O AGC abre Usuários com "Novo" ativo, embora o menu oculte a tela.
   Só o **Cadastro do PPA** e o botão "Novo" de **Iniciativas (central)** estão travados para quem não é ADC ou AGC.
3. **Consulta (CON):** sem menu; por endereço, as telas abrem sem botão "Novo" (conferi as 22 primeiras; o teste foi
   cortado antes das últimas de Gestão e Relatórios).
4. **Alta gestão setorial e central:** ainda não há camada de aprovação. O AGS age como o PLS, e o AGC como o ADC,
   menos Usuários.
5. **Analista central:** aguarda o requisito; tudo o que ele faria hoje seria por endereço direto.
6. **Equipe do PPA:** não confirmei se o setorial a vê; está marcada "a conferir".
