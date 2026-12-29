/**
 * Programa 1044 — Somos Todos Iguais, como está no Projeto de Lei do PPA 2024–2027 de Goiás (Anexo, pp. 289–292):
 * descrição, resultado esperado, iniciativas, órgãos, produtos, unidades de medida, metas e valores.
 *
 * O protótipo é de outro ciclo: a meta e o valor de quatro anos são repartidos em partes iguais pelos anos do plano.
 * Os códigos são os dos produtos no PL, que não traz o código da Ação Orçamentária.
 */
const SEDS = "Secretaria de Desenvolvimento Social";

export const PROGRAMA_1044 = {
    descricao:
        "O programa tem o objetivo de prevenir e repreender a discriminação e violência para garantir os direitos assegurados às mulheres, às pessoas LGBTQIA, negros e comunidades tradicionais, para assim criar uma sociedade mais igualitária.",
    resultadoEsperado: "Redução da discriminação e da violência que atingem as mulheres, as pessoas LGBTQIA, os negros e as comunidades tradicionais.",
};

/* produto: [código, nome, unidade de medida, categoria da Entrega, meta 2024–2027, financeiro 2024–2027] */
export const INICIATIVAS_1044 = [
    {
        orgao: "Polícia Militar",
        nome: "Prevenção e repressão ao crime contra mulheres em situação de vulnerabilidade",
        descricao:
            "O objetivo central consiste em reduzir os casos de violência dirigidos a mulheres em situação de vulnerabilidade, contemplando todas as manifestações desse desafio, como violência doméstica, psicológica, física, moral, patrimonial e sexual.",
        status: "enviada",
        causas: ["c1"],
        produtos: [["18168", "Gestão da iniciativa de prevenção e repressão ao crime contra mulheres em situação de vulnerabilidade", "um-unidade", "11", 4, 4000000]],
    },
    {
        orgao: SEDS,
        nome: "Apoio aos municípios para o desenvolvimento social das comunidades tradicionais",
        descricao: "Realização de ações de desenvolvimento social e assistencial nas comunidades tradicionais do Estado de Goiás.",
        status: "validada",
        causas: ["c2"],
        produtos: [["18734", "Município apoiado para o desenvolvimento social das comunidades tradicionais e igualdade racial", "um-pessoas", "04", 30, 4000000]],
    },
    {
        orgao: SEDS,
        nome: "Auxílio financeiro a entidades sem fins lucrativos",
        descricao: "Realização de auxílio financeiro para custeio de taxas e auxílio nutricional das entidades sociais sem fins lucrativos.",
        status: "em_analise",
        causas: ["c2"],
        produtos: [["18735", "Entidade beneficiada com auxílio financeiro (taxas e nutricional)", "um-unidade", "01", 1730, 111000000]],
    },
    {
        orgao: SEDS,
        nome: "Discriminação e violência não!",
        descricao:
            "Realização de campanhas, ações e grupos reflexivos com foco na diminuição da discriminação, violência e violações de direitos humanos às mulheres, pessoas LGBTQIAPN+, população negra e comunidades tradicionais.",
        status: "em_preenchimento",
        causas: ["c1"],
        produtos: [["19194", "Gestão da iniciativa Discriminação e violência não!", "um-pessoas", "04", 1, 6500000]],
    },
    {
        orgao: SEDS,
        nome: "Renda social e segurança alimentar",
        descricao: "Ações de auxílio financeiro e ações de segurança alimentar a pessoas em situação de vulnerabilidade social no Estado de Goiás.",
        status: "enviada",
        causas: ["c2"],
        produtos: [
            ["19187", "Cestas básicas entregues", "um-unidade", "08", 100000, 40500000],
            ["18739", "Família acolhedora beneficiada", "um-familias", "01", 115, 9500000],
            ["18740", "Mães em situação de vulnerabilidade beneficiadas com auxílio financeiro (Mães de Goiás)", "um-pessoas", "01", 480000, 1021913237.52],
            ["18738", "Mulher vítima de violência beneficiada com auxílio financeiro (Goiás por Elas)", "um-pessoas", "01", 5000, 54000000],
            ["19186", "Pessoa beneficiada com crédito social", "um-pessoas", "01", 350, 5500000],
            ["18737", "Pessoa idosa beneficiada com auxílio financeiro (Programa Dignidade)", "um-pessoas", "01", 36000, 92000000],
        ],
    },
];

export const idDaAcao1044 = (codigo) => `1044-${codigo}`;
