/**
 * Ficha da Entrega — preenchimento do órgão.
 * Porta `entrega.$id.tsx`. A unidade de medida é cadastro à parte (como o indicador), reaproveitável: a Entrega
 * reúne várias e escolhe quais recebem meta no PPA.
 *
 * Corrige dois problemas do protótipo:
 *  - T6.6.9: vincular uma Ação já usada por outra Entrega falhava em silêncio;
 *    agora a tela diz qual Entrega a consome e leva até ela.
 *  - T6.6.13: o campo gomap (sim/não/depois) existia no modelo, aparecia na
 *    análise e nunca era perguntado ao órgão.
 */
import { obterEstado, updEntrega, toggleProjeto, toggleAcao, enviarEntrega } from "../dados/store.js";
import { confirmarAcao, confirmarSalvarEdicao } from "../confirmar.js";
import { avisar } from "../toast.js";
import { ANOS, REGIOES, UNIDADES, PROJETOS } from "../dados/seed.js";
import {
    podeEditar,
    pendenciasEntrega,
    resumoPendencias,
    situacaoEntrega,
    projetosDaEntrega,
    comentariosDaIniciativa,
    ipofsDaEntrega,
    descompassoProjeto,
    moeda,
    moedaCurta,
    COMPORTAMENTOS,
    TERRITORIO_LABEL,
    STATUS_CURTO,
} from "../dados/regras.js";
import { acoesDoOrgao, acoesDaEntrega, linhasDaEntrega, totalDaAcao } from "../dados/financeiro.js";
import { catalogo } from "../catalogo.js";
import { montarShell, barraTitulo, somenteLeitura, botaoVoltar } from "../shell.js";
import { chip, statusChip, esc, secao, faixaIndicadores, menuDeAcoes } from "../ui.js";
import { historicoDaEntrega } from "../historico-iniciativa.js";
import { quadroFinanceiro, listaPendencias, chipsPendencias } from "../ui-financeiro.js";
import {
    CATEGORIAS_ENTREGA,
    categoriaDaEntrega,
    ESCOPOS,
    ESTAGIOS_OBRA,
    TIPOS_METRICA,
    AGREGACOES,
    MUNICIPIOS,
    regiaoDoMunicipio,
} from "../dados/categorias-entrega.js";

/*
 * DOT — Especificação Técnica e Metodológica do SIPLAM 3.0. A Entrega passa a nascer de uma das 13 categorias, que
 * define o formulário (campos próprios), as duas medidas, os escopos territoriais, as Subentregas e a Cesta.
 */
const opcoes = (lista, atual) =>
    `<option value="">Selecione</option>${lista.map((o) => `<option${o === atual ? " selected" : ""}>${esc(o)}</option>`).join("")}`;

/** Com Subentregas, a meta da Entrega-pai é a soma delas (RN-03): por ano previsto de conclusão. */
function metasDasSubentregas(e, cat) {
    const subs = e.subentregas ?? [];
    const metas = {};
    const metas2 = {};
    for (const a of ANOS) {
        const doAno = subs.filter((x) => String(x.ano) === String(a));
        metas[a] = cat?.obra ? doAno.length : doAno.reduce((t, x) => t + (Number(x.meta) || 0), 0);
        metas2[a] = cat?.obra ? doAno.reduce((t, x) => t + (Number(x.meta) || 0), 0) : e.metas2?.[a] ?? null;
    }
    const regioes = [...new Set(subs.map((x) => regiaoDoMunicipio(x.municipio) || x.regiao).filter(Boolean))];
    const municipios = [...new Set(subs.map((x) => x.municipio).filter(Boolean))];
    return { metas, metas2, regioes, municipios };
}

/** Grava as Subentregas e refaz o que deriva delas: metas e território da Entrega-pai. */
function gravarSubentregas(entrega, subentregas) {
    const cat = categoriaDaEntrega(entrega);
    const r = metasDasSubentregas({ ...entrega, subentregas }, cat);
    alterar({
        subentregas,
        metas: r.metas,
        metas2: r.metas2,
        territorio: { ...entrega.territorio, regioes: r.regioes, municipios: r.municipios },
    });
}

const { estado } = montarShell();
const id = new URLSearchParams(location.search).get("id");

let avisoAcao = null;

/* ---------- projetos do GOMAP: vêm de lá, então aqui só se busca e adiciona ---------- */
const projetosDoOrgao = () => {
    const ini = estado.iniciativas.find((x) => x.id === atual()?.iniciativaId);
    const vinculados = new Set(projetosDaEntrega(estado, id).map((v) => v.id));
    return PROJETOS.filter((p) => p.orgao === ini?.orgao || vinculados.has(p.id));
};
/** O que está gravado, com o que foi adicionado ou excluído e ainda não foi salvo. */
const projetosEscolhidos = () => {
    const ids = new Set(projetosDaEntrega(estado, id).map((v) => v.id));
    for (const p of projetosPendentes) alternar(ids, p);
    return [...ids];
};

const catalogoProjetos = catalogo({
    colecao: "projetosGomap",
    fonte: projetosDoOrgao,
    singular: "Projeto",
    plural: "Projetos",
    artigo: "o",
    prefixo: "proj",
    semCriar: true,
    rotuloTirar: "Excluir",
    iconeTirar: "ti-trash",
    campos: [],
    textoBusca: (p) => `${p.codigo} ${p.nome}`,
    detalhe: (p) => `${p.codigo} · ${p.fase}`,
    colunasExtra: [
        { rotulo: "Código", valor: (p) => `<span class="codigo">${esc(p.codigo)}</span>` },
        { rotulo: "Fase", valor: (p) => esc(p.fase) },
        { rotulo: "Execução", valor: (p) => `${p.execucao}%` },
        {
            rotulo: "Valor global",
            valor: (p) => {
                const d = descompassoProjeto(estado, p.id);
                return `${moedaCurta(p.valorGlobal)}${d && d.noPpa > 0 ? `<div class="fs-12">${moedaCurta(d.noPpa)} refletidos no PPA</div>` : ""}`;
            },
        },
    ],
    aoMudar: (ids) => {
        const salvos = new Set(projetosDaEntrega(estado, id).map((v) => v.id));
        projetosPendentes.clear();
        for (const p of new Set([...ids, ...salvos])) if (ids.includes(p) !== salvos.has(p)) projetosPendentes.add(p);
        avisarSalvo();
        render();
    },
});

/* ---------- unidades de medida (cadastro reaproveitável) ---------- */
const unidadesDaEntrega = () => atual()?.unidades ?? [];
const comMeta = () => unidadesDaEntrega().filter((u) => u.meta);

const catalogoUnidades = catalogo({
    colecao: "unidadesMedida",
    singular: "Unidade de medida",
    plural: "Unidades de medida",
    artigo: "a",
    prefixo: "um",
    obrigatorio: true,
    campos: [
        { id: "descricao", rotulo: "Descrição", tipo: "texto" },
        { id: "periodicidade", rotulo: "Periodicidade", tipo: "texto" },
        { id: "fonte", rotulo: "Fonte", tipo: "texto" },
    ],
    colunasExtra: [
        {
            rotulo: "Define meta no PPA",
            valor: (r) => `<input class="form-check-input" type="checkbox" data-unid-meta="${r.id}" ${unidadesDaEntrega().find((u) => u.id === r.id)?.meta ? "checked" : ""} aria-label="Definir meta para ${esc(r.nome)}" />`,
        },
    ],
    usos: (id, st) => st.entregas.filter((x) => (x.unidades ?? []).some((u) => u.id === id)).length,
    // Cadastrada aqui, vale para qualquer Entrega de qualquer plano.
    aoCriar: () => ({ ppaId: "" }),
    aoMudar: (ids) => {
        const antes = unidadesDaEntrega();
        // A primeira unidade escolhida já entra com meta: a Entrega precisa de ao menos uma.
        const lista = ids.map((i, n) => antes.find((u) => u.id === i) ?? { id: i, meta: antes.length === 0 && n === 0, metas: {} });
        gravarUnidades(lista);
        avisarSalvo();
        render();
    },
});

/*
 * O nome da Subentrega é escolhido no cadastro, ou cadastrado ali mesmo quando não existe. Cada linha tem o seu campo
 * de busca, e a instância sobrevive ao redesenho, que é o que mantém os eventos dela ligados.
 */
const catalogosDeSubentrega = [];
function catalogoDaSubentrega(i) {
    return (catalogosDeSubentrega[i] ??= catalogo({
        colecao: "subentregasCadastro",
        singular: "Subentrega",
        plural: "Subentregas",
        artigo: "a",
        prefixo: `sub${i}`,
        unico: true,
        comoCampo: true,
        campos: [],
        aoCriar: () => ({ ppaId: "" }),
        aoMudar: (ids) => {
            const lista = [...(atual().subentregas ?? [])];
            lista[i] = { ...lista[i], nome: estado.subentregasCadastro.find((x) => x.id === ids[0])?.nome ?? "" };
            alterar({ subentregas: lista });
            avisarSalvo();
        },
    }));
}

/** Grava as unidades e espelha a primeira com meta na meta principal da Entrega (lista, pendências e somas). */
function gravarUnidades(lista) {
    const principal = lista.find((u) => u.meta);
    const nome = principal ? estado.unidadesMedida.find((x) => x.id === principal.id)?.nome ?? "" : "";
    const patch = { unidades: lista, unidadeMedida: nome };
    if (!atual().possuiSubentregas) patch.metas = Object.fromEntries(ANOS.map((a) => [a, principal?.metas?.[a] ?? null]));
    alterar(patch);
}

/*
 * O padrão das fichas do sistema (o mesmo da Iniciativa): as alterações ficam num rascunho até a pessoa clicar em
 * Salvar, e Cancelar as descarta. Vincular ou desvincular Ações e Projetos também só vale no Salvar.
 */
let rascunho = {};
const acoesPendentes = new Set();
const projetosPendentes = new Set();
const atual = () => {
    const salva = estado.entregas.find((x) => x.id === id);
    return salva ? { ...salva, ...rascunho } : null;
};
const haAlteracao = () => Object.keys(rascunho).length > 0 || acoesPendentes.size > 0 || projetosPendentes.size > 0;
const alterar = (patch) => Object.assign(rascunho, patch);
const alternar = (conjunto, valor) => (conjunto.has(valor) ? conjunto.delete(valor) : conjunto.add(valor));

/** Mostra que há alterações ainda não salvas. */
function avisarSalvo() {
    document.getElementById("aviso-salvo")?.classList.toggle("d-none", !haAlteracao());
}

/** Sugestão do sistema a partir da unidade de medida e do nome (T6.6.14). */
function comportamentoSugerido(e) {
    if (e.comportamentoSugerido) return e.comportamentoSugerido;
    const u = (e.unidadeMedida || "").toLowerCase();
    if (u.includes("percentual")) return "percentual";
    if (u.includes("pessoa") || u.includes("refeição") || u.includes("tonelada")) return "fluxo";
    if (u.includes("município") || u.includes("unidade")) return "acumulativa";
    return null;
}

function render() {
    const e = atual();
    if (!e) {
        document.getElementById("conteudo").innerHTML = `
        <div class="text-center py-5">
            <h4 class="fw-bold">Entrega não encontrada</h4>
            <a href="entregas.html" class="btn btn-primary">Voltar às Entregas</a>
        </div>`;
        return;
    }

    const ini = estado.iniciativas.find((i) => i.id === e.iniciativaId);
    const programa = estado.programas.find((p) => p.id === ini?.programaId);
    // O fluxo é da própria Entrega: edita enquanto está em preenchimento ou devolvida.
    // `ver=1` (o olho da lista) abre a ficha só para consulta: Visualizar e Editar deixam de ser a mesma tela.
    const soVer = new URLSearchParams(location.search).has("ver");
    const podeEditarAgora = podeEditar(e.status ?? "em_preenchimento") && !somenteLeitura();
    const editavel = podeEditarAgora && !soVer;
    const dis = editavel ? "" : " disabled";
    const pendencias = pendenciasEntrega(estado, e);
    const resumo = resumoPendencias(pendencias);
    const sit = situacaoEntrega(estado, e);
    const sugerido = comportamentoSugerido(e);
    const comp = e.comportamento ?? sugerido;
    const acoesVinculadas = acoesDaEntrega(estado, e.id);
    const catalogo = acoesDoOrgao(estado, ini?.orgao ?? "");
    const projetos = projetosDaEntrega(estado, e.id);
    const disponiveis = PROJETOS.filter((p) => p.orgao === ini?.orgao || projetos.some((v) => v.id === p.id));
    const ipofs = ipofsDaEntrega(estado, e.id);
    const apontados = new Set(
        comentariosDaIniciativa(estado, ini?.id ?? "")
            .filter((c) => !c.resolvido && c.alvoTipo === "entrega" && c.alvoId === e.id)
            .map((c) => c.campo)
    );
    const cat = categoriaDaEntrega(e);
    const comSub = !!e.possuiSubentregas;
    // Escopo territorial (DOT RN-04). O "territorializável" antigo é o regional de hoje.
    const escopo = e.territorio.tipo === "territorializavel" ? "regional" : e.territorio.tipo;
    const marca = (campo) => (apontados.has(campo) ? `<span class="ms-1">${chip("apontado", "alerta")}</span>` : "");

    document.getElementById("conteudo").innerHTML = `
    ${barraTitulo(esc(e.nome || "Nova Entrega"), [
        { rotulo: programa?.nome ?? "Programa", href: `programa.html?id=${programa?.id}` },
        { rotulo: ini?.nome ?? "Iniciativa", href: `iniciativa.html?id=${ini?.id}` },
        { rotulo: e.nome || "Nova Entrega" },
    ])}
    <div class="my-3">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
                <h4 class="fw-bold mb-1">${esc(e.nome || "Nova Entrega")}</h4>
                <div class="d-flex flex-wrap align-items-center gap-2 fs-13 text-muted">
                    ${statusChip(e.status ?? "em_preenchimento")}
                    <span>versão ${e.versao ?? 1}</span>
                    <span>·</span>
                    ${chip(sit.texto, sit.tom)}
                    ${e.analista ? `<span>·</span><span>analista: ${esc(e.analista)}</span>` : ""}
                    ${editavel ? "" : soVer && podeEditarAgora ? "" : `<span>edição bloqueada — Entrega ${esc((STATUS_CURTO[e.status] ?? "").toLowerCase())}</span>`}
                    <span id="aviso-salvo" class="${haAlteracao() ? "" : "d-none"}">${chip("alterações não salvas", "alerta")}</span>
                </div>
            </div>
            <div class="d-flex flex-wrap gap-16 align-items-center">
                ${botaoVoltar("entregas.html")}
                ${
                    editavel
                        ? `${menuDeAcoes([
                              {
                                  id: "enviar-entrega",
                                  icone: "ti-send",
                                  rotulo: e.status === "devolvida" ? "Reenviar para avaliação" : "Enviar para avaliação",
                                  desabilitado: resumo.impeditivos > 0 || haAlteracao(),
                                  titulo: haAlteracao() ? "Salve a entrega antes de enviar" : resumo.impeditivos > 0 ? "Resolva as pendências impeditivas para enviar" : "",
                              },
                          ])}
                <button type="button" class="btn btn-outline-primary" id="cancelar-edicao">Cancelar</button>
                <button type="button" class="btn btn-primary" id="salvar-edicao">Salvar</button>`
                        : `<a href="iniciativa.html?id=${ini?.id}" class="btn ${soVer && podeEditarAgora ? "btn-outline-primary" : "btn-primary"}">Voltar à Iniciativa</a>${
                              soVer && podeEditarAgora ? `<a href="entrega.html?id=${encodeURIComponent(e.id)}" class="btn btn-primary">Editar</a>` : ""
                          }`
                }
            </div>
        </div>
    </div>

    ${faixaIndicadores([
        { valor: ANOS.filter((a) => e.metas[a] != null).length + "/4", rotulo: "Metas informadas" },
        { valor: acoesVinculadas.length, rotulo: "Ações vinculadas" },
        { valor: projetos.length, rotulo: "Projetos GOMAP" },
        { valor: moedaCurta(linhasDaEntrega(estado, e.id).reduce((s, l) => s + l.total, 0)), rotulo: "Previsto" },
    ])}

    <div class="row g-3">
        <div class="col-12">
            ${secao(
                `Categoria da Entrega ${marca("categoria")}`,
                `
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label" for="f-categoria">Categoria <span class="text-danger">*</span></label>
                        <select class="form-select" id="f-categoria"${dis}>
                            <option value="">Selecione</option>
                            ${CATEGORIAS_ENTREGA.map((c) => `<option value="${c.id}"${c.id === e.categoria ? " selected" : ""}>${c.id}. ${esc(c.nome)}</option>`).join("")}
                        </select>
                        <div class="form-text fs-12">A categoria define o formulário, as medidas e o território da Entrega.</div>
                    </div>
                    <div class="col-md-6">
                        ${
                            cat
                                ? `<div class="border rounded p-2 fs-12 h-100">
                            <div>${esc(cat.conceito)}</div>
                            <div class="mt-1 text-muted">Exemplo de redação: <em>${esc(cat.redacao)}</em></div>
                            <div class="mt-1 text-muted">Subentregas: ${cat.subentregas} · Cesta: ${cat.cesta === "nao" ? "não se aplica" : cat.cesta} · Escopos: ${cat.escopos.join(", ")}</div>
                        </div>`
                                : '<div class="text-muted fs-12">Escolha a categoria para ver o formulário próprio dela.</div>'
                        }
                    </div>
                </div>`
            )}

            ${
                cat && cat.campos.length
                    ? secao(
                          `Informações da categoria · ${esc(cat.nome)}`,
                          `<div class="row g-3">${cat.campos
                              .map((c) => {
                                  const v = e.atributos?.[c.id] ?? "";
                                  const rot = `<label class="form-label" for="a-${c.id}">${esc(c.rotulo)} <span class="text-danger">*</span></label>`;
                                  if (c.tipo === "lista")
                                      return `<div class="col-md-6">${rot}<select class="form-select" id="a-${c.id}" data-attr="${c.id}"${dis}>${opcoes(c.opcoes, v)}</select></div>`;
                                  if (c.tipo === "area")
                                      return `<div class="col-12">${rot}<textarea class="form-control" rows="2" id="a-${c.id}" data-attr="${c.id}"${dis}>${esc(v)}</textarea></div>`;
                                  return `<div class="col-md-6">${rot}<input type="${c.tipo === "moeda" ? "number" : "text"}" class="form-control" id="a-${c.id}" data-attr="${c.id}" value="${esc(v)}"${c.tipo === "moeda" ? ' step="0.01" placeholder="R$ 0,00"' : ""}${dis} /></div>`;
                              })
                              .join("")}</div>`
                      )
                    : ""
            }

            ${secao(
                "Informações da Entrega",
                `
                <div class="mb-3">
                    <label class="form-label" for="f-nome">Nome ${marca("nome")}</label>
                    <input type="text" class="form-control" id="f-nome" value="${esc(e.nome)}"${dis} />
                    <div class="form-text fs-12">Entrega é o resultado entregue à sociedade, não a obra que o produz. Padrão: substantivo + particípio${cat ? ` — ex.: <em>${esc(cat.redacao)}</em>` : ""}.</div>
                </div>
                <div class="mb-3">
                    <label class="form-label" for="f-descricao">Descrição ${marca("descricao")}</label>
                    <textarea class="form-control" id="f-descricao" rows="2"${dis}>${esc(e.descricao)}</textarea>
                </div>
                <div class="row g-3">
                    <div class="col-12">
                        <label class="form-label" for="f-comprovacao">Método de comprovação ${marca("comprovacao")}</label>
                        <input type="text" class="form-control" id="f-comprovacao" value="${esc(e.metodoComprovacao)}"${dis} />
                    </div>
                </div>`
            )}

            ${secao(
                `Unidades de medida ${marca("unidade")}`,
                `<p class="fs-12 text-muted">Busque uma unidade já cadastrada ou crie a que falta. Marque ao menos uma para definir meta no PPA; as demais servem ao acompanhamento.</p>
                ${catalogoUnidades.html(unidadesDaEntrega().map((u) => u.id), { leitura: !editavel })}`
            )}

            ${secao(
                `Metas ${marca("metas")}`,
                `
                ${comSub ? '<div class="alert alert-light py-2 px-3 fs-12">Com Subentregas, a meta da primeira unidade é a soma delas, pelo ano previsto de conclusão.</div>' : ""}
                ${
                    comMeta().length
                        ? comMeta()
                              .map((u, n) => {
                                  const nome = estado.unidadesMedida.find((x) => x.id === u.id)?.nome ?? "";
                                  const somada = comSub && n === 0;
                                  return `<div class="rotulo-secao mb-2">${esc(nome)}${n === 0 ? " · meta principal" : ""}</div>
                <div class="row g-2 mb-3">${ANOS.map(
                    (a) => `<div class="col-6 col-md-2">
                        <label class="form-label" for="mu-${u.id}-${a}">${a}</label>
                        <input type="number" class="form-control" id="mu-${u.id}-${a}" data-unid="${u.id}" data-ano="${a}" value="${(somada ? e.metas[a] : u.metas?.[a]) ?? ""}" placeholder="—"${somada ? " disabled" : dis} />
                    </div>`
                ).join("")}</div>`;
                              })
                              .join("")
                        : '<p class="fs-13 text-muted">Marque em “Unidades de medida” ao menos uma que define meta.</p>'
                }
                <div class="rotulo-secao mb-2">Comportamento da meta ${marca("comportamento")}</div>
                ${
                    sugerido && !e.comportamento
                        ? `<div class="alert alert-info py-2 px-3 fs-12">
                    O sistema sugere <strong>${esc(COMPORTAMENTOS.find((c) => c.id === sugerido)?.nome)}</strong>,
                    a partir da unidade de medida informada. Confirme ou escolha outro.
                </div>`
                        : ""
                }
                ${COMPORTAMENTOS.map(
                    (c) => `
                <div class="form-check">
                    <input class="form-check-input" type="radio" name="comportamento" id="cp-${c.id}" value="${c.id}" ${comp === c.id ? "checked" : ""}${dis} />
                    <label class="form-check-label" for="cp-${c.id}">
                        ${esc(c.nome)} <span class="fs-12 text-muted">— ${esc(c.ajuda)}</span>
                    </label>
                </div>`
                ).join("")}
                <div class="form-check mt-3">
                    <input class="form-check-input" type="checkbox" id="validado" ${e.comportamentoValidado ? "checked" : ""}${dis} />
                    <label class="form-check-label" for="validado">
                        Confirmo que o comportamento acima descreve a série de metas
                    </label>
                </div>`
            )}

            ${secao(
                `Subentregas ${marca("subentregas")}`,
                `
                <div class="form-check form-switch mb-3">
                    <input class="form-check-input" type="checkbox" id="f-possui-sub" ${comSub ? "checked" : ""}${!cat || cat.subentregas === "obrigatoria" ? " disabled" : dis} />
                    <label class="form-check-label" for="f-possui-sub">Esta Entrega é um pacote de itens (cada obra, trecho ou unidade é uma Subentrega)</label>
                    <div class="form-text fs-12">${
                        !cat
                            ? "Escolha a categoria primeiro."
                            : cat.subentregas === "obrigatoria"
                              ? "Obrigatório nesta categoria: cadastre ao menos uma Subentrega."
                              : cat.subentregas === "recomendada"
                                ? "Recomendado nesta categoria — desmarque se não houver unidades individualizáveis."
                                : "Facultativo nesta categoria."
                    }</div>
                </div>
                ${
                    comSub
                        ? `<div class="table-responsive"><table class="table table-sm align-middle mb-2">
                    <thead><tr><th>Nome da subentrega</th><th style="width:12rem">Município</th><th style="width:7rem">Ano</th><th style="width:7rem">${cat?.obra ? "Capacidade" : "Meta"}</th><th style="width:6rem">% exec.</th>${cat?.obra ? '<th style="width:11rem">Estágio</th><th style="width:8rem">Valor (R$)</th><th style="width:7rem">ID GoMap</th>' : ""}<th style="width:3rem"></th></tr></thead>
                    <tbody>${(e.subentregas ?? [])
                        .map(
                            (x, i) => `<tr>
                        ${
                            editavel
                                ? `<td class="celula-catalogo">${catalogoDaSubentrega(i).html(estado.subentregasCadastro.filter((c) => c.nome === x.nome).slice(0, 1).map((c) => c.id))}</td>`
                                : `<td><input class="form-control form-control-sm" value="${esc(x.nome)}" disabled /></td>`
                        }
                        <td><select class="form-select form-select-sm" data-sub="${i}" data-campo="municipio"${dis}>${opcoes(MUNICIPIOS.map((m) => m.nome), x.municipio)}</select>
                            <div class="fs-xxs text-muted">${esc(regiaoDoMunicipio(x.municipio) || "região automática")}</div></td>
                        <td><select class="form-select form-select-sm" style="min-width:6rem" data-sub="${i}" data-campo="ano"${dis}>${opcoes(ANOS.map(String), String(x.ano ?? ""))}</select></td>
                        <td><input type="number" class="form-control form-control-sm" data-sub="${i}" data-campo="meta" value="${esc(x.meta ?? "")}"${dis} /></td>
                        <td><input type="number" min="0" max="100" class="form-control form-control-sm" data-sub="${i}" data-campo="execucao" value="${esc(x.execucao ?? 0)}"${dis} /></td>
                        ${
                            cat?.obra
                                ? `<td><select class="form-select form-select-sm" data-sub="${i}" data-campo="estagio"${dis}>${opcoes(ESTAGIOS_OBRA, x.estagio)}</select></td>
                        <td><input type="number" class="form-control form-control-sm" data-sub="${i}" data-campo="valor" value="${esc(x.valor ?? "")}"${dis} /></td>
                        <td><input class="form-control form-control-sm" data-sub="${i}" data-campo="gomap" value="${esc(x.gomap ?? "")}"${dis} /></td>`
                                : ""
                        }
                        <td class="text-end">${editavel ? `<button type="button" class="btn btn-sm btn-icon btn-terciario text-danger" data-sub-del="${i}" title="Remover subentrega" aria-label="Remover subentrega"><i class="ti ti-trash fs-16"></i></button>` : ""}</td>
                    </tr>`
                        )
                        .join("") || `<tr><td colspan="${cat?.obra ? 9 : 6}" class="text-center text-muted fs-12 py-3">Nenhuma subentrega cadastrada.</td></tr>`}</tbody>
                </table></div>
                ${editavel ? '<button type="button" class="btn btn-outline-primary btn-sm" data-sub-add>Adicionar subentrega</button>' : ""}`
                        : ""
                }`
            )}

            ${secao(
                `Regionalização ${marca("territorio")}`,
                `
                <div class="d-flex flex-wrap gap-3 mb-2">
                ${Object.entries(ESCOPOS)
                    .filter(([k]) => !cat || cat.escopos.includes(k))
                    .map(
                        ([k, v]) => `
                <div class="form-check">
                    <input class="form-check-input" type="radio" name="territorio" id="t-${k}" value="${k}" ${escopo === k ? "checked" : ""}${dis} />
                    <label class="form-check-label" for="t-${k}">${esc(v)}</label>
                </div>`
                    )
                    .join("")}
                </div>
                ${
                    comSub && escopo !== "estadual"
                        ? `<p class="fs-12 mb-0">Os municípios e as regiões vêm das Subentregas (roll-up automático): <strong>${esc((e.territorio.regioes ?? []).join(", ") || "nenhuma região ainda")}</strong>.</p>`
                        : escopo === "regional"
                          ? `<div class="row g-2 mt-1">${REGIOES.map(
                                (r) => `
                        <div class="col-md-4"><div class="form-check">
                            <input class="form-check-input" type="checkbox" value="${esc(r)}" id="r-${esc(r)}" data-regiao ${e.territorio.regioes.includes(r) ? "checked" : ""}${dis} />
                            <label class="form-check-label" for="r-${esc(r)}">${esc(r)}</label>
                        </div></div>`
                            ).join("")}</div>`
                          : escopo === "municipal"
                            ? `<div class="row g-2 mt-1">${MUNICIPIOS.map(
                                  (m) => `
                        <div class="col-md-4"><div class="form-check">
                            <input class="form-check-input" type="checkbox" value="${esc(m.nome)}" id="m-${esc(m.nome)}" data-municipio ${(e.territorio.municipios ?? []).includes(m.nome) ? "checked" : ""}${dis} />
                            <label class="form-check-label" for="m-${esc(m.nome)}">${esc(m.nome)} <span class="fs-xxs text-muted">${esc(m.regiao)}</span></label>
                        </div></div>`
                              ).join("")}</div>
                        <p class="fs-12 mt-2 mb-0">Regiões (automático): <strong>${esc((e.territorio.regioes ?? []).join(", ") || "—")}</strong> · Amostra de municípios; o cadastro oficial (246, código IBGE) virá da integração.</p>`
                            : ""
                }`
            )}

            ${
                cat && cat.cesta !== "nao"
                    ? secao(
                          `Cesta de produtividade ${marca("cesta")}`,
                          `
                ${
                    cat.cesta === "habilitavel"
                        ? `<div class="form-check form-switch mb-3"><input class="form-check-input" type="checkbox" id="f-usa-cesta" ${e.usaCesta ? "checked" : ""}${dis} />
                    <label class="form-check-label" for="f-usa-cesta">Usar a Cesta de Produtividade nesta Entrega</label></div>`
                        : '<p class="fs-12 text-muted">Obrigatória nesta categoria: ao menos um item.</p>'
                }
                ${
                    cat.cesta === "obrigatoria" || e.usaCesta
                        ? `<div class="table-responsive"><table class="table table-sm align-middle mb-2">
                    <thead><tr><th>Medida ou indicador</th><th style="width:11rem">Tipo</th><th style="width:10rem">Unidade</th><th style="width:10rem">Agregação</th><th style="width:3rem"></th></tr></thead>
                    <tbody>${(e.cesta ?? [])
                        .map(
                            (x, i) => `<tr>
                        <td><input class="form-control form-control-sm" data-cesta="${i}" data-campo="nome" value="${esc(x.nome)}" placeholder="Ex.: Tempo médio de resposta"${dis} /></td>
                        <td><select class="form-select form-select-sm" data-cesta="${i}" data-campo="tipo"${dis}>${opcoes(TIPOS_METRICA, x.tipo)}</select></td>
                        <td><input class="form-control form-control-sm" data-cesta="${i}" data-campo="unidade" value="${esc(x.unidade ?? "")}" placeholder="min, %, nº"${dis} /></td>
                        <td><select class="form-select form-select-sm" data-cesta="${i}" data-campo="agregacao"${dis}>${opcoes(AGREGACOES, x.agregacao)}</select></td>
                        <td class="text-end">${editavel ? `<button type="button" class="btn btn-sm btn-icon btn-terciario text-danger" data-cesta-del="${i}" title="Remover item" aria-label="Remover item"><i class="ti ti-trash fs-16"></i></button>` : ""}</td>
                    </tr>`
                        )
                        .join("") || '<tr><td colspan="5" class="text-center text-muted fs-12 py-3">Nenhum item na cesta.</td></tr>'}</tbody>
                </table></div>
                ${editavel ? '<button type="button" class="btn btn-outline-primary btn-sm" data-cesta-add>Adicionar item</button>' : ""}`
                        : ""
                }`
                      )
                    : ""
            }

            ${secao(
                "Projetos GOMAP associados",
                `
                <div class="alert alert-light py-2 px-3 fs-12">
                    O Projeto GOMAP descreve <strong>como</strong> a Entrega é produzida. Ele não define o valor
                    financeiro — isso vem das Ações Orçamentárias.
                </div>
                <div class="mb-3">
                    <div class="rotulo-secao mb-2">Esta Entrega é viabilizada por Projeto do GOMAP?</div>
                    <div class="d-flex flex-wrap gap-3">
                        ${[
                            ["sim", "Sim"],
                            ["nao", "Não"],
                            ["depois", "Respondo depois"],
                        ]
                            .map(
                                ([v, r]) => `
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="gomap" id="g-${v}" value="${v}" ${e.gomap === v ? "checked" : ""}${dis} />
                            <label class="form-check-label" for="g-${v}">${r}</label>
                        </div>`
                            )
                            .join("")}
                    </div>
                </div>
                ${
                    disponiveis.length === 0
                        ? '<p class="fs-12 text-muted mb-0">Nenhum Projeto do seu órgão no GOMAP.</p>'
                        : catalogoProjetos.html(projetosEscolhidos(), { leitura: !editavel })
                }`
            )}

            ${secao(
                `Vinculação orçamentária (Ações do SIOFI) ${marca("orcamento")}`,
                `
                <div class="form-check form-switch mb-3">
                    <input class="form-check-input" type="checkbox" id="f-exige-orc" ${e.exigeOrcamento !== false ? "checked" : ""}${dis} />
                    <label class="form-check-label" for="f-exige-orc">Esta Entrega exige orçamento próprio</label>
                    <div class="form-text fs-12">Desmarque quando não há crédito próprio (ex.: decreto feito pela equipe interna). Aí a Entrega é acompanhada por marcos físicos.</div>
                </div>
                ${
                    e.exigeOrcamento === false
                        ? `<div class="rotulo-secao mb-2">Marcos físicos <span class="fs-12 text-muted">(os pesos somam 100%)</span></div>
                <div class="table-responsive"><table class="table table-sm align-middle mb-2">
                    <thead><tr><th>Etapa</th><th style="width:8rem">Peso (%)</th><th style="width:3rem"></th></tr></thead>
                    <tbody>${(e.marcos ?? [])
                        .map(
                            (x, i) => `<tr>
                        <td><input class="form-control form-control-sm" data-marco="${i}" data-campo="nome" value="${esc(x.nome)}" placeholder="Ex.: Consulta pública"${dis} /></td>
                        <td><input type="number" class="form-control form-control-sm" data-marco="${i}" data-campo="peso" value="${esc(x.peso ?? "")}"${dis} /></td>
                        <td class="text-end">${editavel ? `<button type="button" class="btn btn-sm btn-icon btn-terciario text-danger" data-marco-del="${i}" title="Remover marco" aria-label="Remover marco"><i class="ti ti-trash fs-16"></i></button>` : ""}</td>
                    </tr>`
                        )
                        .join("") || '<tr><td colspan="3" class="text-center text-muted fs-12 py-3">Nenhum marco cadastrado.</td></tr>'}</tbody>
                    <tfoot><tr><td class="fs-12 text-end">Total</td><td class="num fs-12 fw-semibold">${(e.marcos ?? []).reduce((t, x) => t + (Number(x.peso) || 0), 0)}%</td><td></td></tr></tfoot>
                </table></div>
                ${editavel ? '<button type="button" class="btn btn-outline-primary btn-sm" data-marco-add>Adicionar marco</button>' : ""}`
                        : `<div class="alert alert-light py-2 px-3 fs-12">
                    Uma Ação Orçamentária financia <strong>no máximo uma</strong> Entrega. O valor do PPA vem
                    daqui — nenhum número é digitado.
                </div>
                ${avisoAcao ? `<div class="alert alert-warning py-2 px-3 fs-13">${avisoAcao}</div>` : ""}
                ${
                    catalogo.length === 0
                        ? '<p class="fs-12 text-muted mb-0">Nenhuma Ação Orçamentária cadastrada para o órgão.</p>'
                        : `<div class="table-responsive"><table class="table table-sm mb-0">
                    <thead><tr><th style="width:2.5rem"></th><th>Ação</th><th class="num" style="width:9rem">Valor no SIOFI</th><th style="width:16rem">Situação</th></tr></thead>
                    <tbody>
                        ${catalogo
                            .map(({ acao, total, entregaId }) => {
                                const nesta = (entregaId === e.id) !== acoesPendentes.has(acao.id);
                                const outra = entregaId && entregaId !== e.id;
                                const entregaOutra = outra ? estado.entregas.find((x) => x.id === entregaId) : null;
                                return `<tr>
                            <td>
                                <input class="form-check-input" type="checkbox" data-acao="${acao.id}" ${nesta ? "checked" : ""} ${outra || !editavel ? "disabled" : ""} aria-label="Vincular ${esc(acao.codigo)}" />
                            </td>
                            <td>
                                <span class="codigo">${esc(acao.codigo)}</span> ${esc(acao.nome)}
                                <div class="fs-12 text-muted">${esc(acao.situacao)}</div>
                            </td>
                            <td class="num">${moedaCurta(total)}</td>
                            <td class="fs-12">
                                ${
                                    nesta
                                        ? chip("financia esta Entrega", "ok")
                                        : outra
                                          ? `${chip("já vinculada", "neutro")} <a href="entrega.html?id=${entregaId}">${esc(entregaOutra?.nome ?? "outra Entrega")}</a>`
                                          : '<span class="text-muted">disponível</span>'
                                }
                            </td>
                        </tr>`;
                            })
                            .join("")}
                    </tbody>
                </table></div>`
                }`
                }`
            )}
            ${secao(
                "Previsão financeira da Entrega",
                quadroFinanceiro(linhasDaEntrega(estado, e.id), {
                    dimensao: "fonte",
                    detalhe: "acao",
                    curto: false,
                    vazio: "Sem Ação vinculada, a Entrega não tem valor financeiro no PPA.",
                })
            )}
        </div>

        <div class="col-12">
            ${
                e.status === "devolvida"
                    ? secao(
                          `Devolvida pela Área Central <span class="ms-1">${chip("ajustes pedidos", "impeditivo")}</span>`,
                          Object.values(e.avaliacao ?? {}).some((a) => a.decisao === "reprovado")
                              ? `<ul class="list-group list-group-flush">${Object.values(e.avaliacao)
                                    .filter((a) => a.decisao === "reprovado")
                                    .map((a) => `<li class="list-group-item d-flex align-items-start gap-2 px-0 py-2"><i class="ti ti-circle-x text-danger mt-1"></i><div><div class="fw-medium">${esc(a.rotulo ?? "")}</div><div class="fs-13">${esc(a.justificativa)}</div></div></li>`)
                                    .join("")}</ul>`
                              : `<p class="fs-13 mb-0">${esc(e.justificativaDevolucao || "A Área Central não registrou justificativa.")}</p>`
                      )
                    : ""
            }
            ${secao(
                `Pendências desta Entrega <span class="ms-1">${chipsPendencias(resumo)}</span>`,
                listaPendencias(pendencias, { linkEntrega: false })
            )}

            ${secao(
                "IPOFs alcançados",
                ipofs.length === 0
                    ? '<p class="fs-12 text-muted mb-0">Nenhum IPOF alcançado — derivado das Ações vinculadas.</p>'
                    : `<ul class="list-group list-group-flush">${ipofs
                          .map(
                              (i) => `
                    <li class="list-group-item px-0 py-2">
                        <div class="d-flex justify-content-between gap-2">
                            <span class="fs-13"><span class="codigo">${esc(i.ipof.codigo)}</span> ${esc(i.ipof.nome)}</span>
                            <span class="num fs-13">${moedaCurta(i.total)}</span>
                        </div>
                        ${i.projeto ? `<div class="fs-12 text-muted">Projeto ${esc(i.projeto.codigo)} — ${esc(i.projeto.nome)}</div>` : ""}
                    </li>`
                          )
                          .join("")}</ul>`
            )}
        </div>
        <div class="col-12">${historicoDaEntrega(estado, e.id)}</div>
    </div>`;
    if (editavel) {
        catalogoProjetos.ligar(document.getElementById("conteudo"));
        const escopo = document.getElementById("conteudo");
        catalogoUnidades.ligar(escopo);
        (atual().subentregas ?? []).forEach((_, i) => catalogoDaSubentrega(i).ligar(escopo));
    }
}

/* ---------- eventos ---------- */

document.addEventListener("input", (e) => {
    const campos = { "f-nome": "nome", "f-descricao": "descricao", "f-comprovacao": "metodoComprovacao" };
    const campo = campos[e.target.id];
    if (campo) {
        alterar({ [campo]: e.target.value });
        return avisarSalvo();
    }

    // Texto e números digitados: grava sem redesenhar, para não tirar o cursor do campo.
    const entregaAtual = atual();
    if (e.target.dataset.attr) {
        alterar({ atributos: { ...(entregaAtual.atributos ?? {}), [e.target.dataset.attr]: e.target.value } });
        return avisarSalvo();
    }
    if (e.target.dataset.meta2) {
        alterar({ metas2: { ...(entregaAtual.metas2 ?? {}), [e.target.dataset.meta2]: e.target.value === "" ? null : Number(e.target.value) } });
        return avisarSalvo();
    }
    for (const [chave, colecao] of [["cesta", "cesta"], ["marco", "marcos"]]) {
        if (e.target.dataset[chave] !== undefined && e.target.tagName === "INPUT") {
            const lista = [...(entregaAtual[colecao] ?? [])];
            lista[Number(e.target.dataset[chave])] = { ...lista[Number(e.target.dataset[chave])], [e.target.dataset.campo]: e.target.value };
            alterar({ [colecao]: lista });
            return avisarSalvo();
        }
    }
    if (e.target.dataset.sub !== undefined && e.target.tagName === "INPUT" && e.target.dataset.campo === "nome") {
        const lista = [...(entregaAtual.subentregas ?? [])];
        lista[Number(e.target.dataset.sub)] = { ...lista[Number(e.target.dataset.sub)], nome: e.target.value };
        alterar({ subentregas: lista });
        return avisarSalvo();
    }

    if (e.target.dataset.unid) {
        const { unid, ano } = e.target.dataset;
        gravarUnidades(unidadesDaEntrega().map((u) => (u.id === unid ? { ...u, metas: { ...u.metas, [ano]: e.target.value === "" ? null : Number(e.target.value) } } : u)));
        return avisarSalvo();
    }
    if (e.target.dataset.meta) {
        const entrega = atual();
        const metas = { ...entrega.metas, [e.target.dataset.meta]: e.target.value === "" ? null : Number(e.target.value) };
        alterar({ metas });
        avisarSalvo();
    }
});

document.addEventListener("change", (e) => {
    const entrega = atual();

    if (e.target.dataset.unidMeta) {
        gravarUnidades(unidadesDaEntrega().map((u) => (u.id === e.target.dataset.unidMeta ? { ...u, meta: e.target.checked } : u)));
        avisarSalvo();
        return render();
    }
    // Os campos do catálogo (busca e janela de cadastro) não são campos da ficha.
    if (e.target.id?.startsWith("um-") || e.target.dataset.unid) return;
    if (e.target.id === "f-categoria") {
        const cat = CATEGORIAS_ENTREGA.find((c) => c.id === e.target.value);
        const escopoAtual = entrega.territorio.tipo === "territorializavel" ? "regional" : entrega.territorio.tipo;
        alterar({
            categoria: e.target.value,
            // A categoria decide se a Entrega nasce como pacote de Subentregas e quais escopos valem.
            possuiSubentregas: cat ? cat.subentregas !== "facultativa" : false,
            territorio: cat && escopoAtual && !cat.escopos.includes(escopoAtual) ? { tipo: null, regioes: [], municipios: [] } : entrega.territorio,
        });
        avisarSalvo();
        return render();
    }
    if (e.target.dataset.attr) {
        alterar({ atributos: { ...(entrega.atributos ?? {}), [e.target.dataset.attr]: e.target.value } });
        avisarSalvo();
        return;
    }
    if (e.target.id === "f-possui-sub") {
        alterar({ possuiSubentregas: e.target.checked });
        if (e.target.checked) gravarSubentregas(atual(), entrega.subentregas ?? []);
        avisarSalvo();
        return render();
    }
    if (e.target.dataset.sub !== undefined) {
        const lista = [...(entrega.subentregas ?? [])];
        const i = Number(e.target.dataset.sub);
        lista[i] = { ...lista[i], [e.target.dataset.campo]: e.target.value };
        gravarSubentregas(entrega, lista);
        avisarSalvo();
        return render();
    }
    if (e.target.id === "f-usa-cesta") {
        alterar({ usaCesta: e.target.checked });
        avisarSalvo();
        return render();
    }
    if (e.target.dataset.cesta !== undefined && e.target.tagName === "SELECT") {
        const lista = [...(entrega.cesta ?? [])];
        lista[Number(e.target.dataset.cesta)] = { ...lista[Number(e.target.dataset.cesta)], [e.target.dataset.campo]: e.target.value };
        alterar({ cesta: lista });
        return avisarSalvo();
    }
    if (e.target.dataset.marco !== undefined && e.target.dataset.campo === "peso") return render();
    if (e.target.id === "f-exige-orc") {
        alterar({ exigeOrcamento: e.target.checked });
        avisarSalvo();
        return render();
    }
    if (e.target.dataset.municipio !== undefined) {
        const municipios = [...document.querySelectorAll("[data-municipio]:checked")].map((m) => m.value);
        const regioes = [...new Set(municipios.map(regiaoDoMunicipio).filter(Boolean))];
        alterar({ territorio: { ...entrega.territorio, municipios, regioes } });
        avisarSalvo();
        return render();
    }

    if (e.target.id === "f-unidade") {
        alterar({ unidadeMedida: e.target.value });
        avisarSalvo();
        return render();
    }

    if (e.target.name === "comportamento") {
        alterar({ comportamento: e.target.value, comportamentoValidado: false });
        avisarSalvo();
        return render();
    }

    if (e.target.id === "validado") {
        alterar({
            comportamentoValidado: e.target.checked,
            comportamento: entrega.comportamento ?? comportamentoSugerido(entrega),
        });
        avisarSalvo();
        return render();
    }

    if (e.target.name === "territorio") {
        const tipo = e.target.value;
        // Com Subentregas, o território vem delas; sem elas, troca de escopo recomeça a escolha.
        const comSub = !!entrega.possuiSubentregas && tipo !== "estadual";
        alterar({
            territorio: {
                tipo,
                regioes: comSub ? entrega.territorio.regioes ?? [] : tipo === "regional" && entrega.territorio.tipo !== "municipal" ? entrega.territorio.regioes ?? [] : [],
                municipios: comSub ? entrega.territorio.municipios ?? [] : [],
            },
        });
        avisarSalvo();
        return render();
    }

    if (e.target.dataset.regiao !== undefined) {
        const regioes = [...document.querySelectorAll("[data-regiao]:checked")].map((r) => r.value);
        alterar({ territorio: { ...entrega.territorio, regioes } });
        avisarSalvo();
        return render();
    }

    if (e.target.name === "gomap") {
        alterar({ gomap: e.target.value });
        avisarSalvo();
        return render();
    }

    if (e.target.dataset.acao) {
        alternar(acoesPendentes, e.target.dataset.acao);
        avisarSalvo();
        render();
    }
});

render();

/* Adicionar e remover linhas de Subentregas, Cesta e Marcos. */
document.addEventListener("click", (ev) => {
    const entrega = atual();
    if (!entrega) return;
    const alvo = (sel) => ev.target.closest(sel);
    if (alvo("[data-sub-add]")) {
        gravarSubentregas(entrega, [...(entrega.subentregas ?? []), { nome: "", municipio: "", ano: ANOS[0], meta: categoriaDaEntrega(entrega)?.obra ? "" : 1, execucao: 0 }]);
        return render();
    }
    const subDel = alvo("[data-sub-del]");
    if (subDel) {
        confirmarAcao({ titulo: "Remover subentrega?", texto: "A subentrega será removida.", confirmar: "Remover", cancelar: "Cancelar" }).then((sim) => {
            if (!sim) return;
            gravarSubentregas(entrega, (entrega.subentregas ?? []).filter((_, i) => i !== Number(subDel.dataset.subDel)));
            render();
        });
        return;
    }
    if (alvo("[data-cesta-add]")) {
        alterar({ cesta: [...(entrega.cesta ?? []), { nome: "", tipo: TIPOS_METRICA[0], unidade: "", agregacao: AGREGACOES[0] }] });
        return render();
    }
    const cestaDel = alvo("[data-cesta-del]");
    if (cestaDel) {
        confirmarAcao({ titulo: "Remover item?", texto: "O item será removido da cesta.", confirmar: "Remover", cancelar: "Cancelar" }).then((sim) => {
            if (!sim) return;
            alterar({ cesta: (entrega.cesta ?? []).filter((_, i) => i !== Number(cestaDel.dataset.cestaDel)) });
            render();
        });
        return;
    }
    if (alvo("[data-marco-add]")) {
        alterar({ marcos: [...(entrega.marcos ?? []), { nome: "", peso: "" }] });
        return render();
    }
    const marcoDel = alvo("[data-marco-del]");
    if (marcoDel) {
        confirmarAcao({ titulo: "Remover marco?", texto: "O marco será removido.", confirmar: "Remover", cancelar: "Cancelar" }).then((sim) => {
            if (!sim) return;
            alterar({ marcos: (entrega.marcos ?? []).filter((_, i) => i !== Number(marcoDel.dataset.marcoDel)) });
            render();
        });
        return;
    }
});

/* Salvar e Cancelar, no topo da ficha (padrão das fichas do sistema). */
document.addEventListener("click", async (ev) => {
    if (ev.target.closest("#enviar-entrega")) {
        const botao = ev.target.closest("#enviar-entrega");
        if (botao.disabled || haAlteracao()) return;
        if (!(await confirmarAcao({ titulo: "Enviar entrega?", texto: "Ela vai para a análise da Área Central e fica bloqueada para edição.", confirmar: "Enviar", cancelar: "Cancelar" }))) return;
        enviarEntrega(id);
        render();
        avisar("Entrega enviada para a Área Central.");
        return;
    }
    if (ev.target.closest("#cancelar-edicao")) {
        if (haAlteracao() && !(await confirmarAcao({ titulo: "Cancelar edição?", texto: "As alterações feitas não serão salvas." }))) return;
        const voltar = `iniciativa.html?id=${atual()?.iniciativaId ?? ""}`;
        rascunho = {};
        acoesPendentes.clear();
        projetosPendentes.clear();
        location.href = voltar;
        return;
    }
    if (ev.target.closest("#salvar-edicao")) {
        if (!(await confirmarSalvarEdicao())) return;
        if (Object.keys(rascunho).length) updEntrega(id, rascunho);
        for (const p of projetosPendentes) toggleProjeto(id, p);
        avisoAcao = null;
        for (const a of acoesPendentes) {
            const r = toggleAcao(id, a);
            if (!r.ok) {
                const outra = estado.entregas.find((x) => x.id === r.entregaId);
                avisoAcao = `Uma das Ações já financia a Entrega “${outra?.nome ?? "outra"}”. Uma Ação financia no máximo uma Entrega — desvincule lá antes de vincular aqui.`;
            }
        }
        rascunho = {};
        acoesPendentes.clear();
        projetosPendentes.clear();
        render();
        avisar("Entrega atualizada com sucesso.");
    }
});

// Sair da ficha com alterações não salvas pede confirmação do navegador.
window.addEventListener("beforeunload", (ev) => {
    if (!haAlteracao()) return;
    ev.preventDefault();
    ev.returnValue = "";
});
