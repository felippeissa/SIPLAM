/**
 * Preenche as Entregas de exemplo por inteiro, para o cliente ler o protótipo como um plano de verdade: categoria e
 * os campos dela, descrição, comprovação, unidades de medida com metas, comportamento, território, subentregas nas
 * obras, cesta nos serviços contínuos, marcos quando não há orçamento e a Ação orçamentária quando há uma livre.
 *
 * Dados de demonstração. Roda uma vez e só completa o que está vazio — o que foi digitado permanece.
 */
import { ACOES } from "./seed.js";
import { CATEGORIAS_ENTREGA, regiaoDoMunicipio, ESTAGIOS_OBRA } from "./categorias-entrega.js";

/* [trecho do nome, categoria, unidade com meta, unidade de acompanhamento, metas dos 4 anos] */
const PERFIS = [
    [/restaurantes comunit/i, "05", "um-unidade", "um-refeicoes", [6, 8, 10, 12]],
    [/refei[çc][õo]es servidas/i, "04", "um-refeicoes", "um-pessoas", [1200000, 1500000, 1800000, 2100000]],
    [/capacitad|qualificad/i, "04", "um-capacitados", "um-municipios", [120, 160, 200, 240]],
    [/cart[ãa]o alimenta|fam[íi]lias benefici/i, "01", "um-familias", "um-pessoas", [90000, 100000, 110000, 120000]],
    [/integra[çc][ãa]o do cadastro/i, "06", "um-marcos", "um-familias", [30, 70, 100, 100]],
    [/alimentos adquiridos/i, "08", "um-toneladas", "um-familias", [1800, 2200, 2600, 3000]],
    [/cadeia curta|visita[çc][ãa]o/i, "10", "um-municipios", "um-familias", [30, 55, 80, 100]],
    [/centros-dia|hospitais regionais|obras de hospitais/i, "02", "um-obras", "um-vagas", [1, 1, 1, 1]],
    [/pessoas idosas|atendidas em cuidado/i, "04", "um-pessoas", "um-vagas", [600, 900, 1200, 1500]],
    [/jovens/i, "07", "um-jovens", "um-capacitados", [800, 1200, 1600, 2000]],
    [/leitos de uti/i, "12", "um-leitos", "um-unidade", [40, 60, 80, 100]],
    [/creche/i, "09", "um-vagas", "um-municipios", [2000, 3500, 5000, 6500]],
    [/aten[çc][ãa]o especializada/i, "04", "um-pessoas", "um-leitos", [15000, 18000, 21000, 24000]],
    [/agricultura familiar/i, "08", "um-familias", "um-toneladas", [1500, 2000, 2500, 3000]],
    [/esgotamento|moradia|habitacional/i, "09", "um-familias", "um-municipios", [4000, 6000, 8000, 10000]],
    [/malha vi[áa]ria|trafegabilidade|mobilidade/i, "03", "um-km", "um-municipios", [1, 1, 1, 1]],
    [/homic[íi]dio|mortalidade|prote[çc][ãa]o|socioeducativo|justi[çc]a/i, "05", "um-unidade", "um-pessoas", [20, 24, 28, 32]],
    [/digital|sistemas/i, "06", "um-marcos", "um-pessoas", [25, 50, 75, 100]],
    [/compliance|gest[ãa]o ambiental|matriz energ/i, "11", "um-marcos", "um-municipios", [25, 50, 75, 100]],
];
const PADRAO = ["04", "um-pessoas", "um-municipios", [500, 800, 1100, 1400]];

/* valores de exemplo para os campos próprios de cada categoria (os de lista usam a primeira opção) */
const TEXTOS = {
    normaLegal: "Lei Estadual nº 21.145/2021",
    publicoAlvo: "Famílias em situação de vulnerabilidade inscritas no CadÚnico",
    criteriosElegibilidade: "Renda per capita de até meio salário mínimo e cadastro atualizado",
    valorUnitario: "300",
    descricaoServico: "Atendimento regular ao público-alvo, com registro individual de cada atendimento",
    canalPrestador: "Rede estadual e municípios parceiros",
    publicoUsuario: "População dos municípios atendidos, com prioridade para os de maior vulnerabilidade",
    fonteRegistro: "Sistema de acompanhamento do órgão e processo SEI",
    tipoEstrutura: "Unidade operacional de atendimento",
    capacidadeBase: "Rede instalada com equipe, instalações e insumos para operação contínua",
    nomeSistema: "Plataforma Integra Goiás",
    dorPublica: "Informações dispersas obrigam o cidadão a repetir o cadastro em cada serviço",
    normaInstrumento: "Edital anual publicado no Diário Oficial do Estado",
    setorAlvo: "Juventude e primeiro emprego",
    perfilProponente: "Empresas e entidades com regularidade fiscal e vagas de aprendizagem",
    normaPrograma: "Programa Estadual de Fomento à Agricultura Familiar",
    publicoProdutivo: "Agricultores familiares e suas associações",
    criteriosProdutivos: "CAF ativo, área de até 4 módulos fiscais e chamamento público",
    especificacaoBem: "Kit de insumos, sementes e equipamentos de beneficiamento",
    custoUnitario: "4500",
    normaPactuacao: "Resolução da comissão intergestores e lei estadual de cofinanciamento",
    finalidadeAplicacao: "Custeio de equipes e ampliação da oferta municipal",
    instrumentoJuridico: "Termo de Colaboração nº 012/2027",
    problemaRegulatorio: "Falta de norma e de metodologia única para orientar a atuação dos órgãos",
    especificacaoEquipamento: "Leitos de UTI completos, com monitores e ventiladores",
    custoUnitarioBem: "180000",
};

const MUNICIPIOS_DAS_OBRAS = ["Goiânia", "Luziânia", "Rio Verde", "Anápolis"];
const REGIOES_EXEMPLO = ["Metropolitana de Goiânia", "Entorno do DF", "Nordeste Goiano"];
const vazio = (v) => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);

/** Sem `apenas`, roda uma vez sobre todas; com `apenas`, completa só as Entregas passadas. */
export function garantirEntregasCompletas(base, apenas) {
    if (!apenas && base.entregasCompletas === 1) return;
    if (!apenas) base.entregasCompletas = 1;
    base.vinculosAcao ??= [];

    for (const e of apenas ?? base.entregas ?? []) {
        const ini = (base.iniciativas ?? []).find((i) => i.id === e.iniciativaId);
        const nome = e.nome ?? "";
        const anos = Object.keys(e.metas ?? {});
        const perfil = PERFIS.find(([re]) => re.test(nome));
        const [catPerfil, unidade, apoio, valores] = perfil ? perfil.slice(1) : PADRAO;
        e.categoria ||= catPerfil;
        const cat = CATEGORIAS_ENTREGA.find((c) => c.id === e.categoria);

        if (vazio(e.descricao)) e.descricao = `${nome}: ${cat.conceito.charAt(0).toLowerCase()}${cat.conceito.slice(1)}`;
        if (vazio(e.metodoComprovacao)) e.metodoComprovacao = "Relatório anual do órgão, com registro no sistema de acompanhamento e processo SEI";

        e.atributos ??= {};
        for (const c of cat.campos) if (vazio(e.atributos[c.id])) e.atributos[c.id] = c.opcoes ? c.opcoes[0] : (TEXTOS[c.id] ?? "A definir pelo órgão");

        // Obras e trechos são pacotes: cada um é uma subentrega, e as metas saem da soma delas.
        if (cat.obra) {
            e.possuiSubentregas = true;
            if (vazio(e.subentregas)) {
                e.subentregas = anos.slice(0, 3).map((ano, i) => ({
                    nome: cat.id === "03" ? `Trecho ${i + 1} – acesso a ${MUNICIPIOS_DAS_OBRAS[i]}` : `Obra ${i + 1} – ${MUNICIPIOS_DAS_OBRAS[i]}`,
                    municipio: MUNICIPIOS_DAS_OBRAS[i],
                    ano,
                    meta: [60, 40, 50][i],
                    execucao: [100, 45, 0][i],
                    estagio: ESTAGIOS_OBRA[[4, 3, 1][i]],
                    valor: [4200000, 3100000, 3300000][i],
                    gomap: `GM-${1100 + i}`,
                }));
            }
        } else e.possuiSubentregas ??= false;

        const primaria = cat.obra
            ? Object.fromEntries(anos.map((a) => [a, e.subentregas.filter((s) => String(s.ano) === a).length]))
            : Object.fromEntries(anos.map((a, i) => [a, e.metas[a] ?? valores[Math.min(i, valores.length - 1)]]));
        e.metas = primaria;
        if (vazio(e.unidades)) {
            e.unidades = [
                { id: unidade, meta: true, metas: { ...primaria } },
                { id: apoio, meta: false, metas: {} },
            ];
        }
        const principal = e.unidades.find((u) => u.meta);
        e.unidadeMedida = (base.unidadesMedida ?? []).find((u) => u.id === principal?.id)?.nome ?? e.unidadeMedida;

        e.comportamento ||= e.comportamentoSugerido || (/um-(marcos)/.test(unidade) ? "percentual" : /um-(unidade|obras|km|leitos)/.test(unidade) ? "acumulativa" : "fluxo");
        e.comportamentoValidado = true;

        const t = e.territorio ?? { tipo: null, regioes: [] };
        if (cat.obra) {
            const municipios = [...new Set(e.subentregas.map((s) => s.municipio).filter(Boolean))];
            e.territorio = { tipo: "municipal", municipios, regioes: [...new Set(municipios.map(regiaoDoMunicipio).filter(Boolean))] };
        } else if (!t.tipo || (t.tipo !== "estadual" && vazio(t.regioes))) {
            e.territorio = cat.escopos[0] === "estadual" ? { tipo: "estadual", regioes: [], municipios: [] } : cat.escopos.includes("regional") ? { tipo: "regional", regioes: REGIOES_EXEMPLO, municipios: [] } : { tipo: "municipal", municipios: ["Goiânia", "Anápolis"], regioes: ["Metropolitana de Goiânia", "Centro Goiano"] };
        }

        if (cat.cesta === "habilitavel") e.usaCesta = true;
        if (cat.cesta !== "nao" && vazio(e.cesta)) {
            e.cesta = [
                { nome: "Atendimentos realizados", tipo: "Medida absoluta", unidade: "nº", agregacao: "Soma" },
                { nome: "Índice de satisfação do usuário", tipo: "Indicador / SLA", unidade: "%", agregacao: "Média simples" },
            ];
        }

        if (vazio(e.gomap) || e.gomap === "depois") e.gomap = "nao";

        // Orçamento: uma Ação livre do próprio órgão; sem ela (cada Ação serve a uma só Entrega), marcos quando for o caso.
        const temAcao = base.vinculosAcao.some((v) => v.entregaId === e.id);
        if (e.exigeOrcamento !== false && !temAcao) {
            const livre = ACOES.find((a) => !a.reservada && a.orgao === ini?.orgao && !base.vinculosAcao.some((v) => v.acaoId === a.id));
            if (livre) base.vinculosAcao.push({ id: `va-ex-${e.id}`, entregaId: e.id, acaoId: livre.id });
            else if (cat.id === "11" || cat.id === "06") e.exigeOrcamento = false;
        }
        if (e.exigeOrcamento === false && vazio(e.marcos)) {
            e.marcos = [
                { nome: "Diagnóstico e planejamento", peso: 30 },
                { nome: "Execução e validação", peso: 40 },
                { nome: "Entrega em produção", peso: 30 },
            ];
        }
        e.exigeOrcamento ??= true;
    }
}
