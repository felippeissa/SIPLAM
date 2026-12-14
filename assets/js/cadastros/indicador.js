import { esc } from "../ui.js";
import { ORGAOS } from "../dados/seed.js";
import { campoErro } from "../validacao.js";
import { ppaCorrente, obterEstado, updItem, anosDoPpa } from "../dados/store.js";
import { catalogo } from "../catalogo.js";
import { confirmarAcao } from "../confirmar.js";

/**
 * Cadastro de Indicadores — e das Metas dele.
 *
 * Os campos, os vocabulários e a obrigatoriedade são os da aba "Indicadores"
 * da matriz de mapeamento. Obrigatórios são só três: o **nome**, a **situação**
 * e a **data de criação**, que o sistema preenche. O resto é opcional — um
 * indicador nasce "em construção" justamente para poder ser completado depois.
 *
 * A **vinculação hierárquica** depende do tipo: um indicador de *impacto*
 * mede o problema central, então se vincula a um Programa; de *resultado* ou
 * *esforço*, mede o que uma Iniciativa produz, então se vincula a ela.
 *
 * As **metas** são cadastradas aqui mesmo, junto do indicador e sempre
 * vinculadas a ele: o indicador vinculado aparece, e não se escolhe. Uma meta
 * sem indicador não quer dizer nada.
 */

const TIPOS = ["Impacto", "Resultado", "Esforço"];
const UNIDADES = ["Taxa por 1.000 nascidos vivos", "Percentual", "Número absoluto", "R$"];
const POLARIDADES = ["Maior-Melhor", "Menor-Melhor"];
const PERIODICIDADES = ["Mensal", "Trimestral", "Semestral", "Anual", "Bianual"];
const ABRANGENCIAS = ["Estadual", "Regional (região de planejamento)", "Municipal"];

// A matriz deixa em aberto se a fonte é lista ou texto livre ("Apresentaremos
// uma lista de opções ou campo de texto livre?"). Lista, com as três da matriz —
// e a fonte que um indicador já tem continua escolhível, para a tela não apagá-la.
const FONTES = ["DATASUS", "Instituto Mauro Borges (IMB)", "Secretaria da Educação (SEDUC)"];

const SITUACOES = ["Ativo", "Inativo", "Em construção"];
const SITUACOES_META = ["Não iniciada", "Em andamento", "Atingida", "Não atingida", "Superada"];

const LIMITE = { nome: 255, descricao: 4000, formula: 4000, site: 255 };

const valor = (id) => document.getElementById(id)?.value.trim() ?? "";
const hoje = () => new Date().toLocaleDateString("pt-BR");
const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- peças de formulário ---------- */

const contador = (id, limite) => `<div class="form-text fs-12" data-contador="${id}" data-limite="${limite}"></div>`;

function areaTexto(id, rotulo, atual, limite, obrigatorio) {
    return `
    <div class="mb-3">
        <label class="form-label" for="${id}">${esc(rotulo)}${obrigatorio ? ' <span class="text-danger">*</span>' : ""}</label>
        <textarea class="form-control" id="${id}" rows="3" maxlength="${limite}">${esc(atual ?? "")}</textarea>
        ${contador(id, limite)}
        ${campoErro(id)}
    </div>`;
}

/** A lista leva o valor que o registro já tem, mesmo fora da lista: apagá-lo em silêncio seria perder dado. */
function lista(id, rotulo, atual, opcoes, obrigatorio) {
    const todas = atual && !opcoes.includes(atual) ? [...opcoes, atual] : opcoes;
    return `
    <div class="mb-3">
        <label class="form-label" for="${id}">${esc(rotulo)}${obrigatorio ? ' <span class="text-danger">*</span>' : ""}</label>
        <select class="form-select" id="${id}">
            <option value="">Selecione</option>
            ${todas.map((o) => `<option value="${esc(o)}"${o === atual ? " selected" : ""}>${esc(o)}</option>`).join("")}
        </select>
        ${campoErro(id)}
    </div>`;
}

function texto(id, rotulo, atual, opcoes = {}) {
    const { tipo = "text", limite = null, exemplo = "", classe = "", modo = "" } = opcoes;
    return `
    <div class="mb-3">
        <label class="form-label" for="${id}">${esc(rotulo)}</label>
        <input type="${tipo}" class="form-control ${classe}" id="${id}" value="${esc(atual ?? "")}"
               ${limite ? `maxlength="${limite}"` : ""} ${modo ? `inputmode="${modo}"` : ""} placeholder="${esc(exemplo)}" />
        ${limite ? contador(id, limite) : ""}
        ${campoErro(id)}
    </div>`;
}

/* ---------- vinculação hierárquica ---------- */


/*
 * O vínculo é de muitos e é um só: o que se escolhe aqui é o mesmo `indicadorIds` que o Programa e a Iniciativa
 * guardam, então mudar de um lado muda do outro (10/12/2026). Antes o campo guardava um valor próprio, que não
 * mostrava quem já usava o indicador.
 */
const doPlanoAtual = (r) => {
    const plano = ppaCorrente(obterEstado());
    return !r.ppaId || !plano || r.ppaId === plano.id;
};
const VINCULOS = {
    programas: catalogo({
        colecao: "programas", singular: "Programa", plural: "Vinculação hierárquica (Programas)", artigo: "o",
        campos: [], colunasExtra: [{ rotulo: "Código", valor: (p) => esc(p.codigo ?? "—") }],
        prefixo: "vprog", semCriar: true, detalhe: (p) => p.codigo ?? "",
    }),
    iniciativas: catalogo({
        colecao: "iniciativas", singular: "Iniciativa", plural: "Vinculação hierárquica (Iniciativas)", artigo: "a",
        campos: [], colunasExtra: [{ rotulo: "Órgão", valor: (i) => esc(i.orgao ?? "—") }],
        prefixo: "vini", semCriar: true, detalhe: (i) => i.orgao ?? "",
        filtro: (i) => (obterEstado().programas ?? []).some((p) => p.id === i.programaId && doPlanoAtual(p)),
    }),
};
/** Quem já aponta para o indicador, e o que está escolhido na tela (sobrevive à troca de tipo). */
let vinculados = { programas: [], iniciativas: [] };
let visiveisNaTela = [];
const quemUsa = (colecao, id) => (obterEstado()[colecao] ?? []).filter((r) => (r.indicadorIds ?? []).includes(id)).map((r) => r.id);

function blocoDeVinculo(tipo) {
    // O tipo diz onde o indicador se vincula; vínculo que já existe aparece de qualquer forma.
    visiveisNaTela = ["programas", "iniciativas"].filter(
        (c) => vinculados[c].length || (c === "programas" ? tipo === "Impacto" : tipo === "Resultado" || tipo === "Esforço")
    );
    if (!visiveisNaTela.length) {
        return `<label class="form-label">Vinculação hierárquica</label><p class="fs-13 text-muted mb-3">Escolha o tipo de indicador para vincular.</p>`;
    }
    return visiveisNaTela.map((c) => VINCULOS[c].html(vinculados[c])).join("");
}

/* ---------- metas ---------- */

/** As metas em edição. Moram aqui porque a tabela se redesenha a cada linha acrescentada. */
let metas = [];
/** Os anos do PPA do indicador: a referência temporal da meta só pode ser um deles. */
let anosDaVigencia = [];

const metaVazia = () => ({ id: `mt-${uid()}`, referencia: "", valor: "", valorReferencia: "", responsavel: "", orgao: "", situacao: "Não iniciada" });

/** Cargos que respondem por meta: ficam mesmo quando a pessoa que os ocupa muda. */
const CARGOS = ["Secretário(a) de Estado", "Subsecretário(a)", "Superintendente", "Gerente"];

/** "Secretaria de Estado da Educação" e "Secretaria de Educação" são o mesmo órgão: vale o nome da lista do sistema. */
const orgaoDaLista = (nome) => {
    const curto = String(nome ?? "").replace(/^Secretaria de Estado (de |da |do )?/, "").trim();
    return ORGAOS.find((o) => o === nome || o.replace(/^Secretaria de /, "") === curto) ?? nome ?? "";
};

/** `<option>` de um valor, com o que já está gravado mantido mesmo fora da lista. */
const opcoesCom = (valores, atual) => valores.map((v) => `<option value="${esc(v)}"${v === atual ? " selected" : ""}>${esc(v)}</option>`).join("");
const foraDaLista = (valores, atual) => (atual && !valores.includes(atual) ? opcoesCom([atual], atual) : "");

function selectDoOrgao(m) {
    const atual = orgaoDaLista(m.orgao);
    return `<select class="form-select form-select-sm" data-meta="${m.id}:orgao" aria-label="Órgão do responsável">
        <option value="">Selecione</option>${opcoesCom(ORGAOS, atual)}${foraDaLista(ORGAOS, atual)}</select>`;
}

function selectDoResponsavel(m) {
    const orgao = orgaoDaLista(m.orgao);
    const pessoas = (obterEstado().usuarios ?? [])
        .filter((u) => u.situacao === "aprovado" && u.orgao && (!orgao || u.orgao === orgao))
        .map((u) => u.nome)
        .sort((a, b) => a.localeCompare(b, "pt-BR"));
    return `<select class="form-select form-select-sm" data-meta="${m.id}:responsavel" aria-label="Responsável pela meta">
        <option value="">Selecione</option>
        <optgroup label="Cargos">${opcoesCom(CARGOS, m.responsavel)}</optgroup>
        ${pessoas.length ? `<optgroup label="Pessoas cadastradas">${opcoesCom(pessoas, m.responsavel)}</optgroup>` : ""}
        ${foraDaLista([...CARGOS, ...pessoas], m.responsavel)}</select>`;
}

function linhaDeMeta(m) {
    const campo = (nome, valor, extra = "") =>
        `<input type="text" class="form-control form-control-sm" data-meta="${m.id}:${nome}" value="${esc(valor ?? "")}" ${extra} />`;
    return `
    <tr>
        <td style="width:8rem">
            <select class="form-select form-select-sm" data-meta="${m.id}:referencia" aria-label="Referência temporal">
                <option value="">Selecione</option>
                ${anosDaVigencia.map((a) => `<option value="${a}"${String(m.referencia) === a ? " selected" : ""}>${a}</option>`).join("")}
                ${m.referencia && !anosDaVigencia.includes(String(m.referencia)) ? `<option value="${esc(m.referencia)}" selected>${esc(m.referencia)} (fora da vigência)</option>` : ""}
            </select>
        </td>
        <td style="width:8rem">${campo("valor", m.valor, 'inputmode="decimal" placeholder="9,8"')}</td>
        <td style="width:9rem">${campo("valorReferencia", m.valorReferencia, 'placeholder="Apurado depois"')}</td>
        <td>${selectDoResponsavel(m)}</td>
        <td style="width:17rem">${selectDoOrgao(m)}</td>
        <td style="width:11rem">
            <select class="form-select form-select-sm" data-meta="${m.id}:situacao">
                ${SITUACOES_META.map((s) => `<option value="${esc(s)}"${s === m.situacao ? " selected" : ""}>${esc(s)}</option>`).join("")}
            </select>
        </td>
        <td class="text-end" style="width:3rem">
            <button type="button" class="btn btn-sm btn-icon btn-terciario text-danger" data-meta-tirar="${m.id}" title="Remover meta" aria-label="Remover meta"><i class="ti ti-trash fs-16"></i></button>
        </td>
    </tr>`;
}

function tabelaDeMetas() {
    return `
    <div class="table-responsive border rounded">
        <table class="table table-sm align-middle mb-0">
            <thead>
                <tr>
                    <th>Referência temporal</th>
                    <th>Valor da meta</th>
                    <th>Valor de referência</th>
                    <th>Responsável pela meta</th>
                    <th>Órgão do responsável</th>
                    <th>Situação da meta <span class="text-danger">*</span></th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                ${
                    metas.length
                        ? metas.map(linhaDeMeta).join("")
                        : '<tr><td colspan="7" class="text-center text-muted py-3 fs-12">Nenhuma meta. Use “Adicionar meta”.</td></tr>'
                }
            </tbody>
        </table>
    </div>`;
}

/** Guarda no módulo o que está digitado, antes de redesenhar a tabela. */
function lerMetasDaTela() {
    for (const el of document.querySelectorAll("[data-meta]")) {
        const [id, nome] = el.dataset.meta.split(":");
        const meta = metas.find((m) => m.id === id);
        if (meta) meta[nome] = el.value;
    }
}

/* ---------- o cadastro ---------- */

export const indicador = {
    colecao: "indicadores",
    pasta: "central-indicador",
    listagem: "central-indicador.html",
    titulo: "Cadastro de Indicadores",
    subtitulo: "O que o plano mede, e as metas de cada medida.",
    novoRotulo: "Novo indicador",
    singular: "Indicador",
    rotuloNome: "Nome do indicador",
    exemplo: "Taxa de Mortalidade Infantil",
    podeExcluir: true,

    // O número é da listagem, não do formulário: a matriz não o lista entre os campos.
    codigo: (item, estado) => {
        if (!item.id) return "Novo";
        // A numeração é de cada plano.
        const indice = (estado.indicadores ?? []).filter((i) => i.ppaId === item.ppaId).findIndex((i) => i.id === item.id);
        return String(indice + 1).padStart(3, "0");
    },

    // A descrição vem logo abaixo do nome, e é "descrição detalhada".
    semDescricao: true,

    filtros: [
        { tipo: "texto", id: "tipo", rotulo: "Tipo", campo: "tipo" },
        { tipo: "texto", id: "unidade", rotulo: "Unidade", campo: "unidade" },
        { tipo: "texto", id: "periodicidade", rotulo: "Periodicidade", campo: "periodicidade" },
        { tipo: "texto", id: "situacao", rotulo: "Situação", campo: "situacao" },
    ],

    extra: {
        colunas: [
            { rotulo: "Tipo", valor: (i) => (i.tipo ? esc(i.tipo) : '<span class="text-muted">—</span>') },
            { rotulo: "Unidade", valor: (i) => (i.unidade ? esc(i.unidade) : '<span class="text-muted">—</span>') },
            { rotulo: "Periodicidade", valor: (i) => (i.periodicidade ? esc(i.periodicidade) : '<span class="text-muted">—</span>') },
            { rotulo: "Situação", valor: (i) => (i.situacao ? esc(i.situacao) : '<span class="text-muted">—</span>') },
        ],

        html(item, estado) {
            metas = structuredClone(item.metas ?? []);
            const plano = (obterEstado().ppas ?? []).find((p) => p.id === item.ppaId) ?? ppaCorrente(obterEstado());
            anosDaVigencia = plano ? anosDoPpa(plano).map(String) : [];
            vinculados = { programas: item.id ? quemUsa("programas", item.id) : [], iniciativas: item.id ? quemUsa("iniciativas", item.id) : [] };

            return `
            ${areaTexto("f-descricao", "Descrição detalhada", item.descricao, LIMITE.descricao, false)}

            <div class="row">
                <div class="col-md-6">${lista("f-tipo", "Tipo de indicador", item.tipo, TIPOS, false)}</div>
                <div class="col-12" id="bloco-vinculo">${blocoDeVinculo(item.tipo)}</div>
            </div>

            ${areaTexto("f-formula", "Fórmula de cálculo", item.formula, LIMITE.formula, false)}

            <div class="row">
                <div class="col-md-6">${lista("f-unidade", "Unidade de medida", item.unidade, UNIDADES, false)}</div>
                <div class="col-md-6">${lista("f-polaridade", "Polaridade", item.polaridade, POLARIDADES, false)}</div>
                <div class="col-md-6">${lista("f-periodicidade", "Periodicidade", item.periodicidade, PERIODICIDADES, false)}</div>
                <div class="col-md-6">${lista("f-abrangencia", "Abrangência geográfica", item.abrangencia, ABRANGENCIAS, false)}</div>
                <div class="col-md-6">${lista("f-fonte", "Fonte dos dados", item.fonte, FONTES, false)}</div>
                <div class="col-md-6">${texto("f-site", "Site / link da fonte", item.site, { tipo: "url", limite: LIMITE.site, exemplo: "http://tabnet.datasus.gov.br/" })}</div>
                <div class="col-md-4">${texto("f-linhaBase", "Linha de base (valor)", item.linhaBase, { exemplo: "10,5", classe: "codigo", modo: "decimal" })}</div>
                <div class="col-md-4">${texto("f-dataLinhaBase", "Data da linha de base", item.dataLinhaBase, { tipo: "date" })}</div>
                <div class="col-md-4">${texto("f-responsavelTecnico", "Responsável técnico", item.responsavelTecnico, { exemplo: "Gerência de Vigilância Epidemiológica / SES" })}</div>
            </div>

            <div class="row">
                <div class="col-md-6">${lista("f-situacao", "Situação do indicador", item.situacao || "Em construção", SITUACOES, true)}</div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label" for="f-dataCriacao">Data de criação <span class="text-danger">*</span></label>
                        <input type="text" class="form-control" id="f-dataCriacao" value="${esc(item.criadoEm || hoje())}" disabled />
                    </div>
                </div>
            </div>

            <div class="border-top border-dashed my-3"></div>

            <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="rotulo-secao mb-0">Metas</h6>
                <button type="button" class="btn btn-terciario" id="meta-nova"><i class="ti ti-plus me-1"></i>Adicionar meta</button>
            </div>
            <div class="mb-2">
                <label class="form-label" for="f-indicadorVinculado">Indicador vinculado</label>
                <input type="text" class="form-control" id="f-indicadorVinculado" value="${esc(item.nome ?? "")}" placeholder="Aguardando salvamento" disabled />
                <div class="form-text fs-12">Preenchido automaticamente com o nome do indicador.</div>
            </div>
            <div id="metas-tabela">${tabelaDeMetas()}</div>`;
        },

        ligar(escopo, estado) {
            // “255 caracteres restantes”: o limite só ajuda se aparecer antes de
            // a pessoa esbarrar nele.
            const atualizar = (campo) => {
                const aviso = escopo.querySelector(`[data-contador="${campo.id}"]`);
                if (!aviso) return;
                const restam = Number(aviso.dataset.limite) - campo.value.length;
                aviso.textContent = `${restam} ${restam === 1 ? "caractere restante" : "caracteres restantes"}`;
            };
            escopo.querySelectorAll("[data-contador]").forEach((aviso) => {
                const campo = document.getElementById(aviso.dataset.contador);
                if (!campo) return;
                atualizar(campo);
                campo.addEventListener("input", () => atualizar(campo));
            });

            // A vinculação acompanha o tipo; o que já foi escolhido continua na tela.
            const bloco = document.getElementById("bloco-vinculo");
            const ligarVinculos = () => visiveisNaTela.forEach((c) => VINCULOS[c].ligar(bloco));
            ligarVinculos();
            document.getElementById("f-tipo")?.addEventListener("change", (e) => {
                visiveisNaTela.forEach((c) => (vinculados[c] = VINCULOS[c].ler()));
                bloco.innerHTML = blocoDeVinculo(e.target.value);
                ligarVinculos();
            });

            // O indicador vinculado à meta acompanha o nome enquanto se digita.
            document.getElementById("f-nome")?.addEventListener("input", (e) => {
                document.getElementById("f-indicadorVinculado").value = e.target.value;
            });

            const tabela = document.getElementById("metas-tabela");
            const redesenhar = () => (tabela.innerHTML = tabelaDeMetas());

            document.getElementById("meta-nova")?.addEventListener("click", () => {
                lerMetasDaTela();
                metas.push(metaVazia());
                redesenhar();
            });

            // Trocar o órgão troca as pessoas que podem responder pela meta.
            tabela?.addEventListener("change", (e) => {
                if (!e.target.matches('[data-meta$=":orgao"]')) return;
                lerMetasDaTela();
                redesenhar();
            });

            tabela?.addEventListener("click", async (e) => {
                const tirar = e.target.closest("[data-meta-tirar]");
                if (!tirar) return;
                lerMetasDaTela();
                // Linha em branco sai direto; com algo preenchido, pergunta antes.
                const meta = metas.find((m) => m.id === tirar.dataset.metaTirar);
                const preenchida = meta && [meta.referencia, meta.valor, meta.valorReferencia, meta.responsavel, meta.orgao].some(Boolean);
                const qual = meta?.referencia ? `A meta de ${meta.referencia}` : "Esta meta";
                if (preenchida && !(await confirmarAcao({ titulo: "Remover meta?", texto: `${qual} será removida. Vale depois de salvar o indicador.`, confirmar: "Remover", cancelar: "Cancelar" }))) return;
                metas = metas.filter((m) => m.id !== tirar.dataset.metaTirar);
                redesenhar();
            });
        },

        ler: () => {
            lerMetasDaTela();
            return {
                tipo: valor("f-tipo"),
                formula: valor("f-formula"),
                unidade: valor("f-unidade"),
                polaridade: valor("f-polaridade"),
                periodicidade: valor("f-periodicidade"),
                abrangencia: valor("f-abrangencia"),
                fonte: valor("f-fonte"),
                site: valor("f-site"),
                linhaBase: valor("f-linhaBase"),
                dataLinhaBase: valor("f-dataLinhaBase"),
                responsavelTecnico: valor("f-responsavelTecnico"),
                situacao: valor("f-situacao"),
                metas: metas.map((m) => ({ ...m })),
            };
        },

        aoSalvar: (salvo) => {
            // Grava do outro lado: o Programa e a Iniciativa é que guardam os indicadores.
            for (const colecao of visiveisNaTela) {
                const escolhidos = new Set(VINCULOS[colecao].ler());
                for (const r of (obterEstado()[colecao] ?? []).filter(doPlanoAtual)) {
                    const tinha = (r.indicadorIds ?? []).includes(salvo.id);
                    if (tinha === escolhidos.has(r.id)) continue;
                    const indicadorIds = tinha ? r.indicadorIds.filter((x) => x !== salvo.id) : [...(r.indicadorIds ?? []), salvo.id];
                    const patch = { indicadorIds };
                    if (colecao === "programas") {
                        // O formato antigo, que parte das telas ainda lê.
                        patch.indicadores = indicadorIds
                            .map((x) => (obterEstado().indicadores ?? []).find((i) => i.id === x))
                            .filter(Boolean)
                            .map((i) => ({ nome: i.nome, unidade: i.unidade ?? "", linhaBase: i.linhaBase ?? "", meta: "" }));
                        if (!indicadorIds.length) patch.aptidao = "incompleto";
                    }
                    updItem(colecao, r.id, patch);
                }
            }
        },

        regras: (dados) => [
            { campo: "f-situacao", valido: !!dados.situacao, mensagem: "Escolha a situação do indicador." },
        ],
    },
};
