/**
 * Entrega em análise — Área Central.
 *
 * Mesmo fluxo da Iniciativa: a Central inicia a revisão, aprova ou reprova cada grupo de campos (reprovar exige
 * justificativa) e conclui. Com algum grupo reprovado a Entrega volta ao órgão; com todos aprovados ela fica Validada.
 */
import { obterEstado, iniciarAnaliseEntrega, avaliarEntrega, salvarRascunhoDaAvaliacaoEntrega, reavaliarEntrega } from "../dados/store.js";
import { ANOS } from "../dados/seed.js";
import { TERRITORIO_LABEL, COMPORTAMENTOS, moedaCurta, recursosDaEntrega, projetosDaEntrega } from "../dados/regras.js";
import { acoesDaEntrega } from "../dados/financeiro.js";
import { categoriaDaEntrega } from "../dados/categorias-entrega.js";
import { historicoDaEntrega } from "../historico-iniciativa.js";
import { montarShell, barraTitulo, somenteLeitura, botaoVoltar } from "../shell.js";
import { chip, statusChip, esc, secao, menuDeAcoes } from "../ui.js";
import { avisar } from "../toast.js";
import { pedirJustificativa } from "../justificar.js";

const { estado } = montarShell();
const id = new URLSearchParams(location.search).get("id");

const GRUPOS = {
    informacoes: "Informações da entrega",
    unidades: "Unidades de medida",
    metas: "Metas",
    orcamento: "Vinculação orçamentária e Projetos",
};

let rascunho = {};
let carregado = false;

const entrega = () => estado.entregas.find((e) => e.id === id);
const avaliavel = (e) => !somenteLeitura() && e.status === "em_analise";
const podeIniciar = (e) => !somenteLeitura() && e.status === "enviada";
const podeReavaliar = (e) => !somenteLeitura() && e.status === "validada";
const aprovadosAntes = (e) => new Set(Object.entries(e.avaliacao ?? {}).filter(([, a]) => a.decisao === "ok").map(([c]) => c));
const avaliacaoDe = (e) => (avaliavel(e) ? rascunho : e.avaliacao ?? {});
const todosAvaliados = () => Object.keys(GRUPOS).every((c) => rascunho[c]);

function botoes(e, campo) {
    const a = avaliacaoDe(e)[campo];
    if (!avaliavel(e) && (!a || e.status === "validada")) return "";
    const dis = avaliavel(e) && !aprovadosAntes(e).has(campo) ? "" : " disabled";
    return `<div class="aval-botoes d-flex align-items-center gap-1">
        <button type="button" class="btn btn-sm btn-icon ${a?.decisao === "ok" ? "btn-success" : "btn-outline-success"}" data-decisao="ok" data-campo="${campo}" title="Aprovar" aria-label="Aprovar ${esc(GRUPOS[campo])}"${dis}><i class="ti ti-check"></i></button>
        <button type="button" class="btn btn-sm btn-icon ${a?.decisao === "reprovado" ? "btn-danger" : "btn-outline-danger"}" data-decisao="reprovado" data-campo="${campo}" title="Reprovar" aria-label="Reprovar ${esc(GRUPOS[campo])}"${dis}><i class="ti ti-x"></i></button>
    </div>${
        a?.decisao === "reprovado"
            ? `<textarea class="form-control mt-2 ${a.erro ? "is-invalid" : ""}" rows="2" data-justificativa="${campo}" placeholder="Justificativa da reprovação"${dis}>${esc(a.justificativa ?? "")}</textarea>
    <div class="invalid-feedback">Escreva a justificativa para reprovar este grupo.</div>`
            : ""
    }`;
}

const vazio = '<span class="text-muted">—</span>';
const par = (rotulo, valor) => `<div class="col-md-6"><div class="rotulo-secao mb-1">${rotulo}</div><div class="fs-13">${valor || vazio}</div></div>`;

function grupo(e, campo, conteudo) {
    return `<div class="mb-3"><div class="rotulo-secao mb-2 fw-bold">${esc(GRUPOS[campo])}</div>${conteudo}${botoes(e, campo)}</div>`;
}

function ficha(e) {
    const cat = categoriaDaEntrega(e);
    const comp = COMPORTAMENTOS.find((c) => c.id === (e.comportamento ?? e.comportamentoSugerido));
    const unidades = (e.unidades ?? []).map((u) => ({ ...u, nome: estado.unidadesMedida.find((x) => x.id === u.id)?.nome ?? u.id }));
    const acoes = acoesDaEntrega(estado, e.id);
    const projetos = projetosDaEntrega(estado, e.id);
    const tabelaMetas = (metas) => `<td>${ANOS.map((a) => `<span class="me-3">${a}: <strong>${metas?.[a] ?? "—"}</strong></span>`).join("")}</td>`;

    const informacoes = `<div class="row g-3 fs-13">
        ${par("Nome", esc(e.nome))}
        ${par("Categoria", cat ? `${esc(cat.id)}. ${esc(cat.nome)}` : "")}
        <div class="col-12"><div class="rotulo-secao mb-1">Descrição</div><div>${esc(e.descricao || "—")}</div></div>
        ${par("Comportamento", comp ? esc(comp.nome) : "")}
        ${par("Território", `${esc(TERRITORIO_LABEL[e.territorio?.tipo] ?? "—")}${e.territorio?.regioes?.length ? `<div class="fs-12 text-muted">${esc(e.territorio.regioes.join(", "))}</div>` : ""}`)}
        <div class="col-12"><div class="rotulo-secao mb-1">Método de comprovação</div><div>${esc(e.metodoComprovacao || "—")}</div></div>
        ${(e.subentregas ?? []).length ? `<div class="col-12"><div class="rotulo-secao mb-1">Subentregas</div><div>${e.subentregas.map((s) => esc(s.nome ?? "")).join("; ")}</div></div>` : ""}
    </div>`;
    const unid = unidades.length
        ? `<ul class="mb-0 fs-13">${unidades.map((u) => `<li>${esc(u.nome)} ${u.meta ? chip("define meta", "ok") : ""}</li>`).join("")}</ul>`
        : `<p class="mb-0 fs-13">${vazio} Nenhuma unidade de medida.</p>`;
    const metas = `<table class="table table-sm mb-0 fs-13"><tbody>${
        unidades.filter((u) => u.meta).length
            ? unidades.filter((u) => u.meta).map((u) => `<tr><td class="fw-medium">${esc(u.nome)}</td>${tabelaMetas(u.metas)}</tr>`).join("")
            : `<tr><td class="fw-medium">${esc(e.unidadeMedida || "Meta")}</td>${tabelaMetas(e.metas)}</tr>`
    }</tbody></table>`;
    const orc = `<div class="fs-13">${
        acoes.length ? acoes.map((a) => `<span class="codigo">${esc(a.codigo)}</span> ${esc(a.nome)}`).join("<br>") : `${chip("Sem Ação vinculada", "alerta")} Sem valor financeiro no PPA.`
    }${projetos.length ? `<div class="mt-2 text-muted">Projetos GOMAP: ${projetos.map((p) => esc(p.codigo + " — " + p.nome)).join(" · ")}</div>` : ""}</div>`;

    return grupo(e, "informacoes", informacoes) + grupo(e, "unidades", unid) + grupo(e, "metas", metas) + grupo(e, "orcamento", orc);
}

function acoesDaFicha(e) {
    const itens = [];
    if (podeIniciar(e)) itens.push({ id: "iniciar-revisao", icone: "ti-player-play", rotulo: "Iniciar revisão" });
    if (podeReavaliar(e)) itens.push({ id: "reavaliar", icone: "ti-refresh", rotulo: "Reavaliar" });
    if (avaliavel(e)) {
        const devolve = Object.values(rascunho).some((a) => a.decisao === "reprovado");
        const completa = todosAvaliados();
        itens.push(
            { id: "aprovar-todos", icone: "ti-checks", rotulo: "Aprovar todos os grupos", classe: "text-success" },
            { id: "reprovar-todos", icone: "ti-x", rotulo: "Reprovar todos os grupos", classe: "text-danger" },
            { divisor: true },
            {
                id: "concluir-avaliacao",
                icone: devolve ? "ti-arrow-back-up" : "ti-circle-check",
                rotulo: devolve ? "Devolver entrega" : "Aprovar entrega",
                desabilitado: !completa,
                titulo: completa ? (devolve ? "Devolve a Entrega ao órgão" : "Todos aprovados: valida a Entrega") : "Avalie todos os grupos primeiro",
            }
        );
    }
    return itens;
}

function render() {
    const e = entrega();
    if (!e) {
        document.getElementById("conteudo").innerHTML = `<div class="text-center py-5"><h4 class="fw-bold">Entrega não encontrada</h4><a href="central-entregas.html" class="btn btn-primary">Voltar às Entregas</a></div>`;
        return;
    }
    if (!carregado) {
        carregado = true;
        rascunho = JSON.parse(JSON.stringify(e.avaliacaoRascunho ?? {}));
        for (const c of aprovadosAntes(e)) rascunho[c] = { decisao: "ok", justificativa: "" };
    }
    const ini = estado.iniciativas.find((i) => i.id === e.iniciativaId);
    const programa = estado.programas.find((p) => p.id === ini?.programaId);
    document.getElementById("conteudo").innerHTML = `
    ${barraTitulo(esc(e.nome || "Entrega"), [
        { rotulo: "Entregas", href: "central-entregas.html" },
        { rotulo: e.nome || "Entrega" },
    ])}
    <div class="ilha p-3 mb-2">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
                <h4 class="fw-bold mb-1">${esc(e.nome)}</h4>
                <div class="d-flex flex-wrap align-items-center gap-2 fs-13 text-muted">
                    ${statusChip(e.status ?? "em_preenchimento")}
                    <span>${esc(ini?.orgao ?? "")}</span><span>·</span>
                    <span>Iniciativa: <a href="central-iniciativa.html?id=${esc(ini?.id ?? "")}">${esc(ini?.nome ?? "")}</a></span><span>·</span>
                    <span>${esc(programa?.nome ?? "")}</span><span>·</span>
                    <span>versão ${e.versao ?? 1}</span><span>·</span>
                    <span>analista: ${esc(e.analista ?? "não atribuído")}</span>
                </div>
            </div>
            <div class="d-flex flex-wrap gap-16 align-items-center">${botaoVoltar("central-entregas.html")}${menuDeAcoes(acoesDaFicha(e))}${avaliavel(e) ? `<button type="button" class="btn btn-primary" id="salvar-rascunho">Salvar</button>` : ""}</div>
        </div>
    </div>
    <div class="row g-3">
        <div class="col-12">${secao("Entrega", ficha(e))}</div>
        <div class="col-12">${historicoDaEntrega(estado, e.id)}</div>
    </div>`;
    document.querySelectorAll("[data-decisao]").forEach((b) => b.closest(".mb-3")?.classList.add("aval-bloco"));
    document.querySelectorAll("[data-decisao].btn-success, [data-decisao].btn-danger").forEach((b) => b.closest(".mb-3")?.classList.add(b.dataset.decisao === "ok" ? "aval-ok" : "aval-reprovado"));
}

document.addEventListener("input", (ev) => {
    const j = ev.target.closest("[data-justificativa]");
    const a = j && rascunho[j.dataset.justificativa];
    if (a) {
        a.justificativa = j.value;
        a.erro = false;
        j.classList.remove("is-invalid");
    }
});

document.addEventListener("click", (ev) => {
    const e = entrega();
    if (!e) return;
    if (ev.target.closest("#iniciar-revisao") && podeIniciar(e)) {
        iniciarAnaliseEntrega(e.id);
        render();
        return avisar("Revisão iniciada.");
    }
    if (ev.target.closest("#reavaliar") && podeReavaliar(e)) {
        pedirJustificativa({
            titulo: "Reavaliar Entrega",
            texto: "A Entrega validada volta para revisão e a avaliação é refeita do zero.",
            rotulo: "Por que esta Entrega precisa ser reavaliada?",
            exemplo: "Explique o motivo (mínimo de 20 caracteres)",
            confirmar: "Reavaliar",
            nota: "A justificativa fica registrada no histórico.",
        }).then((j) => {
            if (!j) return;
            reavaliarEntrega(e.id, j);
            rascunho = {};
            carregado = false;
            render();
            avisar("Reavaliação iniciada.");
        });
        return;
    }
    const dec = ev.target.closest("[data-decisao]");
    if (dec && avaliavel(e)) {
        const c = dec.dataset.campo;
        if (aprovadosAntes(e).has(c)) return;
        rascunho[c] = { decisao: dec.dataset.decisao, justificativa: rascunho[c]?.justificativa ?? "" };
        return render();
    }
    if (ev.target.closest("#aprovar-todos, #reprovar-todos") && avaliavel(e)) {
        const decisao = ev.target.closest("#aprovar-todos") ? "ok" : "reprovado";
        for (const c of Object.keys(GRUPOS)) if (!aprovadosAntes(e).has(c)) rascunho[c] = { decisao, justificativa: rascunho[c]?.justificativa ?? "" };
        return render();
    }
    if (ev.target.closest("#salvar-rascunho") && avaliavel(e)) {
        salvarRascunhoDaAvaliacaoEntrega(e.id, rascunho);
        render();
        return avisar("Avaliação salva.");
    }
    if (ev.target.closest("#concluir-avaliacao") && avaliavel(e)) {
        if (!todosAvaliados()) return;
        let ok = true;
        for (const a of Object.values(rascunho)) {
            a.erro = a.decisao === "reprovado" && !(a.justificativa ?? "").trim();
            if (a.erro) ok = false;
        }
        if (!ok) return render();
        const reprovou = Object.values(rascunho).some((a) => a.decisao === "reprovado");
        avaliarEntrega(e.id, rascunho, GRUPOS);
        rascunho = {};
        render();
        avisar(reprovou ? "Avaliação concluída: Entrega devolvida ao órgão." : "Avaliação concluída: Entrega validada.");
    }
});

render();
