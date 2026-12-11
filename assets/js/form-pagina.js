/**
 * Telas de criar e editar dos Cadastros Estratégicos.
 *
 * Antes tudo acontecia num modal sobre a listagem. Modal serve para uma decisão
 * curta; para preencher um cadastro ele atrapalha — não tem endereço próprio,
 * não sobrevive a um recarregamento, não cabe num formulário que cresce, e
 * fechar por engano perde o que foi digitado.
 *
 * Agora cada cadastro tem `criar.html` e `editar.html` na sua pasta, no layout
 * de formulário do Inspinia: título com trilha, um cartão único de largura
 * inteira e as ações embaixo.
 *
 * O que o sistema preenche sozinho — número, data de cadastro, quem depende
 * deste registro — fica no mesmo formulário, em campos desabilitados. Ficava num
 * cartão ao lado, e a segunda coluna saiu a pedido da área: uma coluna só.
 *
 * A configuração é a mesma que a listagem usa, para os dois lados nunca
 * discordarem sobre o que o cadastro tem.
 */
import { obterEstado, addItem, updItem, removeItem, vinculosDe, descreverVinculos } from "./dados/store.js";
import { montarShell, barraTitulo, somenteLeitura, url } from "./shell.js";
import { esc } from "./ui.js";
import { confirmarExclusao, confirmarSalvarEdicao } from "./confirmar.js";
import { avisar, avisarDepois } from "./toast.js";
import { campoErro, validar, limparAoDigitar } from "./validacao.js";

/** Posto no `extra.html` de um cadastro, marca onde o campo de nome entra em vez do topo do formulário. */
export const MARCA_NOME = "<!--campo-nome-->";

/**
 * @param {object} cfg          a mesma configuração da listagem
 * @param {boolean} cfg.novo    true em `criar.html`, false em `editar.html`
 */
export function montarFormulario(cfg) {
    const { estado } = montarShell();
    let leitura = somenteLeitura() || cfg.somenteAdminCentral === true;
    const novo = cfg.novo === true;
    const voltar = url(cfg.listagem);

    const id = new URLSearchParams(location.search).get("id");
    const itens = () => estado[cfg.colecao] ?? [];
    const original = novo ? null : itens().find((i) => i.id === id);

    // `visivel` esconde o que não é desta pessoa (os marcadores de outros): para ela, o registro não existe.
    if (!novo && (!original || (cfg.visivel && !cfg.visivel(original, estado)))) {
        document.getElementById("conteudo").innerHTML = `
        <div class="my-4">
            <div class="alert alert-warning py-3 px-3">
                Este registro não existe mais. Ele pode ter sido excluído em outra aba.
                <a href="${voltar}" class="fw-semibold">Voltar para ${esc(cfg.titulo)}</a>.
            </div>
        </div>`;
        return;
    }

    // `leituraDoItem`: o registro é visível, mas não é desta pessoa editar (o marcador que o administrador pôs no perfil).
    if (!novo && cfg.leituraDoItem?.(original, estado)) leitura = true;
    // `?ver=1`: a pessoa pediu só para ver. Quem pode editar segue para a edição pelo botão.
    const podeEditarAqui = !leitura;
    if (!novo && new URLSearchParams(location.search).has("ver")) leitura = true;

    const opcoesPai = () => (cfg.pai ? (estado[cfg.pai.colecao] ?? []) : []);

    const edicao = novo ? vazio() : structuredClone(original);

    function vazio() {
        const base = { id: "", nome: "", descricao: "" };
        if (cfg.pai) base[cfg.pai.campo] = cfg.pai.opcional ? "" : (opcoesPai()[0]?.id ?? "");
        return base;
    }

    /** Quem aponta para este registro: enquanto houver, ele não se exclui. */
    const vinculos = novo ? [] : vinculosDe(cfg.colecao, edicao.id);
    const usos = vinculos.length;
    // O campo do nome chama-se como o cadastro — "Eixo", "Causa" — porque ali o
    // nome *é* o registro. Onde o cadastro tem muitos campos, e o nome é só mais
    // um deles, a configuração troca o rótulo por "Nome".
    const rotuloNome = cfg.rotuloNome ?? cfg.singular;
    const fim = cfg.genero === "f" ? "a" : "o";
    const artigo = cfg.genero === "f" ? "a" : "o";

    // O nome vem primeiro, salvo quando o cadastro marca outro lugar para ele no próprio trecho (`MARCA_NOME`).
    const campoNome = `
                <div class="mb-3">
                    <label class="form-label" for="f-nome">${esc(rotuloNome)} <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="f-nome" value="${esc(edicao.nome ?? "")}"
                           placeholder="${esc(cfg.exemplo ?? "")}" ${leitura ? "disabled" : ""} />
                    ${campoErro("f-nome")}
                </div>`;
    const extraHtml = cfg.extra?.html?.(edicao, estado) ?? "";
    const nomeNoExtra = extraHtml.includes(MARCA_NOME);

    /* ---------- desenho ---------- */

    function camposPrincipais() {
        return `
        <div class="row">
            ${cfg.antes ? `<div class="col-12">${cfg.antes(edicao, estado)}</div>` : ""}
            ${nomeNoExtra ? "" : `<div class="col-12">${campoNome}</div>`}

            ${
                cfg.pai
                    ? `<div class="col-12">
                <div class="mb-3">
                    <label class="form-label" for="f-pai">${esc(cfg.pai.rotulo)}${cfg.pai.opcional ? "" : ' <span class="text-danger">*</span>'}</label>
                    <select class="form-select" id="f-pai" ${leitura ? "disabled" : ""}>
                        ${cfg.pai.opcional ? `<option value="">Sem ${esc(cfg.pai.rotulo.toLowerCase())}</option>` : ""}
                        ${opcoesPai()
                            .map(
                                (p) =>
                                    `<option value="${p.id}"${edicao[cfg.pai.campo] === p.id ? " selected" : ""}>${esc(p.nome)}</option>`
                            )
                            .join("")}
                    </select>
                    ${campoErro("f-pai")}
                </div>
            </div>`
                    : ""
            }

            ${extraHtml ? `<div class="col-12"><div class="mb-3">${nomeNoExtra ? extraHtml.replace(MARCA_NOME, campoNome) : extraHtml}</div></div>` : ""}

            ${
                // Alguns cadastros põem a descrição no meio do formulário, e não no
                // fim: quando ela explica o registro, vem logo após o nome.
                cfg.semDescricao
                    ? ""
                    : `<div class="col-12">
                <label class="form-label" for="f-descricao">Descrição</label>
                <textarea class="form-control" id="f-descricao" rows="4" ${leitura ? "disabled" : ""}>${esc(edicao.descricao ?? "")}</textarea>
            </div>`
            }

            ${camposDoSistema()}
        </div>`;
    }

    /**
     * O que o sistema preenche e a pessoa só confere.
     *
     * São campos do formulário, desabilitados — e não um cartão ao lado. Quem
     * está editando lê na mesma coluna em que escreve, e o que não se altera
     * mostra-se desabilitado em vez de sumir.
     */
    function camposDoSistema() {
        const campos = [];

        const campo = (rotulo, valor, largura = "col-md-6") => `
        <div class="${largura}">
            <div class="mb-3">
                <label class="form-label">${esc(rotulo)}</label>
                <input type="text" class="form-control" value="${esc(valor)}" disabled />
            </div>
        </div>`;

        for (const linha of cfg.apoio?.(edicao, estado) ?? []) {
            campos.push(campo(linha.rotulo, linha.valor || "—", "col-12"));
        }

        return campos.join("");
    }

    function acoes() {
        if (leitura) {
            return podeEditarAqui
                ? `<a href="${voltar}" class="btn btn-outline-primary">Voltar</a><a href="?id=${encodeURIComponent(id)}" class="btn btn-primary">Editar</a>`
                : `<a href="${voltar}" class="btn btn-primary">Voltar</a>`;
        }
        const excluir =
            novo || !cfg.podeExcluir
                ? ""
                : `<button type="button" class="btn btn-danger" id="excluir"
                    ${usos ? `aria-disabled="true" style="opacity:.65" title="Não pode ser excluído: está vinculado a ${esc(descreverVinculos(vinculos))}"` : ""}>
                    Excluir
                </button>`;
        return `
        ${excluir}
        <a href="${voltar}" class="btn btn-outline-primary" data-cancelar="${novo ? "cadastro" : "edicao"}">Cancelar</a>
        <button type="button" class="btn btn-primary" id="salvar">Salvar</button>`;
    }

    function render() {
        document.getElementById("conteudo").innerHTML = `
        ${barraTitulo(novo ? esc(cfg.novoRotulo) : `${leitura ? "Visualizar" : "Editar"} ${esc(cfg.singular.toLowerCase())}`, [novo ? "Novo" : leitura ? "Visualizar" : "Editar"])}
        <div class="row">
            <div class="col-12">
                <div class="card">
                    <div class="card-header d-flex flex-wrap justify-content-between align-items-center gap-2 p-3">
                        <div>
                        <h4 class="card-title mb-1">${esc(cfg.titulo)}</h4>
                        <p class="text-muted mb-0 fs-13">${esc(cfg.subtitulo)}</p></div>
                        <div class="d-flex gap-16 align-items-center">${acoes()}</div>
                    </div>
                    <div class="card-body" id="formulario">${camposPrincipais()}</div>
                </div>
            </div>
        </div>`;

        const escopo = document.getElementById("formulario");
        limparAoDigitar(escopo);
        if (!leitura) cfg.extra?.ligar?.(escopo, estado);
        // Os blocos próprios de cada cadastro (tabelas, catálogos) não sabem que é só visualização: trava-se aqui.
        else {
            escopo.querySelectorAll("input, select, textarea").forEach((c) => (c.disabled = true));
            escopo.querySelectorAll("button:not([data-bs-toggle])").forEach((b) => b.classList.add("d-none"));
        }
        ligar();
    }

    /* ---------- ações ---------- */

    function ler() {
        const v = (campo) => document.getElementById(campo)?.value ?? "";
        const dados = { ...edicao, nome: v("f-nome").trim(), descricao: v("f-descricao").trim() };
        if (cfg.pai) dados[cfg.pai.campo] = v("f-pai");
        Object.assign(dados, cfg.extra?.ler?.() ?? {});
        return dados;
    }

    function ligar() {
        document.getElementById("salvar")?.addEventListener("click", async () => {
            const dados = ler();
            const escopo = document.getElementById("formulario");

            const ok = validar(escopo, [
                {
                    campo: "f-nome",
                    valido: !!dados.nome,
                    mensagem:
                        rotuloNome === cfg.singular
                            ? `Informe ${artigo} ${cfg.singular.toLowerCase()}.`
                            : `Informe o ${rotuloNome.toLowerCase()} do ${cfg.singular.toLowerCase()}.`,
                },
                {
                    campo: "f-pai",
                    valido: !cfg.pai || cfg.pai.opcional || !!dados[cfg.pai.campo],
                    mensagem: cfg.pai ? `Escolha ${cfg.pai.artigo} ${cfg.pai.rotulo.toLowerCase()}.` : "",
                },
                ...(cfg.extra?.regras?.(dados) ?? []),
            ]);
            if (!ok) return;
            if (!novo && !(await confirmarSalvarEdicao())) return;

            const salvo = novo ? addItem(cfg.colecao, dados) : (updItem(cfg.colecao, dados.id, dados), dados);
            cfg.extra?.aoSalvar?.(salvo, estado);
            avisarDepois(`${cfg.singular} ${novo ? "criad" : "atualizad"}${fim} com sucesso.`);
            window.location.href = voltar;
        });

        document.getElementById("excluir")?.addEventListener("click", async () => {
            if (usos > 0) {
                // O botão fica clicável de propósito: o clique explica por que não dá para excluir.
                return avisar(`${cfg.singular} vinculad${fim} a ${descreverVinculos(vinculos)}. Desfaça os vínculos para excluir.`, "erro");
            }
            const justificativa = await confirmarExclusao({
                titulo: `Excluir ${cfg.singular.toLowerCase()}`,
                texto: `“${esc(edicao.nome)}” será removid${fim} do cadastro.`,
                confirmar: "Excluir",
            });
            if (!justificativa) return;
            const r = removeItem(cfg.colecao, edicao.id, justificativa);
            if (!r.ok) {
                avisar(r.motivo, "erro");
                return;
            }
            // O cadastro pode ter vínculos seus a desfazer depois que sai.
            cfg.aoExcluir?.(edicao, estado);
            avisarDepois(`${cfg.singular} excluíd${fim} com sucesso.`);
            window.location.href = voltar;
        });
    }

    render();
}
