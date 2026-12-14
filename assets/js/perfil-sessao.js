/**
 * O perfil de quem está olhando, guardado por aba e visível no endereço (14/12/2026).
 *
 * Antes o perfil morava só no `localStorage`, que é de todas as abas: trocar de perfil numa delas mudava as outras
 * sem aviso. Agora cada aba tem o seu, e o endereço mostra qual — só a sigla, como primeiro item da busca:
 *
 *   central-usuarios.html?ADC            central-usuarios/editar.html?CON&id=us-2
 *
 * Quem decide, em ordem: a sigla do endereço; o perfil desta aba (`sessionStorage`); o último perfil usado
 * (`localStorage`), que só serve de ponto de partida para uma aba nova, aberta sem sigla.
 *
 * É um módulo sem dependências, para ser importado antes de qualquer outro que precise do perfil.
 */

/** sigla ↔ id do perfil. Os mesmos de `acesso.js` e da matriz de mapeamento. */
export const SIGLAS = {
    PLS: "setorial",
    AGS: "gestao-setorial",
    ADC: "admin-central",
    ANC: "analista-central",
    AGC: "gestao-central",
    CON: "controle",
};
const SIGLA_DO_PERFIL = Object.fromEntries(Object.entries(SIGLAS).map(([sigla, id]) => [id, sigla]));

const CHAVE_ABA = "siplam.perfilAba";
const CHAVE_ULTIMO = "siplam.perfilSessao";

const ler = (armazem, chave) => {
    try {
        return window[armazem].getItem(chave);
    } catch (e) {
        return null;
    }
};
const gravar = (armazem, chave, valor) => {
    try {
        window[armazem].setItem(chave, valor);
    } catch (e) {
        /* navegador sem armazenamento: o protótipo segue com o perfil do endereço */
    }
};

/** A sigla que o endereço traz, se houver. */
function siglaDoEndereco() {
    for (const parte of location.search.replace(/^\?/, "").split("&")) {
        const nome = decodeURIComponent(parte.split("=")[0]).toUpperCase();
        if (SIGLAS[nome] && !parte.includes("=")) return nome;
    }
    return "";
}

/** A busca do endereço sem a sigla do perfil — para quem compara endereços entre perfis. */
export function buscaSemPerfil() {
    const partes = location.search
        .replace(/^\?/, "")
        .split("&")
        .filter((p) => p && !(SIGLAS[decodeURIComponent(p).toUpperCase()] && !p.includes("=")));
    return partes.length ? `?${partes.join("&")}` : "";
}

/** O id do perfil desta aba. */
export function perfilDaAba() {
    const doEndereco = SIGLAS[siglaDoEndereco()];
    if (doEndereco) return doEndereco;
    return ler("sessionStorage", CHAVE_ABA) || ler("localStorage", CHAVE_ULTIMO) || ler("localStorage", "siplam.perfil") || null;
}

/** Guarda o perfil desta aba e o deixa como ponto de partida das próximas abas. */
export function definirPerfil(id) {
    gravar("sessionStorage", CHAVE_ABA, id);
    gravar("localStorage", CHAVE_ULTIMO, id);
}

/** Endereço de uma tela, já com a sigla do perfil. Aceita "tela.html" e "tela.html?id=1". */
export function comPerfil(href, id = perfilDaAba()) {
    const sigla = SIGLA_DO_PERFIL[id];
    if (!sigla || !href) return href;
    const [semAncora, ancora = ""] = String(href).split(/(?=#)/);
    const [caminho, busca = ""] = semAncora.split("?");
    const partes = busca.split("&").filter((p) => p && !(SIGLAS[p.toUpperCase()] && !p.includes("=")));
    return `${caminho}?${[sigla, ...partes].join("&")}${ancora}`;
}

/** Acrescenta a sigla ao endereço desta página, sem recarregar nem acrescentar ao histórico. */
function marcarEndereco(id) {
    const sigla = SIGLA_DO_PERFIL[id];
    if (!sigla || siglaDoEndereco() === sigla) return;
    const novo = comPerfil(location.pathname + location.search, id) + location.hash;
    try {
        history.replaceState(history.state, "", novo);
    } catch (e) {
        /* endereço de arquivo local: segue sem a sigla */
    }
}

/** Todo link interno leva a sigla adiante: abrir em outra aba ou guia nova não perde o perfil. */
function levarPerfilNosLinks() {
    const marcar = (e) => {
        const a = e.target.closest?.("a[href]");
        if (!a) return;
        const href = a.getAttribute("href");
        if (!href || /^(#|mailto:|tel:|javascript:|[a-z]+:\/\/)/i.test(href) || /\.(pdf|png|jpe?g|svg|csv|xlsx?|docx?|zip)(\?|$)/i.test(href)) return;
        a.setAttribute("href", comPerfil(href));
    };
    for (const tipo of ["pointerdown", "click", "auxclick", "contextmenu", "focusin"]) document.addEventListener(tipo, marcar, true);
}

// Ao carregar: o endereço manda; guarda para esta aba e confirma na barra de endereços.
(function iniciar() {
    const doEndereco = SIGLAS[siglaDoEndereco()];
    if (doEndereco) gravar("sessionStorage", CHAVE_ABA, doEndereco);
    const id = perfilDaAba();
    if (id) {
        marcarEndereco(id);
        levarPerfilNosLinks();
    }
})();
