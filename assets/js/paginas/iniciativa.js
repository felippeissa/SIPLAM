/**
 * Ficha da Iniciativa — tela de trabalho do órgão.
 * Porta `iniciativa.$id.tsx`.
 *
 * Corrige T6.4.16: o protótipo salvava a cada tecla sem dar retorno; aqui o
 * salvamento continua automático, mas a tela diz quando gravou.
 */
import {
    obterEstado,
    updIniciativa,
    addEntrega,
    removeEntrega,
    vinculosDe,
    descreverVinculos,
    enviar,
} from "../dados/store.js";
import {
    podeEditar,
    entregasDaIniciativa,
    pendenciasIniciativa,
    resumoPendencias,
    situacaoEntrega,
    STATUS_LABEL,
} from "../dados/regras.js";
import { ANOS } from "../dados/seed.js";
import { historicoDaIniciativa } from "../historico-iniciativa.js";
import { montarShell, barraTitulo, somenteLeitura, url, botaoVoltar } from "../shell.js";
import { confirmarExclusao, confirmarAcao, confirmarSalvarEdicao } from "../confirmar.js";
import { avisar } from "../toast.js";
import { chip, statusChip, esc, secao, menuDeAcoes } from "../ui.js";
import { listaPendencias, chipsPendencias } from "../ui-financeiro.js";
import { camposDaIniciativa, catalogoIndicadores, aoMudarIndicadores } from "../iniciativa-campos.js";
import { ligarCampoDeMarcadores, lerCampoDeMarcadores, marcadoresVisiveis } from "../cadastros/marcador.js";

const { estado } = montarShell();
const id = new URLSearchParams(location.search).get("id");

let envioAberto = false;
// As alterações ficam aqui até a pessoa clicar em Salvar: só então vão para a Iniciativa.
// Cancelar as descarta.
let rascunho = {};
const alterar = (patch) => {
    Object.assign(rascunho, patch);
    avisarSalvo();
    atualizarEnvio();
};

/** Enviar para avaliação só fica clicável com os campos obrigatórios preenchidos. */
function atualizarEnvio() {
    const botao = document.getElementById("abrir-envio");
    const salva = estado.iniciativas.find((i) => i.id === id);
    if (!botao || !salva) return;
    const faltam = resumoPendencias(pendenciasIniciativa(estado, { ...salva, ...rascunho })).impeditivos > 0;
    botao.disabled = faltam;
    botao.title = faltam ? "Preencha os campos obrigatórios para enviar" : "";
}

/** Mostra que há alterações ainda não salvas. */
function avisarSalvo() {
    document.getElementById("aviso-salvo")?.classList.remove("d-none");
}

/** As ações que o status libera para o setorial, no menu "Ações" do cabeçalho. O Salvar fica fora do menu, à vista. */
function acoesDaFicha(ini, editavel, resumo) {
    const itens = [];
    if (editavel) {
        if (ini.status !== "divergencia") {
            const bloqueado = resumo.impeditivos > 0;
            itens.push({
                id: "abrir-envio",
                icone: "ti-send",
                rotulo: ini.status === "devolvida" ? "Reenviar para avaliação" : "Enviar para avaliação",
                desabilitado: bloqueado,
                titulo: bloqueado ? "Preencha os campos obrigatórios para enviar" : "",
            });
        }
        itens.push({ divisor: true }, { id: "cancelar-edicao", icone: "ti-x", rotulo: "Cancelar" });
    }
    return itens;
}

function render() {
    const salva = estado.iniciativas.find((i) => i.id === id);
    const ini = salva && { ...salva, ...rascunho };
    if (!ini) {
        document.getElementById("conteudo").innerHTML = `
        <div class="text-center py-5">
            <h4 class="fw-bold">Iniciativa não encontrada</h4>
            <a href="iniciativas.html" class="btn btn-primary">Voltar às Iniciativas</a>
        </div>`;
        return;
    }

    const programa = estado.programas.find((p) => p.id === ini.programaId);
    const pendencias = pendenciasIniciativa(estado, ini);
    const resumo = resumoPendencias(pendencias);
    // Alta gestão e controle acompanham sem operar.
    // `ver=1` (o olho da lista) abre a ficha só para consulta, mesmo quando ela poderia ser editada: Visualizar e Editar
    // deixam de ser a mesma tela. A caneta da lista, ou o botão Editar da própria ficha, abre para edição.
    const soVer = new URLSearchParams(location.search).has("ver");
    const podeEditarAgora = podeEditar(ini.status) && !somenteLeitura();
    const editavel = podeEditarAgora && !soVer;
    // Devolvida: só se edita o que a Central reprovou; o que foi aprovado fica travado.
    const reprovados = Object.entries(ini.avaliacao ?? {}).filter(([, a]) => a.decisao === "reprovado").map(([c]) => c);
    const liberados = ini.status === "devolvida" && reprovados.length ? new Set(reprovados) : null;
    const dis = editavel ? "" : " disabled";


    // A trilha segue o caminho de quem chegou: pela lista de Iniciativas é Iniciativas > Editar (ou Visualizar); pelos
    // Programas (`de=programa`) é Programas > Programa > Iniciativa.
    const veioDoPrograma = new URLSearchParams(location.search).get("de") === "programa";
    const trilhaDaFicha = veioDoPrograma
        ? [{ rotulo: programa ? `${programa.codigo} — ${programa.nome}` : "Programa", href: `programa.html?id=${ini.programaId}` }, { rotulo: ini.nome }]
        : [{ rotulo: "Iniciativas", href: "iniciativas.html" }, editavel ? "Editar" : "Visualizar"];

    document.getElementById("conteudo").innerHTML = `
    ${barraTitulo(esc(ini.nome), trilhaDaFicha)}
    <div class="ilha p-3 mb-2">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
                <h4 class="fw-bold mb-1">${esc(ini.nome)}</h4>
                <div class="d-flex flex-wrap align-items-center gap-2 fs-13 text-muted">
                    ${statusChip(ini.status)}
                    <span>versão ${ini.versao}</span>
                    <span>·</span>
                    <span>atualizada em ${esc(ini.atualizadoEm)}</span>
                    ${ini.analista ? `<span>·</span><span>analista: ${esc(ini.analista)}</span>` : ""}
                    <span id="aviso-salvo" class="${Object.keys(rascunho).length ? "" : "d-none"}">${chip("alterações não salvas", "alerta")}</span>
                </div>
            </div>
            <div class="d-flex flex-wrap gap-16 align-items-center">
                ${botaoVoltar("iniciativas.html")}
                ${menuDeAcoes(acoesDaFicha(ini, editavel, resumo))}
                ${editavel ? `<button type="button" class="btn btn-primary" id="salvar-edicao">Salvar</button>` : ""}
                ${editavel ? "" : soVer && podeEditarAgora
                    ? `<a href="${url(`iniciativa.html?id=${encodeURIComponent(ini.id)}${veioDoPrograma ? "&de=programa" : ""}`)}" class="btn btn-primary">Editar</a>`
                    : `<span class="fs-12 text-muted align-self-center">${esc(STATUS_LABEL[ini.status])} — edição bloqueada</span>`}
            </div>
        </div>
    </div>

    <div class="row g-3">
        <div class="col-12">
            ${secao(
                "Dados da Iniciativa",
                camposDaIniciativa({ ini, estado, visao: "setorial", travado: !editavel, liberados })
            )}

        </div>

        ${
            // As pendências só existem depois que a Central avalia e devolve: são os campos
            // reprovados, cada um com a justificativa.
            ini.status === "devolvida"
                ? `<div class="col-12">${secao(
                      `Pendências <span class="ms-1">${chip(`devolvida pela ${ini.devolvidaPor ?? "Área Central"}`, "impeditivo")}</span>`,
                      Object.values(ini.avaliacao ?? {}).some((a) => a.decisao === "reprovado")
                          ? `<ul class="list-group list-group-flush">${Object.entries(ini.avaliacao)
                                .filter(([, a]) => a.decisao === "reprovado")
                                .map(
                                    ([c, a]) => `
                    <li class="list-group-item d-flex align-items-start gap-2 px-0 py-2">
                        <i class="ti ti-circle-x text-danger mt-1"></i>
                        <div>
                            <div class="fw-medium">${esc(a.rotulo ?? c)}</div>
                            <div class="fs-13">${esc(a.justificativa)}</div>
                        </div>
                    </li>`
                                )
                                .join("")}</ul>`
                          : `<p class="fs-13 mb-0">${esc(ini.justificativaDevolucao || "A Área Central não registrou justificativa.")}</p>`
                  )}</div>`
                : ""
        }
        <div class="col-12">${historicoDaIniciativa(estado, ini.id)}</div>
    </div>

    ${envioAberto ? modalEnvio(ini, pendencias, resumo) : ""}`;

    // Devolvida: o que a Central aprovou aparece em verde, travado; o reprovado fica livre para editar.
    if (liberados) {
        const bloco = {
            nome: "f-nome",
            descricao: "f-descricao",
            programa: "f-programa",
            indicadores: "iind-bloco",
            causas: "bloco-causas",
        };
        for (const [campo, a] of Object.entries(ini.avaliacao ?? {})) {
            if (a.decisao !== "ok" || !bloco[campo]) continue;
            const el = document.getElementById(bloco[campo]);
            (campo === "causas" ? el : el?.closest(".mb-3"))?.classList.add("aval-ok");
        }
    }

    // Marcadores: como os demais campos, entram no rascunho e só valem ao salvar.
    ligarCampoDeMarcadores(document.getElementById("conteudo"), estado);

    // Indicadores: escolher ou desvincular grava na hora, como os demais campos da ficha.
    const escopo = document.getElementById("conteudo");
    if (editavel && (!liberados || liberados.has("indicadores"))) {
        aoMudarIndicadores((ids) => {
            alterar({ indicadorIds: ids });
        });
        catalogoIndicadores.ligar(escopo);
    } else {
        document.getElementById("iind-bloco")?.querySelectorAll("input, button").forEach((c) => (c.disabled = true));
    }

    if (envioAberto) {
        const el = document.getElementById("modal-envio");
        new bootstrap.Modal(el).show();
        el.addEventListener("hidden.bs.modal", () => {
            envioAberto = false;
            render();
        }, { once: true });
    }
}

function modalEnvio(ini, pendencias, resumo) {
    const bloqueia = resumo.impeditivos > 0;

    return `
<div class="modal fade" id="modal-envio" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title fs-15">Enviar Iniciativa para análise</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
            </div>
            <div class="modal-body">
                ${
                    bloqueia
                        ? `<div class="alert alert-danger py-2 px-3 fs-13">
                    Há <strong>${resumo.impeditivos} pendência(s) impeditiva(s)</strong>. Corrija antes de enviar.
                </div>`
                        : `<div class="alert alert-success py-2 px-3 fs-13">
                    Nenhuma pendência impeditiva. A Iniciativa pode ser enviada${
                        resumo.alertas ? `, ainda que existam ${resumo.alertas} alerta(s)` : ""
                    }.
                </div>`
                }
                ${
                    ini.status === "devolvida"
                        ? `<p class="fs-12 text-muted">A Iniciativa foi devolvida: o reenvio cria a versão ${ini.versao + 1}.</p>`
                        : ""
                }
                ${pendencias.length ? listaPendencias(pendencias) : ""}
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline-primary" data-bs-dismiss="modal">Voltar</button>
                <button type="button" class="btn btn-primary" id="confirmar-envio"${bloqueia ? " disabled" : ""}>
                    Confirmar envio para análise
                </button>
            </div>
        </div>
    </div>
</div>`;
}

/* ---------- eventos ---------- */

document.addEventListener("input", (e) => {
    const campos = {
        "f-nome": "nome",
        "f-descricao": "descricao",
        "f-motivo": "motivo",
    };
    const campo = campos[e.target.id];
    if (!campo) return;
    alterar({ [campo]: e.target.value });
});

document.addEventListener("change", (e) => {
    if (e.target.name === "f-marcador") {
        const salva = estado.iniciativas.find((i) => i.id === id);
        const atual = { ...salva, ...rascunho };
        // O que a pessoa não enxerga (marcador privado de outra) fica como estava: salvar não o tira.
        const invisiveis = (atual.marcadorIds ?? []).filter((m) => !marcadoresVisiveis(estado).some((x) => x.id === m));
        const marcadorIds = [...invisiveis, ...lerCampoDeMarcadores()];
        const marcadorObs = Object.fromEntries(Object.entries(atual.marcadorObs ?? {}).filter(([m]) => marcadorIds.includes(m)));
        alterar({ marcadorIds, marcadorObs });
        return;
    }

    if (e.target.matches("[data-causa]")) {
        const causas = [...document.querySelectorAll("[data-causa]:checked")].map((c) => c.value);
        alterar({ causas });
        render();
        return;
    }

    if (e.target.id === "f-programa") {
        // As causas pertencem ao Programa: trocar de Programa deixa as escolhidas
        // sem a que se ligar.
        const novo = e.target.value;
        alterar({ programaId: novo, causas: [] });
        render();
        return;
    }
});

document.addEventListener("click", async (e) => {
    // Cancelar desfaz o que foi alterado nesta ficha e volta para a lista.
    if (e.target.closest("#cancelar-edicao")) {
        const sair = await confirmarAcao({ titulo: "Cancelar edição?", texto: "As alterações feitas não serão salvas." });
        if (!sair) return;
        rascunho = {};
        location.href = url("iniciativas.html");
        return;
    }
    if (e.target.closest("#salvar-edicao")) {
        if (!(await confirmarSalvarEdicao())) return;
        // Fica na ficha: o que foi salvo passa a ser o novo ponto de volta do Cancelar.
        if (Object.keys(rascunho).length) updIniciativa(id, rascunho);
        rascunho = {};
        render();
        avisar("Iniciativa atualizada com sucesso.");
        return;
    }
    if (e.target.closest("#abrir-envio")) {
        envioAberto = true;
        return render();
    }
    if (e.target.closest("#add-entrega")) {
        const campo = document.getElementById("nova-entrega");
        const nome = campo.value.trim();
        if (!nome) {
            alert("Informe o nome da Entrega.");
            return;
        }
        const novoId = addEntrega(id, nome);
        location.href = `entrega.html?id=${novoId}`;
        return;
    }

    const excluir = e.target.closest("[data-excluir-entrega]");
    if (excluir) {
        const entrega = estado.entregas.find((x) => x.id === excluir.dataset.excluirEntrega);
        const vinculos = vinculosDe("entregas", entrega.id);
        if (vinculos.length) {
            avisar(`Entrega vinculada a ${descreverVinculos(vinculos)}. Desfaça os vínculos para excluir.`, "erro");
            return;
        }
        confirmarExclusao({
            titulo: "Excluir Entrega",
            texto: `A Entrega “${entrega.nome || "sem nome"}” será removida. A exclusão fica registrada no histórico.`,
        }).then((justificativa) => {
            if (!justificativa) return;
            const r = removeEntrega(entrega.id, justificativa);
            if (!r.ok) return avisar(r.motivo || "Não foi possível excluir a Entrega.", "erro");
            render();
            avisar("Entrega excluída com sucesso.");
        });
        return;
    }

    if (e.target.closest("#confirmar-envio")) {
        // O que foi alterado e ainda não salvo vai junto com o envio.
        if (Object.keys(rascunho).length) updIniciativa(id, rascunho);
        rascunho = {};
        enviar(id);
        bootstrap.Modal.getInstance(document.getElementById("modal-envio")).hide();
        envioAberto = false;
        render();
        avisar("Iniciativa enviada para avaliação.");
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.id === "nova-entrega") {
        e.preventDefault();
        document.getElementById("add-entrega").click();
    }
});

render();
