/**
 * Visão de um PPA — no desenho da página de detalhe de projeto do Inspinia.
 *
 * A coluna principal descreve o plano e traz as abas com o que o compõe:
 * Programas, Eixos e Objetivos estratégicos. A lateral traz a situação, a
 * equipe e os documentos. Só leitura: editar o plano é no cadastro.
 */
import { ligarAlteracaoDeSituacao } from "../alterar-situacao.js";
import { situacaoPpa, ppaCorrente, updPpa, updPrograma, SITUACOES_PPA, eventosDeAuditoria } from "../dados/store.js";
import { recursosDaIniciativa, moeda, DISPONIBILIZACAO_LABEL } from "../dados/regras.js";
import { montarShell, barraTitulo, somenteLeitura, perfilAtual, visaoAtual, url } from "../shell.js";
import { esc, chip, criarPaginacao, contagemComNomes, acoesDaLinha } from "../ui.js";
import { confirmarExclusao } from "../confirmar.js";
import { avisar } from "../toast.js";
import { seloDoIcone } from "../icone-programa.js";
import { selosDeMarcadores, iniciarDicasDeMarcador, marcadoresParaFiltro, abrirJanelaDeMarcadores } from "../cadastros/marcador.js";
import { tamanhoLegivel, nomeDoPerfil } from "../usuarios-decisao.js";

/**
 * A situação do PPA como linha do tempo: o caminho do plano, da elaboração ao encerramento, com o ponto em que ele
 * está. O que já passou vem marcado, o atual vem em destaque, e o que falta vem apagado. O "Reprovado" é um ramo que
 * sai do "Submetido" e devolve o plano à elaboração.
 */
const CAMINHO = ["elaboracao", "submetido", "aprovado", "vigente", "encerrado"];

/**
 * Quando o plano entrou em cada situação: "dd/mm/aaaa hh:mm". O registro de quem fez o quê (auditoria) manda; para os
 * passos anteriores a ele — os planos de exemplo nasceram já adiante —, vale o calendário do PPA: elaborado no ano
 * anterior, submetido em agosto, aprovado em dezembro, vigente em 1º de janeiro, encerrado no último dia do ciclo.
 */
function datasDaSituacao(ppa) {
    const ini = Number(ppa.primeiroAno);
    const datas = {
        elaboracao: `03/02/${ini - 1} 09:00`,
        submetido: `29/08/${ini - 1} 17:30`,
        aprovado: `18/12/${ini - 1} 10:00`,
        vigente: `01/01/${ini} 00:00`,
        encerrado: `31/12/${ppa.ultimoAno} 23:59`,
    };
    // Do mais antigo para o mais recente: a última ida a uma situação é a que vale.
    for (const ev of [...eventosDeAuditoria()].reverse()) {
        if (ev.colecao !== "ppas" || ev.registroId !== ppa.id) continue;
        const nova = ev.depois?.situacao;
        if (nova) datas[nova] = ev.dataHora;
        else if (ev.acao === "criou") datas.elaboracao = ev.dataHora;
    }
    return datas;
}

/** O tom da situação nas cores do tema (as mesmas dos selos de status). */
const COR_DA_SITUACAO = { info: "primary", alerta: "warning", ok: "success", impeditivo: "danger", neutro: "secondary" };
/** O ícone de cada situação no círculo da linha do tempo. */
const ICONE_DA_SITUACAO = {
    elaboracao: "ti-pencil",
    submetido: "ti-send",
    reprovado: "ti-arrow-back-up",
    aprovado: "ti-circle-check",
    vigente: "ti-player-play",
    encerrado: "ti-archive",
};

/**
 * A linha do tempo da situação, no componente `timeline-icon-based` do Inspinia: o ícone da situação na cor do tema e, ao lado, a situação
 * com a data embaixo. O que já aconteceu leva a cor da situação; o atual, a cor com um halo; o que falta, ponto claro e
 * data em branco ("--/--/---- 00:00"). O "Reprovado" é o ramo que sai do "Submetido".
 */
function linhaDoTempoDaSituacao(atual, datas = {}) {
    const posicao = atual === "reprovado" ? 1 : CAMINHO.indexOf(atual);
    const passo = (id, estado, ramo = false) => {
        const s = SITUACOES_PPA.find((x) => x.id === id);
        const cor = COR_DA_SITUACAO[s.tom] ?? "secondary";
        const futuro = estado === "futuro";
        return `
        <div class="timeline-item d-flex align-items-stretch${estado === "atual" ? " timeline-atual" : ""}"${estado === "atual" ? ' aria-current="step"' : ""}>
            <div class="timeline-dot ${futuro ? "bg-light border border-dashed" : estado === "atual" ? `text-bg-${cor}` : `bg-${cor}-subtle`}"${estado === "atual" ? ` style="box-shadow:0 0 0 4px var(--bs-${cor}-bg-subtle)"` : ""}>
                <i class="ti ${ICONE_DA_SITUACAO[id]} fs-lg ${futuro ? "text-muted" : estado === "atual" ? "" : `text-${cor}`}"></i>
            </div>
            <div class="timeline-content ps-3 pb-3 pt-1">
                <h5 class="mb-0 fs-13 ${estado === "atual" ? `fw-bold text-${cor}` : futuro ? "fw-normal text-muted" : "fw-medium"}">${esc(s.rotulo)}</h5>
                <div class="fs-xxs text-muted">${esc(futuro ? "--/--/---- 00:00" : datas[id] ?? "--/--/---- 00:00")}</div>
            </div>
        </div>`;
    };
    return `<div class="timeline timeline-icon-based">${CAMINHO.map((id, i) => {
        const estado = id === atual ? "atual" : i < posicao || (atual === "reprovado" && i <= 1) ? "feito" : "futuro";
        return passo(id, estado) + (id === "submetido" ? passo("reprovado", atual === "reprovado" ? "atual" : "futuro", true) : "");
    }).join("")}</div>`;
}

// A descrição do plano começa recolhida, para dar espaço à tela; fica aberta depois de a pessoa abrir, mesmo que a tela se redesenhe.
let descricaoAberta = false;

const { estado } = montarShell();
// Sem `?id=` — a Home aberta pelo menu — vale o plano escolhido.
// O órgão vê o plano, mas os cadastros estratégicos e o plano em si são da Área Central.
const leitura = somenteLeitura() || visaoAtual() === "setorial";
// Quem mexe nos documentos do plano é o Administrador central; os demais só baixam.
const gerenciaDocumentos = perfilAtual() === "admin-central";
const id = new URLSearchParams(location.search).get("id") ?? ppaCorrente(estado)?.id;
const ppa = (estado.ppas ?? []).find((p) => p.id === id);
const voltar = url("perfil.html");

if (!ppa) {
    document.getElementById("conteudo").innerHTML = `
    <div class="my-4"><div class="alert alert-warning py-3 px-3">Este PPA não existe.
        <a href="${voltar}" class="fw-semibold">Escolher outro plano</a>.</div></div>`;
} else {
    render();
    // Recarrega para a linha do tempo e os botões acompanharem a nova situação.
    ligarAlteracaoDeSituacao(() => location.reload());
}

function render() {
    const s = situacaoPpa(ppa.situacao);
    const doPlano = (r) => r.ppaId === ppa.id;
    const programas = estado.programas.filter(doPlano);
    const eixos = estado.eixos.filter(doPlano);
    const objetivos = estado.objetivos.filter(doPlano);
    const iniciativasDo = (pid) => estado.iniciativas.filter((i) => i.programaId === pid);
    const previstoDo = (pid) => iniciativasDo(pid).reduce((t, i) => t + recursosDaIniciativa(estado, i.id), 0);
    const total = programas.reduce((t, p) => t + previstoDo(p.id), 0);

    // A equipe do plano: a que foi montada na edição ou, enquanto ninguém a montou,
    // quem tem acesso aprovado na Área Central.
    const aprovados = (estado.usuarios ?? []).filter((u) => u.situacao === "aprovado");
    const doPerfil = (u) => (u.perfis ?? []).map(nomeDoPerfil).join(", ") || "Sem perfil";
    const equipe = ppa.equipe
        ? ppa.equipe.map((m) => ({ u: aprovados.find((u) => u.id === m.id), funcao: m.funcao })).filter((m) => m.u)
        : aprovados
              .filter((u) => (u.perfis ?? []).some((f) => f === "admin-central" || f === "gestao-central"))
              .map((u) => ({ u, funcao: doPerfil(u) }));

    const vazio = (t) => `<p class="text-muted fs-13 mb-0 py-3">${t}</p>`;
    // A última coluna é o lápis: leva à tela de edição do registro. Quem só consulta não a vê.
    const verCadastro = (pasta, rid) => url(`${pasta}/editar.html?id=${encodeURIComponent(rid)}&ver=1`);
    // O perfil de consulta vê os mesmos botões, bloqueados.
    const seEdita = (acao) => (leitura ? { icone: acao.icone, rotulo: acao.rotulo, bloqueada: `${acao.rotulo}: o seu perfil só consulta` } : acao);
    const editar = (pasta, rid) =>
        `<td class="text-end coluna-acoes">${acoesDaLinha([
            seEdita({ icone: "ti-pencil", rotulo: "Editar", link: url(`${pasta}/editar.html?id=${encodeURIComponent(rid)}`) }),
            { icone: "ti-eye", rotulo: "Visualizar", link: verCadastro(pasta, rid) },
        ])}</td>`;
    const tabela = (cab, linhas, semDados, { esquerda = 1, acoes = "6rem", textos = [] } = {}) =>
        linhas.length
            ? `<div class="table-responsive"><table class="table table-sm align-middle mb-0">
                <thead><tr>${cab.map((c, i) => `<th${i >= esquerda && !textos.includes(i) ? ' class="text-end"' : ""}>${c}</th>`).join("")}<th class="text-end coluna-acoes" style="width:${acoes}">Ações</th></tr></thead>
                <tbody>${linhas.join("")}</tbody></table></div>`
            : vazio(semDados);

    // Na aba Programas, ao lado do lápis, o botão que abre a janela de marcadores — a mesma do Cadastro de Programas.
    const acoesDoPrograma = (p) =>
        `<td class="text-end coluna-acoes">${acoesDaLinha(
            [
                seEdita({ icone: "ti-pencil", rotulo: "Editar", link: url(`central-programas/editar.html?id=${encodeURIComponent(p.id)}`) }),
                { icone: "ti-eye", rotulo: "Visualizar", link: url(`programa.html?id=${p.id}`) },
                seEdita({ icone: "ti-tag-plus", rotulo: "Adicionar etiquetas", dados: `data-marcar="${esc(p.id)}"` }),
            ],
            p.nome
        )}</td>`;
    const abaProgramas = tabela(
        ["Etiqueta", "Programa", "Iniciativas", "Previsto", "Disponibilização"],
        programas.map(
            (p) => `<tr data-eixo="${esc(p.eixo ?? "")}" data-marcadores="${esc((p.marcadorIds ?? []).join(","))}">
            <td>${selosDeMarcadores(p.marcadorIds, estado, p.marcadorObs)}</td>
            <td><div class="d-flex align-items-center gap-2">${seloDoIcone(p)}<div><a href="${url(`programa.html?id=${p.id}`)}" class="fw-medium">${esc(p.nome)}</a><span class="d-block fs-12 text-muted">${esc([p.codigo, p.eixo].filter(Boolean).join(" - "))}</span></div></div></td>
            <td class="text-end">${contagemComNomes(iniciativasDo(p.id).map((i) => i.nome))}</td><td class="text-end">${moeda(previstoDo(p.id))}</td><td>${chip(DISPONIBILIZACAO_LABEL[p.disponibilizacao ?? "em_estruturacao"], p.disponibilizacao === "disponivel" || p.disponibilizacao === "vigente" ? "ok" : "neutro")}</td>${acoesDoPrograma(p)}</tr>`
        ),
        "Este plano ainda não tem Programas.",
        { esquerda: 2, acoes: "8rem", textos: [4] }
    );
    const nomes = (lista) => lista.map((r) => r.nome);
    const nomeDe = (colecao, rid) => (estado[colecao] ?? []).find((r) => r.id === rid)?.nome;
    const nomeLink = (r, pasta) => (leitura ? `<span class="fw-medium">${esc(r.nome ?? r.titulo ?? "—")}</span>` : `<a href="${verCadastro(pasta, r.id)}" class="fw-medium">${esc(r.nome ?? r.titulo ?? "—")}</a>`);
    const celNome = (r, pasta) => `<td>${nomeLink(r, pasta)}<span class="d-block fs-12 text-muted">${esc(r.descricao ?? r.justificativa ?? "")}</span></td>`;
    const num = (conteudo) => `<td class="text-end">${conteudo}</td>`;
    const somaPrevisto = (lista) => moeda(lista.reduce((t, p) => t + previstoDo(p.id), 0));

    const abaEixos = tabela(
        ["Eixo", "Objetivos", "Programas", "Previsto"],
        eixos.map((e) => {
            const doEixo = programas.filter((p) => p.eixo === e.nome);
            return `<tr>${celNome(e, "central-eixo")}${num(contagemComNomes(nomes(objetivos.filter((o) => o.eixoId === e.id))))}${num(contagemComNomes(nomes(doEixo)))}${num(somaPrevisto(doEixo))}${editar("central-eixo", e.id)}</tr>`;
        }),
        "Este plano ainda não tem Eixos."
    );
    const abaObjetivos = tabela(
        ["Objetivo estratégico", "Eixo", "Programas", "Previsto"],
        objetivos.map((o) => {
            const dele = programas.filter((p) => p.objetivoEstrategico === o.nome);
            const eixo = nomeDe("eixos", o.eixoId) ?? "";
            return `<tr data-eixo="${esc(eixo)}">${celNome(o, "central-objetivo")}<td>${esc(eixo || "—")}</td>${num(contagemComNomes(nomes(dele)))}${num(somaPrevisto(dele))}${editar("central-objetivo", o.id)}</tr>`;
        }),
        "Este plano ainda não tem Objetivos estratégicos.",
        { esquerda: 2 }
    );

    const causas = (estado.causas ?? []).filter(doPlano);
    const problemas = (estado.problemas ?? []).filter(doPlano);
    // Indicador não nasce com o plano: chega a ele pelos Programas que o usam.
    const usados = new Set(programas.flatMap((p) => p.indicadorIds ?? []));
    const indicadores = (estado.indicadores ?? []).filter((i) => doPlano(i) || usados.has(i.id));

    const abaCausas = tabela(
        ["Causa", "Subcausas", "Problemas", "Iniciativas"],
        causas.map((c) => {
            const subs = (c.subcausaIds ?? []).map((x) => nomeDe("subcausas", x)).filter(Boolean);
            const probs = problemas.filter((p) => (p.causaIds ?? []).includes(c.id));
            const inis = (c.iniciativaIds ?? []).map((x) => nomeDe("iniciativas", x)).filter(Boolean);
            return `<tr>${celNome(c, "central-causa")}${num(contagemComNomes(subs))}${num(contagemComNomes(nomes(probs)))}${num(contagemComNomes(inis))}${editar("central-causa", c.id)}</tr>`;
        }),
        "Este plano ainda não tem Causas."
    );
    const abaIndicadores = tabela(
        ["Indicador", "Tipo", "Unidade", "Linha de base", `Meta ${ppa.ultimoAno}`],
        indicadores.map((ind) => {
            const meta = (ind.metas ?? []).find?.((m) => String(m.referencia) === String(ppa.ultimoAno));
            return `<tr>${celNome(ind, "central-indicador")}<td>${esc(ind.tipo || "—")}</td><td>${esc(ind.unidade || "—")}</td>${num(esc(ind.linhaBase || "—"))}${num(esc(meta?.valor || "—"))}${editar("central-indicador", ind.id)}</tr>`;
        }),
        "Este plano ainda não tem Indicadores.",
        { esquerda: 3 }
    );
    const abaProblemas = tabela(
        ["Problema", "Causas", "Programas"],
        problemas.map((pb) => {
            const suas = (pb.causaIds ?? []).map((x) => nomeDe("causas", x)).filter(Boolean);
            const progs = programas.filter((p) => p.problemaId === pb.id || (!p.problemaId && pb.id === `pb-${p.id}`));
            return `<tr>${celNome(pb, "central-problema")}${num(contagemComNomes(suas))}${num(contagemComNomes(nomes(progs)))}${editar("central-problema", pb.id)}</tr>`;
        }),
        "Este plano ainda não tem Problemas."
    );

    // Cada aba tem o seu filtro: busca por texto e, nos Programas, também por eixo.
    const eixosDosProgramas = [...new Set(programas.map((p) => p.eixo).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    /* Documentos do plano: os arquivos anexados, os mesmos do cartão ao lado, numa tabela. */
    const documentosDoPlano = [
        ...(ppa.documentos ?? []).map((d, i) => ({ nome: d.nome, detalhe: tamanhoLegivel(d.tamanho), descricao: d.descricao, em: d.em, indice: i, baixavel: !!d.dados })),
    ];
    const abaDocumentos = `
        ${gerenciaDocumentos ? '<div class="d-flex justify-content-end mb-3"><button type="button" class="btn btn-primary" data-adicionar-documento>Adicionar documento</button></div>' : ""}
        ${
            documentosDoPlano.length
                ? `<div class="table-responsive"><table class="table table-sm align-middle mb-0">
            <thead><tr><th>Documento</th><th>Descrição</th><th style="width:9rem">Tamanho</th><th style="width:8rem">Data</th><th class="text-end coluna-acoes" style="width:6rem">Ações</th></tr></thead>
            <tbody>${documentosDoPlano
                .map(
                    (d) => `<tr>
                <td class="fw-medium"><i class="ti ti-file-text text-muted me-1"></i>${esc(d.nome)}</td>
                <td class="fs-13 text-muted">${esc(d.descricao || "—")}</td>
                <td class="fs-13 text-muted">${esc(d.detalhe || "—")}</td>
                <td class="fs-13 text-muted">${esc(d.em || "—")}</td>
                <td class="text-end coluna-acoes"><div class="d-inline-flex gap-1">${
                    d.indice !== undefined
                        ? `<button type="button" class="btn btn-sm btn-icon btn-terciario" data-baixar="${d.indice}" ${d.baixavel ? "" : "disabled"} title="${d.baixavel ? "Baixar documento" : "Arquivo não guardado"}" aria-label="Baixar documento"><i class="ti ti-download fs-16"></i></button>${
                              gerenciaDocumentos
                                  ? `<button type="button" class="btn btn-sm btn-icon btn-terciario text-danger" data-remover="${d.indice}" title="Excluir documento" aria-label="Excluir documento"><i class="ti ti-trash fs-16"></i></button>`
                                  : ""
                          }`
                        : ""
                }</div></td></tr>`
                )
                .join("")}</tbody></table></div>`
                : vazio("Nenhum documento.")
        }`;

    const filtroDaAba = (idAba) => `
        <div class="filtros mb-3" data-filtros="${idAba}">
            <div class="d-flex flex-wrap align-items-center gap-2">
                <div class="filtro-campo">
                    <label class="form-label">Buscar</label>
                    <div class="app-search">
                        <input type="search" class="form-control" data-busca placeholder="Digite" aria-label="Buscar nesta aba" />
                        <i class="ti ti-search app-search-icon text-muted"></i>
                    </div>
                </div>
                ${
                    idAba === "t-objetivos"
                        ? `<div class="filtro-campo">
                    <label class="form-label">Eixo</label>
                    <div class="app-search">
                        <select class="form-select form-control" data-eixo aria-label="Filtrar por eixo">
                            <option value="">Selecione</option>
                            ${eixos.map((e) => `<option value="${esc(e.nome)}">${esc(e.nome)}</option>`).join("")}
                        </select>
                        <i class="ti ti-layout-grid app-search-icon text-muted"></i>
                    </div>
                </div>`
                        : ""
                }
                ${
                    idAba === "t-programas"
                        ? `<div class="filtro-campo">
                    <label class="form-label">Eixo</label>
                    <div class="app-search">
                        <select class="form-select form-control" data-eixo aria-label="Filtrar por eixo">
                            <option value="">Selecione</option>
                            ${eixosDosProgramas.map((e) => `<option value="${esc(e)}">${esc(e)}</option>`).join("")}
                        </select>
                        <i class="ti ti-layout-grid app-search-icon text-muted"></i>
                    </div>
                </div>
                <div class="filtro-campo">
                    <label class="form-label">Etiqueta</label>
                    <div class="app-search">
                        <select class="form-select form-control" data-marcador aria-label="Filtrar por marcador">
                            <option value="">Selecione</option>
                            ${marcadoresParaFiltro(programas, estado)
                                .map((m) => `<option value="${esc(m.id)}">${esc(m.nome)}</option>`)
                                .join("")}
                        </select>
                        <i class="ti ti-tag app-search-icon text-muted"></i>
                    </div>
                </div>`
                        : ""
                }
            </div>
            <!-- GESIS 6.4: botões abaixo dos filtros; só o terciário leva ícone. -->
            <div class="filtro-botoes d-flex flex-wrap align-items-center gap-16 mt-3">
                <div class="dropdown me-auto">
                    <button class="btn btn-terciario dropdown-toggle drop-arrow-none" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <i class="ti ti-download me-1"></i> Exportar <i class="ti ti-chevron-down align-middle ms-1"></i>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-start">
                        <li><button class="dropdown-item" type="button" data-exportar="csv">Exportar como CSV</button></li>
                        <li><button class="dropdown-item" type="button" data-exportar="xls">Exportar como Excel</button></li>
                    </ul>
                </div>
                <button type="button" class="btn btn-outline-primary" data-limpar>Limpar</button>
                <button type="button" class="btn btn-primary" data-buscar>Filtrar</button>
            </div>
        </div>`;

    const meta = (r, v) => `<div class="col-md-4 col-xl-2"><h6 class="mb-1 text-muted text-uppercase">${r}</h6><p class="fw-medium mb-0">${v}</p></div>`;

    document.getElementById("conteudo").innerHTML = `
    ${barraTitulo("Página inicial", [])}
    <div class="row g-2">
        <div class="col-xl-9">
            <div class="ilhas">
                <div class="ilha">
                <div class="card-header align-items-start p-4">
                    <div class="avatar-xxl me-3"><span class="avatar-title text-bg-light rounded"><i class="ti ti-calendar-event fs-1"></i></span></div>
                    <div>
                        <div class="d-flex align-items-center flex-wrap column-gap-2 mb-1">
                            <h3 class="mb-0 fs-xl">${esc(ppa.nome)}</h3>
                            ${chip(s.rotulo, s.tom)}
                        </div>
                        <p class="text-muted mb-0 fs-xxs">${esc(ppa.primeiroAno)}–${esc(ppa.ultimoAno)}</p>
                    </div>
                    <div class="ms-auto d-flex gap-2">
                        ${
                            leitura
                                ? ""
                                : `<div class="dropdown">
                            <button type="button" class="btn btn-primary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">Adicionar</button>
                            <ul class="dropdown-menu dropdown-menu-end">
                                ${[
                                    ["central-eixo", "Eixo", "ti-layout-grid"],
                                    ["central-objetivo", "Objetivo estratégico", "ti-target"],
                                    ["central-problema", "Problema", "ti-alert-triangle"],
                                    ["central-causa", "Causa", "ti-git-branch"],
                                    ["central-programas", "Programa", "ti-stack-2"],
                                    ["central-indicador", "Indicador", "ti-chart-line"],
                                ]
                                    .map(([pasta, nome, icone]) => `<li><a class="dropdown-item" href="${url(`${pasta}/criar.html`)}"><i class="ti ${icone} me-2"></i>${nome}</a></li>`)
                                    .join("")}
                                ${gerenciaDocumentos ? '<li><button type="button" class="dropdown-item" data-adicionar-documento><i class="ti ti-file-text me-2"></i>Documento</button></li>' : ""}
                            </ul>
                        </div>`
                        }
                        ${leitura ? "" : `<button type="button" class="btn btn-terciario" data-situacao-ppa="${esc(ppa.id)}"><i class="ti ti-arrows-exchange me-1"></i>Alterar situação</button>`}
                        ${leitura || !situacaoPpa(ppa.situacao).editavel ? "" : `<a href="${url(`central-ppa/editar.html?id=${encodeURIComponent(ppa.id)}`)}" class="btn btn-terciario"><i class="ti ti-pencil me-1"></i>Editar</a>`}
                    </div>
                </div>
                <div class="card-body px-4">
                    <div class="mb-4">
                        <h5 class="fs-base mb-2">Descrição:</h5>
                        <div class="descricao-plano${descricaoAberta ? "" : " recolhida"}" id="descricao-plano">
                            ${(ppa.descricao ?? "").split("\n\n").map((t) => `<p class="text-muted">${esc(t)}</p>`).join("") || vazio("Sem descrição.")}
                        </div>
                        <button type="button" class="btn btn-link btn-sm p-0 fs-13 d-none" id="descricao-alternar" aria-expanded="${descricaoAberta}" aria-controls="descricao-plano">
                            <span>${descricaoAberta ? "Ver menos" : "Ver mais"}</span> <i class="ti ti-chevron-${descricaoAberta ? "up" : "down"}"></i>
                        </button>
                    </div>
                    <div class="row mb-4 g-3" id="numeros-plano" aria-label="O que o plano tem">
                        ${[
                            ["ti-layout-grid", eixos.length, "Eixos estratégicos", "t-eixos", "secondary"],
                            ["ti-target", objetivos.length, "Objetivos estratégicos", "t-objetivos", "purple"],
                            ["ti-alert-triangle", problemas.length, "Problemas", "t-problemas", "danger"],
                            ["ti-git-branch", causas.length, "Causas", "t-causas", "warning"],
                            ["ti-stack-2", programas.length, "Programas", "t-programas", "primary"],
                            ["ti-chart-line", indicadores.length, "Indicadores", "t-indicadores", "info"],
                        ]
                            .map(
                                ([icone, n, rotuloN, aba, tom]) => `
                        <div class="col-6 col-md-4 col-xl-2">
                            <!-- Cartão de estatística tracejado do Inspinia (widgets.html); o escolhido ganha a cor do tom -->
                            <div class="card border border-dashed shadow-none rounded-0 mb-0 h-100 numero-plano" role="button" tabindex="0" data-ir-aba="${aba}" title="Ver ${esc(rotuloN)}"
                               style="--np: var(--theme-${tom}); --np-rgb: var(--theme-${tom}-rgb)">
                                <div class="card-body p-3">
                                    <div class="mb-2 d-flex justify-content-between align-items-center">
                                        <h5 class="fs-xl mb-0 numero-plano-valor">${n}</h5>
                                        <span class="avatar-sm rounded numero-plano-icone"><span class="avatar-title rounded"><i class="ti ${icone} fs-xl"></i></span></span>
                                    </div>
                                    <p class="text-muted mb-0 numero-plano-rotulo">${esc(rotuloN)}</p>
                                </div>
                            </div>
                        </div>`
                            )
                            .join("")}
                    </div>
                </div>
                </div>
                <div class="card-body p-4 ilha">
                    <ul class="nav nav-tabs nav-bordered mb-3" role="tablist">
                        ${[
                            ["t-eixos", "ti-layout-grid", "Eixos", eixos.length],
                            ["t-objetivos", "ti-target", "Objetivos estratégicos", objetivos.length],
                            ["t-problemas", "ti-alert-triangle", "Problemas", problemas.length],
                            ["t-causas", "ti-git-branch", "Causas", causas.length],
                            ["t-programas", "ti-stack-2", "Programas", programas.length],
                            ["t-indicadores", "ti-chart-line", "Indicadores", indicadores.length],
                            ["t-documentos", "ti-file-text", "Documentos", documentosDoPlano.length],
                        ]
                            .map(([aba, icone, r, n]) => `<li class="nav-item"><a class="nav-link${aba === "t-programas" ? " active" : ""}" data-bs-toggle="tab" href="#${aba}" role="tab"><i class="ti ${icone} fs-lg me-md-1 align-middle"></i><span class="d-none d-md-inline-block align-middle">${r} (${n})</span></a></li>`)
                            .join("")}
                    </ul>
                    <div class="tab-content">
                        <div class="tab-pane fade active show" id="t-programas" role="tabpanel">${filtroDaAba("t-programas")}${abaProgramas}</div>
                        <div class="tab-pane fade" id="t-eixos" role="tabpanel">${filtroDaAba("t-eixos")}${abaEixos}</div>
                        <div class="tab-pane fade" id="t-objetivos" role="tabpanel">${filtroDaAba("t-objetivos")}${abaObjetivos}</div>
                        <div class="tab-pane fade" id="t-causas" role="tabpanel">${filtroDaAba("t-causas")}${abaCausas}</div>
                        <div class="tab-pane fade" id="t-indicadores" role="tabpanel">${filtroDaAba("t-indicadores")}${abaIndicadores}</div>
                        <div class="tab-pane fade" id="t-problemas" role="tabpanel">${filtroDaAba("t-problemas")}${abaProblemas}</div>
                        <div class="tab-pane fade" id="t-documentos" role="tabpanel">${abaDocumentos}</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-xl-3">
            <div>
                <div class="ilhas">
                    <div class="card p-3 mb-0">
                        <h5 class="mb-3">Situação</h5>
                        ${linhaDoTempoDaSituacao(ppa.situacao, datasDaSituacao(ppa))}
                    </div>
                    <div class="card p-3 mb-0">
                        <h5 class="mb-3">Informações Institucionais</h5>
                        ${[
                            ["ti-calendar-event", "Vigência", `${ppa.primeiroAno}–${ppa.ultimoAno}`],
                            ["ti-file-certificate", "Processo SEI", ppa.processoSei || "—"],
                            ["ti-cash", "Valor previsto", moeda(total)],
                        ]
                            .map(
                                ([icone, titulo, valor]) => `
                        <div class="d-flex align-items-center gap-3 py-1">
                            <span class="avatar-sm rounded bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"><i class="ti ${icone} fs-xl"></i></span>
                            <div style="min-width:0"><h5 class="mb-0 lh-base fs-13 text-body-emphasis">${esc(titulo)}</h5><p class="text-muted fs-xxs mb-0">${esc(valor)}</p></div>
                        </div>`
                            )
                            .join("")}
                    </div>
                    <div class="card p-3 mb-0">
                        <div class="d-flex mb-3 justify-content-between align-items-center">
                            <h5 class="mb-0">Equipe:</h5>
                            ${leitura ? "" : `<a href="${url(`ppa-equipe.html?id=${encodeURIComponent(ppa.id)}`)}" class="btn btn-light btn-sm btn-icon rounded-circle" title="Editar equipe" aria-label="Editar equipe"><i class="ti ti-pencil"></i></a>`}
                        </div>
                        ${
                            equipe
                                .map(
                                    ({ u, funcao }) => `
                        <div class="d-flex align-items-center gap-2 py-1">
                            <div class="avatar avatar-sm"><span class="avatar-title rounded-circle text-bg-primary">${esc(u.nome.charAt(0))}</span></div>
                            <div class="flex-grow-1" style="min-width:0"><h5 class="mb-0 lh-base fs-13">${esc(u.nome)}</h5><p class="text-muted fs-xxs mb-0">${esc(funcao)}</p></div>
                            <button type="button" class="btn btn-light btn-sm btn-icon rounded-circle flex-shrink-0" data-chat="${esc(u.id)}" title="Conversar com ${esc(u.nome)}" aria-label="Conversar com ${esc(u.nome)}"><i class="ti ti-message-circle"></i></button>
                        </div>`
                                )
                                .join("") || vazio("Ninguém na equipe.")
                        }
                    </div>
                    <div class="card p-3 mb-0">
                        <div class="d-flex mb-3 justify-content-between align-items-center">
                            <h5 class="mb-0">Documentos:</h5>
                            ${
                                !gerenciaDocumentos
                                    ? ""
                                    : `<button type="button" class="btn btn-light btn-sm btn-icon rounded-circle" id="add-documento" title="Adicionar documento" aria-label="Adicionar documento"><i class="ti ti-plus"></i></button>
                            <input type="file" id="arquivo-documento" class="d-none" multiple />`
                            }
                        </div>
                        ${[
                            ...(ppa.documentos ?? []).map((d, i) => ({ nome: d.nome, detalhe: `${tamanhoLegivel(d.tamanho)} · ${d.em}`, descricao: d.descricao, indice: i, baixavel: !!d.dados })),
                        ]
                            .map(
                                (d) => `<div class="d-flex align-items-start gap-2 border border-dashed rounded p-2 mb-2">
                            <i class="ti ti-file-text fs-xl text-muted mt-1"></i>
                            <div class="flex-grow-1" style="min-width:0"><div class="fs-13 fw-medium text-truncate">${esc(d.nome)}</div><div class="fs-xxs text-muted">${esc(d.detalhe)}</div>${d.descricao ? `<div class="fs-12 mt-1">${esc(d.descricao)}</div>` : ""}</div>
                            ${d.indice !== undefined && gerenciaDocumentos ? `<button type="button" class="btn btn-light btn-sm btn-icon rounded-circle flex-shrink-0 text-danger" data-remover="${d.indice}" title="Excluir da visão" aria-label="Excluir documento"><i class="ti ti-trash"></i></button>` : ""}
                            ${d.indice !== undefined ? `<button type="button" class="btn btn-light btn-sm btn-icon rounded-circle flex-shrink-0" data-baixar="${d.indice}" ${d.baixavel ? "" : "disabled"} title="${d.baixavel ? "Baixar documento" : "Arquivo não guardado"}" aria-label="Baixar documento"><i class="ti ti-download"></i></button>` : ""}</div>`
                            )
                            .join("") || vazio("Nenhum documento.")}
                    </div>
                </div>
            </div>
        </div>
    </div>`;

    document.querySelectorAll("[data-chat]").forEach((b) =>
        b.addEventListener("click", () => window.dispatchEvent(new CustomEvent("siplam:chat", { detail: { id: b.dataset.chat } })))
    );

    // Descrição: o botão só aparece se o texto passar do que cabe recolhido.
    const descricao = document.getElementById("descricao-plano");
    const alternar = document.getElementById("descricao-alternar");
    if (descricao && alternar) {
        const cabe = () => descricao.scrollHeight <= descricao.clientHeight + 1;
        if (descricaoAberta || !cabe()) alternar.classList.remove("d-none");
        alternar.addEventListener("click", () => {
            descricaoAberta = !descricaoAberta;
            descricao.classList.toggle("recolhida", !descricaoAberta);
            alternar.setAttribute("aria-expanded", String(descricaoAberta));
            alternar.querySelector("span").textContent = descricaoAberta ? "Ver menos" : "Ver mais";
            alternar.querySelector("i").className = `ti ti-chevron-${descricaoAberta ? "up" : "down"}`;
        });
    }

    // Marcadores dos Programas: a dica dos selos e a janela de "Adicionar etiquetas".
    iniciarDicasDeMarcador(document.getElementById("conteudo"));
    document.querySelectorAll("[data-marcar]").forEach((b) =>
        b.addEventListener("click", () => {
            const programa = estado.programas.find((p) => p.id === b.dataset.marcar);
            if (!programa) return;
            abrirJanelaDeMarcadores({
                titulo: `Etiquetas — ${programa.nome}`,
                selecionados: programa.marcadorIds ?? [],
                observacoes: programa.marcadorObs ?? {},
                estado,
                aoSalvar: (ids, observacoes) => {
                    updPrograma(programa.id, { marcadorIds: ids, marcadorObs: observacoes });
                    avisar("Etiquetas do Programa atualizadas.");
                    render();
                },
            });
        })
    );

    // Documentos do plano: o arquivo fica no navegador (até 1 MB cada), com uma descrição.
    const LIMITE_ARQUIVO = 1024 * 1024;
    const seletor = document.getElementById("arquivo-documento");
    document.getElementById("add-documento")?.addEventListener("click", () => seletor.click());
    document.querySelectorAll("[data-adicionar-documento]").forEach((b) => b.addEventListener("click", () => seletor.click()));
    document.querySelectorAll("[data-baixar]").forEach((b) =>
        b.addEventListener("click", () => {
            const d = (ppa.documentos ?? [])[Number(b.dataset.baixar)];
            if (!d?.dados) return;
            const link = document.createElement("a");
            link.href = d.dados;
            link.download = d.nome;
            link.click();
        })
    );
    document.querySelectorAll("[data-remover]").forEach((b) =>
        b.addEventListener("click", async () => {
            const i = Number(b.dataset.remover);
            const d = (ppa.documentos ?? [])[i];
            if (!d) return;
            const justificativa = await confirmarExclusao({
                titulo: "Excluir documento",
                texto: `“${d.nome}” deixa de aparecer para os usuários do plano.`,
            });
            if (!justificativa) return;
            updPpa(ppa.id, { documentos: ppa.documentos.filter((_, k) => k !== i) }, justificativa);
            render();
            avisar("Documento excluído com sucesso.");
        })
    );
    const lerArquivo = (f) =>
        new Promise((ok) => {
            if (f.size > LIMITE_ARQUIVO) return ok({ nome: f.name, tamanho: f.size });
            const r = new FileReader();
            r.onload = () => ok({ nome: f.name, tamanho: f.size, dados: r.result });
            r.onerror = () => ok({ nome: f.name, tamanho: f.size });
            r.readAsDataURL(f);
        });
    seletor?.addEventListener("change", async () => {
        const arquivos = [...seletor.files];
        seletor.value = "";
        if (!arquivos.length) return;
        const lidos = await Promise.all(arquivos.map(lerArquivo));
        document.getElementById("modal-documento")?.remove();
        document.body.insertAdjacentHTML(
            "beforeend",
            `<div class="modal fade" id="modal-documento" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content">
                <div class="modal-header"><h5 class="modal-title fs-15">Descrever o documento</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button></div>
                <div class="modal-body">${lidos
                    .map(
                        (d, i) => `<div class="mb-3"><label class="form-label" for="desc-${i}">${esc(d.nome)} <span class="text-muted fw-normal">· ${esc(tamanhoLegivel(d.tamanho))}</span></label>
                        <textarea class="form-control" id="desc-${i}" rows="2" placeholder="O que é este documento?"></textarea>
                        ${d.dados ? "" : '<div class="form-text text-warning">Passa de 1 MB: só o registro é guardado, sem o arquivo para baixar.</div>'}</div>`
                    )
                    .join("")}</div>
                <div class="modal-footer"><button type="button" class="btn btn-outline-primary" data-bs-dismiss="modal">Cancelar</button><button type="button" class="btn btn-primary" id="salvar-documento">Adicionar</button></div>
            </div></div></div>`
        );
        const el = document.getElementById("modal-documento");
        const modal = new bootstrap.Modal(el);
        el.addEventListener("hidden.bs.modal", () => el.remove(), { once: true });
        document.getElementById("salvar-documento").addEventListener("click", () => {
            const em = new Date().toLocaleDateString("pt-BR");
            const novos = lidos.map((d, i) => ({ ...d, em, descricao: document.getElementById(`desc-${i}`).value.trim() }));
            modal.hide();
            updPpa(ppa.id, { documentos: [...(ppa.documentos ?? []), ...novos] });
            render();
            avisar(novos.length > 1 ? "Documentos adicionados com sucesso." : "Documento adicionado com sucesso.");
        });
        modal.show();
    });

    // Exporta o que a aba mostra agora — as linhas que passaram pelo filtro.
    function exportarAba(painel, idAba, formato) {
        const tabela = painel.querySelector("table");
        if (!tabela) return;
        const texto = (cs) =>
            [...cs]
                .filter((c) => !c.classList.contains("coluna-acoes"))
                .map((c) => {
                    const selos = [...c.querySelectorAll("[data-marcador-nome]")];
                    return selos.length ? selos.map((s) => s.dataset.marcadorNome).join("; ") : c.textContent.replace(/\s+/g, " ").trim();
                });
        const cabecalho = texto(tabela.querySelectorAll("thead th"));
        const linhas = [...tabela.querySelectorAll("tbody tr:not(.d-none):not([data-vazio])")].map((tr) => texto(tr.querySelectorAll("td")));
        const nome = `ppa-${ppa.primeiroAno}-${ppa.ultimoAno}-${idAba.replace("t-", "")}-${new Date().toISOString().slice(0, 10)}`;
        const baixar = (arquivo, conteudo, tipo) => {
            const link = document.createElement("a");
            link.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
            link.download = arquivo;
            link.click();
            URL.revokeObjectURL(link.href);
        };
        if (formato === "csv") {
            const linha = (cs) => cs.map((c) => `"${c.replace(/"/g, '""')}"`).join(";");
            baixar(`${nome}.csv`, String.fromCharCode(0xfeff) + [cabecalho, ...linhas].map(linha).join(String.fromCharCode(13, 10)), "text/csv;charset=utf-8");
            return;
        }
        const cela = (v, tag) => `<${tag}>${esc(v)}</${tag}>`;
        baixar(
            `${nome}.xls`,
            `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8" /></head><body><table><thead><tr>${cabecalho.map((c) => cela(c, "th")).join("")}</tr></thead><tbody>${linhas.map((cs) => `<tr>${cs.map((c) => cela(c, "td")).join("")}</tr>`).join("")}</tbody></table></body></html>`,
            "application/vnd.ms-excel;charset=utf-8"
        );
    }

    /*
     * Paginação das abas: cada aba com tabela ganha o rodapé de paginação das listagens. O filtro marca as linhas que
     * casam (`data-fora`); a paginação mostra só a página da vez entre elas.
     */
    const paginacoes = new Map();
    document.querySelectorAll(".tab-pane").forEach((painel) => {
        const tabela = painel.querySelector("table");
        if (!tabela) return;
        const pag = criarPaginacao(() => mostrarPagina(painel));
        paginacoes.set(painel, pag);
        tabela.closest(".table-responsive").insertAdjacentHTML("afterend", pag.html());
        pag.ligar();
        mostrarPagina(painel);
    });
    function mostrarPagina(painel) {
        const pag = paginacoes.get(painel);
        if (!pag) return;
        const linhas = [...painel.querySelectorAll("tbody tr:not([data-vazio])")];
        const casam = linhas.filter((tr) => !tr.dataset.fora);
        const pagina = new Set(pag.fatia(casam));
        linhas.forEach((tr) => tr.classList.toggle("d-none", !pagina.has(tr)));
        pag.atualizar();
    }

    // Filtros das abas: escondem as linhas que não casam e avisam quando nenhuma casa.
    const norm = (v) => String(v ?? "").toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[̀-ͯ]/g, "");
    document.querySelectorAll("[data-filtros]").forEach((barra) => {
        const painel = barra.closest(".tab-pane");
        const aplicar = () => {
            const termo = norm(barra.querySelector("[data-busca]").value).trim();
            const eixo = barra.querySelector("[data-eixo]")?.value ?? "";
            const marcador = barra.querySelector("[data-marcador]")?.value ?? "";
            let visiveis = 0;
            painel.querySelectorAll("tbody tr").forEach((tr) => {
                if (tr.dataset.vazio) return;
                const ok = (!termo || norm(tr.textContent).includes(termo)) && (!eixo || tr.dataset.eixo === eixo) && (!marcador || (tr.dataset.marcadores ?? "").split(",").includes(marcador));
                if (ok) delete tr.dataset.fora;
                else tr.dataset.fora = "1";
                if (ok) visiveis++;
            });
            painel.querySelector("[data-vazio]")?.remove();
            paginacoes.get(painel)?.inicio();
            mostrarPagina(painel);
            const corpo = painel.querySelector("tbody");
            if (corpo && !visiveis) {
                corpo.insertAdjacentHTML("beforeend", `<tr data-vazio="1"><td colspan="${painel.querySelectorAll("thead th").length}" class="text-center text-muted py-4 fs-12">Nada encontrado para este filtro.</td></tr>`);
            }
        };
        barra.querySelector("[data-buscar]").addEventListener("click", aplicar);
        barra.querySelector("[data-busca]").addEventListener("keydown", (e) => {
            if (e.key === "Enter") aplicar();
        });
        barra.querySelector("[data-limpar]").addEventListener("click", () => {
            barra.querySelector("[data-busca]").value = "";
            const eixo = barra.querySelector("[data-eixo]");
            if (eixo) eixo.value = "";
            const marcador = barra.querySelector("[data-marcador]");
            if (marcador) marcador.value = "";
            aplicar();
        });
        barra.querySelectorAll("[data-exportar]").forEach((b) =>
            b.addEventListener("click", () => {
                // O arquivo leva todas as linhas do filtro, e não só a página da vez.
                const pag = paginacoes.get(painel);
                if (pag) pag.todas(() => exportarAba(painel, barra.dataset.filtros, b.dataset.exportar));
                else exportarAba(painel, barra.dataset.filtros, b.dataset.exportar);
            })
        );
    });
}


// Os cartões levam à aba correspondente (pedido do cliente, 10/12/2026).
const irParaAba = (alvo) => {
    const cartao = alvo.closest?.("[data-ir-aba]");
    if (!cartao) return false;
    const aba = document.querySelector(`[data-bs-toggle="tab"][data-bs-target="#${cartao.dataset.irAba}"], [data-bs-toggle="tab"][href="#${cartao.dataset.irAba}"]`);
    if (!aba) return false;
    window.bootstrap.Tab.getOrCreateInstance(aba).show();
    aba.closest(".ilha")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
};
document.addEventListener("click", (e) => irParaAba(e.target));
document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && irParaAba(e.target)) e.preventDefault();
});
