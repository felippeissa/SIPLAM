/**
 * Cadastros com dados de demonstração mais completos e plausíveis.
 *
 * Os cadastros nasciam com o nome do registro e pouco mais: indicador sem tipo, sem linha de base e sem metas,
 * marcador sem dimensão, grupo populacional sem estimativa. Aqui entra o resto, com ordens de grandeza de Goiás
 * (7,3 milhões de habitantes, 246 municípios) e metas que andam na direção certa para cada indicador.
 *
 * Só preenche o que está vazio — nada do que a pessoa digitou é sobrescrito — e roda uma vez por estado salvo
 * (`cadastrosEnriquecidos`). Os valores são de demonstração, não estatística oficial.
 */

const ANOS_PLANO = ["2028", "2029", "2030", "2031"];
const vazio = (v) => v === undefined || v === null || v === "" || v === "—" || (Array.isArray(v) && !v.length);

/* ---------- indicadores de impacto (os 27 socioeconômicos) ---------- */
// id: [linhaBase, meta 2028, 2029, 2030, 2031]
const METAS_IMPACTO = {
    "in-001": ["6,10", "6,20", "6,30", "6,40", "6,50"],
    "in-002": ["98,60", "98,80", "99,00", "99,20", "99,40"],
    "in-003": ["4,30", "4,10", "3,90", "3,70", "3,50"],
    "in-004": ["2,80", "2,60", "2,40", "2,20", "2,00"],
    "in-005": ["74,99", "75,30", "75,60", "75,90", "76,20"],
    "in-006": ["79,50", "81,00", "82,50", "84,00", "85,50"],
    "in-007": ["11,20", "10,80", "10,40", "10,00", "9,60"],
    "in-008": ["6,08", "5,90", "5,70", "5,50", "5,30"],
    "in-009": ["0,658", "0,670", "0,680", "0,690", "0,700"],
    "in-010": ["23,17", "22,00", "21,00", "20,00", "19,00"],
    "in-011": ["5º lugar", "4º lugar", "3º lugar", "3º lugar", "2º lugar"],
    "in-012": ["2.898,00", "2.950,00", "3.010,00", "3.070,00", "3.130,00"],
    "in-013": ["2.833,00", "2.890,00", "2.950,00", "3.010,00", "3.070,00"],
    "in-014": ["36,70", "35,50", "34,50", "33,50", "32,50"],
    "in-015": ["19,60", "19,00", "18,30", "17,60", "17,00"],
    "in-016": ["0,456", "0,452", "0,448", "0,444", "0,440"],
    "in-017": ["12,40", "12,00", "11,50", "11,00", "10,50"],
    "in-018": ["24,90", "24,20", "23,50", "22,80", "22,00"],
    "in-019": ["61,70", "64,00", "67,00", "70,00", "73,00"],
    "in-020": ["95,25", "95,60", "96,00", "96,40", "96,80"],
    "in-021": ["1,30", "1,60", "2,00", "2,50", "3,00"],
    "in-022": ["28,50", "27,50", "26,50", "25,50", "24,50"],
    "in-023": ["1.480.000,00", "1.850.000,00", "2.200.000,00", "2.550.000,00", "2.900.000,00"],
    "in-024": ["302.000,00", "290.000,00", "278.000,00", "266.000,00", "254.000,00"],
    "in-025": ["21.500,00", "24.000,00", "27.000,00", "30.000,00", "33.000,00"],
    "in-026": ["0,35", "0,38", "0,42", "0,46", "0,50"],
    "in-027": ["3,67", "3,75", "3,85", "3,95", "4,05"],
};

/* ---------- indicadores de resultado (in-028 a in-047) ---------- */
const SAUDE = "Secretaria de Estado da Saúde";
const EDUCACAO = "Secretaria de Estado da Educação";
const SOCIAL = "Secretaria de Estado de Desenvolvimento Social";
const AMBIENTE = "Secretaria de Estado de Meio Ambiente e Desenvolvimento Sustentável";
const INDUSTRIA = "Secretaria de Estado de Indústria, Comércio e Serviços";
const SEGURANCA = "Secretaria de Estado de Segurança Pública";
const ADMINISTRACAO = "Secretaria de Estado da Administração";
const INFRA = "Secretaria de Estado da Infraestrutura";
const AGRICULTURA = "Secretaria de Estado de Agricultura, Pecuária e Abastecimento";
const ESPORTE = "Secretaria de Estado de Esporte e Lazer";
const CGE = "Controladoria-Geral do Estado";

// id: [descrição, fórmula, polaridade, periodicidade, fonte, órgão, [meta 2028, 2029, 2030, 2031]]
const RESULTADO = {
    "in-028": ["Dias entre a solicitação e a consulta com especialista na rede estadual.", "Média de dias entre a data da solicitação e a data da consulta", "Menor-Melhor", "Mensal", "Regulação Estadual / SES-GO", SAUDE, ["105", "98", "90", "84"]],
    "in-029": ["Leitos de UTI disponíveis na rede, por 10 mil habitantes.", "(leitos de UTI ÷ população) × 10.000", "Maior-Melhor", "Anual", "CNES / DATASUS", SAUDE, ["1,9", "2,0", "2,1", "2,2"]],
    "in-030": ["Crianças de 0 a 3 anos matriculadas em creche, sobre a população da faixa.", "(matrículas em creche ÷ população de 0 a 3 anos) × 100", "Maior-Melhor", "Anual", "Censo Escolar / INEP", EDUCACAO, ["42%", "45%", "48%", "52%"]],
    "in-031": ["Domicílios que relatam fome no período de referência.", "(domicílios em insegurança alimentar grave ÷ domicílios pesquisados) × 100", "Menor-Melhor", "Anual", "PNAD Contínua / IBGE", SOCIAL, ["6,0%", "5,6%", "5,2%", "4,8%"]],
    "in-032": ["Municípios com restaurante popular, cozinha comunitária ou banco de alimentos em funcionamento.", "Contagem de municípios com equipamento ativo", "Maior-Melhor", "Semestral", "Cadastro de equipamentos / SEDS", SOCIAL, ["40", "70", "100", "130"]],
    "in-033": ["Pessoas de 14 a 24 anos sem ocupação que procuram trabalho.", "(jovens desocupados ÷ força de trabalho jovem) × 100", "Menor-Melhor", "Trimestral", "PNAD Contínua / IBGE", INDUSTRIA, ["17,8%", "16,9%", "16,0%", "15,0%"]],
    "in-034": ["Domicílios urbanos ligados à rede de esgotamento sanitário.", "(domicílios com rede de esgoto ÷ domicílios urbanos) × 100", "Maior-Melhor", "Anual", "SNIS / Ministério das Cidades", AMBIENTE, ["66%", "69%", "72%", "75%"]],
    "in-035": ["Unidades de atendimento diurno a pessoas idosas e com deficiência em operação.", "Contagem de centros-dia com funcionamento regular", "Maior-Melhor", "Semestral", "Sistema da Assistência Social / SEDS", SOCIAL, ["12", "16", "20", "24"]],
    "in-036": ["Parcela do PIB estadual gerada nas regiões de planejamento de menor dinamismo.", "(PIB das regiões prioritárias ÷ PIB estadual) × 100", "Maior-Melhor", "Anual", "IMB / Instituto Mauro Borges", INDUSTRIA, ["11,5%", "12,0%", "12,5%", "13,0%"]],
    "in-037": ["Homicídios dolosos por 100 mil habitantes.", "(homicídios dolosos ÷ população) × 100.000", "Menor-Melhor", "Mensal", "Sistema de ocorrências / SSP-GO", SEGURANCA, ["28,0", "26,5", "25,0", "23,5"]],
    "in-038": ["Municípios que receberam apoio a equipamento ou projeto cultural no ano.", "Contagem de municípios com equipamento cultural apoiado", "Maior-Melhor", "Anual", "Sistema de convênios / SECULT", ESPORTE, ["50", "70", "90", "110"]],
    "in-039": ["Serviços ao cidadão que podem ser pedidos e acompanhados pela internet.", "(serviços digitalizados ÷ total de serviços catalogados) × 100", "Maior-Melhor", "Trimestral", "Catálogo de serviços / SEAD", ADMINISTRACAO, ["50%", "62%", "75%", "85%"]],
    "in-040": ["Municípios com projeto de mobilidade urbana apoiado pelo Estado.", "Contagem de municípios com projeto apoiado", "Maior-Melhor", "Anual", "Sistema de convênios / SEINFRA", INFRA, ["46", "56", "66", "76"]],
    "in-041": ["Extensão da malha rodoviária estadual pavimentada em condição boa ou ótima.", "(km em condição boa ou ótima ÷ km pavimentados) × 100", "Maior-Melhor", "Anual", "Levantamento de condição da malha / Goinfra", INFRA, ["66,0%", "70,0%", "74,0%", "78,0%"]],
    "in-042": ["Parcela das compras da alimentação escolar feita da agricultura familiar.", "(valor comprado da agricultura familiar ÷ total comprado) × 100", "Maior-Melhor", "Anual", "FNDE / Seduc", AGRICULTURA, ["20,0%", "25,0%", "30,0%", "35,0%"]],
    "in-043": ["Registros de violência doméstica na rede de saúde e segurança.", "Contagem de notificações compulsórias de violência doméstica", "Menor-Melhor", "Mensal", "SINAN / SES-GO", SEGURANCA, ["10.900", "10.500", "10.100", "9.700"]],
    "in-044": ["Adolescentes que seguem acompanhados na rede depois de cumprir a medida socioeducativa.", "(adolescentes acompanhados ÷ adolescentes que concluíram a medida) × 100", "Maior-Melhor", "Semestral", "Sistema socioeducativo / SEDS", SOCIAL, ["60%", "68%", "76%", "84%"]],
    "in-045": ["Municípios com programa de esporte e lazer em oferta contínua durante o ano.", "Contagem de municípios com oferta continuada", "Maior-Melhor", "Anual", "Relatório de programas / SEEL", ESPORTE, ["55", "70", "85", "100"]],
    "in-046": ["Órgãos e entidades com programa de integridade formalmente implantado.", "(órgãos com programa implantado ÷ total de órgãos) × 100", "Maior-Melhor", "Anual", "Painel de integridade / CGE", CGE, ["50,0%", "62,0%", "74,0%", "86,0%"]],
    "in-047": ["Servidores que concluíram ao menos uma capacitação no ano.", "Contagem de servidores com capacitação concluída", "Maior-Melhor", "Anual", "Escola de Governo / SEAD", ADMINISTRACAO, ["5.000", "5.800", "6.600", "7.400"]],
};

/* ---------- marcadores com dimensão e tipo ---------- */
// Os de exemplo que se encaixam numa dimensão ganham dimensão e tipo.
const MARCADORES_CLASSIFICADOS = {
    "marcadores-ex09": ["governanca", "Gestão de riscos"],
    "marcadores-ex10": ["governanca", "Gestão de riscos"],
    "marcadores-ex19": ["governanca", "Compliance público"],
    "marcadores-ex20": ["governanca", "Controle interno"],
    "marcadores-ex23": ["governanca", "Transparência pública"],
    "marcadores-ex25": ["social", "Saúde e bem-estar"],
    "marcadores-ex29": ["social", "Inclusão social"],
    "marcadores-ex30": ["ambiental", "Sustentabilidade ambiental"],
    "marcadores-ex34": ["governanca", "Transparência pública"],
    "marcadores-ex42": ["governanca", "Políticas baseadas em evidências"],
    "marcadores-ex44": ["governanca", "Compliance público"],
    "marcadores-ex47": ["governanca", "Gestão de riscos"],
};

// Marcadores novos, um por tipo mais usado em cada dimensão.
const MARCADORES_NOVOS = [
    ["Mudanças climáticas", "Reduz emissões ou prepara o território para eventos extremos.", "ambiental", "Mudanças climáticas", "#1AB394"],
    ["Proteção do Cerrado", "Conserva vegetação nativa, nascentes e áreas de recarga hídrica.", "ambiental", "Biodiversidade", "#23A6A8"],
    ["Gestão de resíduos", "Coleta seletiva, reciclagem e destinação correta de resíduos.", "ambiental", "Gestão de resíduos", "#8B5E3C"],
    ["Uso eficiente da água e da energia", "Reduz perdas e consumo na produção e na operação dos serviços.", "ambiental", "Eficiência no uso de recursos", "#1C84C6"],
    ["Igualdade de gênero", "Enfrenta desigualdade e violência contra a mulher.", "social", "Igualdade de gênero", "#E0559A"],
    ["Inclusão de pessoas com deficiência", "Garante acessibilidade e acesso a serviços e ao trabalho.", "social", "Inclusão social", "#7266BA"],
    ["Direitos humanos", "Protege direitos de grupos historicamente excluídos.", "social", "Direitos humanos", "#ED5565"],
    ["Trabalho e geração de renda", "Qualifica, forma e abre vagas, com foco em jovens e em quem está fora do mercado.", "social", "Trabalho e emprego", "#E08E1B"],
    ["Famílias em vulnerabilidade", "Atende famílias de baixa renda e em risco social.", "social", "Proteção a grupos vulneráveis", "#6C757D"],
    ["Integridade pública", "Previne fraude, conflito de interesses e desvio de conduta.", "governanca", "Integridade pública", "#343A40"],
    ["Prestação de contas", "Mostra à sociedade e aos órgãos de controle o que foi feito e com quanto.", "governanca", "Prestação de contas", "#1C84C6"],
    ["Decisão baseada em evidências", "A escolha da ação parte de diagnóstico, dados e avaliação anterior.", "governanca", "Políticas baseadas em evidências", "#1AB394"],
];

/* ---------- grupos populacionais ---------- */
const ESTIMATIVAS = {
    "pop-1": "4,1 milhões de pessoas", "pop-2": "700 mil crianças", "pop-3": "420 mil famílias", "pop-4": "1,4 milhão de pessoas",
    "pop-5": "180 mil pessoas", "pop-6": "1,0 milhão de pessoas", "pop-7": "1,3 milhão de pessoas", "pop-8": "650 mil pessoas",
    "pop-9": "2,2 milhões de pessoas", "pop-10": "7,3 milhões de pessoas", "pop-11": "720 mil pessoas", "pop-12": "6,5 milhões de pessoas",
    "pop-13": "125 mil estabelecimentos", "pop-14": "7,3 milhões de pessoas", "pop-15": "7,3 milhões de pessoas", "pop-16": "90 mil estabelecimentos",
    "pop-17": "145 mil pessoas", "pop-18": "510 mil famílias", "pop-19": "4,3 milhões de pessoas", "pop-20": "1.800 adolescentes",
    "pop-21": "28 mil pessoas", "pop-22": "4,9 milhões de pessoas", "pop-23": "1,2 milhão de pessoas", "pop-24": "7,3 milhões de pessoas",
    "pop-25": "7,3 milhões de pessoas", "pop-26": "78 mil servidores",
};

const metasDoIndicador = (ind, valores) =>
    ANOS_PLANO.map((ano, i) => ({
        id: `meta-${ind.id}-${ano}`,
        referencia: ano,
        valor: valores[i],
        valorReferencia: "",
        responsavel: "Secretário(a) de Estado",
        orgao: ind.orgaos?.[0] ?? "",
        situacao: "Não iniciada",
    }));

function preencher(obj, campo, valor) {
    if (vazio(obj[campo])) obj[campo] = valor;
}

/** Completa os cadastros de demonstração. Idempotente: roda uma vez e só toca no que está vazio. */
export function enriquecerCadastros(base) {
    if (base.cadastrosEnriquecidos === 1) return;
    base.cadastrosEnriquecidos = 1;

    for (const ind of base.indicadores ?? []) {
        const impacto = METAS_IMPACTO[ind.id];
        if (impacto) {
            preencher(ind, "tipo", "Impacto");
            preencher(ind, "linhaBase", impacto[0]);
            if (vazio(ind.metas)) ind.metas = metasDoIndicador(ind, impacto.slice(1));
            continue;
        }
        const r = RESULTADO[ind.id];
        if (!r) continue;
        const [descricao, formula, polaridade, periodicidade, fonte, orgao, metas] = r;
        preencher(ind, "descricao", descricao);
        preencher(ind, "formula", formula);
        preencher(ind, "polaridade", polaridade);
        preencher(ind, "periodicidade", periodicidade);
        preencher(ind, "fonte", fonte);
        preencher(ind, "abrangencia", "Estadual");
        preencher(ind, "orgaos", [orgao]);
        preencher(ind, "dataLinhaBase", "2026-12-31");
        preencher(ind, "responsavelTecnico", "Equipe de monitoramento do órgão");
        if (vazio(ind.metas)) ind.metas = metasDoIndicador(ind, metas);
    }

    const marcadores = base.marcadores ?? (base.marcadores = []);
    for (const m of marcadores) {
        const c = MARCADORES_CLASSIFICADOS[m.id];
        if (c) {
            preencher(m, "dimensao", c[0]);
            preencher(m, "tipo", c[1]);
        }
    }
    const criadoEm = new Date().toLocaleDateString("pt-BR");
    MARCADORES_NOVOS.forEach(([nome, descricao, dimensao, tipo, cor], i) => {
        const id = `marcadores-ex${51 + i}`;
        if (marcadores.some((m) => m.id === id)) return;
        marcadores.push({ id, nome, descricao, dimensao, tipo, cor, dono: "admin-central", ppaId: "", criadoEm });
    });

    for (const p of base.populacoes ?? []) {
        if (ESTIMATIVAS[p.id]) preencher(p, "estimativa", ESTIMATIVAS[p.id]);
    }
}

/* ---------- perfil que vê cada marcador ---------- */
// Os de exemplo que só fazem sentido para um perfil. Os demais valem para todos.
const PERFIL_DO_MARCADOR = {
    "marcadores-ex01": "gestao-central",
    "marcadores-ex06": "setorial",
    "marcadores-ex07": "admin-central",
    "marcadores-ex08": "setorial",
    "marcadores-ex19": "gestao-central",
    "marcadores-ex22": "gestao-central",
    "marcadores-ex24": "gestao-central",
    "marcadores-ex40": "setorial",
    "marcadores-ex49": "gestao-central",
};

/** Todo marcador tem um perfil que o vê. Idempotente: só preenche quem ainda não tem. */
export function garantirPerfilDosMarcadores(base) {
    for (const m of base.marcadores ?? []) {
        if (!m.perfil) m.perfil = PERFIL_DO_MARCADOR[m.id] ?? "todos";
        // Perfis que veem e que gerem passaram a ser listas (pedido de 25/11/2026).
        if (!Array.isArray(m.perfis)) m.perfis = m.perfil === "todos" ? ["setorial", "gestao-setorial", "admin-central", "gestao-central", "controle"] : [m.perfil];
        if (!Array.isArray(m.gestores)) m.gestores = [];
    }
}

/* ---------- dimensão e tipo de todo marcador ---------- */
// Os marcadores de exemplo que `MARCADORES_CLASSIFICADOS` não cobre: situação e fluxo viram governança; os temas de
// política pública, a dimensão que mais se aproxima deles.
const CLASSIFICACAO_DOS_DEMAIS = {
    "marcadores-ex02": ["governanca", "Prestação de contas"],
    "marcadores-ex03": ["governanca", "Governança pública"],
    "marcadores-ex04": ["governanca", "Governança pública"],
    "marcadores-ex05": ["governanca", "Governança pública"],
    "marcadores-ex06": ["governanca", "Governança pública"],
    "marcadores-ex07": ["governanca", "Governança pública"],
    "marcadores-ex08": ["governanca", "Compliance público"],
    "marcadores-ex11": ["governanca", "Governança pública"],
    "marcadores-ex12": ["governanca", "Governança pública"],
    "marcadores-ex13": ["governanca", "Governança pública"],
    "marcadores-ex14": ["governanca", "Governança pública"],
    "marcadores-ex15": ["governanca", "Prestação de contas"],
    "marcadores-ex16": ["governanca", "Políticas baseadas em evidências"],
    "marcadores-ex17": ["governanca", "Políticas baseadas em evidências"],
    "marcadores-ex18": ["governanca", "Controle interno"],
    "marcadores-ex21": ["governanca", "Controle interno"],
    "marcadores-ex22": ["governanca", "Controle interno"],
    "marcadores-ex24": ["governanca", "Transparência pública"],
    "marcadores-ex26": ["social", "Inclusão social"],
    "marcadores-ex27": ["social", "Direitos humanos"],
    "marcadores-ex28": ["ambiental", "Eficiência no uso de recursos"],
    "marcadores-ex31": ["ambiental", "Sustentabilidade ambiental"],
    "marcadores-ex32": ["social", "Inclusão social"],
    "marcadores-ex33": ["governanca", "Políticas baseadas em evidências"],
    "marcadores-ex35": ["governanca", "Governança pública"],
    "marcadores-ex36": ["governanca", "Governança pública"],
    "marcadores-ex37": ["governanca", "Governança pública"],
    "marcadores-ex38": ["governanca", "Governança pública"],
    "marcadores-ex39": ["governanca", "Controle interno"],
    "marcadores-ex40": ["governanca", "Controle interno"],
    "marcadores-ex41": ["governanca", "Governança pública"],
    "marcadores-ex43": ["governanca", "Compliance público"],
    "marcadores-ex45": ["governanca", "Políticas baseadas em evidências"],
    "marcadores-ex46": ["governanca", "Prestação de contas"],
    "marcadores-ex48": ["governanca", "Controle interno"],
    "marcadores-ex49": ["governanca", "Governança pública"],
    "marcadores-ex50": ["governanca", "Governança pública"],
};

/** Todo marcador tem dimensão e tipo. Idempotente: só preenche o que está vazio; sem classificação conhecida, governança pública. */
export function garantirClassificacaoDosMarcadores(base) {
    for (const m of base.marcadores ?? []) {
        const [dimensao, tipo] = CLASSIFICACAO_DOS_DEMAIS[m.id] ?? MARCADORES_CLASSIFICADOS[m.id] ?? ["governanca", "Governança pública"];
        preencher(m, "dimensao", dimensao);
        preencher(m, "tipo", tipo);
    }
}

/* ---------- Entregas no modelo do DOT (categorias, subentregas, cesta) ---------- */
/**
 * Algumas Entregas de exemplo já classificadas numa das 13 categorias do DOT, para a tela mostrar cada formulário.
 * As demais ficam "sem categoria" de propósito: é a pendência que o órgão resolveria. Roda uma vez.
 */
export function garantirEntregasDoDot(base) {
    if (base.entregasDot === 1) return;
    base.entregasDot = 1;
    const ent = (id) => (base.entregas ?? []).find((e) => e.id === id);
    const anos = (e) => Object.keys(e?.metas ?? {});

    const cartao = ent("ent-4");
    if (cartao) {
        cartao.categoria = "01";
        cartao.possuiSubentregas = false;
        cartao.atributos = {
            normaLegal: "Lei Estadual nº 21.145/2021",
            publicoAlvo: "Famílias em situação de insegurança alimentar inscritas no CadÚnico",
            criteriosElegibilidade: "Renda per capita de até meio salário mínimo e inscrição atualizada no CadÚnico",
            modalidadeBeneficio: "Financeiro/Monetário",
            valorUnitario: "300",
            periodicidadeConcessao: "Mensal",
        };
    }

    const restaurantes = ent("ent-1");
    if (restaurantes) {
        restaurantes.categoria = "05";
        restaurantes.possuiSubentregas = false;
        restaurantes.atributos = {
            tipoEstrutura: "Restaurante comunitário",
            regimeFuncionamento: "Horário regular de atendimento",
            capacidadeBase: "Rede estadual de restaurantes comunitários, com mínimo de 300 refeições/dia por unidade",
        };
        restaurantes.cesta = [
            { nome: "Refeições servidas", tipo: "Medida absoluta", unidade: "nº", agregacao: "Soma" },
            { nome: "Índice de satisfação do usuário", tipo: "Indicador / SLA", unidade: "%", agregacao: "Média simples" },
        ];
    }

    // Obra com Subentregas: a meta da Entrega-pai é a soma das obras, pelo ano previsto de conclusão.
    const centros = ent("ent-8");
    if (centros) {
        const [a1, a2, , a4] = anos(centros);
        centros.categoria = "02";
        centros.possuiSubentregas = true;
        centros.subentregas = [
            { nome: "Centro-dia do Idoso – Goiânia", municipio: "Goiânia", ano: a1, meta: 60, execucao: 100, estagio: "Contratada/Ordem de Serviço Emitida", valor: 4200000, gomap: "GM-1021" },
            { nome: "Centro-dia do Idoso – Luziânia", municipio: "Luziânia", ano: a2, meta: 40, execucao: 65, estagio: "Contratada/Ordem de Serviço Emitida", valor: 3100000, gomap: "GM-1022" },
            { nome: "Centro-dia do Idoso – Rio Verde", municipio: "Rio Verde", ano: a4, meta: 40, execucao: 0, estagio: "Projeto Básico em Elaboração", valor: 3300000, gomap: "" },
        ];
        centros.metas = Object.fromEntries(anos(centros).map((a) => [a, centros.subentregas.filter((s) => s.ano === a).length]));
        centros.metas2 = Object.fromEntries(anos(centros).map((a) => [a, centros.subentregas.filter((s) => s.ano === a).reduce((t, s) => t + s.meta, 0)]));
        centros.territorio = { tipo: "municipal", regioes: ["Metropolitana de Goiânia", "Entorno do DF", "Sudoeste Goiano"], municipios: ["Goiânia", "Luziânia", "Rio Verde"] };
    }

    // Sem orçamento próprio: acompanhada por marcos físicos.
    const integracao = ent("ent-5");
    if (integracao) {
        integracao.categoria = "06";
        integracao.possuiSubentregas = false;
        integracao.exigeOrcamento = false;
        integracao.atributos = {
            nomeSistema: "Integra CadÚnico–Cartão Alimentação",
            dorPublica: "Pagamento do benefício depende de conferência manual do cadastro social",
            escopoUsuario: "G2G — Governo para Governo",
            naturezaTi: "Novos Módulos/Evolução",
        };
        integracao.marcos = [
            { nome: "Mapeamento das bases", peso: 30 },
            { nome: "Integração em homologação", peso: 40 },
            { nome: "Integração em produção", peso: 30 },
        ];
    }
}

/* ---------- histórico de alterações das Iniciativas de exemplo ---------- */
/**
 * As Iniciativas de exemplo já nasceram no meio do fluxo, sem passado: aqui ele é montado a partir do status atual,
 * com datas e nomes de demonstração. Roda uma vez; o que acontecer daí em diante é registrado de verdade.
 */
export function garantirTramitacaoDasIniciativas(base) {
    if (base.tramitacaoVersao === 2) return;
    base.tramitacaoVersao = 2;
    const setorial = (orgao) => (base.usuarios ?? []).find((u) => u.situacao === "aprovado" && u.orgao === orgao)?.nome ?? "Ana Paula Moreira";
    const CENTRAL = "Maria Fonseca";
    const CAMINHOS = {
        em_preenchimento: ["em_preenchimento"],
        divergencia: ["em_preenchimento", "divergencia"],
        enviada: ["em_preenchimento", "enviada"],
        em_analise: ["em_preenchimento", "enviada", "em_analise"],
        devolvida: ["em_preenchimento", "enviada", "em_analise", "devolvida"],
        validada: ["em_preenchimento", "enviada", "em_analise", "validada"],
        inativa: ["em_preenchimento", "inativa"],
    };
    const DATAS = ["02/03/2027 09:15", "18/03/2027 17:00", "22/03/2027 10:30", "29/03/2027 15:40"];
    // Refaz só o passado de exemplo; o que foi registrado de verdade permanece, depois dele.
    const reais = (base.tramitacao ?? []).filter((t) => !String(t.id).startsWith("tr-ex-") || String(t.id).startsWith("tr-ex-ent-"));
    base.tramitacao = [];
    // Devoluções e divergências de exemplo precisam de motivo: é o que a coluna Justificativa mostra.
    for (const ini of base.iniciativas ?? []) {
        if (ini.status === "devolvida" && !ini.justificativaDevolucao)
            ini.justificativaDevolucao = "Descrição da iniciativa: detalhar o público atendido e o resultado esperado. · Causa e subcausa: vincular a causa que a iniciativa de fato enfrenta.";
        if (ini.status === "divergencia" && !ini.motivo) ini.motivo = "O órgão discorda de uma das causas apontadas no Programa.";
    }
    for (const ini of base.iniciativas ?? []) {
        const ano = Number((ini.ppaId ?? "").match(/\d{4}/)?.[0]) || Number(String(ini.programaId).match(/\d{4}$/)?.[0]) || 2028;
        const passos = CAMINHOS[ini.status] ?? CAMINHOS.em_preenchimento;
        passos.forEach((para, i) => {
            const doOrgao = ["em_preenchimento", "enviada", "divergencia"].includes(para);
            base.tramitacao.push({
                id: `tr-ex-${ini.id}-${i}`,
                iniciativaId: ini.id,
                // O plano em elaboração (2028) está sendo escrito agora, em 2026; os anteriores, no ano antes da vigência.
                quando: DATAS[i].replace("2027", String(ano >= 2028 ? 2026 : ano - 1)),
                de: i ? passos[i - 1] : "",
                para,
                setorial: doOrgao ? setorial(ini.orgao) : "",
                central: doOrgao ? "" : CENTRAL,
                justificativa:
                    para === "devolvida"
                        ? ini.justificativaDevolucao
                        : para === "divergencia"
                          ? ini.motivo
                          : "",
            });
        });
    }
    base.tramitacao.push(...reais);
}

/* ---------- fluxo da Entrega: status e histórico de exemplo ---------- */
/**
 * As Entregas de exemplo nascem no mesmo ponto do fluxo da Iniciativa a que pertencem, com o passado montado a partir
 * disso (datas e nomes de demonstração). Roda uma vez; o que acontecer depois é registrado de verdade.
 */
export function garantirFluxoDasEntregas(base) {
    if (base.fluxoEntregas === 1) return;
    base.fluxoEntregas = 1;
    const CAMINHOS = {
        em_preenchimento: ["em_preenchimento"],
        enviada: ["em_preenchimento", "enviada"],
        em_analise: ["em_preenchimento", "enviada", "em_analise"],
        devolvida: ["em_preenchimento", "enviada", "em_analise", "devolvida"],
        validada: ["em_preenchimento", "enviada", "em_analise", "validada"],
    };
    const DATAS = ["05/11/2026 10:10", "19/11/2026 16:30", "23/11/2026 09:20", "01/12/2026 14:05"];
    const setorial = (orgao) => (base.usuarios ?? []).find((u) => u.situacao === "aprovado" && u.orgao === orgao)?.nome ?? "Ana Paula Moreira";
    base.tramitacao ??= [];
    for (const e of base.entregas ?? []) {
        if (e.status) continue;
        const ini = (base.iniciativas ?? []).find((i) => i.id === e.iniciativaId);
        const status = CAMINHOS[ini?.status] ? ini.status : "em_preenchimento";
        e.status = status;
        e.versao = 1;
        e.atualizadoEm = ini?.atualizadoEm ?? "";
        if (status === "validada") e.avaliacao = null;
        if (status === "devolvida") {
            e.justificativaDevolucao = "Metas: conferir os valores de 2029 e 2030. · Unidades de medida: incluir uma unidade de acompanhamento.";
            e.avaliacao = {
                metas: { decisao: "reprovado", justificativa: "Conferir os valores de 2029 e 2030.", rotulo: "Metas" },
                unidades: { decisao: "reprovado", justificativa: "Incluir uma unidade de acompanhamento.", rotulo: "Unidades de medida" },
                informacoes: { decisao: "ok", justificativa: "", rotulo: "Informações da entrega" },
            };
        }
        CAMINHOS[status].forEach((para, i) => {
            const doOrgao = ["em_preenchimento", "enviada"].includes(para);
            base.tramitacao.push({
                id: `tr-ex-ent-${e.id}-${i}`,
                entregaId: e.id,
                quando: DATAS[i],
                de: i ? CAMINHOS[status][i - 1] : "",
                para,
                setorial: doOrgao ? setorial(ini?.orgao) : "",
                central: doOrgao ? "" : "Maria Fonseca",
                justificativa: para === "devolvida" ? e.justificativaDevolucao : "",
            });
        });
    }
}

/* ---------- um indicador por plano ---------- */

/** "4,2%" → { valor: 4.2, casas: 1, antes: "", depois: "%" }. Sem número, nulo. */
function numeroDe(texto) {
    const m = String(texto ?? "").match(/^(\D*?)(-?\d{1,3}(?:\.\d{3})+(?:,\d+)?|-?\d+(?:,\d+)?)(.*)$/);
    if (!m) return null;
    return { valor: Number(m[2].replace(/\./g, "").replace(",", ".")), casas: (m[2].split(",")[1] ?? "").length, antes: m[1], depois: m[3] };
}
const escrever = (n, valor) => n.antes + Math.max(0, valor).toLocaleString("pt-BR", { minimumFractionDigits: n.casas, maximumFractionDigits: n.casas }) + n.depois;

/**
 * Cada plano tem os seus indicadores (10/12/2026). Os de exemplo nasceram sem plano e eram os mesmos para o
 * 2024–2027 e o 2028–2031. O 2028 fica com os originais; o 2024 ganha uma cópia, com linha de base anterior, metas
 * dos seus anos que chegam à linha de base do plano seguinte e o apurado dos anos já fechados.
 */
export function garantirIndicadoresPorPlano(base) {
    if (base.indicadoresPorPlano) return;
    base.indicadoresPorPlano = true;
    const antigo = (base.ppas ?? []).find((p) => p.id === "ppa-2024");
    const atual = (base.ppas ?? []).find((p) => p.id === "ppa-2028");
    if (!antigo || !atual) return;

    const programas = new Set((base.programas ?? []).filter((p) => p.ppaId === antigo.id).map((p) => p.id));
    const doAntigo = [
        ...(base.programas ?? []).filter((p) => programas.has(p.id)),
        ...(base.problemas ?? []).filter((p) => p.ppaId === antigo.id),
        ...(base.iniciativas ?? []).filter((i) => programas.has(i.programaId)),
    ];

    for (const ind of (base.indicadores ?? []).filter((i) => !i.ppaId)) {
        ind.ppaId = atual.id;
        const usam = doAntigo.filter((r) => (r.indicadorIds ?? []).includes(ind.id));
        if (!usam.length) continue;

        const id = `${ind.id}-2024`;
        const partida = numeroDe(ind.linhaBase);
        // Para onde o indicador vai no plano novo diz de onde ele veio no anterior.
        const alvo = numeroDe((ind.metas ?? []).at(-1)?.valor) ?? partida;
        const antes = partida ? partida.valor - (alvo.valor - partida.valor) : 0;
        const anos = [2024, 2025, 2026, 2027];
        const metas = anos.map((ano, n) => {
            const fracao = (n + 1) / anos.length;
            const valor = partida ? escrever(partida, antes + (partida.valor - antes) * fracao) : ind.metas?.[n]?.valor ?? "";
            const apurado = ano < 2027 && partida ? escrever(partida, antes + (partida.valor - antes) * fracao * [1.04, 0.97, 0.92][n]) : "";
            return {
                id: `meta-${id}-${ano}`,
                referencia: String(ano),
                valor,
                valorReferencia: apurado,
                responsavel: ind.metas?.[0]?.responsavel ?? "Secretário(a) de Estado",
                orgao: ind.metas?.[0]?.orgao ?? ind.orgaos?.[0] ?? "",
                situacao: ano === 2024 ? "Atingida" : ano === 2025 ? "Não atingida" : ano === 2026 ? "Em andamento" : "Não iniciada",
            };
        });
        base.indicadores.push({
            ...structuredClone(ind),
            id,
            ppaId: antigo.id,
            linhaBase: partida ? escrever(partida, antes) : ind.linhaBase,
            dataLinhaBase: "2022-12-31",
            criadoEm: "15/03/2023",
            metas,
        });
        for (const r of usam) r.indicadorIds = r.indicadorIds.map((x) => (x === ind.id ? id : x));
    }
}

/**
 * Subcausa e População afetada também são de cada plano (11/12/2026), pela mesma regra dos indicadores: o 2028 fica
 * com os registros originais e o 2024 ganha uma cópia dos que as suas Causas, Problemas e Programas usam.
 */
export function garantirCausasEPopulacoesPorPlano(base) {
    if (base.causasEPopulacoesPorPlano) return;
    base.causasEPopulacoesPorPlano = true;
    const antigo = (base.ppas ?? []).find((p) => p.id === "ppa-2024");
    const atual = (base.ppas ?? []).find((p) => p.id === "ppa-2028");
    if (!antigo || !atual) return;

    const doAntigo = (colecao) => (base[colecao] ?? []).filter((r) => r.ppaId === antigo.id);
    const separar = (colecao, campo, quemUsa) => {
        for (const registro of (base[colecao] ?? []).filter((r) => !r.ppaId)) {
            registro.ppaId = atual.id;
            const usam = quemUsa.filter((r) => (r[campo] ?? []).includes(registro.id));
            if (!usam.length) continue;
            const id = `${registro.id}-2024`;
            base[colecao].push({ ...structuredClone(registro), id, ppaId: antigo.id, criadoEm: "15/03/2023" });
            for (const r of usam) r[campo] = r[campo].map((x) => (x === registro.id ? id : x));
        }
    };
    separar("subcausas", "subcausaIds", doAntigo("causas"));
    separar("populacoes", "populacaoIds", [...doAntigo("problemas"), ...doAntigo("programas")]);
}
