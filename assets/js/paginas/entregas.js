/**
 * Entregas do órgão — listagem.
 * Porta `entregas.tsx`.
 */
import { obterEstado, noPlano, addEntrega } from "../dados/store.js";
import { ANOS } from "../dados/seed.js";
import {
    situacaoEntrega,
    recursosDaEntrega,
    moedaCurta,
    STATUS_CURTO,
} from "../dados/regras.js";
import { acoesDaEntrega } from "../dados/financeiro.js";
import { CATEGORIAS_ENTREGA, categoriaDaEntrega } from "../dados/categorias-entrega.js";
import { montarShell, barraTitulo, somenteLeitura, visaoAtual } from "../shell.js";
import { podeEditar } from "../dados/regras.js";
import { campoErro } from "../validacao.js";
import { criarFiltros, opcoesDe } from "../filtros.js";
import { statusChip, esc, faixaIndicadores, acoesDaLinha } from "../ui.js";

const { estado } = montarShell();
const orgao = estado.orgaoAtual;
const central = visaoAtual() === "central";
const fichaDe = (e) => `${central ? "central-entrega" : "entrega"}.html?id=${e.id}`;

function linhasBase() {
    const plano = noPlano(estado);
    return estado.entregas.filter(plano.entrega)
        .map((e) => {
            const ini = estado.iniciativas.find((i) => i.id === e.iniciativaId);
            const p = ini ? estado.programas.find((x) => x.id === ini.programaId) : null;
            return { entrega: e, ini, programa: p, sit: situacaoEntrega(estado, e) };
        })
        .filter((l) => l.ini && (central || l.ini.orgao === orgao));
}

const linhas = () => linhasBase().filter((l) => filtros.passa(l));

// O mesmo componente de filtros das demais telas: campos com rótulo, e o filtro só vale ao clicar em Filtrar.
const filtros = criarFiltros({
    livre: { rotulo: "Entrega", texto: (l) => l.entrega.nome ?? "" },
    campos: [
        { id: "eixo", rotulo: "Eixo", opcoes: () => opcoesDe(linhasBase(), (l) => l.programa?.eixo), valorDe: (l) => (l.programa?.eixo ? [l.programa.eixo] : []) },
        {
            id: "objetivo",
            rotulo: "Objetivo estratégico",
            opcoes: () => opcoesDe(linhasBase(), (l) => l.programa?.objetivoEstrategico),
            valorDe: (l) => (l.programa?.objetivoEstrategico ? [l.programa.objetivoEstrategico] : []),
        },
        {
            id: "programa",
            rotulo: "Programa",
            opcoes: () => noPlano(estado).programas.map((p) => ({ valor: p.id, rotulo: `${p.codigo} — ${p.nome}` })),
            valorDe: (l) => (l.ini.programaId ? [l.ini.programaId] : []),
        },
        {
            id: "categoria",
            rotulo: "Categoria",
            opcoes: () => CATEGORIAS_ENTREGA.map((c) => ({ valor: c.id, rotulo: `${c.id}. ${c.nome}` })),
            valorDe: (l) => (l.entrega.categoria ? [l.entrega.categoria] : []),
        },
        {
            id: "status",
            rotulo: "Status",
            opcoes: () => Object.entries(STATUS_CURTO).filter(([id]) => ["em_preenchimento", "enviada", "em_analise", "devolvida", "validada"].includes(id)).map(([valor, rotulo]) => ({ valor, rotulo })),
            valorDe: (l) => [l.entrega.status ?? "em_preenchimento"],
        },
    ],
    exportar: "entregas",
    // A ação da tela, como nas demais listas. A Entrega tem fluxo próprio: nasce em qualquer Iniciativa ativa do
    // órgão, esteja ela em que status estiver (10/12/2026).
    acao: () =>
        somenteLeitura() || central
            ? ""
            : `<button type="button" class="btn btn-primary" id="nova-entrega"${iniciativasEditaveis().length ? "" : ' disabled title="O órgão não tem Iniciativa ativa neste plano"'}>Nova entrega</button>`,
});

const iniciativasEditaveis = () =>
    estado.iniciativas.filter((i) => i.orgao === orgao && noPlano(estado).iniciativa(i) && i.status !== "inativa");

/** A janela "Nova entrega": nome e Iniciativa; o resto se preenche na ficha, que abre em seguida. */
function abrirNovaEntrega() {
    const ID = "modal-nova-entrega";
    document.getElementById(ID)?.remove();
    document.body.insertAdjacentHTML(
        "beforeend",
        `<div class="modal fade" id="${ID}" tabindex="-1" aria-labelledby="${ID}-titulo" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title fs-15" id="${ID}-titulo">Nova entrega</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button></div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label" for="ne-nome">Nome da entrega <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="ne-nome" placeholder="Ex.: Famílias beneficiadas com auxílio alimentação" />
                    <div class="form-text fs-12">Substantivo + particípio: o resultado entregue à sociedade, não a obra.</div>
                    ${campoErro("ne-nome")}
                </div>
                <div class="mb-0">
                    <label class="form-label" for="ne-iniciativa">Iniciativa <span class="text-danger">*</span></label>
                    <select class="form-select" id="ne-iniciativa">
                        <option value="">Selecione</option>
                        ${iniciativasEditaveis()
                            .map((i) => `<option value="${esc(i.id)}">${esc(i.nome)}</option>`)
                            .join("")}
                    </select>
                    ${campoErro("ne-iniciativa")}
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline-primary" data-bs-dismiss="modal">Cancelar</button>
                <button type="button" class="btn btn-primary" id="ne-criar">Criar e preencher</button>
            </div>
        </div></div></div>`
    );
    const el = document.getElementById(ID);
    const modal = new window.bootstrap.Modal(el);
    el.addEventListener("hidden.bs.modal", () => el.remove(), { once: true });
    el.addEventListener("shown.bs.modal", () => el.querySelector("#ne-nome").focus(), { once: true });
    const erro = (campo, texto) => {
        const e = el.querySelector(`#${campo}-erro`);
        e.textContent = texto;
        e.classList.toggle("d-block", !!texto);
    };
    el.querySelector("#ne-criar").addEventListener("click", () => {
        const nome = el.querySelector("#ne-nome").value.trim();
        const ini = el.querySelector("#ne-iniciativa").value;
        erro("ne-nome", nome ? "" : "Informe o nome da entrega.");
        erro("ne-iniciativa", ini ? "" : "Escolha a Iniciativa.");
        if (!nome || !ini) return;
        location.href = `entrega.html?id=${encodeURIComponent(addEntrega(ini, nome))}`;
    });
    modal.show();
}

document.addEventListener("click", (e) => {
    if (e.target.closest("#nova-entrega")) abrirNovaEntrega();
});

/** Monta a tela uma vez: a barra de filtros fica de pé, e só a faixa e o corpo da tabela se refazem. */
function montar() {
    document.getElementById("conteudo").innerHTML = `
    ${barraTitulo("Entregas")}
    <div id="faixa" class="mt-3"></div>
    <div class="card">
        ${filtros.html()}
        <div class="table-responsive">
            <table class="table table-hover mb-0">
                <thead>
                    <tr>
                        <th>Entrega</th>
                        <th>Iniciativa</th>
                        ${central ? '<th style="width:16rem">Órgão</th>' : ""}
                        <th style="width:10rem">Status</th>
                        <th class="num" style="width:9rem">Previsto</th>
                        <th style="width:6rem">Ações</th>
                    </tr>
                </thead>
                <tbody id="corpo-entregas"></tbody>
            </table>
        </div>
    </div>`;
    filtros.ligar(() => render());
}

function render() {
    const ls = linhas();
    const semMeta = ls.filter((l) => ANOS.some((a) => l.entrega.metas[a] == null)).length;
    const semAcao = ls.filter((l) => acoesDaEntrega(estado, l.entrega.id).length === 0).length;

    document.getElementById("faixa").innerHTML = faixaIndicadores([
        { valor: ls.length, rotulo: "Entregas" },
        { valor: semMeta, rotulo: "Com meta faltando" },
        { valor: semAcao, rotulo: "Sem Ação vinculada" },
        { valor: ls.filter((l) => l.sit.tom === "ok").length, rotulo: "Completas" },
        { valor: moedaCurta(ls.reduce((s, l) => s + recursosDaEntrega(estado, l.entrega.id), 0)), rotulo: "Previsto" },
    ]);
    document.getElementById("corpo-entregas").innerHTML =
        ls.length === 0
            ? `<tr><td colspan="${central ? 6 : 5}" class="text-center text-muted py-4 fs-12">Nenhuma Entrega corresponde ao filtro. Crie a primeira dentro de uma Iniciativa.</td></tr>`
            : ls
                  .map(
                      (l) => `
                    <tr>
                        <td><a href="${fichaDe(l.entrega)}" class="fw-medium">${esc(l.entrega.nome || "Sem nome")}</a></td>
                        <td>${esc(l.ini.nome)}</td>
                        ${central ? `<td>${esc(l.ini.orgao)}</td>` : ""}
                        <td>${statusChip(l.entrega.status ?? "em_preenchimento")}</td>
                        <td class="num">${moedaCurta(recursosDaEntrega(estado, l.entrega.id))}</td>
                        <td class="text-nowrap">${acoesDaLinha(
                            [
                                !central && podeEditar(l.entrega.status ?? "em_preenchimento") && !somenteLeitura()
                                    ? { icone: "ti-pencil", rotulo: "Editar", link: fichaDe(l.entrega) }
                                    : { icone: "ti-pencil", rotulo: "Editar", bloqueada: "Editar: indisponível para o seu perfil ou nesta situação" },
                                { icone: "ti-eye", rotulo: "Visualizar", link: central ? fichaDe(l.entrega) : `${fichaDe(l.entrega)}&ver=1` },
                            ],
                            l.entrega.nome
                        )}</td>
                    </tr>`
                  )
                  .join("");
}

montar();
render();
