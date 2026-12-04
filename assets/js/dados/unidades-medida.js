/**
 * Unidades de medida das Entregas (proposta "Entregas 2").
 *
 * A unidade de medida é um cadastro à parte, como o indicador: criada uma vez e reaproveitada por várias Entregas —
 * o hospital gerido por OS e o mantido pelo Estado acompanham os mesmos "Leitos", e por isso ficam comparáveis no
 * monitoramento. Cada Entrega reúne várias; ao menos uma recebe meta no PPA, as demais são de acompanhamento.
 */
const EXEMPLOS = [
    ["um-leitos", "Leitos disponíveis", "Leitos em operação na unidade", "Mensal", "SIGUS/DATASUS"],
    ["um-unidade", "Unidades em funcionamento", "Unidades abertas e operando no período", "Anual", "Registro do órgão"],
    ["um-pessoas", "Pessoas atendidas", "Pessoas distintas atendidas no período", "Mensal", "Sistema do órgão"],
    ["um-refeicoes", "Refeições servidas", "Refeições entregues ao público", "Mensal", "Relatório de operação"],
    ["um-familias", "Famílias beneficiadas", "Famílias que receberam o benefício", "Mensal", "CadÚnico"],
    ["um-vagas", "Vagas ofertadas", "Capacidade ofertada", "Anual", "Registro do órgão"],
    ["um-municipios", "Municípios atendidos", "Municípios alcançados no período", "Anual", "Registro do órgão"],
    ["um-capacitados", "Profissionais capacitados", "Pessoas que concluíram a capacitação", "Semestral", "Certificados emitidos"],
    ["um-toneladas", "Toneladas adquiridas", "Volume de alimentos ou insumos adquiridos", "Mensal", "Notas fiscais"],
    ["um-jovens", "Jovens encaminhados", "Jovens encaminhados a vagas de trabalho", "Mensal", "Sistema de intermediação"],
    ["um-obras", "Obras concluídas", "Obras que atingiram 100% de execução", "Anual", "GoMap"],
    ["um-km", "Trechos concluídos", "Trechos rodoviários entregues", "Anual", "GoMap"],
    ["um-marcos", "Percentual de implantação", "Avanço das etapas previstas (0 a 100%)", "Semestral", "Cronograma do projeto"],
];

export function garantirUnidadesDeMedida(base) {
    base.unidadesMedida ??= [];
    for (const [id, nome, descricao, periodicidade, fonte] of EXEMPLOS) {
        if (!base.unidadesMedida.some((u) => u.id === id)) base.unidadesMedida.push({ id, ppaId: "", nome, descricao, periodicidade, fonte });
    }
}
