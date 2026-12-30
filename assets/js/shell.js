/**
 * Shell do SIPLAM — topbar, sidenav e rodapé.
 *
 * O markup espelha o do Inspinia, porque o CSS do template depende da estrutura:
 *  - `.topbar-menu` é `justify-content: space-between` e espera **dois** filhos,
 *    o grupo da esquerda e o da direita;
 *  - `.logo-topbar` fica oculto e só aparece quando a sidenav está em offcanvas,
 *    então a marca do sistema vive na sidenav;
 *  - a sidenav precisa de `.button-on-hover`, `.button-close-offcanvas` e do
 *    wrapper `.scrollbar[data-simplebar]` para funcionar nos três tamanhos.
 *
 * Substitui `src/components/ppa/shell.tsx` do protótipo.
 */
import { perfilDaAba, definirPerfil, comPerfil } from "./perfil-sessao.js";
import { obterEstado, ppaCorrente, situacaoPpa, selecionarPpa } from "./dados/store.js";
import { cartaoPlano } from "./cartao-plano.js";
import { esc } from "./ui.js";
import { mostrarAvisosPendentes } from "./toast.js";
import { confirmarAcao } from "./confirmar.js";
import { instalarBusca } from "./busca.js";
import { ligarCamposEstaticos } from "./campo-estatico.js";
import { ligarCelulasLongas } from "./celula-longa.js";
import { instalarAtena } from "./atena.js";
import { instalarChat } from "./chat.js";
import { instalarNotificacoes } from "./notificacoes.js";

/** Menu da visão setorial — o órgão preenche e envia. */
const MENU_SETORIAL = [
    { href: "ppa-detalhe.html", rotulo: "Página inicial", icone: "ti-home" },
    { href: "programas.html", rotulo: "Programas", icone: "ti-stack-2" },
    { href: "programas-2.html", rotulo: "Programas 2", icone: "ti-stack-2" },
    { href: "iniciativas.html", rotulo: "Iniciativas", icone: "ti-list-check" },
    { href: "entregas.html", rotulo: "Entregas", icone: "ti-box" },
    { href: "indicadores.html", rotulo: "Indicadores", icone: "ti-target" },
    { href: "central-marcador.html", rotulo: "Etiquetas", icone: "ti-tag" },
];

/**
 * Menu da área central, em seções.
 *
 * Dois níveis: a **seção** (Cadastros, Planejamento, Gestão, Relatórios) e a
 * **tela** dentro dela. Reorganizado em 05/11/2026: as seções subiram para o
 * primeiro nível e Iniciativas saiu de Cadastros para Planejamento. O desenho
 * em três níveis (módulo › grupo › tela) continua aceito, se voltar a ser útil. A Visão Geral saiu do
 * menu em 08/10/2026 e o endereço dela continua respondendo. A Visão por Programas, Entregas do PPA, Análise
 * financeira, Cobertura das causas e Órgãos foram removidas em 23/11/2026.
 *
 * O menu do setorial segue plano: ainda não foi reorganizado.
 */
const MENU_CENTRAL = [
    { href: "ppa-detalhe.html", rotulo: "Página inicial", icone: "ti-home" },
    {
        secao: "Cadastros",
        icone: "ti-database",
        itens: [
            { href: "central-ppa.html", rotulo: "PPA", icone: "ti-calendar-stats" },
            { href: "central-eixo.html", rotulo: "Eixos", icone: "ti-layout-grid" },
            { href: "central-objetivo.html", rotulo: "Objetivos estratégicos", icone: "ti-target" },
            { href: "central-problema.html", rotulo: "Problemas", icone: "ti-alert-triangle" },
            { href: "central-causa.html", rotulo: "Causas", icone: "ti-git-branch" },
            { href: "central-programas.html", rotulo: "Programas", icone: "ti-stack-2" },
            { href: "central-indicador.html", rotulo: "Indicadores", icone: "ti-chart-line" },
        ],
    },
    {
        secao: "Planejamento",
        icone: "ti-clipboard-list",
        itens: [
            { href: "central-iniciativas.html", rotulo: "Iniciativas", icone: "ti-list-check" },
            { href: "central-entregas.html", rotulo: "Entregas", icone: "ti-package" },
        ],
    },
    {
        secao: "Gestão",
        icone: "ti-adjustments",
        itens: [
            { href: "central-usuarios.html", rotulo: "Usuários", icone: "ti-users" },
            {
                grupo: "Marcadores",
                icone: "ti-tags",
                itens: [
                    { href: "central-grupo.html", rotulo: "Grupos", icone: "ti-folders" },
                    { href: "central-dimensao.html", rotulo: "Dimensão", icone: "ti-ruler-measure" },
                    { href: "central-marcador.html", rotulo: "Etiquetas", icone: "ti-tag" },
                ],
            },
            // Não há tela de histórico: o store registra quem fez o quê (eventosDeAuditoria), sem mostrar ao usuário.
            // O componente de tramitação da aprovação virá depois, e lê esse mesmo registro.
        ],
    },
    {
        secao: "Relatórios",
        icone: "ti-report-analytics",
        itens: [
            { href: "central-relatorio-lei.html", rotulo: "Relatório final da lei do PPA", icone: "ti-file-text" },
            { href: "central-relatorio-finalisticas.html", rotulo: "Relatório consolidado de finalísticas", icone: "ti-report" },
            { href: "central-relatorio-etiquetas.html", rotulo: "Relatório de etiquetas", icone: "ti-tags" },
        ],
    },
];

/** As telas de um menu, uma a uma, cada qual com o módulo e o grupo onde mora. */
function telasDoMenu(menu) {
    const telas = [];
    for (const item of menu) {
        if (item.modulo) {
            for (const g of item.grupos) {
                for (const tela of g.itens) telas.push({ ...tela, modulo: item.modulo, grupo: g.grupo });
            }
        } else if (item.secao) {
            for (const tela of item.itens.flatMap((t) => t.itens ?? [t])) telas.push({ ...tela, grupo: item.secao });
        } else if (item.href) {
            telas.push(item);
        }
    }
    return telas;
}

/**
 * Perfis do sistema. A visão, o modo de leitura e o menu decorrem daqui.
 * Espelha `assets/js/acesso.js`, que é a fonte usada no fluxo de acesso.
 *
 * `construcao: true` marca o perfil cuja tela inicial ainda não existe: ele não
 * tem menu, para não oferecer caminho que não é dele.
 *
 * `leitura: true` é só dos órgãos de controle. A alta gestão preenche e ainda
 * aprova — ela só está em construção porque a tela inicial dela não existe.
 */
/** Todos os perfis podem ser escolhidos, no computador de quem desenvolve e no GitHub Pages. */
const LIBERADO = true;

const PERFIL = {
    setorial: {
        selecionavel: LIBERADO,
        nome: "Planejamento setorial",
        visao: "setorial",
        leitura: false,
        construcao: false,
        descricao: "Preenche e envia a contribuição do órgão",
    },
    "admin-central": {
        selecionavel: true,
        nome: "Administrador central",
        visao: "central",
        leitura: false,
        construcao: false,
        descricao: "Analisa, valida e administra os Programas",
    },
    "analista-central": {
        selecionavel: LIBERADO,
        nome: "Analista central",
        visao: "central",
        leitura: false,
        construcao: true,
        descricao: "Analisa e consolida as contribuições dos órgãos",
    },
    "gestao-setorial": {
        selecionavel: LIBERADO,
        nome: "Alta gestão setorial",
        visao: "setorial",
        leitura: false,
        construcao: false,
        descricao: "Faz tudo do Planejamento setorial e aprova a proposta do órgão",
    },
    "gestao-central": {
        selecionavel: LIBERADO,
        nome: "Alta gestão central",
        visao: "central",
        leitura: false,
        construcao: false,
        descricao: "Faz tudo do Administrador central e aprova a consolidação",
    },
    controle: {
        selecionavel: LIBERADO,
        nome: "Consulta",
        visao: "central",
        leitura: true,
        construcao: true,
        descricao: "Consulta o plano, sem escrever",
    },
};

/**
 * `selecionavel` diz se o perfil pode ser escolhido na tela de perfil e no
 * "Trocar perfil". Hoje todos podem: no GitHub Pages cada pessoa vê todos os perfis.
 */

/** O perfil ainda não tem telas construídas? */
export function emConstrucao() {
    return PERFIL[perfilDaSessao()]?.construcao === true;
}

/** Só o perfil de Consulta não escreve; a alta gestão preenche e ainda aprova. */
export function somenteLeitura() {
    return PERFIL[perfilDaSessao()]?.leitura === true;
}

/** O perfil desta sessão, para as telas que restringem por papel. */
export function perfilAtual() {
    return perfilDaSessao();
}

/**
 * Visão de quem está olhando — consequência do perfil, não do nome do arquivo.
 *
 * Telas como `programa.html`, `iniciativa.html` e `entrega.html` servem às duas
 * visões. Decidir pelo nome do arquivo fazia o menu do Administrador central
 * virar o menu do órgão só por ele abrir um Programa a partir do cadastro.
 */
export function visaoAtual() {
    const doPerfil = PERFIL[perfilDaSessao()]?.visao;
    if (doPerfil) return doPerfil;
    // Sem perfil na sessão — tela aberta direto — o nome do arquivo é o que sobra.
    return paginaAtual().startsWith("central") ? "central" : "setorial";
}

/** Perfil escolhido no acesso. */
function perfilDaSessao() {
    return perfilDaAba();
}

/**
 * A raiz da aplicação, deduzida de onde este módulo mora.
 *
 * As telas de criar e editar ficam em subpastas — `central-ppa/criar.html` —, e
 * um link relativo como `central-eixo.html` resolveria para dentro da subpasta.
 * Como `shell.js` está sempre em `assets/js/`, dois níveis acima dele é a raiz,
 * valha o endereço que valer: `/` no local, `/SIPLAM/` no GitHub Pages.
 */
export const RAIZ = new URL("../../", import.meta.url).pathname;

/** Endereço de uma tela a partir da raiz, funcione de onde funcionar. */
export const url = (caminho) => RAIZ + caminho;

function paginaAtual() {
    const partes = location.pathname.split("/").filter(Boolean);
    const arquivo = partes.at(-1) || "programas.html";
    // Numa subpasta, o menu deve marcar a listagem: `central-ppa/criar.html`
    // pertence ao item `central-ppa.html`.
    if (arquivo === "criar.html" || arquivo === "editar.html" || arquivo === "ver.html") {
        return partes.at(-2) + ".html";
    }
    return arquivo;
}

function inicio(visao) {
    // A Visão Geral saiu do menu: a Central começa pelo primeiro cadastro.
    return url("ppa-detalhe.html");
}

/**
 * O plano em que se está trabalhando.
 *
 * Tudo que se cadastra nasce vinculado a um PPA, e o sistema atende um por vez.
 * Sem isso à vista, quem cadastra não tem como saber em qual ciclo está
 * mexendo — e quando houver dois planos, a pergunta fica sem resposta na tela.
 *
 * Tamanho normal, não "sm": a busca ao lado é um form-control de altura cheia, e
 * um select mais baixo desalinharia a linha do cabeçalho.
 */
function chipDoPlano(estado) {
    const ppa = ppaCorrente(estado);
    if (!ppa) return "";

    // O plano é o título da barra e, ao mesmo tempo, o botão que abre a troca.
    return `
    <button type="button" class="btn btn-link text-body text-decoration-none fw-medium fs-5 p-0 ms-2 d-flex align-items-center gap-1"
            id="plano-corrente" title="Trocar de plano" aria-haspopup="dialog">
        <span>PPA ${esc(ppa.primeiroAno)}–${esc(ppa.ultimoAno)}
        <span class="fw-medium">· ${esc(situacaoPpa(ppa.situacao).rotulo)}</span></span>
        <i class="ti ti-chevron-down fs-lg"></i>
    </button>`;
}

/**
 * Trocar de plano muda o que as telas mostram e a que plano o próximo cadastro
 * se vincula. O botão do título abre uma janela com os planos; escolher um
 * recarrega em vez de redesenhar — toda tela lê o estado na abertura, e meia
 * tela atualizada seria pior que esperar um instante. Na Home, o endereço leva
 * o plano junto.
 */
function instalarTrocaDePlano(estado) {
    const botao = document.getElementById("plano-corrente");
    if (!botao) return;

    const atual = ppaCorrente(estado);
    const planos = [...(estado.ppas ?? [])].sort((a, b) => Number(b.primeiroAno) - Number(a.primeiroAno));

    const el = document.createElement("div");
    el.className = "modal fade";
    el.tabIndex = -1;
    el.innerHTML = `
    <div class="modal-dialog modal-dialog-centered modal-xl">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Trocar de plano</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
            </div>
            <div class="modal-body">
                <div class="row g-3">
                    ${planos.map((p) => cartaoPlano(estado, p, { href: url(`ppa-detalhe.html?id=${encodeURIComponent(p.id)}`), ativo: p.id === atual?.id })).join("")}
                </div>
            </div>
        </div>
    </div>`;
    document.body.appendChild(el);

    const modal = new bootstrap.Modal(el);
    botao.addEventListener("click", () => modal.show());
    el.addEventListener("click", (e) => {
        if (e.target.closest("[data-detalhe]")) return;
        const b = e.target.closest("[data-plano]");
        if (!b || b.dataset.plano === atual?.id) return;
        selecionarPpa(b.dataset.plano);
        if (paginaAtual() === "ppa-detalhe.html") {
            window.location.href = url(`ppa-detalhe.html?id=${encodeURIComponent(b.dataset.plano)}`);
        } else {
            window.location.reload();
        }
    });
}

/** Nome e perfil de quem entrou, vindos do fluxo de acesso. */
function quemEntrou(estado, central) {
    const perfilId = perfilDaSessao();
    let usuario = null;
    try {
        usuario = localStorage.getItem("siplam.usuario");
    } catch (e) {
        /* navegador sem armazenamento */
    }

    return {
        nome: usuario || (central ? estado.analista : estado.usuario),
        papel: PERFIL[perfilId]?.nome || (central ? "Administrador central" : "Planejamento setorial"),
        orgao: central ? null : estado.orgaoAtual,
    };
}

/**
 * Os perfis, para escolher direto no menu do usuário.
 *
 * Antes eram dois itens que levavam a uma janela com a lista; a lista agora está
 * aqui. O atual vem marcado, e os que ainda não podem ser escolhidos aparecem
 * bloqueados — a mesma regra da tela de escolha de perfil.
 */
function perfisDoMenu() {
    const atual = perfilDaSessao();
    return Object.entries(PERFIL)
        .map(
            ([id, p]) => `
                        <button type="button" class="dropdown-item${id === atual ? " active" : ""}" data-perfil="${id}" ${p.selecionavel ? "" : "disabled"}>
                            <i class="ti ${id === atual ? "ti-circle-check" : "ti-circle"} me-1 fs-lg align-middle"></i>
                            <span class="align-middle">${p.nome}</span>
                        </button>`
        )
        .join("");
}

/** Modo escuro: o escolhido fica guardado e vale em todas as telas. */
function instalarTema() {
    const raiz = document.documentElement;
    const botao = document.getElementById("trocar-tema");
    const aplicar = (tema) => {
        raiz.setAttribute("data-bs-theme", tema);
        const icone = botao?.querySelector("i");
        if (icone) icone.className = `ti ${tema === "dark" ? "ti-sun" : "ti-moon"} topbar-link-icon`;
        if (botao) botao.title = tema === "dark" ? "Modo claro" : "Modo escuro";
    };
    let tema = "light";
    try {
        tema = localStorage.getItem("siplam.tema") === "dark" ? "dark" : "light";
    } catch (e) {}
    aplicar(tema);
    botao?.addEventListener("click", () => {
        tema = raiz.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
        aplicar(tema);
        try {
            localStorage.setItem("siplam.tema", tema);
        } catch (e) {}
    });
}

function topbar(estado, visao) {
    const central = visao === "central";
    const quem = quemEntrou(estado, central);
    const raiz = inicio(visao);

    return `
<header class="app-topbar">
    <div class="container-fluid topbar-menu">
        <div class="d-flex align-items-center gap-2">
            <!-- O template só exibe esta marca quando a sidenav está em offcanvas -->
            <div class="logo-topbar">
                <a href="${raiz}" class="logo-light">
                    <span class="logo-lg"><img src="${url("assets/img/logo-siplam-negativo.svg")}" alt="SIPLAM" /></span>
                    <span class="logo-sm"><img src="${url("assets/img/logo-siplam-sm-negativo.svg")}" alt="SIPLAM" /></span>
                </a>
                <a href="${raiz}" class="logo-dark">
                    <span class="logo-lg"><img src="${url("assets/img/logo-siplam.svg")}" alt="SIPLAM" /></span>
                    <span class="logo-sm"><img src="${url("assets/img/logo-siplam-sm.svg")}" alt="SIPLAM" /></span>
                </a>
            </div>

            <button class="sidenav-toggle-button btn btn-default btn-icon" type="button" aria-label="Recolher ou expandir o menu">
                <i class="ti ti-menu-4"></i>
            </button>

            <div id="search-box" class="app-search d-none d-lg-flex">
                <input type="search" class="form-control topbar-search" id="abrir-busca"
                       placeholder="Buscar…" readonly aria-label="Abrir a busca" />
                <i class="ti ti-search app-search-icon text-muted"></i>
                <kbd class="app-search-atalho d-none d-xl-block">Ctrl K</kbd>
            </div>

            <!--
                Só o plano fica aqui. Perfil e órgão saíram: não se escolhem e não
                mudam durante o uso, então repeti-los em toda tela gastava o lugar
                mais visível do sistema com o que ninguém consulta. Continuam no
                menu do usuário, que é onde se olha para conferir quem se é.
            -->
        </div>

        <div class="d-flex align-items-center gap-2">
            <div class="topbar-item d-none d-md-flex me-2 align-items-center">
                ${chipDoPlano(estado)}
            </div>

            <div class="topbar-item">
                <button class="topbar-link" type="button" id="trocar-tema" title="Modo escuro" aria-label="Alternar modo escuro">
                    <i class="ti ti-moon topbar-link-icon"></i>
                </button>
            </div>

            <div class="topbar-item">
                <button class="topbar-link" type="button" id="abrir-atena" title="Atena — apoio contextual" aria-label="Atena">
                    <i class="ti ti-robot topbar-link-icon"></i>
                    <span class="badge text-bg-warning badge-circle topbar-badge d-none" id="conta-atena">0</span>
                </button>
            </div>

            <div class="topbar-item">
                <button class="topbar-link" type="button" id="abrir-notificacoes" title="Notificações" aria-label="Notificações">
                    <i class="ti ti-bell topbar-link-icon"></i>
                    <span class="badge text-bg-danger badge-circle topbar-badge" id="conta-notificacoes">0</span>
                </button>
            </div>

            <div class="topbar-item nav-user">
                <div class="dropdown">
                    <a class="topbar-link dropdown-toggle drop-arrow-none px-2" data-bs-toggle="dropdown" href="#!" aria-haspopup="false" aria-expanded="false">
                        <span class="avatar-sm bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center me-lg-2">
                            <i class="ti ti-user"></i>
                        </span>
                        <div class="d-lg-flex align-items-center gap-1 d-none">
                            <span class="d-block text-start lh-sm">
                                <h5 class="my-0 fs-13">${quem.nome}</h5>
                                <span class="fs-11 text-muted">${quem.papel}</span>
                            </span>
                            <i class="ti ti-chevron-down align-middle"></i>
                        </div>
                    </a>
                    <div class="dropdown-menu dropdown-menu-end">
                        <div class="dropdown-header noti-title">
                            <h6 class="text-overflow m-0">${quem.nome}</h6>
                            <span class="fs-12 text-muted d-block">${quem.papel}</span>
                            ${quem.orgao ? `<span class="fs-12 text-muted">${quem.orgao}</span>` : ""}
                        </div>
                        <div class="dropdown-header pb-1">Perfil</div>
                        ${perfisDoMenu()}
                        <div class="dropdown-divider"></div>
                        <a href="${url("index.html")}" id="sair-sistema" class="dropdown-item text-danger fw-semibold">
                            <i class="ti ti-logout me-1 fs-lg align-middle"></i>
                            <span class="align-middle">Sair</span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </div>
</header>`;
}

/** O menu de quem está olhando: o da visão, sem o que o perfil não administra. */
function menuDoPerfil(visao) {
    if (emConstrucao()) return [];
    const menu = visao === "central" ? MENU_CENTRAL : MENU_SETORIAL;

    // A gestão de usuários é do Administrador central (RF3). A Alta gestão central
    // faz o mais que ele faz — cadastros, análise —, mas não administra acessos:
    // em Gestão ela fica com os Marcadores, que são de todos.
    if (["gestao-central", "analista-central"].includes(perfilDaSessao())) {
        const semUsuarios = (itens) => itens.filter((i) => i.href !== "central-usuarios.html");
        return menu.map((item) => {
            if (item.secao === "Gestão") return { ...item, itens: semUsuarios(item.itens) };
            return item.modulo
                ? { ...item, grupos: item.grupos.map((g) => (g.grupo === "Gestão" ? { ...g, itens: semUsuarios(g.itens) } : g)) }
                : item;
        });
    }
    return menu;
}

// Só o primeiro nível do menu leva ícone; tudo que está dentro dele leva uma bolinha.
const icone = (item) => `<span class="menu-icon"><i class="ti ${item.icone}"></i></span>`;
const MARCADOR = '<span class="menu-icon"><span class="menu-ponto"></span></span>';

/**
 * O menu em módulos, no desenho aninhado do Inspinia.
 *
 * O módulo e o grupo que contêm a tela aberta nascem abertos: quem chega numa
 * tela vê onde está sem precisar procurar. Os outros grupos ficam fechados.
 */
function modulo(item, atual) {
    const dentro = (g) => g.itens.some((tela) => tela.href === atual);
    const id = `menu-${item.modulo.toLowerCase().replace(/\s+/g, "-")}`;

    const grupos = item.grupos
        .map((g) => {
            const gid = `${id}-${g.grupo.toLowerCase().replace(/\s+/g, "-")}`;
            const aberto = dentro(g);
            return `
            <li class="side-nav-item">
                <a data-bs-toggle="collapse" href="#${gid}" aria-expanded="${aberto}" aria-controls="${gid}" class="side-nav-link${aberto ? "" : " collapsed"}">
                    ${MARCADOR}
                    <span class="menu-text">${g.grupo}</span>
                    <span class="menu-arrow"></span>
                </a>
                <div class="collapse${aberto ? " show" : ""}" id="${gid}">
                    <ul class="sub-menu">
                        ${g.itens
                            .map(
                                (tela) => `
                        <li class="side-nav-item">
                            <a href="${url(tela.href)}" title="${tela.rotulo}" class="side-nav-link${tela.href === atual ? " active" : ""}">
                                ${MARCADOR}
                                <span class="menu-text">${tela.rotulo}</span>
                            </a>
                        </li>`
                            )
                            .join("")}
                    </ul>
                </div>
            </li>`;
        })
        .join("");

    return `
            <li class="side-nav-item">
                <a data-bs-toggle="collapse" href="#${id}" aria-expanded="true" aria-controls="${id}" class="side-nav-link">
                    ${icone(item)}
                    <span class="menu-text">${item.modulo}</span>
                    <span class="menu-arrow"></span>
                </a>
                <div class="collapse show" id="${id}">
                    <ul class="sub-menu">${grupos}
                    </ul>
                </div>
            </li>`;
}

/**
 * Uma seção do primeiro nível, com as telas dentro. Abre sozinha quando a tela
 * aberta mora nela; as outras ficam fechadas.
 */
function secaoDoMenu(item, atual) {
    const id = `menu-${item.secao.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-")}`;
    // Uma tela da seção pode ser um subgrupo (Marcadores › Etiquetas, Grupos, Dimensão), que abre quando a tela mora nele.
    const contem = (t) => (t.itens ? t.itens.some((x) => x.href === atual) : t.href === atual);
    const aberto = item.itens.some(contem);
    const link = (tela) => `
                        <li class="side-nav-item">
                            <a href="${url(tela.href)}" title="${tela.rotulo}" class="side-nav-link${tela.href === atual ? " active" : ""}">
                                ${MARCADOR}
                                <span class="menu-text">${tela.rotulo}</span>
                            </a>
                        </li>`;
    const subgrupo = (g) => {
        const gid = `${id}-${g.grupo.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-")}`;
        const dentro = contem(g);
        return `
                        <li class="side-nav-item">
                            <a data-bs-toggle="collapse" href="#${gid}" aria-expanded="${dentro}" aria-controls="${gid}" class="side-nav-link${dentro ? "" : " collapsed"}">
                                ${MARCADOR}
                                <span class="menu-text">${g.grupo}</span>
                                <span class="menu-arrow"></span>
                            </a>
                            <div class="collapse${dentro ? " show" : ""}" id="${gid}">
                                <ul class="sub-menu">${g.itens.map(link).join("")}</ul>
                            </div>
                        </li>`;
    };
    return `
            <li class="side-nav-item">
                <a data-bs-toggle="collapse" href="#${id}" aria-expanded="${aberto}" aria-controls="${id}" class="side-nav-link${aberto ? "" : " collapsed"}">
                    ${icone(item)}
                    <span class="menu-text">${item.secao}</span>
                    <span class="menu-arrow"></span>
                </a>
                <div class="collapse${aberto ? " show" : ""}" id="${id}">
                    <ul class="sub-menu">
                        ${item.itens.map((t) => (t.itens ? subgrupo(t) : link(t))).join("")}
                    </ul>
                </div>
            </li>`;
}

/**
 * Mantém a seta de cada grupo de acordo com o grupo.
 *
 * Ao carregar, o template tira o `show` de tudo e reabre os grupos da tela atual
 * — o módulo e o grupo dentro dele, um aninhado no outro. Na corrida, o grupo de
 * dentro termina aberto com `aria-expanded="false"`, e a seta (que gira por esse
 * atributo) conta outra história. Cada vez que um grupo termina de abrir ou de
 * fechar, o atributo é acertado pelo que ele realmente ficou.
 */
export function sincronizarSetasDoMenu() {
    const menu = document.querySelector(".sidenav-menu");
    if (!menu) return;

    const acertar = (grupo) => {
        const gatilho = menu.querySelector(`[data-bs-toggle="collapse"][href="#${grupo.id}"]`);
        if (!gatilho) return;
        const aberto = grupo.classList.contains("show");
        gatilho.setAttribute("aria-expanded", String(aberto));
        gatilho.classList.toggle("collapsed", !aberto);
    };

    menu.addEventListener("shown.bs.collapse", (e) => acertar(e.target));
    menu.addEventListener("hidden.bs.collapse", (e) => acertar(e.target));
    menu.querySelectorAll(".collapse").forEach(acertar);
}

function sidenav(visao) {
    const menu = menuDoPerfil(visao);
    // Uma ficha não está no menu: marca (e mantém aberto) o item da lista a que ela pertence.
    const LISTA_DA_FICHA = {
        "programa.html": visao === "central" ? "central-programas.html" : "programas.html",
        "iniciativa.html": "iniciativas.html",
        "entrega.html": "entregas.html",
        "central-iniciativa.html": "central-iniciativas.html",
        "central-entrega.html": "central-entregas.html",
    };
    const atual = LISTA_DA_FICHA[paginaAtual()] ?? paginaAtual();
    const raiz = inicio(visao);

    const itens = menu
        .map((item) => {
            if (item.modulo) return modulo(item, atual);
            if (item.secao) return secaoDoMenu(item, atual);
            if (item.grupo !== undefined) return `<li class="side-nav-title">${item.grupo}</li>`;
            const ativo = item.href === atual ? " active" : "";
            return `
            <li class="side-nav-item">
                <a href="${url(item.href)}" class="side-nav-link${ativo}">
                    ${icone(item)}
                    <span class="menu-text">${item.rotulo}</span>
                </a>
            </li>`;
        })
        .join("");

    return `
<div class="sidenav-menu">
    <a href="${raiz}" class="logo">
        <span class="logo logo-light">
            <span class="logo-lg"><img src="${url("assets/img/logo-siplam-negativo.svg")}" alt="SIPLAM" /></span>
            <span class="logo-sm"><img src="${url("assets/img/logo-siplam-sm-negativo.svg")}" alt="SIPLAM" /></span>
        </span>
        <span class="logo logo-dark">
            <span class="logo-lg"><img src="${url("assets/img/logo-siplam.svg")}" alt="SIPLAM" /></span>
            <span class="logo-sm"><img src="${url("assets/img/logo-siplam-sm.svg")}" alt="SIPLAM" /></span>
        </span>
    </a>

    <button class="button-on-hover" type="button" aria-label="Fixar o menu">
        <span class="btn-on-hover-icon"></span>
    </button>

    <button class="button-close-offcanvas" type="button" aria-label="Fechar o menu">
        <i class="ti ti-x align-middle"></i>
    </button>

    <div class="scrollbar" data-simplebar>
        <div id="sidenav-menu">
            <ul class="side-nav">
                ${
                    emConstrucao()
                        ? `<li class="side-nav-title">Em construção</li>
                           <li class="px-3 py-2 fs-12 text-muted">As telas deste perfil ainda não foram construídas.</li>`
                        : `${visao === "central" ? "" : '<li class="side-nav-title">Meu órgão</li>'}
                           ${itens}`
                }
            </ul>
        </div>
    </div>
</div>`;
}

function rodape() {
    return `
<footer class="footer">
    <div class="container-fluid">
        <div class="row">
            <div class="col-md-6 text-center text-md-start">
                © <span data-current-year></span> <span class="fw-semibold">Estado de Goiás</span> · SIPLAM
            </div>
            <div class="col-md-6">
                <div class="text-md-end d-none d-md-block text-muted">
                    Protótipo de interface — dados de demonstração
                </div>
            </div>
        </div>
    </div>
</footer>`;
}

/** A tela em que um perfil entra. Sem tela própria, a home provisória. */
function telaInicialDoPerfil(id) {
    const perfil = PERFIL[id];
    if (!perfil || perfil.construcao) return url("em-construcao.html");
    return inicio(perfil.visao);
}

/**
 * Troca de perfil pelo menu do usuário, sem passar por outra tela.
 *
 * Escolher o perfil que já está ativo não faz nada; escolher outro grava a
 * sessão e leva à tela inicial dele — o menu e o que se pode fazer mudam com o perfil.
 */
function instalarTrocaDePerfil() {
    const atual = perfilDaSessao();

    document.querySelectorAll(".dropdown-menu [data-perfil]").forEach((botao) => {
        botao.addEventListener("click", () => {
            const id = botao.dataset.perfil;
            if (botao.disabled || id === atual) return;
            // O perfil é desta aba e aparece no endereço; as outras abas não mudam.
            definirPerfil(id);
            window.location.href = comPerfil(telaInicialDoPerfil(id), id);
        });
    });
}

/** Monta topbar, sidenav e rodapé nos pontos de ancoragem da página. */
/** O esqueleto da tela: título, faixa de filtros e linhas de tabela, em blocos que pulsam. */
const linhaEsqueleto = (w) => `<div class="d-flex gap-3 py-2 border-bottom"><span class="placeholder col-3"></span><span class="placeholder col-${w}"></span><span class="placeholder col-2 ms-auto"></span></div>`;
const ESQUELETO = `
<div id="esqueleto-tela" class="placeholder-glow" aria-hidden="true">
    <div class="d-flex align-items-center py-3 mb-2"><span class="placeholder col-3" style="height:14px"></span><span class="placeholder col-2 ms-auto" style="height:10px"></span></div>
    <div class="card"><div class="card-body">
        <div class="d-flex gap-3 mb-4"><span class="placeholder col-3" style="height:34px"></span><span class="placeholder col-3" style="height:34px"></span><span class="placeholder col-2 ms-auto" style="height:34px"></span></div>
        ${[6, 4, 5, 3, 6, 4, 5].map(linhaEsqueleto).join("")}
    </div></div>
</div>`;

export function montarShell() {
    // A tela se monta aos olhos de quem chega: os blocos sobem em sequência (`siplam.css`, "construindo").
    // A classe sai depois, para que filtros e redesenhos posteriores não animem de novo.
    // Antes, um instante de esqueleto: blocos cinza pulsando no lugar do conteúdo, como num carregamento.
    const conteudo = document.getElementById("conteudo");
    if (conteudo && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        document.body.classList.add("carregando");
        conteudo.insertAdjacentHTML("beforebegin", ESQUELETO);
        setTimeout(() => {
            document.getElementById("esqueleto-tela")?.remove();
            document.body.classList.remove("carregando");
            document.body.classList.add("construindo");
            setTimeout(() => document.body.classList.remove("construindo"), 1600);
        }, 450);
    }

    const estado = obterEstado();
    const visao = visaoAtual();

    const alvoTopbar = document.getElementById("shell-topbar");
    const alvoSidenav = document.getElementById("shell-sidenav");
    const alvoRodape = document.querySelector(".content-page");

    if (alvoTopbar) alvoTopbar.outerHTML = topbar(estado, visao);
    if (alvoSidenav) alvoSidenav.outerHTML = sidenav(visao);
    if (alvoRodape) alvoRodape.insertAdjacentHTML("beforeend", rodape());

    const ano = document.querySelector("[data-current-year]");
    if (ano) ano.textContent = new Date().getFullYear();

    sincronizarSetasDoMenu();
    instalarTrocaDePerfil();
    instalarTema();
    instalarTrocaDePlano(estado);
    instalarBusca(estado, visao);
    instalarNotificacoes(estado, visao, perfilDaSessao(), url);
    instalarAtena(estado);
    instalarChat(estado);
    // O aviso de uma ação que terminou na tela anterior (salvou e voltou, excluiu e voltou).
    mostrarAvisosPendentes();

    ligarCamposEstaticos();
    ligarCelulasLongas();
    return { estado, visao };
}

/** Cabeçalho de página: título, subtítulo e espaço para os filtros. */
/**
 * Páginas que não estão no menu: de onde vêm e como se chamam.
 *
 * O menu já diz o nome e o lugar de quase tudo. Aqui ficam só as telas que ele
 * não lista — as consultas transversais e as fichas de um registro.
 */
const TRILHAS = {
    "notificacoes.html": { rotulo: "Notificações" },
    "central-ipofs.html": { rotulo: "IPOFs" },
    "central-projetos.html": { rotulo: "Projetos GOMAP" },
    // Fichas de um registro. O rótulo aqui é só o que aparece quando a ficha
    // não diz de quem é — abertas de verdade, quem nomeia a trilha é o registro.
    "central-iniciativa.html": { rotulo: "Iniciativa" },
    "central-entrega.html": { rotulo: "Entrega" },
    "programa.html": { rotulo: "Programa" },
    "iniciativa.html": { rotulo: "Iniciativa" },
    "entrega.html": { rotulo: "Entrega" },
    "em-construcao.html": { rotulo: "Em construção" },
};

/** O menu da visão de quem está olhando. */
const menuAtual = () => telasDoMenu(visaoAtual() === "central" ? MENU_CENTRAL : MENU_SETORIAL);

/**
 * A trilha da página, de onde se está até a raiz da visão.
 *
 * Monta-se sozinha a partir do menu: cada tela sabe o seu nome e o seu lugar, e
 * não precisa repeti-los. `elos` acrescenta o que o menu não tem — o registro
 * aberto, ou o “Novo” de um formulário.
 *
 * O último elo nunca é link: é onde a pessoa está.
 */
export function trilha(elos = []) {
    const central = visaoAtual() === "central";
    const arquivo = paginaAtual();

    const telaDoMenu = menuAtual().find((i) => i.href === arquivo);

    // O módulo e o grupo não são páginas: entram na trilha como texto, sem link.
    // As telas soltas do menu — Home, Dashboard — não moram em módulo nenhum: a trilha é só o nome delas.
    const solta = central && telaDoMenu && !telaDoMenu.grupo;
    const caminho = solta
        ? []
        : central
          ? telaDoMenu
              ? [...(telaDoMenu.modulo ? [{ rotulo: telaDoMenu.modulo }] : []), { rotulo: telaDoMenu.grupo }]
              : [{ rotulo: "Planejamento" }]
          : [{ rotulo: "Programas", href: "programas.html" }];

    // A Iniciativa pertence à lista de Iniciativas: "Nova" e a ficha abertas por ela têm a trilha Iniciativas > Nova (ou
    // Editar), sem passar pelo Programa. Aberta pelos Programas (`de=programa`), a ficha mantém a trilha do Programa.
    if (arquivo === "iniciativa.html") {
        if (location.pathname.endsWith("/criar.html")) {
            // Pelo botão do Programa, a trilha segue a dele: Programas > Programa > Nova.
            if (!new URLSearchParams(location.search).get("programa")) caminho.splice(0, caminho.length, { rotulo: "Iniciativas", href: "iniciativas.html" });
        }
        else if (new URLSearchParams(location.search).get("de") !== "programa") caminho.splice(0, caminho.length);
    }

    const doMenu = telaDoMenu?.rotulo;
    const proprio = TRILHAS[arquivo]?.rotulo;

    for (const acima of TRILHAS[arquivo]?.acima ?? []) {
        const rotulo = menuAtual().find((i) => i.href === acima)?.rotulo ?? TRILHAS[acima]?.rotulo ?? "";
        if (rotulo && rotulo !== caminho[0]?.rotulo) caminho.push({ rotulo, href: acima });
    }

    // O nome de uma ficha é genérico — “Iniciativa” — e cede a vez ao registro
    // que a tela está mostrando. O nome de uma tela do menu nunca cede.
    if (doMenu && doMenu !== caminho[0]?.rotulo) caminho.push({ rotulo: doMenu, href: arquivo });
    else if (!doMenu && proprio && !elos.length) caminho.push({ rotulo: proprio, href: arquivo });

    caminho.push(...elos.map((e) => (typeof e === "string" ? { rotulo: e } : e)));

    return `
    <ol class="breadcrumb m-0 py-0">
        ${caminho
            .map((e, i) => {
                const ultimo = i === caminho.length - 1;
                const texto = esc(e.rotulo);
                if (ultimo) return `<li class="breadcrumb-item active">${texto}</li>`;
                return e.href
                    ? `<li class="breadcrumb-item"><a href="${url(e.href)}">${texto}</a></li>`
                    : `<li class="breadcrumb-item">${texto}</li>`;
            })
            .join("")}
    </ol>`;
}

/**
 * A barra de título, encostada no cabeçalho.
 *
 * Título à esquerda, trilha à direita. É o `page-title-head` do Inspinia, sem
 * margem própria — o tema já cuida do espaçamento, e acrescentar margem abre um
 * vão entre ela e o cabeçalho.
 */
/**
 * Padrão das telas de visualização e das fichas: o botão "Voltar" fica no TOPO, à direita, no grupo de botões da tela
 * (no cabeçalho do cartão ou da ficha), antes dos demais: secundário à esquerda, primário à direita (GESIS 5.4).
 * Leva à tela de onde a pessoa veio (lista, programa, painel); aberta direto pelo endereço, sem tela anterior do
 * sistema, vai para `listagem`. É secundário (contorno); passe `{ primario: true }` quando for a única ação da tela.
 */
export function botaoVoltar(listagem, { primario = false } = {}) {
    const classe = primario ? "btn-primary" : "btn-outline-primary";
    return `<button type="button" class="btn ${classe}" data-voltar-pagina="${listagem}">Voltar</button>`;
}

document.addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-voltar-pagina]");
    if (!b) return;
    const veioDoSistema = document.referrer && new URL(document.referrer).origin === window.location.origin && window.history.length > 1;
    if (veioDoSistema) window.history.back();
    else window.location.href = b.dataset.voltarPagina;
});

export function barraTitulo(titulo, elos = []) {
    return `
<div class="page-title-head d-flex align-items-center">
    <div class="flex-grow-1">
        <h4 class="page-main-title m-0">${titulo}</h4>
    </div>
    <div class="text-end">${trilha(elos)}</div>
</div>`;
}

/**
 * O cabeçalho de uma tela de listagem ou painel.
 *
 * O título sobe para a barra, junto da trilha; embaixo ficam a explicação e os
 * filtros. Antes o título vinha aqui e a trilha não existia.
 */
/**
 * Cabeçalho da página com subtítulo e ações. Filtros NÃO moram aqui: toda lista usa a barra de `filtros.js`, com
 * botões Limpar e Filtrar (um padrão só). Este cabeçalho é só para ações da tela, chips e seletores de visão.
 */
export function cabecalhoPagina(titulo, subtitulo, acoes = "", elos = []) {
    return `
${barraTitulo(titulo, elos)}
<div class="d-flex flex-wrap align-items-end justify-content-between gap-3 my-3">
    <p class="text-muted mb-0 fs-13">${subtitulo}</p>
    <div class="barra-filtros">${acoes}</div>
</div>`;
}

/**
 * GESIS Padrões UX 2.1: o logout é obrigatório no cabeçalho e sempre vem com um modal de confirmação.
 * Um clique só no "Sair" não leva mais ao login sem perguntar.
 */
document.addEventListener("click", async (e) => {
    const link = e.target.closest?.("#sair-sistema");
    if (!link) return;
    e.preventDefault();
    const sair = await confirmarAcao({ titulo: "Sair do sistema?", texto: "Você voltará para a tela de acesso.", confirmar: "Sair", cancelar: "Cancelar" });
    if (sair) window.location.href = link.href;
});
