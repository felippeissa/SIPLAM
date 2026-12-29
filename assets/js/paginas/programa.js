/**
 * Ficha do Programa — leitura do diagnóstico definido pela Área Central.
 * Porta `programa.$id.tsx`.
 *
 * Corrige T6.2.7: o protótipo lia o Programa do seed, então edições feitas na
 * Administração não apareciam aqui.
 * Acréscimo T6.2.3.2: marca as causas que o órgão já enfrenta.
 */
import { obterEstado } from "../dados/store.js";
import { iniciativasDoOrgao, entregasDaIniciativa, APTIDAO_LABEL, DISPONIBILIZACAO_LABEL } from "../dados/regras.js";
import { montarShell, barraTitulo, visaoAtual, somenteLeitura, botaoVoltar } from "../shell.js";
import { seloDoIcone } from "../icone-programa.js";
import { chip, statusChip, esc, secao } from "../ui.js";

const { estado } = montarShell();
const id = new URLSearchParams(location.search).get("id");
// A ficha serve às duas visões: voltar tem que devolver a pessoa à lista de onde
// ela veio, não à lista da outra visão.
const central = visaoAtual() === "central";
// Vindo da "Programas 2", que conta o Programa inteiro, o órgão vê as Iniciativas de todos os órgãos.
const daProgramas2 = !central && new URLSearchParams(location.search).get("de") === "programas2";
const voltarPara = central ? "central-programas.html" : daProgramas2 ? "programas-2.html" : "programas.html";
const p = estado.programas.find((x) => x.id === id);

if (!p) {
    document.getElementById("conteudo").innerHTML = `
    <div class="text-center py-5">
        <h4 class="fw-bold">Programa não encontrado</h4>
        <p class="text-muted">O endereço aponta para um Programa que não existe neste protótipo.</p>
        <a href="programas.html" class="btn btn-primary">Voltar aos Programas</a>
    </div>`;
} else {
    const orgao = estado.orgaoAtual;
    // A Área Central enxerga a contribuição de todos os órgãos; o órgão só a sua.
    const inis = central
        ? estado.iniciativas.filter((i) => i.programaId === p.id)
        : iniciativasDoOrgao(estado, p.id, orgao);
    const causasDoOrgao = new Set(inis.flatMap((i) => i.causas));
    const listadas = daProgramas2 ? estado.iniciativas.filter((i) => i.programaId === p.id && i.status !== "inativa") : inis;
    const todos = central || daProgramas2;
    // O órgão só abre a ficha das próprias Iniciativas; a dos outros aparece sem link.
    const nomeDaIniciativa = (i) =>
        !central && i.orgao !== orgao
            ? `<span>${esc(i.nome)}</span>`
            : `<a href="${central ? "central-iniciativa" : "iniciativa"}.html?id=${i.id}${central ? "" : "&de=programa"}">${esc(i.nome)}</a>`;

    /**
     * Quem enfrenta esta causa. "Seu órgão" só faz sentido para quem é de um
     * órgão: a Área Central precisa saber quantos órgãos atuam, não se ela atua.
     */
    function marcaDeAtuacao(causaId) {
        if (!central) return causasDoOrgao.has(causaId) ? chip("seu órgão atua", "ok") : "";
        const orgaos = new Set(inis.filter((i) => i.causas.includes(causaId)).map((i) => i.orgao));
        if (orgaos.size === 0) return chip("sem órgão atuando", "alerta");
        if (orgaos.size === 1) return chip(`${esc([...orgaos][0])} atua`, "ok");
        return chip(`${orgaos.size} órgãos atuam`, "ok");
    }

    // As Iniciativas em tabela, na largura toda. Com vários órgãos, ordenadas por secretaria.
    function tabelaDeIniciativas() {
        const ordenadas = [...listadas].sort((a, b) => a.orgao.localeCompare(b.orgao, "pt-BR") || a.nome.localeCompare(b.nome, "pt-BR"));
        const vazio = todos ? "Nenhum órgão cadastrou Iniciativas neste Programa." : "Seu órgão ainda não cadastrou Iniciativas neste Programa.";
        return secao(
            todos ? "Iniciativas neste Programa" : `Iniciativas de ${esc(orgao)} neste Programa`,
            !ordenadas.length
                ? `<p class="fs-12 text-muted mb-0">${vazio}</p>`
                : `<div class="table-responsive"><table class="table table-sm align-middle mb-0">
                <thead><tr>${todos ? '<th style="width:18rem">Secretaria</th>' : ""}<th>Iniciativa</th><th class="num" style="width:6rem">Entregas</th><th style="width:11rem">Situação</th></tr></thead>
                <tbody>${ordenadas
                    .map(
                        (i) => `<tr>
                    ${todos ? `<td>${esc(i.orgao)}</td>` : ""}
                    <td>${nomeDaIniciativa(i)}</td>
                    <td class="num">${entregasDaIniciativa(estado, i.id).length}</td>
                    <td>${statusChip(i.status)}</td>
                </tr>`
                    )
                    .join("")}</tbody>
            </table></div>`,
            central ? "" : `<a href="iniciativa/criar.html?programa=${encodeURIComponent(p.id)}" class="btn btn-sm btn-outline-primary">Nova Iniciativa</a>`
        );
    }

    const lista = (itens, vazio) =>
        itens?.length
            ? `<ul class="mb-0">${itens.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`
            : `<p class="fs-12 text-muted mb-0">${vazio}</p>`;

    document.getElementById("conteudo").innerHTML = `
    ${barraTitulo(esc(p.nome), [`${esc(p.codigo)} — ${esc(p.nome)}`])}
    <div class="my-3">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div class="d-flex align-items-start gap-3">
                <span class="icone-programa icone-programa-grande" title="Ícone do programa">${seloDoIcone(p).match(/<i .*<\/i>/)[0]}</span>
                <div>
                <h4 class="fw-bold mb-1">${esc(p.nome)}</h4>
                <div class="d-flex flex-wrap align-items-center gap-2 fs-13 text-muted">
                    <span class="codigo">${esc(p.codigo)}</span>
                    <span>·</span>
                    <span>${esc(p.eixo)}</span>
                    ${chip(APTIDAO_LABEL[p.aptidao ?? "incompleto"], p.aptidao === "apto" ? "ok" : "alerta")}
                    ${chip(DISPONIBILIZACAO_LABEL[p.disponibilizacao ?? "em_estruturacao"], p.disponibilizacao === "disponivel" ? "ok" : "neutro")}
                </div>
                </div>
            </div>
            <!-- GESIS 5.4: o secundário à esquerda, o primário à direita. Editar é só da Área Central. -->
            <div class="d-flex flex-wrap gap-16 align-items-center">
                ${botaoVoltar(voltarPara)}
                ${central && !somenteLeitura() ? `<a href="central-programas/editar.html?id=${encodeURIComponent(p.id)}" class="btn btn-primary">Editar</a>` : ""}
            </div>
        </div>
        <p class="fs-13 text-muted mt-2 mb-0">${esc(p.objetivoEstrategico)}</p>
    </div>

    <div class="row g-3">
        <div class="col-xl-7">
            ${secao(
                "Problema central",
                `<p class="fs-13">${esc(p.problema || "—")}</p>
                 <div class="rotulo-secao mb-1 mt-3">Evidências</div>
                 ${lista(p.evidencias, "Nenhuma evidência cadastrada.")}`
            )}

            ${secao(
                "Causas",
                (p.causas ?? []).length === 0
                    ? '<div class="alert alert-warning py-2 px-3 fs-12 mb-0">Este Programa não tem causas cadastradas. Sem ao menos uma, a Iniciativa do órgão não pode ser enviada.</div>'
                    : `<ul class="list-group list-group-flush">
                    ${p.causas
                        .map(
                            (c) => `
                    <li class="list-group-item px-0">
                        <div class="d-flex justify-content-between align-items-start gap-2">
                            <span>${esc(c.texto)}</span>
                            ${marcaDeAtuacao(c.id)}
                        </div>
                    </li>`
                        )
                        .join("")}
                </ul>`
            )}

            ${secao("Consequências", lista(p.consequencias, "Nenhuma consequência cadastrada."))}
        </div>

        <div class="col-xl-5">
            ${secao(
                "Objetivos e resultado",
                `<div class="rotulo-secao mb-1">Objetivo</div>
                 <p class="fs-13">${esc(p.objetivo || "—")}</p>
                 <div class="rotulo-secao mb-1 mt-3">Resultado esperado</div>
                 <p class="fs-13">${esc(p.resultadoEsperado || "—")}</p>
                 <div class="rotulo-secao mb-1 mt-3">População afetada</div>
                 <p class="fs-13 mb-0">${esc(p.populacaoAfetada || "—")}</p>`
            )}

            ${secao(
                "Indicadores de resultado",
                (p.indicadores ?? []).length === 0
                    ? '<p class="fs-12 text-muted mb-0">Nenhum indicador cadastrado.</p>'
                    : `<div class="table-responsive"><table class="table table-sm mb-0">
                    <thead><tr><th>Indicador</th><th style="width:6rem">Unidade</th><th class="num" style="width:6rem">Linha base</th><th class="num" style="width:5rem">Meta</th></tr></thead>
                    <tbody>${p.indicadores
                        .map(
                            (i) => `<tr>
                        <td>${esc(i.nome)}</td>
                        <td class="fs-12">${esc(i.unidade)}</td>
                        <td class="num">${esc(i.linhaBase)}</td>
                        <td class="num">${esc(i.meta)}</td>
                    </tr>`
                        )
                        .join("")}</tbody>
                </table></div>`
            )}
        </div>
    </div>

    ${tabelaDeIniciativas()}`;
}
