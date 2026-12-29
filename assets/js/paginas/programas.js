/**
 * Programas do PPA — tela inicial do órgão.
 * Porta `index.tsx` do protótipo.
 *
 * No Programa, todos os perfis só visualizam e etiquetam. Na Iniciativa (linha expandida), a alta gestão setorial
 * também aprova ou reprova.
 *
 * Corrige T6.1.7: a ordenação por prioridade aplicava uma regra implícita que a
 * interface nunca explicava.
 */
import { updPrograma, noPlano, aguardaAltaGestao, aprovarPelaAltaGestao, reprovarPelaAltaGestao, PORTOES } from "../dados/store.js";
import { confirmarAcao } from "../confirmar.js";
import { pedirJustificativa } from "../justificar.js";
import { avisar } from "../toast.js";
import {
    iniciativasDoOrgao,
    entregasDaIniciativa,
    participacaoOrgao,
    PARTICIPACAO_LABEL,
    DISPONIBILIZACAO_LABEL,
    prioridadePrograma,
    financeiroProgramaOrgao,
    pendenciasIniciativa,
    resumoPendencias,
    situacaoEntrega,
    moeda,
    moedaCurta,
    pct,
} from "../dados/regras.js";
import { montarShell, barraTitulo, somenteLeitura, perfilAtual } from "../shell.js";
import { criarFiltros, opcoesDe } from "../filtros.js";
import { chip, statusChip, esc, faixaIndicadores, acoesDaLinha } from "../ui.js";
import { chipsPendencias } from "../ui-financeiro.js";
import { seloDoIcone } from "../icone-programa.js";
import { selosDeMarcadores, iniciarDicasDeMarcador, marcadoresParaFiltro, opcoesDeMarcadorParaFiltro, abrirJanelaDeMarcadores } from "../cadastros/marcador.js";

const { estado } = montarShell();
const orgao = estado.orgaoAtual;

/** A alta gestão setorial aprova ou reprova as Iniciativas do órgão. */
const portao = perfilAtual() === "gestao-setorial" ? "setorial" : null;

/** "Programas 2" é a variação sem o abre e fecha e com os órgãos participantes. */
const semDropdown = location.pathname.endsWith("/programas-2.html");
const titulo = semDropdown ? "Programas 2" : "Programas do PPA";

let ordem = "prioridade";
const abertos = new Set();

const TOM_PARTICIPACAO = {
    com_contribuicao: "ok",
    sem_contribuicao: "neutro",
    nao_avaliado: "alerta",
};

/** Um registro por Programa visível ao órgão, com o que a tabela e os filtros precisam. */
function linhasBase() {
    return noPlano(estado)
        // A "Programas 2" tem coluna de status e lista todos; a outra, só o que está aberto ao órgão.
        .programas.filter((p) => semDropdown || p.disponibilizacao === "disponivel" || iniciativasDoOrgao(estado, p.id, orgao).length > 0)
        .map((p) => {
            const inis = iniciativasDoOrgao(estado, p.id, orgao);
            const pend = inis.flatMap((i) => pendenciasIniciativa(estado, i));
            return {
                programa: p,
                inis,
                participacao: participacaoOrgao(estado, p.id, orgao),
                entregas: inis.reduce((s, i) => s + entregasDaIniciativa(estado, i.id).length, 0),
                resumo: resumoPendencias(pend),
                financeiro: financeiroProgramaOrgao(estado, p.id, orgao),
                prioridade: prioridadePrograma(estado, p.id, orgao),
            };
        });
}

const por = {
    prioridade: (a, b) => a.prioridade - b.prioridade || a.programa.codigo.localeCompare(b.programa.codigo),
    codigo: (a, b) => a.programa.codigo.localeCompare(b.programa.codigo),
    nome: (a, b) => a.programa.nome.localeCompare(b.programa.nome),
    iniciativas: (a, b) => b.inis.length - a.inis.length,
};

const linhas = () => linhasBase().filter((l) => filtros.passa(l)).sort(por[ordem]);

const SITUACOES = [
    { valor: "com", rotulo: "Com Iniciativas do meu órgão" },
    { valor: "sem", rotulo: "Sem Iniciativas do meu órgão" },
    { valor: "sem_contribuicao", rotulo: "Marcados como sem contribuição" },
    { valor: "nao_avaliado", rotulo: "Ainda não avaliados pelo órgão" },
    { valor: "em_preenchimento", rotulo: "Com Iniciativa em preenchimento" },
    { valor: "devolvida", rotulo: "Com Iniciativa devolvida" },
];
const situacoesDe = (l) => [
    l.inis.length > 0 ? "com" : "sem",
    ...(l.participacao === "sem_contribuicao" ? ["sem_contribuicao"] : []),
    ...(l.participacao === "nao_avaliado" ? ["nao_avaliado"] : []),
    ...(l.inis.some((i) => i.status === "em_preenchimento") ? ["em_preenchimento"] : []),
    ...(l.inis.some((i) => i.status === "devolvida") ? ["devolvida"] : []),
];

// O mesmo componente de filtros das telas da Central: campos com rótulo, e o filtro só vale ao clicar em Filtrar.
const filtros = criarFiltros({
    livre: { rotulo: "Programa", texto: (l) => `${l.programa.codigo} ${l.programa.nome}` },
    campos: [
        // Na "Programas 2" a Situação é a da coluna: a do cadastro do Programa.
        semDropdown
            ? {
                  id: "situacao",
                  rotulo: "Situação",
                  opcoes: () => Object.entries(DISPONIBILIZACAO_LABEL).map(([valor, rotulo]) => ({ valor, rotulo })),
                  valorDe: (l) => [l.programa.disponibilizacao ?? "em_estruturacao"],
              }
            : { id: "situacao", rotulo: "Situação", opcoes: () => SITUACOES, valorDe: situacoesDe },
        { id: "eixo", rotulo: "Eixo", opcoes: () => opcoesDe(linhasBase(), (l) => l.programa.eixo), valorDe: (l) => (l.programa.eixo ? [l.programa.eixo] : []) },
        {
            id: "objetivo",
            rotulo: "Objetivo estratégico",
            opcoes: () => opcoesDe(linhasBase(), (l) => l.programa.objetivoEstrategico),
            valorDe: (l) => (l.programa.objetivoEstrategico ? [l.programa.objetivoEstrategico] : []),
        },
        {
            id: "marcador",
            rotulo: "Etiqueta",
            tipo: "arvore",
            opcoes: () => opcoesDeMarcadorParaFiltro(linhasBase().map((l) => l.programa), estado),
            valorDe: (l) => l.programa.marcadorIds ?? [],
        },
    ],
    exportar: "programas",
});

/** Na linha da Iniciativa: ver, e para a alta gestão aprovar e reprovar. Fora da vez, o botão fica cinza com o motivo. */
function acoesDaIniciativa(i) {
    const ver = { icone: "ti-eye", rotulo: "Visualizar", link: `iniciativa.html?id=${i.id}&de=programa` };
    if (!portao) return acoesDaLinha([ver], i.nome);
    const motivo = i[PORTOES[portao].campo] ? "Iniciativa já aprovada" : "só vale para Iniciativa enviada pelo órgão";
    const decisao = (icone, rotulo, dados, classe) =>
        aguardaAltaGestao(i, portao) ? { icone, rotulo, dados, classe } : { icone, rotulo, bloqueada: `${rotulo}: ${motivo}` };
    return acoesDaLinha(
        [ver, decisao("ti-check", "Aprovar", `data-aprovar="${i.id}"`, "text-success"), decisao("ti-x", "Reprovar", `data-reprovar="${i.id}"`, "text-danger")],
        i.nome
    );
}

const seloDeAprovacao = (i) =>
    [PORTOES.setorial, PORTOES.central]
        .filter((p) => i[p.campo])
        .map((p) => `<div class="mt-1">${chip(`Aprovada: ${p.nome}`, "ok")}</div>`)
        .join("");

/** Os órgãos com Iniciativa ativa no Programa — todos, e não só o de quem olha. Até dois nomes e o "+N". */
function orgaosDoPrograma(programaId) {
    const nomes = [...new Set(estado.iniciativas.filter((i) => i.programaId === programaId && i.status !== "inativa").map((i) => i.orgao))].sort((a, b) =>
        a.localeCompare(b, "pt-BR")
    );
    if (!nomes.length) return '<span class="text-muted">—</span>';
    const resto = nomes.slice(2);
    return (
        nomes.slice(0, 2).map((n) => `<div class="fs-12">${esc(n)}</div>`).join("") +
        (resto.length ? `<span class="badge bg-light text-dark" title="${esc(resto.join(", "))}">+${resto.length}</span>` : "")
    );
}

/**
 * Na "Programas 2" a alta gestão setorial decide pelo Programa inteiro: vale para as Iniciativas do órgão que estão
 * enviadas e aguardando. Sem nenhuma, os botões ficam cinza, com o motivo na dica.
 */
const aguardandoNoPrograma = (inis) => inis.filter((i) => aguardaAltaGestao(i, portao));

/** Aprovado: algo já foi liberado pela alta gestão setorial e nada mais espera por ela. */
const programaAprovado = (inis) => inis.some((i) => i[PORTOES.setorial.campo]) && !inis.some((i) => aguardaAltaGestao(i, "setorial"));

function decisaoDoPrograma(l) {
    if (!semDropdown || !portao) return [];
    const espera = aguardandoNoPrograma(l.inis).length > 0;
    const motivo = !l.inis.length
        ? "o órgão não tem Iniciativa neste Programa"
        : programaAprovado(l.inis)
          ? "já aprovado"
          : "não há Iniciativa enviada aguardando aprovação";
    return [
        ["ti-check", "Aprovar Programa", "data-aprovar-programa", "text-success"],
        ["ti-x", "Reprovar Programa", "data-reprovar-programa", "text-danger"],
    ].map(([icone, rotulo, atributo, classe]) =>
        espera ? { icone, rotulo, classe, dados: `${atributo}="${l.programa.id}"` } : { icone, rotulo, bloqueada: `${rotulo}: ${motivo}` }
    );
}

/** A "Programas 2" mostra os órgãos participantes, então conta o Programa inteiro; a outra, só o órgão. */
function totaisDoPrograma(l) {
    if (!semDropdown) return { iniciativas: l.inis.length, previsto: l.financeiro.previsto };
    const ativas = estado.iniciativas.filter((i) => i.programaId === l.programa.id && i.status !== "inativa");
    const orgaos = [...new Set(ativas.map((i) => i.orgao))];
    return { iniciativas: ativas.length, previsto: orgaos.reduce((s, o) => s + financeiroProgramaOrgao(estado, l.programa.id, o).previsto, 0) };
}

/** O status do Programa:o mesmo do cadastro (os cinco da matriz), com as mesmas cores das outras telas. */
function statusDoPrograma(p) {
    const status = p.disponibilizacao ?? "em_estruturacao";
    return chip(DISPONIBILIZACAO_LABEL[status], status === "disponivel" || status === "vigente" ? "ok" : "neutro");
}

function linhaPrograma(l) {
    const p = l.programa;
    // A "Programas 2" não mostra a lista de Iniciativas, só a contagem.
    const aberto = !semDropdown && abertos.has(p.id);
    const semCausas = (p.causas ?? []).length === 0;

    return `
    <tr>
        <td>${selosDeMarcadores(p.marcadorIds, estado, p.marcadorObs)}</td>
        <td>
            <div class="d-flex align-items-center gap-2">
                ${l.inis.length && !semDropdown ? `<button class="btn-expandir" data-programa="${p.id}" aria-expanded="${aberto}" aria-label="${aberto ? "Recolher" : "Expandir"}"><i class="ti ti-chevron-right"></i></button>` : ""}
                ${seloDoIcone(p)}
                <div>
                    <a href="programa.html?id=${p.id}${semDropdown ? "&de=programas2" : ""}" class="fw-medium">${esc(p.nome)}</a>
                    <div class="fs-12 text-muted"><span class="codigo">${esc(p.codigo)}</span> · ${esc(p.eixo)}</div>
                </div>
            </div>
            ${semCausas ?`<div class="fs-12 text-warning mt-1">Programa sem causas cadastradas — não é possível concluir uma Iniciativa nele.</div>` : ""}
        </td>
        <td>${semDropdown ? orgaosDoPrograma(p.id) : `${chip(PARTICIPACAO_LABEL[l.participacao], TOM_PARTICIPACAO[l.participacao])}${l.inis.length ? `<div class="mt-1">${chipsPendencias(l.resumo)}</div>` : ""}`}</td>
        ${semDropdown ? `<td>${statusDoPrograma(p)}</td>` : ""}
        <td class="num">${totaisDoPrograma(l).iniciativas || "—"}</td>
        <td class="num">${totaisDoPrograma(l).previsto ? moedaCurta(totaisDoPrograma(l).previsto) : "—"}</td>
        <td>${acoesDaLinha(
            [
                { icone: "ti-eye", rotulo: "Visualizar", link: `programa.html?id=${p.id}${semDropdown ? "&de=programas2" : ""}` },
                somenteLeitura()
                    ? { icone: "ti-tag-plus", rotulo: "Adicionar etiquetas", bloqueada: "Adicionar etiquetas: o seu perfil só consulta" }
                    : { icone: "ti-tag-plus", rotulo: "Adicionar etiquetas", dados: `data-marcar="${p.id}"` },
                ...decisaoDoPrograma(l),
            ],
            p.nome
        )}</td>
    </tr>
    ${
        aberto
            ? `<tr class="linha-filha"><td colspan="6" class="py-3">
        <table class="table table-sm tabela-aninhada mb-0">
            <thead><tr>
                <th>Iniciativa</th><th style="width:11rem">Status</th><th class="num" style="width:6rem">Entregas</th>
                <th style="width:13rem">Pendências</th><th class="num" style="width:8rem">Previsto</th><th style="width:10rem">Ações</th>
            </tr></thead>
            <tbody>
                ${l.inis
                    .map((i) => {
                        const r = resumoPendencias(pendenciasIniciativa(estado, i));
                        const fin = financeiroProgramaOrgao(estado, p.id, i.orgao);
                        return `<tr>
                    <td><a href="iniciativa.html?id=${i.id}&de=programa">${esc(i.nome)}</a></td>
                    <td>${statusChip(i.status)}${seloDeAprovacao(i)}</td>
                    <td class="num">${entregasDaIniciativa(estado, i.id).length}</td>
                    <td>${chipsPendencias(r)}</td>
                    <td class="num">${moedaCurta(fin.previsto)}</td>
                    <td>${acoesDaIniciativa(i)}</td>
                </tr>`;
                    })
                    .join("")}
            </tbody>
        </table>
    </td></tr>`
            : ""
    }`;
}

/** Monta a tela uma vez: a barra de filtros fica de pé, e só a faixa e o corpo da tabela se refazem. */
function montar() {
    document.getElementById("conteudo").innerHTML = `
    ${barraTitulo(titulo)}
    <div id="faixa" class="mt-3"></div>
    <div class="card">
        ${filtros.html()}
        ${
            // A "Programas 2" não oferece a escolha: fica sempre por prioridade.
            semDropdown
                ? ""
                : `<div class="d-flex justify-content-end align-items-center gap-2 px-3 py-2 border-bottom">
            <label class="form-label mb-0 text-nowrap" for="ordem">Ordenar por</label>
            <select class="form-select form-select-sm" style="width:12rem" id="ordem" title="A ordenação por prioridade traz primeiro o que depende de você">
                <option value="prioridade">Prioridade</option>
                <option value="codigo">Código</option>
                <option value="nome">Nome</option>
                <option value="iniciativas">Nº de Iniciativas</option>
            </select>
        </div>`
        }
        <div class="table-responsive">
            <table class="table table-hover mb-0">
                <thead>
                    <tr>
                        <th style="width:9rem">Etiqueta</th>
                        <th>Programa</th>
                        <th style="width:14rem">${semDropdown ? "Órgãos participantes" : "Participação"}</th>
                        ${semDropdown ? '<th style="width:15rem">Situação</th>' : ""}
                        <th class="num" style="width:6rem">Iniciativas</th>
                        <th class="num" style="width:8rem">Previsto</th>
                        <th style="width:10rem">Ações</th>
                    </tr>
                </thead>
                <tbody id="corpo-programas"></tbody>
            </table>
        </div>
    </div>`;
    filtros.ligar(() => render());
}

function render() {
    const ls = linhas();
    const inis = estado.iniciativas.filter((i) => i.orgao === orgao && noPlano(estado).iniciativa(i));
    const entregas = inis.reduce((s, i) => s + entregasDaIniciativa(estado, i.id).length, 0);
    const previsto = ls.reduce((s, l) => s + l.financeiro.previsto, 0);
    const executado = ls.reduce((s, l) => s + l.financeiro.executado, 0);
    const comContribuicao = ls.filter((l) => l.inis.length > 0).length;

    document.getElementById("faixa").innerHTML = faixaIndicadores(
        [
            { valor: ls.length, rotulo: "Programas do PPA" },
            { valor: comContribuicao, rotulo: "Com contribuição do órgão" },
            { valor: inis.length, rotulo: "Iniciativas" },
            { valor: entregas, rotulo: "Entregas" },
            { valor: moeda(previsto), rotulo: "Previsto no PPA" },
            { valor: pct(previsto > 0 ? (executado / previsto) * 100 : null), rotulo: "% execução financeira" },
        ]
    );
    document.getElementById("corpo-programas").innerHTML =
        ls.length === 0
            ? `<tr><td colspan="${semDropdown ? 7 : 6}" class="text-center text-muted py-4 fs-12">Nenhum Programa corresponde ao filtro.</td></tr>`
            : ls.map(linhaPrograma).join("");
    const seletorDeOrdem = document.getElementById("ordem");
    if (seletorDeOrdem) seletorDeOrdem.value = ordem;

    // A dica dos selos (nome, descrição e observação). O conteúdo é refeito a cada render: some a dica que ficou solta.
    document.querySelectorAll(".tooltip").forEach((d) => d.remove());
    iniciarDicasDeMarcador(document.getElementById("conteudo"));
}

document.addEventListener("click", (e) => {
    const prog = e.target.closest("[data-programa]");
    if (prog) {
        const id = prog.dataset.programa;
        abertos.has(id) ? abertos.delete(id) : abertos.add(id);
        return render();
    }

    // "Adicionar etiquetas": pôr ou tirar marcadores de um Programa sem sair da lista.
    const marcar = e.target.closest("[data-marcar]");
    if (marcar) {
        const programa = estado.programas.find((x) => x.id === marcar.dataset.marcar);
        if (!programa) return;
        return abrirJanelaDeMarcadores({
            titulo: `Etiquetas — ${programa.nome}`,
            selecionados: programa.marcadorIds ?? [],
            observacoes: programa.marcadorObs ?? {},
            estado,
            aoSalvar: (ids, observacoes) => {
                updPrograma(programa.id, { marcadorIds: ids, marcadorObs: observacoes });
                render();
                avisar("Etiquetas do Programa atualizadas.");
            },
        });
    }

    const aprovarProg = e.target.closest("[data-aprovar-programa]");
    const reprovarProg = e.target.closest("[data-reprovar-programa]");
    if (aprovarProg || reprovarProg) {
        const id = aprovarProg ? aprovarProg.dataset.aprovarPrograma : reprovarProg.dataset.reprovarPrograma;
        const programa = estado.programas.find((x) => x.id === id);
        const espera = aguardandoNoPrograma(iniciativasDoOrgao(estado, id, orgao));
        const quais = `${espera.length} Iniciativa(s) enviada(s) do órgão`;
        if (aprovarProg) {
            confirmarAcao({ titulo: "Aprovar programa?", texto: `${programa.nome} — ${quais}`, confirmar: "Aprovar", cancelar: "Cancelar" }).then((sim) => {
                if (!sim) return;
                espera.forEach((i) => aprovarPelaAltaGestao(i.id, portao));
                render();
                avisar("Programa aprovado.");
            });
            return;
        }
        pedirJustificativa({
            titulo: "Reprovar programa",
            texto: `${programa.nome}: ${quais} volta(m) ao órgão para ajuste.`,
            rotulo: "Por que este Programa está sendo reprovado?",
            exemplo: "Explique o que precisa ser ajustado (mínimo de 20 caracteres)",
            confirmar: "Reprovar",
            nota: "A justificativa fica registrada no histórico.",
        }).then((justificativa) => {
            if (!justificativa) return;
            espera.forEach((i) => reprovarPelaAltaGestao(i.id, portao, justificativa));
            render();
            avisar("Programa reprovado e devolvido ao órgão.");
        });
        return;
    }

    const aprovar = e.target.closest("[data-aprovar]");
    if (aprovar) {
        const ini = estado.iniciativas.find((i) => i.id === aprovar.dataset.aprovar);
        confirmarAcao({ titulo: "Aprovar iniciativa?", texto: ini.nome, confirmar: "Aprovar", cancelar: "Cancelar" }).then((sim) => {
            if (!sim) return;
            aprovarPelaAltaGestao(ini.id, portao);
            render();
            avisar("Iniciativa aprovada.");
        });
        return;
    }

    const reprovar = e.target.closest("[data-reprovar]");
    if (reprovar) {
        const ini = estado.iniciativas.find((i) => i.id === reprovar.dataset.reprovar);
        pedirJustificativa({
            titulo: "Reprovar iniciativa",
            texto: `A Iniciativa “${ini.nome}” volta ao órgão para ajuste.`,
            rotulo: "Por que esta Iniciativa está sendo reprovada?",
            exemplo: "Explique o que precisa ser ajustado (mínimo de 20 caracteres)",
            confirmar: "Reprovar",
            nota: "A justificativa fica registrada no histórico.",
        }).then((justificativa) => {
            if (!justificativa) return;
            reprovarPelaAltaGestao(ini.id, portao, justificativa);
            render();
            avisar("Iniciativa reprovada e devolvida ao órgão.");
        });
    }
});

document.addEventListener("change", (e) => {
    if (e.target.id !== "ordem") return;
    ordem = e.target.value;
    render();
});

montar();
render();
