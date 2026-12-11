/**
 * Listagem dos Cadastros Estratégicos.
 *
 * Só lista e leva às telas de criar e editar — o formulário mora em
 * `<cadastro>/criar.html` e `<cadastro>/editar.html`, montado por
 * `form-pagina.js` a partir desta mesma configuração.
 *
 * A configuração é única de propósito: listagem e formulário discordarem sobre
 * o que o cadastro tem é o tipo de erro que só aparece em produção.
 */
import { obterEstado, ppaCorrente, updItem } from "./dados/store.js";
import { montarShell, barraTitulo, somenteLeitura, url } from "./shell.js";
import { esc, criarPaginacao, acoesDaLinha } from "./ui.js";
import { confirmarAcao } from "./confirmar.js";
import { avisar } from "./toast.js";
import { criarFiltros, opcoesDe } from "./filtros.js";

export function montarLista(cfg) {
    const { estado } = montarShell();
    const leitura = somenteLeitura() || cfg.somenteAdminCentral === true;
    // Um PPA por vez: a listagem mostra só o que pertence ao plano escolhido no
    // cabeçalho. Registro sem `ppaId` é anterior ao vínculo — aparece sempre,
    // senão sumiria sem que ninguém pudesse alcançá-lo.
    const plano = ppaCorrente(estado);
    const doPlano = (i) => !i.ppaId || !plano || i.ppaId === plano.id;

    // `visivel`: o que cada pessoa enxerga (os marcadores, por exemplo, são dela ou do perfil dela).
    const itens = () => (estado[cfg.colecao] ?? []).filter(doPlano).filter((i) => !cfg.visivel || cfg.visivel(i, estado));
    const opcoesPai = () => (cfg.pai ? (estado[cfg.pai.colecao] ?? []).filter(doPlano) : []);

    const nomeDoPai = (item) => {
        if (!cfg.pai) return "";
        return opcoesPai().find((p) => p.id === item[cfg.pai.campo])?.nome ?? "—";
    };

    // Um cadastro pode mostrar mais de um vínculo na tabela. `coluna` no
    // singular continua valendo para quem tem só um.
    const extras = cfg.extra?.colunas ?? (cfg.extra?.coluna ? [cfg.extra.coluna] : []);

    /**
     * Os filtros espelham as colunas da tabela. Cada cadastro declara de onde
     * vem o valor de cada uma; o tipo diz quem guarda o vínculo:
     *
     *   vinculo — o próprio registro aponta (`item[campo]`, um id ou vários);
     *   inverso — quem aponta é o outro lado (o objetivo é que guarda o eixo);
     *   texto   — o valor está no próprio registro, como unidade ou situação.
     */
    function campoDeFiltro(f) {
        const registros = () => (estado[f.colecao] ?? []).filter(doPlano);

        if (f.tipo === "texto") {
            return {
                id: f.id,
                rotulo: f.rotulo,
                // `f.opcoes` fixa a lista quando ela vem do próprio cadastro (como as dimensões); sem ela, vêm dos registros.
                opcoes: f.opcoes ?? (() => opcoesDe(itens(), (i) => i[f.campo])),
                valorDe: (i) => [i[f.campo]].flat().filter(Boolean).map(String),
            };
        }

        const opcoes = () =>
            registros()
                .map((r) => ({ valor: r.id, rotulo: r.nome }))
                .sort((a, b) => a.rotulo.localeCompare(b.rotulo, "pt-BR"));

        if (f.tipo === "inverso") {
            // Quem guarda o vínculo é o outro lado, e ele pode guardá-lo num
            // campo só ou numa lista.
            const aponta = (r, id) => {
                const v = r[f.campo];
                return Array.isArray(v) ? v.includes(id) : v === id;
            };
            return {
                id: f.id,
                rotulo: f.rotulo,
                opcoes,
                valorDe: (i) => registros().filter((r) => aponta(r, i.id)).map((r) => r.id),
            };
        }

        return {
            id: f.id,
            rotulo: f.rotulo,
            opcoes,
            valorDe: (i) => [i[f.campo]].flat().filter(Boolean),
        };
    }

    // A tabela mostra uma página por vez; filtro e paginação se refazem juntos.
    const refazer = () => {
        document.getElementById("corpo-lista").innerHTML = linhas();
        paginacao.atualizar();
        atualizarLote();
    };
    const paginacao = criarPaginacao(refazer);

    const filtros = criarFiltros({
        paginacao,
        livre: {
            rotulo: cfg.singular,
            // O campo livre varre todo texto do registro: procurar pela
            // evidência e não achar a subcausa seria procurar às cegas.
            texto: (i) =>
                Object.entries(i)
                    .filter(([chave, v]) => typeof v === "string" && chave !== "id" && chave !== "ppaId")
                    .map(([, v]) => v)
                    .join(" ") + (cfg.codigo ? ` ${cfg.codigo(i, estado)}` : ""),
        },
        campos: (cfg.filtros ?? []).map(campoDeFiltro),
        exportar: cfg.colecao,
        // A ação da tela vive no cabeçalho do card, como no Inspinia. Sem o
        // nível acima não há o que vincular: o botão fica visível e desabilitado,
        // porque esconder deixaria a pessoa procurando uma ação que existe.
        acao: () =>
            leitura
                ? `<span class="fs-12 text-muted">${esc(cfg.avisoLeitura ?? "Perfil sem edição neste cadastro.")}</span>`
                : `${loteHtml()}<a href="${criar}" class="btn btn-primary ${semPai() ? "disabled" : ""}">
                    ${esc(cfg.novoRotulo)}
                </a>`,
    });

    // Sem o nível acima não há o que vincular.
    const semPai = () => cfg.pai && !cfg.pai.opcional && opcoesPai().length === 0;

    const criar = url(`${cfg.pasta}/criar.html`);
    const editar = (id) => url(`${cfg.pasta}/editar.html?id=${encodeURIComponent(id)}`);

    const soVer = (i) => leitura || !!cfg.leituraDoItem?.(i, estado);
    const ver = (id) => `${editar(id)}&ver=1`;
    // Inativar direto da lista só existe onde o registro tem situação (o Indicador).
    const temSituacao = (cfg.filtros ?? []).some((f) => f.campo === "situacao");
    const acoes = (i) => {
        const inativo = i.situacao === "Inativo";
        const bloqueio = (rotulo, icone) => ({ icone, rotulo, bloqueada: `${rotulo}: sem permissão para alterar este registro` });
        return acoesDaLinha(
            [
                soVer(i) ? bloqueio("Editar", "ti-pencil") : { icone: "ti-pencil", rotulo: "Editar", link: editar(i.id) },
                { icone: "ti-eye", rotulo: "Visualizar", link: ver(i.id) },
                ...(temSituacao
                    ? [soVer(i)
                          ? bloqueio(inativo ? "Reativar" : "Inativar", inativo ? "ti-player-play" : "ti-ban")
                          : { icone: inativo ? "ti-player-play" : "ti-ban", rotulo: inativo ? "Reativar" : "Inativar", classe: inativo ? "" : "text-danger", dados: `data-situacao-item="${esc(i.id)}"` }]
                    : []),
            ],
            i.nome
        );
    };

    /**
     * Alteração em lote (`cfg.emLote.acoes`): uma caixa no começo de cada linha e, com alguma marcada, um botão ao lado
     * de "Novo…" com as ações. Só se marca o que a pessoa pode editar. A seleção sobrevive a filtro e paginação.
     */
    const lote = !leitura && cfg.emLote?.acoes?.length ? cfg.emLote.acoes : null;
    const selecionados = new Set();
    const loteHtml = () =>
        lote
            ? `<div class="dropdown d-none" id="lote-acoes">
                <button type="button" class="btn btn-outline-primary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                    Alterar selecionados (<span id="lote-qtd">0</span>)</button>
                <ul class="dropdown-menu dropdown-menu-end">
                    ${lote.map((a, n) => `<li><button type="button" class="dropdown-item" data-lote="${n}">${esc(a.rotulo)}</button></li>`).join("")}
                </ul>
            </div>`
            : "";
    const marcaveis = () => itens().filter((i) => filtros.passa(i) && !soVer(i));
    function atualizarLote() {
        if (!lote) return;
        // O que saiu da lista (excluído) sai da seleção.
        for (const id of [...selecionados]) if (!itens().some((i) => i.id === id)) selecionados.delete(id);
        document.getElementById("lote-acoes")?.classList.toggle("d-none", selecionados.size === 0);
        const qtd = document.getElementById("lote-qtd");
        if (qtd) qtd.textContent = selecionados.size;
        const todos = document.getElementById("lote-todos");
        if (todos) {
            const visiveis = marcaveis();
            const marcados = visiveis.filter((i) => selecionados.has(i.id)).length;
            todos.checked = visiveis.length > 0 && marcados === visiveis.length;
            todos.indeterminate = marcados > 0 && marcados < visiveis.length;
        }
    }

    /** Corpo da tabela — é só ele que se refaz quando um filtro muda. */
    function linhas() {
        const lista = itens().filter((i) => filtros.passa(i));

        const colunas = (lote ? 1 : 0) + 2 + (cfg.semDescricao ? 0 : 1) + (cfg.pai ? 1 : 0) + extras.length;

        if (lista.length === 0) {
            return `<tr><td colspan="${colunas}" class="text-center text-muted py-4 fs-12">
                ${itens().length === 0 ? `Nenhum registro. Comece por “${esc(cfg.novoRotulo)}”.` : "Nenhum registro corresponde ao filtro."}
            </td></tr>`;
        }

        return paginacao
            .fatia(lista)
            .map(
                (i) => `
            <tr>
                ${
                    lote
                        ? `<td style="width:2.5rem"><input class="form-check-input" type="checkbox" data-sel="${esc(i.id)}" aria-label="Selecionar ${esc(i.nome)}"
                            ${selecionados.has(i.id) ? "checked" : ""} ${soVer(i) ? 'disabled title="Sem permissão para alterar este registro"' : ""} /></td>`
                        : ""
                }
                <td class="fw-medium">${cfg.codigo ? `<span class="codigo text-muted">${esc(cfg.codigo(i, estado))} - </span>` : ""}<a href="${ver(i.id)}">${cfg.nomeHtml ? cfg.nomeHtml(i, estado) : esc(i.nome)}</a></td>
                ${cfg.pai ? `<td class="fs-13 text-muted">${esc(nomeDoPai(i))}</td>` : ""}
                ${extras.map((c) => `<td class="fs-13 text-muted">${c.valor(i, estado)}</td>`).join("")}
                ${cfg.semDescricao ? "" : `<td class="fs-13 text-muted">${esc(i.descricao || "—")}</td>`}
                <td class="text-end coluna-acoes">
                    ${acoes(i)}
                </td>
            </tr>`
            )
            .join("");
    }

    function render() {
        document.getElementById("conteudo").innerHTML = `
        ${barraTitulo(esc(cfg.titulo))}

        ${
            semPai()
                ? `<div class="alert alert-warning py-2 px-3 fs-13">
                Cadastre ao menos ${esc(cfg.pai.artigo)}
                <a href="${url(cfg.pai.href)}" class="fw-semibold">${esc(cfg.pai.rotulo)}</a>
                antes de usar “${esc(cfg.novoRotulo)}”.
            </div>`
                : ""
        }

        <div class="card">
            ${filtros.html()}
            <div class="table-responsive">
                <table class="table table-hover mb-0">
                    <thead>
                        <tr>
                            ${lote ? '<th style="width:2.5rem"><input class="form-check-input" type="checkbox" id="lote-todos" aria-label="Selecionar todos os da lista" /></th>' : ""}
                            <th style="width:22rem">${esc(cfg.singular)}</th>
                            ${cfg.pai ? `<th style="width:18rem">${esc(cfg.pai.rotulo)}</th>` : ""}
                            ${extras.map((c) => `<th style="width:12rem">${esc(c.rotulo)}</th>`).join("")}
                            ${cfg.semDescricao ? "" : "<th>Descrição</th>"}
                            <th class="text-end coluna-acoes" style="width:7rem">Ações</th>
                        </tr>
                    </thead>
                    <tbody id="corpo-lista">${linhas()}</tbody>
                </table>
            </div>
            ${paginacao.html()}
        </div>`;

        paginacao.ligar();
        document.getElementById("conteudo").addEventListener("click", async (e) => {
            const b = e.target.closest("[data-situacao-item]");
            if (!b) return;
            const item = itens().find((x) => x.id === b.dataset.situacaoItem);
            if (!item) return;
            const nova = item.situacao === "Inativo" ? "Ativo" : "Inativo";
            const verbo = nova === "Inativo" ? "Inativar" : "Reativar";
            if (!(await confirmarAcao({ titulo: `${verbo} ${cfg.singular.toLowerCase()}?`, texto: item.nome, confirmar: verbo, cancelar: "Cancelar" }))) return;
            updItem(cfg.colecao, item.id, { ...item, situacao: nova });
            refazer();
            avisar(`${cfg.singular} ${nova === "Inativo" ? "inativado" : "reativado"} com sucesso.`);
        });
        if (lote) {
            const conteudo = document.getElementById("conteudo");
            conteudo.addEventListener("change", (e) => {
                const caixa = e.target.closest("[data-sel]");
                if (caixa) {
                    caixa.checked ? selecionados.add(caixa.dataset.sel) : selecionados.delete(caixa.dataset.sel);
                    atualizarLote();
                } else if (e.target.id === "lote-todos") {
                    // "Todos" vale para a lista filtrada inteira, não só para a página.
                    for (const i of marcaveis()) e.target.checked ? selecionados.add(i.id) : selecionados.delete(i.id);
                    refazer();
                }
            });
            conteudo.addEventListener("click", (e) => {
                const botao = e.target.closest("[data-lote]");
                if (!botao) return;
                lote[Number(botao.dataset.lote)].abrir([...selecionados], () => {
                    selecionados.clear();
                    refazer();
                });
            });
        }
        filtros.ligar(() => {
            paginacao.inicio();
            refazer();
        });
    }

    render();
}
