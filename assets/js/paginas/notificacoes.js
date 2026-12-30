/**
 * Todas as notificações. Só se chega aqui pelo "Ver tudo" do sino: a tela não está no menu.
 */
import { listarNotificacoes, marcarComoVistas, atualizarContador } from "../notificacoes.js";
import { montarShell, barraTitulo, perfilAtual, url } from "../shell.js";
import { esc } from "../ui.js";

const { estado, visao } = montarShell();
const perfil = perfilAtual();
const marcadas = new Set();

function desenhar() {
    const itens = listarNotificacoes(estado, visao, perfil);
    const novas = itens.filter((i) => !i.vista).length;

    const linhas = itens
        .map(
            (i) => `
        <tr data-id="${esc(i.id)}" data-href="${url(i.href)}" role="button"${i.vista ? ' class="text-muted"' : ""}>
            <td style="width:2.5rem"><input type="checkbox" class="form-check-input" data-marcar aria-label="Marcar notificação"${marcadas.has(i.id) ? " checked" : ""} /></td>
            <td><a href="${url(i.href)}" class="d-block text-primary${i.vista ? "" : " fw-medium"}">${i.texto}</a></td>
            <td class="text-nowrap">${i.quando ? esc(i.quando) : "—"}</td>
            <td><span class="badge ${i.vista ? "text-bg-light" : "badge-soft-primary"}">${i.vista ? "Vista" : "Nova"}</span></td>
        </tr>`
        )
        .join("");

    document.getElementById("conteudo").innerHTML = `
    ${barraTitulo("Notificações")}
    <div class="card">
        <div class="card-header d-flex align-items-center gap-2">
            <span class="fs-13 text-muted me-auto">${itens.length} no total, ${novas} ainda não vista(s)</span>
            <button type="button" class="btn btn-primary" id="marcar-vistas"${marcadas.size ? "" : " disabled"}>Marcar como vistas</button>
        </div>
        <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
                <thead>
                    <tr>
                        <th><input type="checkbox" class="form-check-input" id="marcar-todas" aria-label="Marcar todas"${itens.length && marcadas.size === itens.length ? " checked" : ""}${itens.length ? "" : " disabled"} /></th>
                        <th>Notificação</th><th>Data</th><th>Situação</th>
                    </tr>
                </thead>
                <tbody>${linhas || '<tr><td colspan="4" class="text-center text-muted py-4">Nada exige sua atenção agora.</td></tr>'}</tbody>
            </table>
        </div>
    </div>`;

    atualizarContador(itens);

    document.getElementById("marcar-todas").addEventListener("change", (e) => {
        marcadas.clear();
        if (e.target.checked) itens.forEach((i) => marcadas.add(i.id));
        desenhar();
    });
    document.getElementById("marcar-vistas").addEventListener("click", () => {
        marcarComoVistas(perfil, [...marcadas]);
        marcadas.clear();
        desenhar();
    });
    document.querySelectorAll("#conteudo tr[data-id]").forEach((tr) => {
        tr.addEventListener("click", (e) => {
            const caixa = e.target.closest("[data-marcar]");
            if (caixa) {
                if (caixa.checked) marcadas.add(tr.dataset.id);
                else marcadas.delete(tr.dataset.id);
                desenhar();
                return;
            }
            if (e.target.closest("td:first-child")) return;
            marcarComoVistas(perfil, [tr.dataset.id]);
            if (!e.target.closest("a")) window.location.href = tr.dataset.href;
        });
    });
}

desenhar();
