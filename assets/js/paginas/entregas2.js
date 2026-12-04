/**
 * Entregas 2 do órgão — listagem da proposta com unidades de medida como cadastro.
 * Porta `entregas.tsx`.
 */
import { obterEstado, noPlano, addEntrega } from "../dados/store.js";
import { ANOS } from "../dados/seed.js";
import {
    situacaoEntrega,
    recursosDaEntrega,
    moedaCurta,
    TERRITORIO_LABEL,
    STATUS_CURTO,
} from "../dados/regras.js";
import { acoesDaEntrega } from "../dados/financeiro.js";
import { CATEGORIAS_ENTREGA, categoriaDaEntrega } from "../dados/categorias-entrega.js";
import { montarShell, barraTitulo, somenteLeitura } from "../shell.js";
import { podeEditar } from "../dados/regras.js";
import { campoErro } from "../validacao.js";
import { criarFiltros, opcoesDe } from "../filtros.js";
import { chip, esc, faixaIndicadores, listaResumida } from "../ui.js";

const { estado } = montarShell();
const orgao = estado.orgaoAtual;

function linhasBase() {
    const plano = noPlano(estado);
    return estado.entregas.filter(plano.entrega)
        .map((e) => {
            const ini = estado.iniciativas.find((i) => i.id === e.iniciativaId);
            const p = ini ? estado.programas.find((x) => x.id === ini.programaId) : null;
            return { entrega: e, ini, programa: p, sit: situacaoEntrega(estado, e) };
        })
        .filter((l) => l.ini && l.ini.orgao === orgao);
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
            id: "situacao",
            rotulo: "Situação",
            opcoes: () => [
                { valor: "impeditivo", rotulo: "Com pendência impeditiva" },
                { valor: "alerta", rotulo: "Com alerta" },
                { valor: "ok", rotulo: "Completas" },
            ],
            valorDe: (l) => [l.sit.tom],
        },
    ],
    exportar: "entregas",
    // A ação da tela, como nas demais listas. A Entrega nasce dentro de uma Iniciativa do órgão que ainda pode ser
    // editada (em preenchimento, devolvida ou com divergência).
    acao: () =>
        somenteLeitura()
            ? ""
            : `<button type="button" class="btn btn-primary" id="nova-entrega"${iniciativasEditaveis().length ? "" : ' disabled title="Nenhuma Iniciativa do órgão pode receber Entregas agora"'}>Nova entrega</button>`,
});

const iniciativasEditaveis = () =>
    estado.iniciativas.filter((i) => i.orgao === orgao && noPlano(estado).iniciativa(i) && podeEditar(i.status));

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
        location.href = `entrega2.html?id=${encodeURIComponent(addEntrega(ini, nome))}`;
    });
    modal.show();
}

document.addEventListener("click", (e) => {
    if (e.target.closest("#nova-entrega")) abrirNovaEntrega();
});

/** Monta a tela uma vez: a barra de filtros fica de pé, e só a faixa e o corpo da tabela se refazem. */
function montar() {
    document.getElementById("conteudo").innerHTML = `
    ${barraTitulo("Entregas 2")}
    <div id="faixa" class="mt-3"></div>
    <div class="card">
        ${filtros.html()}
        <div class="table-responsive">
            <table class="table table-hover mb-0">
                <thead>
                    <tr>
                        <th>Entrega</th>
                        <th style="width:15rem">Iniciativa</th>
                        <th style="width:12rem">Categoria</th>
                        <th style="width:13rem">Unidades de medida</th>
                        ${ANOS.map((a) => `<th class="num" style="width:4.5rem">${a}</th>`).join("")}
                        <th style="width:12rem">Território</th>
                        <th style="width:12rem">Situação</th>
                        <th class="num" style="width:8rem">Previsto</th>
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
            ? `<tr><td colspan="${ANOS.length + 8}" class="text-center text-muted py-4 fs-12">Nenhuma Entrega corresponde ao filtro. Crie a primeira dentro de uma Iniciativa.</td></tr>`
            : ls
                  .map(
                      (l) => `
                    <tr>
                        <td><a href="entrega2.html?id=${l.entrega.id}" class="fw-medium">${esc(l.entrega.nome || "Sem nome")}</a></td>
                        <td class="fs-12 text-muted">${esc(l.ini.nome)}</td>
                        <td class="fs-12">${(() => {
                            const c = categoriaDaEntrega(l.entrega);
                            return c ? `${esc(c.id)}. ${esc(c.nome)}${(l.entrega.subentregas ?? []).length ? `<div class="fs-xxs text-muted">${l.entrega.subentregas.length} subentrega(s)</div>` : ""}` : '<span class="text-muted">sem categoria</span>';
                        })()}</td>
                        <td class="fs-12">${listaResumida((l.entrega.unidades ?? []).map((u) => estado.unidadesMedida.find((x) => x.id === u.id)?.nome).filter(Boolean))}</td>
                        ${ANOS.map((a) => `<td class="num">${l.entrega.metas[a] ?? '<span class="text-muted">—</span>'}</td>`).join("")}
                        <td class="fs-12">${esc(TERRITORIO_LABEL[l.entrega.territorio.tipo] ?? "—")}</td>
                        <td>${chip(l.sit.texto, l.sit.tom)}</td>
                        <td class="num">${moedaCurta(recursosDaEntrega(estado, l.entrega.id))}</td>
                        <td class="text-nowrap">${
                            podeEditar(l.ini.status) && !somenteLeitura()
                                ? `<a href="entrega2.html?id=${l.entrega.id}" class="btn btn-sm btn-icon btn-terciario" title="Editar" aria-label="Editar entrega"><i class="ti ti-pencil fs-16"></i></a>`
                                : `<a href="entrega2.html?id=${l.entrega.id}" class="btn btn-sm btn-icon btn-terciario" title="Visualizar (Iniciativa ${esc((STATUS_CURTO[l.ini.status] ?? "").toLowerCase())})" aria-label="Visualizar entrega"><i class="ti ti-eye fs-16"></i></a>`
                        }</td>
                    </tr>`
                  )
                  .join("");
}

montar();
render();
