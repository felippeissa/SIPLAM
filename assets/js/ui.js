/**
 * Componentes compartilhados do SIPLAM.
 * Substitui `src/components/ppa/ui.tsx` e `big-numbers.tsx` do protótipo.
 */
import { STATUS_CURTO } from "./dados/regras.js";

// Tag no padrão do Inspinia: badge com fundo suave.
const TOM = {
    ok: "badge-soft-success",
    alerta: "badge-soft-warning",
    impeditivo: "badge-soft-danger",
    info: "badge-soft-info",
    neutro: "badge-soft-secondary",
};
export const classeDoTom = (tom) => `badge badge-label fs-xxs ${TOM[tom] || TOM.neutro}`;

const STATUS_TOM = {
    em_preenchimento: "neutro",
    enviada: "info",
    em_analise: "info",
    devolvida: "alerta",
    validada: "ok",
    divergencia: "alerta",
    inativa: "neutro",
};

/** Pílula semântica em cinco tons. */
export function chip(texto, tom = "neutro") {
    return `<span class="${classeDoTom(tom)}">${texto}</span>`;
}

/** Chip do status da Iniciativa. */
export function statusChip(status) {
    return chip(STATUS_CURTO[status], STATUS_TOM[status]);
}

/** Faixa horizontal de indicadores — nunca cards soltos. */
/**
 * Faixa de números grandes. Sem rodapé explicativo: o texto sob os números saiu de todas as telas (19/11/2026). Um segundo
 * argumento, se alguém ainda o passar, é ignorado.
 */
export function faixaIndicadores(itens) {
    const celulas = itens
        .map(
            (i) => `
        <div class="faixa-item">
            <div class="faixa-valor">${i.valor}</div>
            <div class="faixa-rotulo">${i.rotulo}</div>
        </div>`
        )
        .join("");

    return `
<div class="card mb-3">
    <div class="faixa-indicadores">${celulas}</div>
</div>`;
}

/** Card com cabeçalho de rótulo e slot de ação. */
export function secao(titulo, conteudo, acao = "") {
    return `
<div class="card mb-3">
    <div class="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
        <h6 class="rotulo-secao mb-0">${titulo}</h6>
        ${acao}
    </div>
    <div class="card-body">${conteudo}</div>
</div>`;
}

/** Escapa texto vindo dos dados antes de injetar no HTML. */
export function esc(valor) {
    return String(valor ?? "").replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );
}

/**
 * Lista curta para célula de tabela: o primeiro nome e, havendo mais, um
 * “+N” que mostra os demais ao passar o mouse. As linhas são redesenhadas a
 * cada filtro, então o tooltip é delegado do `body` e criado uma vez só.
 */
let tooltipDelegado = false;
let tooltipTextoLongo = false;
/**
 * Texto que corta com “…” depois de N linhas; passando o mouse (ou focando) o
 * texto inteiro aparece num tooltip do Inspinia.
 */
export function textoLongo(texto, linhas = 3, larguraMax = "") {
    if (!tooltipTextoLongo && window.bootstrap?.Tooltip) {
        new bootstrap.Tooltip(document.body, { selector: "[data-texto-longo]", placement: "top", customClass: "tooltip-texto-longo" });
        tooltipTextoLongo = true;
    }
    // Lista de textos: uma linha para cada, no tooltip.
    const inteiro = Array.isArray(texto) ? texto.join(String.fromCharCode(10)) : texto;
    const visivel = Array.isArray(texto) ? texto[0] : texto;
    const corte =
        linhas === 1
            ? `display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${larguraMax ? `max-width:${larguraMax};` : ""}`
            : `display:-webkit-box;-webkit-line-clamp:${linhas};-webkit-box-orient:vertical;overflow:hidden;`;
    return `<span data-texto-longo tabindex="0" data-bs-title="${esc(inteiro)}" style="${corte}cursor:help">${esc(visivel)}</span>`;
}

/**
 * O menu "Ações" do cabeçalho de uma ficha: um dropdown com as ações que o status da Iniciativa libera.
 *
 * Cada item é `{ id, icone, rotulo, classe?, desabilitado?, titulo? }`, ou `{ divisor: true }`. O `id` vai para o botão,
 * para a tela ligar a ação como ligaria um botão solto. Sem itens, não desenha nada — quem não tem ação não vê menu.
 */
export function menuDeAcoes(itens) {
    const lista = (itens ?? []).filter(Boolean);
    if (!lista.some((i) => !i.divisor)) return "";
    const li = lista
        .map((i) =>
            i.divisor
                ? '<li><hr class="dropdown-divider" /></li>'
                : `<li><button type="button" class="dropdown-item ${i.classe ?? ""}" id="${esc(i.id)}"${i.desabilitado ? " disabled" : ""}${i.titulo ? ` title="${esc(i.titulo)}"` : ""}><i class="ti ${esc(i.icone)} me-2"></i>${esc(i.rotulo)}</button></li>`
        )
        .join("");
    return `<div class="dropdown">
        <button type="button" class="btn btn-terciario dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" id="menu-acoes"><i class="ti ti-dots me-1"></i>Ações</button>
        <ul class="dropdown-menu dropdown-menu-end fs-13">${li}</ul>
    </div>`;
}

/** Um número que, com o mouse em cima (ou foco), mostra os nomes que ele conta. */
export function contagemComNomes(nomes) {
    if (!nomes.length) return '<span class="text-muted">0</span>';
    if (!tooltipDelegado && window.bootstrap?.Tooltip) {
        new bootstrap.Tooltip(document.body, { selector: "[data-lista-mais]", html: true });
        tooltipDelegado = true;
    }
    return `<span class="badge bg-light text-body border fs-13 fw-normal" tabindex="0" data-lista-mais data-bs-placement="top" data-bs-title="${esc(nomes.map(esc).join("<br>"))}" aria-label="${nomes.length}: ${esc(nomes.join(", "))}">${nomes.length}</span>`;
}

export function listaResumida(nomes, vazio = '<span class="text-muted">—</span>') {
    if (!nomes.length) return vazio;
    if (!tooltipDelegado && window.bootstrap?.Tooltip) {
        new bootstrap.Tooltip(document.body, { selector: "[data-lista-mais]", html: true });
        tooltipDelegado = true;
    }
    const [primeiro, ...resto] = nomes;
    if (!resto.length) return esc(primeiro);
    // O selo fica à direita do nome e não quebra de linha separado dele.
    return `<span class="d-inline-flex align-items-start gap-1">
        <span>${textoLongo(primeiro, 3)}</span>
        <span class="badge bg-light text-body border flex-shrink-0" tabindex="0" data-lista-mais
              data-bs-placement="top" data-bs-title="${esc(resto.map(esc).join("<br>"))}"
              aria-label="Mais ${resto.length}: ${esc(resto.join(", "))}">+${resto.length}</span>
    </span>`;
}

/** Trilha de contexto com separador "›". */
/* ---------- micro-gráficos ----------
   Uma matiz só e o número sempre ao lado: o verde da marca fica abaixo de 3:1
   contra o branco, então a cor nunca é a única portadora da informação. */

/** Medidor de proporção, com o rótulo por fora. */
export function medidor(parte, total, opcoes = {}) {
    const p = total > 0 ? Math.min(100, (parte / total) * 100) : 0;
    return `<div class="medidor ${opcoes.pequeno ? "medidor-sm" : ""}" role="img"
                 aria-label="${p.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% de ${esc(opcoes.de ?? "total")}"
                 title="${esc(opcoes.titulo ?? "")}"><span style="width:${p}%"></span></div>`;
}

/**
 * Trajetória de uma série curta: barras sem eixo, só a forma.
 * Usada onde comparar altura entre linhas não diria nada — as unidades mudam
 * de uma linha para outra. Os números ficam nas colunas ao lado.
 */
export function faisca(valores, rotulo) {
    const nums = valores.map((v) => (v === null || v === undefined ? null : v));
    const max = Math.max(...nums.filter((v) => v !== null), 0);
    return `<span class="faisca" role="img" aria-label="${esc(rotulo)}" title="${esc(rotulo)}">
        ${nums
            .map((v) =>
                v === null
                    ? `<i class="vazio" style="height:2px"></i>`
                    : `<i style="height:${max > 0 ? Math.max(2, (v / max) * 22) : 2}px"></i>`
            )
            .join("")}
    </span>`;
}

/* ---------- paginação das listagens ---------- */

/** Quantos registros por página a pessoa pode escolher. */
export const TAMANHOS_PAGINA = [10, 25, 50, 100];

/**
 * Paginação de uma listagem: no rodapé do card, à direita, o tamanho da página,
 * "X-Y de Z" e as setas. Não é o `custom-table.js` do template porque ele
 * pagina linhas que já estão no DOM, e aqui o corpo da tabela se refaz a cada
 * filtro.
 *
 * Quem lista filtra e ordena; a paginação só corta. O fluxo é:
 *
 *   const pag = criarPaginacao(refazer);
 *   linhas()  → pag.fatia(listaFiltradaEOrdenada)
 *   render()  → ...</table></div>${pag.html()} ... pag.ligar()
 *   refazer() → corpo.innerHTML = linhas(); pag.atualizar();
 *   filtro    → pag.inicio(); refazer();
 *
 * @param {() => void} aoMudar Redesenha o corpo da tabela e chama `atualizar()`.
 */
let paginacoes = 0;
export function criarPaginacao(aoMudar, { porPagina = TAMANHOS_PAGINA[0] } = {}) {
    const id = `paginacao-${++paginacoes}`;
    let pagina = 1;
    let tamanho = porPagina;
    let total = 0;
    let semCorte = false;

    const paginas = () => Math.max(1, Math.ceil(total / tamanho));

    /** A página da vez. Guarda o total, que o rodapé mostra. */
    function fatia(lista) {
        total = lista.length;
        if (semCorte) return lista;
        // O filtro pode ter encolhido a lista: a página não passa da última.
        pagina = Math.min(pagina, paginas());
        const de = (pagina - 1) * tamanho;
        return lista.slice(de, de + tamanho);
    }

    function seta(icone, destino, desabilitado, rotulo) {
        return `<button type="button" class="btn btn-sm btn-link p-0 lh-1" data-pag-ir="${destino}"
                    aria-label="${rotulo}" ${desabilitado ? "disabled" : ""}><i class="ti ${icone} fs-16"></i></button>`;
    }

    /**
     * Uma linha só, discreta e à direita: "Mostrar: 10 ▾   1-10 de 68   ‹ ›".
     * Sem números de página — com centenas de registros eles viram ruído, e
     * quem quer ver mais aumenta o tamanho da página.
     */
    function miolo() {
        // Lista vazia já diz o que tem a dizer no corpo da tabela.
        if (total === 0) return "";
        const de = (pagina - 1) * tamanho + 1;
        const ate = Math.min(pagina * tamanho, total);
        return `<div class="paginacao-lista text-muted">
            <label class="d-flex align-items-center gap-1 mb-0">
                <span>Mostrar:</span>
                <select class="form-select form-select-sm" data-pag-tamanho aria-label="Registros por página">
                    ${TAMANHOS_PAGINA.map((t) => `<option value="${t}" ${t === tamanho ? "selected" : ""}>${t}</option>`).join("")}
                </select>
            </label>
            <span>${de}-${ate} de ${total.toLocaleString("pt-BR")}</span>
            <span class="d-flex align-items-center gap-2">
                ${seta("ti-chevron-left", pagina - 1, pagina === 1, "Página anterior")}
                ${seta("ti-chevron-right", pagina + 1, pagina === paginas(), "Próxima página")}
            </span>
        </div>`;
    }

    /** O rodapé do card, para ir logo depois do `.table-responsive`. */
    const html = () => `<div class="card-footer border-0" id="${id}">${miolo()}</div>`;

    /** Refaz o rodapé; chame depois de `fatia()`. */
    function atualizar() {
        const el = document.getElementById(id);
        if (el) el.innerHTML = miolo();
    }

    /** Liga o rodapé já desenhado. Delegado: o miolo se refaz, o rodapé fica. */
    function ligar() {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("click", (e) => {
            const link = e.target.closest("[data-pag-ir]");
            if (!link) return;
            const destino = Number(link.dataset.pagIr);
            if (link.disabled || destino === pagina || destino < 1 || destino > paginas()) return;
            pagina = destino;
            aoMudar();
        });
        el.addEventListener("change", (e) => {
            if (!e.target.matches("[data-pag-tamanho]")) return;
            // Mantém à vista o primeiro registro que estava na tela.
            const primeiro = (pagina - 1) * tamanho;
            tamanho = Number(e.target.value);
            pagina = Math.floor(primeiro / tamanho) + 1;
            aoMudar();
        });
    }

    /** Volta à primeira página — um filtro novo é uma lista nova. */
    const inicio = () => {
        pagina = 1;
    };

    /**
     * Roda `fn` com a lista inteira na tabela. É o que a exportação usa: o
     * arquivo leva todas as linhas do filtro, e não só a página da vez.
     */
    function todas(fn) {
        semCorte = true;
        aoMudar();
        try {
            fn();
        } finally {
            semCorte = false;
            aoMudar();
        }
    }

    return { fatia, html, atualizar, ligar, inicio, todas };
}

/**
 * Coluna de ações de uma linha (GESIS 7.5): só ícones, na ordem Edição → Visualização → Exclusão → outras; no máximo 4,
 * e acima disso um menu com as demais. Passe as ações já nessa ordem.
 * Ação: `{ icone, rotulo, link }` ou `{ icone, rotulo, dados: 'data-x="1"' }`, com `classe` opcional.
 * `bloqueada: "motivo"` mantém o ícone no lugar, em cinza e sem clique.
 */
export function acoesDaLinha(acoes, nome = "") {
    const titulo = (a) => `title="${esc(a.rotulo)}" aria-label="${esc(nome ? `${a.rotulo}: ${nome}` : a.rotulo)}"`;
    const icone = (a) =>
        a.bloqueada
            ? `<span class="d-inline-block" tabindex="0" title="${esc(a.bloqueada)}"><button type="button" class="btn btn-sm btn-icon btn-terciario text-muted opacity-50 border-0 bg-transparent" disabled aria-label="${esc(a.bloqueada)}"><i class="ti ${a.icone} fs-16"></i></button></span>`
            : a.link
            ? `<a href="${a.link}" class="btn btn-sm btn-icon btn-terciario ${a.classe ?? ""}" ${titulo(a)}><i class="ti ${a.icone} fs-16"></i></a>`
            : `<button type="button" class="btn btn-sm btn-icon btn-terciario ${a.classe ?? ""}" ${a.dados} ${titulo(a)}><i class="ti ${a.icone} fs-16"></i></button>`;
    const visiveis = acoes.length > 4 ? acoes.slice(0, 3) : acoes;
    const resto = acoes.slice(visiveis.length);
    // "fixed": dentro da tabela que rola, o menu seria cortado nas últimas linhas.
    const menu = resto.length
        ? `<div class="dropdown">
            <button type="button" class="btn btn-sm btn-terciario btn-icon" title="Mais ações" aria-label="Mais ações" data-bs-toggle="dropdown" data-bs-popper-config='{"strategy":"fixed"}' aria-expanded="false"><i class="ti ti-dots-vertical"></i></button>
            <ul class="dropdown-menu dropdown-menu-end fs-13">${resto
                .map((a) =>
                    a.bloqueada
                        ? `<li><span class="d-block" tabindex="0" title="${esc(a.bloqueada)}"><button type="button" class="dropdown-item disabled" disabled><i class="ti ${a.icone} me-2"></i>${esc(a.rotulo)}</button></span></li>`
                        : a.link
                        ? `<li><a class="dropdown-item" href="${a.link}"><i class="ti ${a.icone} me-2"></i>${esc(a.rotulo)}</a></li>`
                        : `<li><button type="button" class="dropdown-item ${a.classe ?? ""}" ${a.dados}><i class="ti ${a.icone} me-2"></i>${esc(a.rotulo)}</button></li>`
                )
                .join("")}</ul>
        </div>`
        : "";
    return `<div class="d-inline-flex justify-content-end gap-1 text-nowrap">${visiveis.map(icone).join("")}${menu}</div>`;
}
