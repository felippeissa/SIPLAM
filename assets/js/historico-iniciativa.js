/**
 * Histórico de alterações da Iniciativa, no fim da ficha: as transições de status, da mais recente para a mais antiga.
 * As colunas são as da matriz de mapeamento. A mesma seção nas visões setorial e central.
 */
import { esc, secao, statusChip, chip } from "./ui.js";

const vazio = '<span class="text-muted">—</span>';

/** Todas as justificativas, por extenso: uma por linha quando a devolução reprova vários campos (separadas por " · "). */
const justificativas = (texto) => {
    const partes = String(texto ?? "").split(" · ").filter(Boolean);
    return partes.length > 1 ? `<ul class="mb-0 ps-3">${partes.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : partes.length ? esc(partes[0]) : "—";
};

export const historicoDaIniciativa = (estado, id) => historico(estado, "iniciativaId", id);
export const historicoDaEntrega = (estado, id) => historico(estado, "entregaId", id);

function historico(estado, chave, id) {
    // Gravadas em ordem: a última da lista é a mais recente.
    const linhas = (estado.tramitacao ?? []).filter((t) => t[chave] === id).reverse();
    return secao(
        "Histórico de alterações",
        linhas.length
            ? `<div class="table-responsive"><table class="table table-sm align-middle mb-0" data-sem-corte>
        <thead><tr><th style="width:9rem">Data</th><th style="width:20rem">Status (de → para)</th><th style="width:13rem">Responsável setorial</th><th style="width:13rem">Responsável pela análise central</th><th>Justificativa</th></tr></thead>
        <tbody>${linhas
            .map(
                (t) => `<tr>
            <td class="fs-13 text-nowrap">${esc(t.quando)}</td>
            <td class="text-nowrap">${t.de ? statusChip(t.de) : chip("Criada", "neutro")}
                <i class="ti ti-arrow-right text-muted mx-1" aria-label="para"></i>${statusChip(t.para)}</td>
            <td class="fs-13">${t.setorial ? esc(t.setorial) : vazio}</td>
            <td class="fs-13">${t.central ? esc(t.central) : vazio}</td>
            <td class="fs-13 text-muted">${justificativas(t.justificativa)}</td>
        </tr>`
            )
            .join("")}</tbody>
    </table></div>`
            : '<p class="fs-13 text-muted mb-0">Nenhuma alteração de status registrada.</p>'
    );
}
