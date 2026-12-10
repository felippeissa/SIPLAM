/**
 * Repovoamento dos dados de exemplo (09/12/2026): as Entregas do plano como se a equipe as tivesse preenchido de
 * verdade — descrição própria, forma de comprovação, metas que crescem na direção certa e vínculo orçamentário.
 * Antes eram textos genéricos e séries soltas ("8, 55, 14, 18"). Dados de demonstração; não são estatística oficial.
 *
 * Roda uma vez por estado salvo (`repovoamento`). Substitui só as Entregas do exemplo (ent-1 a ent-15).
 */
import { ESTAGIOS_OBRA } from "./categorias-entrega.js";

// [descrição, método de comprovação, metas 2028–2031]
const ENTREGAS = {
    "ent-1": ["Restaurantes comunitários inaugurados e servindo refeições a preço social em bairros de maior vulnerabilidade alimentar.", "Ato de inauguração e relatório mensal de refeições servidas, registrado no sistema de acompanhamento", [6, 8, 10, 12]],
    "ent-2": ["Refeições servidas na rede pública estadual de alimentação, somando restaurantes e cozinhas comunitárias.", "Relatório mensal de refeições por unidade, conferido pela Gerência de Segurança Alimentar", [1200000, 1500000, 1800000, 2100000]],
    "ent-3": ["Equipes das cozinhas comunitárias capacitadas em manipulação de alimentos, gestão e atendimento ao público.", "Lista de presença e certificado de conclusão de cada turma, arquivados no processo SEI", [120, 150, 170, 180]],
    "ent-4": ["Famílias inscritas no CadÚnico que recebem mensalmente a transferência de renda do Cartão Alimentação.", "Folha de pagamento mensal conciliada com o Cadastro Único e o banco pagador", [120000, 135000, 140000, 140000]],
    "ent-5": ["Cadastro social estadual integrado ao sistema de pagamento, com atualização automática dos dados das famílias.", "Relatório de homologação de cada etapa da integração e ata de aceite da área de TI", [25, 50, 75, 100]],
    "ent-6": ["Alimentos da agricultura familiar adquiridos por compra institucional e destinados à rede de alimentação.", "Notas fiscais de compra e termos de recebimento, consolidados no relatório anual de compras", [4200, 5000, 5600, 6000]],
    "ent-7": ["Municípios com feiras, centrais de abastecimento e circuitos curtos de comercialização apoiados e em operação.", "Termo de adesão do município e relatório de visita técnica de cada central apoiada", [15, 30, 45, 60]],
    "ent-8": ["Centros-dia para pessoas idosas implantados nas regiões de planejamento, com atendimento diurno e equipe própria.", "Ato de inauguração e alvará de funcionamento de cada unidade", null],
    "ent-9": ["Pessoas idosas atendidas em cuidado continuado, com plano de acompanhamento individual na rede.", "Registro de atendimentos no sistema da rede socioassistencial, consolidado a cada trimestre", [1800, 2600, 3200, 3800]],
    "ent-10": ["Equipes socioassistenciais municipais e estaduais qualificadas em proteção à pessoa idosa em situação de violência.", "Lista de presença, avaliação de aprendizagem e certificado de cada turma", [400, 400, 400, 400]],
    "ent-11": ["Jovens de 16 a 24 anos encaminhados a vagas de primeiro emprego por meio da rede de intermediação.", "Relatório de encaminhamentos efetivados, com registro de contratação confirmado pela empresa", [800, 1200, 1600, 2000]],
    "ent-12": ["Leitos de UTI adulto e pediátrico habilitados nas macrorregiões com maior déficit de oferta.", "Portaria de habilitação do Ministério da Saúde e relatório do Cadastro Nacional de Estabelecimentos de Saúde", [40, 60, 80, 100]],
    "ent-13": ["Hospitais regionais requalificados em estrutura, equipamentos e fluxo de atendimento.", "Termo de recebimento definitivo da requalificação e relatório de vistoria da Vigilância Sanitária", [1, 1, 2, 2]],
    "ent-14": ["Vagas em creche cofinanciadas pelo Estado para os municípios que ampliam a oferta de educação infantil.", "Censo escolar e termo de cofinanciamento com o município", [6000, 8000, 9000, 9000]],
    "ent-15": ["Municípios com programa de visitação domiciliar à primeira infância implantado e em funcionamento.", "Termo de adesão do município e relatório trimestral de visitas realizadas", [30, 55, 80, 100]],
};

const CENTROS_DIA = [
    ["Goiânia", "Metropolitana de Goiânia"],
    ["Anápolis", "Centro Goiano"],
    ["Rio Verde", "Sudoeste Goiano"],
    ["Formosa", "Entorno do DF"],
];
const ANOS = ["2028", "2029", "2030", "2031"];

export function repovoarDados(base) {
    if (base.repovoamento === 1) return;
    base.repovoamento = 1;
    base.vinculosAcao ??= [];

    for (const [id, [descricao, comprovacao, metas]] of Object.entries(ENTREGAS)) {
        const e = (base.entregas ?? []).find((x) => x.id === id);
        if (!e) continue;
        e.descricao = descricao;
        e.metodoComprovacao = comprovacao;

        if (id === "ent-8") {
            // Um centro-dia por ano, como obra ainda sem início: o plano só começa em 2028.
            e.possuiSubentregas = true;
            e.subentregas = CENTROS_DIA.map(([municipio], i) => ({
                nome: `Centro-dia de ${municipio}`,
                municipio,
                ano: ANOS[i],
                meta: 1,
                execucao: 0,
                estagio: ESTAGIOS_OBRA[Math.max(0, 3 - i)],
                valor: [4200000, 3100000, 3300000, 3500000][i],
                gomap: `GM-${1100 + i}`,
            }));
            const municipios = CENTROS_DIA.map(([m]) => m);
            e.territorio = { tipo: "municipal", municipios, regioes: [...new Set(CENTROS_DIA.map(([, r]) => r))] };
            e.metas = Object.fromEntries(ANOS.map((a) => [a, 1]));
        } else {
            e.metas = Object.fromEntries(ANOS.map((a, i) => [a, metas[i]]));
        }
        // A unidade que define meta carrega a mesma série; a de acompanhamento fica sem meta.
        const principal = (e.unidades ?? []).find((u) => u.meta);
        if (principal) principal.metas = { ...e.metas };
    }

    // A juventude passa a ter Ação própria: sem ela a Entrega aparecia com R$ 0 de valor previsto.
    const ent11 = (base.entregas ?? []).find((x) => x.id === "ent-11");
    if (ent11 && !base.vinculosAcao.some((v) => v.entregaId === "ent-11")) {
        base.vinculosAcao.push({ id: "va-11", entregaId: "ent-11", acaoId: "2270" });
    }
}

/* ---------- Iniciativas: indicadores, resultado esperado e causas vinculadas ---------- */

const ind = (id, nome, descricao, fonte, formula, periodicidade, unidade, ref, metas, polaridade = "maior_melhor") => ({
    id, nome, descricao, fonte, formula, periodicidade, unidade, polaridade,
    anoReferencia: "2026", valorReferencia: ref,
    metas: Object.fromEntries(ANOS.map((a, i) => [a, metas[i]])),
});

const INICIATIVAS = {
    "ini-3": ["Feiras, centrais de abastecimento e compras institucionais ativas em municípios dos territórios prioritários, com a agricultura familiar abastecendo a rede pública de alimentação.", [ind("iin-5", "Municípios com cadeia curta de alimentos estruturada", "Municípios com feira ou central de abastecimento apoiada pelo Estado e em operação.", "Relatório de visitas técnicas da Secretaria", "municípios com cadeia curta estruturada (contagem)", "Semestral", "Unidade", "8", ["15", "30", "45", "60"])]],
    "ini-5": ["Rede socioassistencial apta a notificar, acolher e acompanhar os casos de violência contra a pessoa idosa em todas as regiões de planejamento.", [ind("iin-6", "Equipes qualificadas em proteção à pessoa idosa", "Equipes socioassistenciais com formação concluída no ano.", "Listas de presença e certificados das turmas", "equipes certificadas no ano (contagem)", "Anual", "Unidade", "0", ["400", "800", "1.200", "1.600"])]],
    "ini-6": ["Jovens do cadastro social inseridos em cursos de qualificação e em vagas de primeiro emprego, com acompanhamento até a contratação.", [ind("iin-7", "Jovens encaminhados a vagas de primeiro emprego", "Jovens do cadastro social com encaminhamento efetivado a uma vaga.", "Sistema de intermediação de vagas", "jovens encaminhados no ano (contagem)", "Trimestral", "Unidade", "0", ["800", "1.200", "1.600", "2.000"])]],
    "ini-7": ["Leitos de UTI habilitados e hospitais regionais requalificados, reduzindo o deslocamento de pacientes entre as macrorregiões.", [ind("iin-8", "Leitos de UTI por 10 mil habitantes", "Leitos de UTI habilitados no SUS em relação à população do Estado.", "Cadastro Nacional de Estabelecimentos de Saúde", "(leitos de UTI SUS / população) x 10.000", "Anual", "Razão", "1,05", ["1,10", "1,16", "1,22", "1,28"])]],
    "ini-8": ["Fila de regulação reduzida, com consultas e exames especializados ofertados perto de onde o usuário mora.", [ind("iin-9", "Tempo médio de espera em consulta especializada", "Dias entre o pedido regulado e a consulta realizada.", "Sistema estadual de regulação", "média de dias entre solicitação e atendimento", "Trimestral", "Dias", "92", ["80", "68", "56", "45"], "menor_melhor")]],
    "ini-9": ["Hospitais regionais de Formosa e Uruaçu concluídos e entregues à Secretaria de Saúde para operação.", [ind("iin-10", "Obras de hospitais regionais concluídas", "Hospitais regionais com obra civil concluída e recebida.", "Termo de recebimento definitivo da obra", "obras concluídas (contagem acumulada)", "Semestral", "Unidade", "0", ["0", "1", "1", "2"])]],
    "ini-10": ["Parcela crescente das compras de alimentos do Estado feita diretamente de agricultores familiares, com pagamento em dia.", [ind("iin-11", "Compras institucionais da agricultura familiar", "Participação da agricultura familiar no total de alimentos adquiridos pelo Estado.", "Sistema de compras do Estado", "(valor comprado da agricultura familiar / total de alimentos comprados) x 100", "Anual", "Percentual", "18%", ["30%", "30%", "30%", "30%"])]],
    "ini-11": ["Mais crianças de 0 a 3 anos matriculadas em creche, com vagas novas cofinanciadas em municípios de médio porte.", [ind("iin-12", "Taxa de atendimento em creche", "Crianças de 0 a 3 anos matriculadas em creche em relação à população da faixa etária.", "Censo Escolar / INEP", "(matrículas em creche / população de 0 a 3 anos) x 100", "Anual", "Percentual", "42%", ["46%", "50%", "54%", "58%"])]],
    "ini-12": ["Gestantes e crianças de 0 a 3 anos acompanhadas em casa por visitadores treinados, com a rotina integrada à atenção primária.", [ind("iin-13", "Municípios com visitação domiciliar implantada", "Municípios com equipe de visitação formada e visitas realizadas no trimestre.", "Relatório trimestral dos municípios", "municípios com visitas realizadas (contagem)", "Trimestral", "Unidade", "0", ["30", "55", "80", "100"])]],
};

export function repovoarIniciativas(base) {
    if (base.repovoamentoIniciativas === 1) return;
    base.repovoamentoIniciativas = 1;
    for (const [id, [resultado, indicadores]] of Object.entries(INICIATIVAS)) {
        const i = (base.iniciativas ?? []).find((x) => x.id === id);
        if (!i) continue;
        if (!i.resultadoEsperado) i.resultadoEsperado = resultado;
        if (!(i.indicadores ?? []).length) i.indicadores = indicadores;
    }
    // Causa sem Iniciativa: liga às do mesmo Programa, de forma alternada, para a cadeia do diagnóstico fechar.
    const doPrograma = {};
    for (const i of base.iniciativas ?? []) if (!/-2024$/.test(i.id)) (doPrograma[i.programaId] ??= []).push(i.id);
    const contador = {};
    for (const c of base.causas ?? []) {
        if ((c.iniciativaIds ?? []).length) continue;
        const prog = (/^ca-(pg-.+?)-c\d/.exec(c.id) ?? [])[1];
        const lista = doPrograma[prog];
        if (!lista?.length) continue;
        contador[prog] = (contador[prog] ?? 0) + 1;
        c.iniciativaIds = [lista[contador[prog] % lista.length]];
    }
}
