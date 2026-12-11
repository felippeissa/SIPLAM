/**
 * Alterar a situação do PPA sem entrar no cadastro (pedido do cliente, 10/12/2026).
 * Um botão com `data-situacao-ppa="<id>"`, em qualquer tela, abre a janela. Só um plano fica em elaboração e só um vigente.
 */
import { obterEstado, updPpa, situacaoPpa, SITUACOES_PPA } from "./dados/store.js";
import { esc } from "./ui.js";
import { avisar } from "./toast.js";

const ID = "modal-situacao-ppa";
const OFERECIDAS = ["elaboracao", "submetido", "aprovado", "vigente", "encerrado"];

function abrir(ppaId, aoSalvar) {
    const estado = obterEstado();
    const ppa = estado.ppas.find((p) => p.id === ppaId);
    if (!ppa) return;
    // Reprovado vem do fluxo: continua na lista para a janela não apagá-lo.
    const opcoes = SITUACOES_PPA.filter((s) => OFERECIDAS.includes(s.id) || s.id === ppa.situacao);

    document.getElementById(ID)?.remove();
    document.body.insertAdjacentHTML(
        "beforeend",
        `<div class="modal fade" id="${ID}" tabindex="-1" aria-labelledby="${ID}-titulo" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title fs-15" id="${ID}-titulo">Alterar situação</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button></div>
            <div class="modal-body">
                <p class="fs-13 text-muted mb-3">${esc(ppa.nome)}</p>
                <label class="form-label" for="sp-situacao">Situação <span class="text-danger">*</span></label>
                <select class="form-select" id="sp-situacao">
                    ${opcoes.map((s) => `<option value="${s.id}"${s.id === ppa.situacao ? " selected" : ""}>${esc(s.rotulo)}</option>`).join("")}
                </select>
                <div class="form-text fs-12" id="sp-ajuda">${esc(situacaoPpa(ppa.situacao).ajuda)}</div>
                <div class="invalid-feedback" id="sp-erro"></div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline-primary" data-bs-dismiss="modal">Cancelar</button>
                <button type="button" class="btn btn-primary" id="sp-salvar">Salvar</button>
            </div>
        </div></div></div>`
    );
    const el = document.getElementById(ID);
    const modal = new window.bootstrap.Modal(el);
    const select = el.querySelector("#sp-situacao");
    const erro = el.querySelector("#sp-erro");
    el.addEventListener("hidden.bs.modal", () => el.remove(), { once: true });
    select.addEventListener("change", () => {
        el.querySelector("#sp-ajuda").textContent = situacaoPpa(select.value).ajuda;
        erro.classList.remove("d-block");
    });
    el.querySelector("#sp-salvar").addEventListener("click", () => {
        const nova = select.value;
        if (nova === ppa.situacao) return modal.hide();
        const outro = ["elaboracao", "vigente"].includes(nova) && estado.ppas.find((p) => p.id !== ppa.id && p.situacao === nova);
        if (outro) {
            erro.textContent = `Já existe um plano ${nova === "vigente" ? "vigente" : "em elaboração"}: ${outro.nome}. Altere a situação dele primeiro.`;
            erro.classList.add("d-block");
            return;
        }
        updPpa(ppa.id, { ...ppa, situacao: nova });
        modal.hide();
        avisar("Situação alterada com sucesso.");
        aoSalvar();
    });
    modal.show();
}

export function ligarAlteracaoDeSituacao(aoSalvar) {
    document.addEventListener("click", (e) => {
        const b = e.target.closest("[data-situacao-ppa]");
        if (b) abrir(b.dataset.situacaoPpa, aoSalvar);
    });
}
