/**
 * As 13 categorias nativas de Entrega do DOT (Especificação Técnica e Metodológica do SIPLAM 3.0, seções 4 e 5).
 *
 * Cada categoria tem o seu formulário: os campos específicos obrigatórios, o par de medidas (primária = meta do PPA,
 * secundária = complementar), os escopos territoriais permitidos e como trata Subentregas e Cesta de Produtividade.
 *
 *   subentregas: "obrigatoria" (fixa TRUE e exige ≥1), "recomendada" (vem TRUE, pode desmarcar), "facultativa" (vem FALSE)
 *   cesta:       "obrigatoria" (≥1 item), "habilitavel" (o órgão liga), "nao"
 *   escopos:     subconjunto de estadual, regional, municipal
 *
 * Campo: { id, rotulo, tipo: "texto" | "area" | "lista" | "moeda", opcoes? }. Os valores ficam em `entrega.atributos`.
 */

const t = (id, rotulo) => ({ id, rotulo, tipo: "texto" });
const a = (id, rotulo) => ({ id, rotulo, tipo: "area" });
const l = (id, rotulo, opcoes) => ({ id, rotulo, tipo: "lista", opcoes });
const r$ = (id, rotulo) => ({ id, rotulo, tipo: "moeda" });

export const CATEGORIAS_ENTREGA = [
    {
        id: "01",
        nome: "Benefícios Sociais",
        conceito: "Benefício monetário, gratuidade ou bem de subsistência entregue diretamente a pessoas ou famílias vulneráveis.",
        redacao: "Mãe em situação de vulnerabilidade beneficiada com auxílio financeiro",
        subentregas: "facultativa",
        cesta: "nao",
        escopos: ["regional", "municipal"],
        campos: [
            t("normaLegal", "Norma legal (lei ou decreto)"),
            t("publicoAlvo", "Público-alvo"),
            a("criteriosElegibilidade", "Critérios de elegibilidade"),
            l("modalidadeBeneficio", "Modalidade do benefício", ["Financeiro/Monetário", "Bem de Subsistência/Assistivo", "Gratuidade/Subsídio Individual"]),
            r$("valorUnitario", "Valor unitário do benefício (R$)"),
            l("periodicidadeConcessao", "Periodicidade da concessão", ["Mensal", "Anual", "Parcela Única"]),
        ],
        medidas: ["Estoque: nº de beneficiários ativos", "Fluxo: nº acumulado de pessoas no PPA"],
    },
    {
        id: "02",
        nome: "Obras Civis e Edificações",
        conceito: "Construção, ampliação, reforma ou revitalização de prédios e equipamentos públicos.",
        redacao: "Escolas estaduais de tempo integral construídas e estruturadas",
        subentregas: "obrigatoria",
        cesta: "nao",
        escopos: ["municipal", "regional"],
        campos: [],
        obra: true,
        medidas: ["Conclusão: nº de obras concluídas (100%)", "Capacidade gerada: leitos, salas, moradias ou vagas"],
    },
    {
        id: "03",
        nome: "Obras Rodoviárias e Infraestrutura Viária",
        conceito: "Pavimentação, duplicação, restauração de rodovias e obras de arte especiais (pontes, viadutos).",
        redacao: "Rodovias estaduais pavimentadas",
        subentregas: "obrigatoria",
        cesta: "nao",
        escopos: ["municipal", "regional"],
        campos: [l("modalidadeIntervencaoViaria", "Modalidade de intervenção", ["Pavimentação Nova", "Duplicação", "Restauração/Reconstrução", "Manutenção/Conservação", "OAE (Ponte/Viaduto)"])],
        obra: true,
        medidas: ["Extensão: km, m ou m² concluídos", "Avanço: % físico de cada trecho"],
    },
    {
        id: "04",
        nome: "Políticas Públicas Diretas",
        conceito: "Serviços, atendimentos, procedimentos ou cursos prestados diretamente ao cidadão, com oferta programável.",
        redacao: "Cirurgias eletivas de alta complexidade realizadas",
        subentregas: "facultativa",
        cesta: "habilitavel",
        escopos: ["regional", "municipal", "estadual"],
        campos: [a("descricaoServico", "Descrição do serviço prestado"), t("canalPrestador", "Canal ou rede prestadora"), t("publicoUsuario", "Público usuário"), t("fonteRegistro", "Fonte do registro administrativo")],
        medidas: ["Produção: nº de atendimentos ou serviços", "Cesta de produtividade / indicadores de SLA"],
    },
    {
        id: "05",
        nome: "Capacidade Operacional e Prontidão",
        conceito: "Funcionamento contínuo de redes que atuam sob demanda: quartéis, delegacias, unidades prisionais, Vapt Vupt.",
        redacao: "Unidades operacionais do Corpo de Bombeiros Militar mantidas em prontidão",
        subentregas: "recomendada",
        cesta: "obrigatoria",
        escopos: ["municipal", "regional"],
        campos: [
            t("tipoEstrutura", "Tipo de estrutura operacional"),
            l("regimeFuncionamento", "Regime de funcionamento", ["Prontidão 24h/7 dias", "Horário regular de atendimento"]),
            a("capacidadeBase", "Capacidade base instalada"),
        ],
        medidas: ["Estoque: nº de unidades em prontidão", "Cesta multinível: esforços e indicadores por unidade"],
    },
    {
        id: "06",
        nome: "Soluções de TI, Inovação e IA",
        conceito: "Desenvolvimento, implantação ou expansão de sistemas, aplicativos, plataformas de dados e IA.",
        redacao: "Serviços públicos no Goiás Digital via WhatsApp implantados",
        subentregas: "recomendada",
        cesta: "nao",
        escopos: ["estadual", "regional"],
        campos: [
            t("nomeSistema", "Nome do sistema ou solução"),
            a("dorPublica", "Dor pública resolvida"),
            l("escopoUsuario", "Escopo do usuário", ["G2C — Governo para Cidadão", "G2B — Governo para Empresas", "G2G — Governo para Governo"]),
            l("naturezaTi", "Natureza da entrega", ["Novo Sistema/IA", "Novos Módulos/Evolução", "Sustentação/Disponibilidade Crítica"]),
        ],
        medidas: ["Implantação: % dos marcos ou módulos", "Adoção: usuários ativos, acessos ou SLA"],
    },
    {
        id: "07",
        nome: "Fomento Financeiro, Crédito e Editais",
        conceito: "Estímulo financeiro, creditício ou técnico a terceiros: editais, crédito, incentivos, PSA, aceleração.",
        redacao: "Projetos de pesquisa e inovação fomentados via edital",
        subentregas: "facultativa",
        cesta: "nao",
        escopos: ["regional", "municipal", "estadual"],
        campos: [
            l("mecanismoFomento", "Mecanismo de fomento", ["Edital de Subvenção/Fomento", "Linha de Crédito/Equalização", "Incentivo Fiscal", "Pagamento por Serviços Ambientais (PSA)", "Incubação/Aceleração Técnica"]),
            t("normaInstrumento", "Norma, fundo ou instrumento"),
            t("setorAlvo", "Setor-alvo"),
            a("perfilProponente", "Perfil do proponente elegível"),
        ],
        medidas: ["Alcance: nº de projetos, startups ou empresas", "Volume: valor financeiro alocado (R$)"],
    },
    {
        id: "08",
        nome: "Fomento Físico Produtivo",
        conceito: "Insumos, kits e equipamentos produtivos comprados pelo Estado e entregues a produtores e empreendedores.",
        redacao: "Kits de irrigação e espaldeiras instalados para agricultores familiares",
        subentregas: "facultativa",
        cesta: "nao",
        escopos: ["municipal", "regional"],
        campos: [
            t("normaPrograma", "Norma ou programa"),
            t("publicoProdutivo", "Público produtivo-alvo"),
            a("criteriosProdutivos", "Critérios de elegibilidade produtiva"),
            a("especificacaoBem", "Especificação do bem ou insumo"),
            r$("custoUnitario", "Custo unitário estimado (R$)"),
            l("formaConcessao", "Forma de concessão", ["Doação Definitiva", "Cessão de Uso Condicionada", "Comodato a Associação/Cooperativa"]),
        ],
        medidas: ["Alcance: nº de produtores ou associações atendidas", "Físico: quantidade de kits, equipamentos ou insumos"],
    },
    {
        id: "09",
        nome: "Cofinanciamento a Municípios",
        conceito: "Transferências fundo a fundo, convênios e repasses a municípios e entes para execução compartilhada.",
        redacao: "Municípios cofinanciados para gestão da Atenção Primária à Saúde",
        subentregas: "facultativa",
        cesta: "nao",
        escopos: ["municipal", "regional"],
        campos: [
            l("modalidadeTransferencia", "Modalidade de transferência", ["Repasse Fundo a Fundo", "Convênio/Termo de Parceria", "Consórcio Público Interfederativo", "Repasse Direto Descentralizado"]),
            t("normaPactuacao", "Norma de pactuação e rateio"),
            a("finalidadeAplicacao", "Finalidade da aplicação"),
        ],
        medidas: ["Alcance: nº de municípios ou entes", "Volume: valor financeiro repassado (R$)"],
    },
    {
        id: "10",
        nome: "Gestão Indireta (OS / Parceiros)",
        conceito: "Equipamentos geridos por OS ou parceiros, e fortalecimento institucional de municípios e conselhos.",
        redacao: "Hospitais estaduais geridos por Organização Social em operação",
        subentregas: "recomendada",
        cesta: "habilitavel",
        escopos: ["municipal", "regional", "estadual"],
        campos: [
            l("modalidadeGestao", "Modalidade de gestão indireta", ["Contrato de Gestão/Termo de Colaboração (OS/SSA)", "Assessoria e Fortalecimento de Municípios/Conselhos"]),
            t("instrumentoJuridico", "Instrumento jurídico (nº e tipo)"),
        ],
        medidas: ["Estoque/alcance: unidades geridas ou municípios", "% de metas do contrato + cesta por unidade"],
    },
    {
        id: "11",
        nome: "Gestão, Normatização e Planos",
        conceito: "Marcos regulatórios, planos, estudos de viabilidade, modelagens de PPP e metodologias de governança.",
        redacao: "Planos de bacias hidrográficas elaborados",
        subentregas: "facultativa",
        cesta: "nao",
        escopos: ["estadual", "regional", "municipal"],
        campos: [
            l("tipoInstrumento", "Tipo de instrumento", ["Plano Estadual/Regional/Bacia", "Estudo Técnico/EVTEA", "Modelagem de PPP/Concessão", "Projeto de Lei/Decreto", "Metodologia/Auditoria"]),
            a("problemaRegulatorio", "Problema regulatório ou gerencial"),
        ],
        medidas: ["Entrega: nº de planos/atos ou % das etapas", "Protocolo ou publicação no DOE/SEI"],
    },
    {
        id: "12",
        nome: "Aquisição de Bens e Aparelhamento",
        conceito: "Aquisição ou renovação de bens permanentes: viaturas, ambulâncias, equipamentos, mobiliário.",
        redacao: "Viaturas policiais disponibilizadas",
        subentregas: "facultativa",
        cesta: "nao",
        escopos: ["municipal", "regional", "estadual"],
        campos: [
            a("especificacaoEquipamento", "Especificação do bem ou equipamento"),
            l("finalidadeAparelhamento", "Finalidade", ["Expansão de capacidade de atendimento", "Renovação/Substituição de ativos obsoletos"]),
            l("destinatario", "Destinatário", ["Uso próprio do órgão estadual", "Cessão/Doação a prefeituras ou órgãos parceiros"]),
            r$("custoUnitarioBem", "Custo unitário estimado (R$)"),
        ],
        medidas: ["Físico: quantidade de bens entregues", "Nº de unidades públicas ou municípios aparelhados"],
    },
    {
        id: "13",
        nome: "Funcionamento, Pessoas e Comunicação",
        conceito: "Gasto-meio: sede, gestão de pessoas e comunicação institucional. Não é entrega finalística à sociedade.",
        redacao: "Unidades administrativas da sede mantidas em funcionamento",
        subentregas: "facultativa",
        cesta: "nao",
        escopos: ["estadual", "regional", "municipal"],
        campos: [l("areaSuporte", "Área de suporte", ["Suporte Administrativo de Sede", "Gestão de Pessoas/RH Interno", "Comunicação Institucional e Eventos"])],
        gastoMeio: true,
        medidas: ["Meio: % de regularidade, capacitados ou eventos", "Peso do gasto-meio no orçamento do órgão (%)"],
    },
];

export const categoriaDaEntrega = (e) => CATEGORIAS_ENTREGA.find((c) => c.id === e?.categoria) ?? null;

export const ESCOPOS = {
    estadual: "Estadual — todo o Estado",
    regional: "Regional — regiões de planejamento",
    municipal: "Municipal — município definido",
};

/** Estágio do projeto de uma obra (Subentrega das categorias 02 e 03). */
export const ESTAGIOS_OBRA = ["Estudo Preliminar", "Projeto Básico em Elaboração", "Projeto Executivo Aprovado", "Em Licitação", "Contratada/Ordem de Serviço Emitida"];

/** Itens da cesta de produtividade (RN-05). */
export const TIPOS_METRICA = ["Medida absoluta", "Indicador / SLA"];
export const AGREGACOES = ["Soma", "Média simples", "Média ponderada"];

/**
 * Municípios de exemplo, com a região de planejamento de cada um, para a regionalização municipal com roll-up
 * (RN-04). Amostra: o cadastro oficial (246 municípios, código IBGE) virá da integração.
 */
export const MUNICIPIOS = [
    ["Goiânia", "Metropolitana de Goiânia"],
    ["Aparecida de Goiânia", "Metropolitana de Goiânia"],
    ["Senador Canedo", "Metropolitana de Goiânia"],
    ["Trindade", "Metropolitana de Goiânia"],
    ["Anápolis", "Centro Goiano"],
    ["Goianésia", "Centro Goiano"],
    ["Águas Lindas de Goiás", "Entorno do DF"],
    ["Luziânia", "Entorno do DF"],
    ["Valparaíso de Goiás", "Entorno do DF"],
    ["Formosa", "Entorno do DF"],
    ["Rio Verde", "Sudoeste Goiano"],
    ["Jataí", "Sudoeste Goiano"],
    ["Mineiros", "Sudoeste Goiano"],
    ["Porangatu", "Norte Goiano"],
    ["Uruaçu", "Norte Goiano"],
    ["Posse", "Nordeste Goiano"],
    ["Alto Paraíso de Goiás", "Nordeste Goiano"],
    ["Cavalcante", "Nordeste Goiano"],
    ["Itumbiara", "Sul Goiano"],
    ["Caldas Novas", "Sul Goiano"],
    ["Morrinhos", "Sul Goiano"],
].map(([nome, regiao]) => ({ nome, regiao }));

export const regiaoDoMunicipio = (nome) => MUNICIPIOS.find((m) => m.nome === nome)?.regiao ?? "";
