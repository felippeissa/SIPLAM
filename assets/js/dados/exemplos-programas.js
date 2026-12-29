/**
 * Conteúdo de exemplo para os Programas que não tinham nenhuma Iniciativa, com o status de cada um coerente com o que
 * ele tem: só fica sem Iniciativa o que ainda está "Em estruturação".
 *
 * Dados de demonstração. Roda uma vez e não mexe em Programa que já ganhou Iniciativa.
 */
import { garantirEntregasCompletas } from "./entregas-completas.js";
import { PROGRAMA_1044, INICIATIVAS_1044, idDaAcao1044 } from "./ppa-igualdade.js";

const SEDS = "Secretaria de Desenvolvimento Social";

/* [programa, órgão (vazio = o coordenador), Iniciativa, Entrega, status] */
const INICIATIVAS = [
    ["pg-cidades", "", "Saneamento nos municípios de maior risco", "Sistemas de esgotamento sanitário implantados", "validada"],
    ["pg-regional", "", "Arranjos produtivos nas regiões menos desenvolvidas", "Municípios atendidos por arranjos produtivos", "em_analise"],
    ["pg-seguranca", "", "Videomonitoramento integrado nas cidades-polo", "Sistemas de videomonitoramento em operação", "validada"],
    ["pg-cultura", "", "Restauração do patrimônio histórico goiano", "Bens culturais com proteção e restauro", "validada"],
    ["pg-rotas", "", "Recuperação das rotas de escoamento da safra", "Malha viária recuperada", "enviada"],
    ["pg-energia", "", "Ampliação da oferta de energia renovável", "Estudos da matriz energética publicados", "em_preenchimento"],
    ["pg-recursos-naturais", "", "Recuperação de nascentes e matas ciliares", "Municípios com gestão ambiental implantada", "em_analise"],
    ["pg-agro", "", "Assistência técnica ao pequeno produtor", "Famílias da agricultura familiar atendidas", "enviada"],
    ["pg-turismo", "", "Estruturação dos destinos turísticos goianos", "Municípios turísticos qualificados", "em_preenchimento"],
    ["pg-moradia", SEDS, "Moradia digna para famílias vulneráveis", "Famílias com moradia habitacional entregue", "enviada"],
    ["pg-socioeducativo", SEDS, "Reinserção de jovens do sistema socioeducativo", "Jovens atendidos no socioeducativo", "validada"],
    ["pg-justica", "", "Modernização do atendimento ao cidadão na segurança", "Sistemas de atendimento digitalizados", "em_preenchimento"],
    ["pg-transito", "", "Educação e fiscalização para o trânsito seguro", "Municípios com ações de redução da mortalidade", "validada"],
    ["pg-esporte", "", "Esporte nos bairros e escolas", "Jovens atendidos em núcleos esportivos", "em_analise"],
    ["pg-gestao", "", "Gestão por resultados no Executivo", "Sistemas de gestão implantados", "enviada"],
    ["pg-compliance", "", "Programa de integridade nos órgãos estaduais", "Órgãos com programa de compliance implantado", "validada"],
    ["pg-servidor", "", "Capacitação e valorização do servidor", "Servidores capacitados", "em_preenchimento"],
];

const STATUS = {
    "pg-juventude": "disponivel",
    "pg-mobilidade": "disponivel",
    "pg-educacao": "em_estruturacao",
    "pg-digital": "em_estruturacao",
    "pg-justica": "pronto",
    "pg-seguranca": "vigente",
    "pg-cultura": "encerrado",
};

const ANOS_DO_EXEMPLO = ["2028", "2029", "2030", "2031"];

/** Cria as Iniciativas, cada uma com a sua Entrega completa. */
function incluir(base, lista) {
    const novas = [];
    for (const { id, programa, orgao, nome, entrega, status } of lista) {
        if (base.iniciativas.some((i) => i.id === `ini-ex-${id}`)) continue;
        base.iniciativas.push({
            id: `ini-ex-${id}`,
            programaId: programa.id,
            orgao,
            nome,
            descricao: `${nome}, como contribuição ao Programa ${programa.nome}.`,
            resultadoEsperado: `${entrega} até ${ANOS_DO_EXEMPLO.at(-1)}.`,
            status,
            versao: 1,
            atualizadoEm: "04/08/2026",
            causas: [],
            indicadores: [],
            marcadorIds: [],
        });
        novas.push({
            id: `ent-ex-${id}`,
            iniciativaId: `ini-ex-${id}`,
            nome: entrega,
            status,
            versao: 1,
            atualizadoEm: "04/08/2026",
            metas: Object.fromEntries(ANOS_DO_EXEMPLO.map((a) => [a, undefined])),
        });
    }
    base.entregas.push(...novas);
    garantirEntregasCompletas(base, novas);
}

export function preencherProgramasDeExemplo(base) {
    // Antes dos outros: as Entregas do 1044 já têm Ação própria.
    preencherIgualdade(base);
    preencherVazios(base);
}

/** O Somos Todos Iguais com o conteúdo do PL, no lugar do que era inventado. */
function preencherIgualdade(base) {
    if (base.igualdadeReal) return;
    const programa = (base.programas ?? []).find((p) => p.id === "pg-igualdade");
    if (!programa) return;
    base.igualdadeReal = true;
    Object.assign(programa, PROGRAMA_1044);

    const antigas = new Set(base.iniciativas.filter((i) => i.programaId === programa.id && i.id.startsWith("ini-ex-")).map((i) => i.id));
    const entregasAntigas = new Set(base.entregas.filter((e) => antigas.has(e.iniciativaId)).map((e) => e.id));
    base.iniciativas = base.iniciativas.filter((i) => !antigas.has(i.id));
    base.entregas = base.entregas.filter((e) => !entregasAntigas.has(e.id));
    base.vinculosAcao = (base.vinculosAcao ?? []).filter((v) => !entregasAntigas.has(v.entregaId));

    const novas = [];
    const metas = [];
    INICIATIVAS_1044.forEach(({ orgao, nome, descricao, status, causas, produtos }, n) => {
        const iniciativaId = `ini-1044-${n + 1}`;
        base.iniciativas.push({
            id: iniciativaId,
            programaId: programa.id,
            orgao,
            nome,
            descricao,
            resultadoEsperado: PROGRAMA_1044.resultadoEsperado,
            status,
            versao: 1,
            atualizadoEm: "04/08/2026",
            causas,
            indicadores: [],
            marcadorIds: [],
        });
        for (const [codigo, produto, unidade, categoria, total] of produtos) {
            const id = `ent-1044-${codigo}`;
            const parte = Math.floor(total / ANOS_DO_EXEMPLO.length);
            const porAno = Object.fromEntries(ANOS_DO_EXEMPLO.map((a, k) => [a, parte + (k < total % ANOS_DO_EXEMPLO.length ? 1 : 0)]));
            novas.push({ id, iniciativaId, nome: produto, categoria, status, versao: 1, atualizadoEm: "04/08/2026", metas: porAno, unidades: [{ id: unidade, meta: true, metas: { ...porAno } }] });
            base.vinculosAcao.push({ id: `va-1044-${codigo}`, entregaId: id, acaoId: idDaAcao1044(codigo) });
            metas.push([id, porAno]);
        }
    });
    base.entregas.push(...novas);
    garantirEntregasCompletas(base, novas);
    // O completamento recalcula a meta das categorias de obra; aqui vale a do PL.
    for (const [id, porAno] of metas) base.entregas.find((e) => e.id === id).metas = porAno;
}

function preencherVazios(base) {
    if (base.programasPreenchidos) return;
    base.programasPreenchidos = true;

    for (const p of base.programas ?? []) if (STATUS[p.id]) p.disponibilizacao = STATUS[p.id];

    const lista = INICIATIVAS.flatMap(([programaId, orgao, nome, entrega, status]) => {
        const programa = (base.programas ?? []).find((p) => p.id === programaId);
        if (!programa || base.iniciativas.some((i) => i.programaId === programaId)) return [];
        return [{ id: programaId, programa, orgao: orgao || programa.orgaoCoordenador, nome, entrega, status }];
    });
    incluir(base, lista);
}
