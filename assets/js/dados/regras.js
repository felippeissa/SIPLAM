import { ACOES, ANOS, EXECUCAO_SIAFIC, IPOFS, PROJETOS } from "./seed.js";
import { categoriaDaEntrega } from "./categorias-entrega.js";
import {
  acoesDaEntrega,
  acoesDoIpof,
  fontesDoIpof,
  linhasDaEntrega,
  linhasDaIniciativa,
  linhasDoProjeto,
  entregaDaAcao,
  totalDaAcao,
  projetoPorIdSimples,
  totalDoIpof
} from "./financeiro.js";
const STATUS_LABEL = {
  em_preenchimento: "Em preenchimento",
  enviada: "Enviada",
  em_analise: "Em revis\xE3o pela \xC1rea Central",
  devolvida: "Devolvida para ajuste",
  validada: "Validada",
  divergencia: "Divergência reportada",
  inativa: "Inativa"
};
const STATUS_CURTO = {
  em_preenchimento: "Em preenchimento",
  enviada: "Enviada",
  em_analise: "Em revis\xE3o",
  devolvida: "Devolvida",
  validada: "Validada",
  divergencia: "Divergência",
  inativa: "Inativa"
};
const COMPORTAMENTOS = [
  { id: "acumulativa", nome: "Acumulativa", ajuda: "Os valores anuais se somam ao longo do plano." },
  { id: "fluxo", nome: "Fluxo anual", ajuda: "Cada ano tem seu pr\xF3prio volume, sem soma." },
  { id: "estoque", nome: "Estoque", ajuda: "O valor representa a situa\xE7\xE3o existente ao final do ano." },
  { id: "percentual", nome: "Percentual/Taxa", ajuda: "O valor \xE9 uma propor\xE7\xE3o, n\xE3o uma quantidade." },
  { id: "marco", nome: "Marco", ajuda: "Ocorre uma \xFAnica vez, em um ano espec\xEDfico." }
];
const TERRITORIO_LABEL = {
  estadual: "Abrang\xEAncia estadual",
  territorializavel: "Territorializ\xE1vel",
  regional: "Regional",
  municipal: "Municipal",
  nao_territorializavel: "N\xE3o territorializ\xE1vel"
};
function podeEditar(status) {
  return status === "em_preenchimento" || status === "devolvida" || status === "divergencia";
}
function moeda(v) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}
function moedaCurta(v) {
  if (v >= 1e6) return `R$ ${(v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`;
  if (v >= 1e3) return `R$ ${(v / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} mil`;
  return moeda(v);
}
function ipofPorId(id) {
  const ipof = IPOFS.find((x) => x.id === id);
  if (!ipof) return null;
  return { ipof, projeto: projetoPorIdSimples(ipof.projetoId) };
}
function projetosDaEntrega(state, entregaId) {
  return state.vinculos.filter((v) => v.entregaId === entregaId).map((v) => PROJETOS.find((p) => p.id === v.projetoId)).filter((p) => !!p);
}
function ipofsDaEntrega(state, entregaId) {
  const mapa = /* @__PURE__ */ new Map();
  for (const l of linhasDaEntrega(state, entregaId)) {
    const atual = mapa.get(l.ipof.id) ?? { ipof: l.ipof, projeto: l.projeto, total: 0 };
    atual.total += l.total;
    mapa.set(l.ipof.id, atual);
  }
  return [...mapa.values()].sort((a, b) => b.total - a.total);
}
const totalDoIpofPpa = (ipofId) => {
  const ipof = IPOFS.find((x) => x.id === ipofId);
  return ipof ? totalDoIpof(ipof) : 0;
};
const resumoIpof = (ipof) => ({
  total: totalDoIpof(ipof),
  fontes: fontesDoIpof(ipof),
  acoes: acoesDoIpof(ipof)
});
const recursosDaEntrega = (state, entregaId) => linhasDaEntrega(state, entregaId).reduce((s, l) => s + l.total, 0);
const recursosDaIniciativa = (state, iniciativaId) => linhasDaIniciativa(state, iniciativaId).reduce((s, l) => s + l.total, 0);
const temVinculoOrcamentario = (state, entregaId) => acoesDaEntrega(state, entregaId).length > 0;
function descompassoProjeto(state, projetoId) {
  const projeto = PROJETOS.find((p) => p.id === projetoId);
  if (!projeto) return null;
  const noPpa = linhasDoProjeto(state, projetoId).reduce((s, l) => s + l.total, 0);
  return { projeto, noPpa, diferenca: projeto.valorGlobal - noPpa };
}
function pendenciasEntrega(state, e) {
  const p = [];
  // DOT (Especificação do SIPLAM 3.0): categoria, campos da categoria, subentregas, cesta e marcos.
  const cat = categoriaDaEntrega(e);
  if (!cat) p.push({ nivel: "impeditivo", campo: "categoria", texto: "Categoria da Entrega não escolhida", entregaId: e.id });
  else {
    const faltam = cat.campos.filter((c) => !String(e.atributos?.[c.id] ?? "").trim());
    if (faltam.length)
      p.push({ nivel: "impeditivo", campo: "categoria", texto: `Informações da categoria pendentes: ${faltam.map((c) => c.rotulo).join(", ")}`, entregaId: e.id });
    const subs = e.subentregas ?? [];
    if (cat.subentregas === "obrigatoria" && subs.length === 0)
      p.push({ nivel: "impeditivo", campo: "subentregas", texto: "A categoria exige ao menos uma Subentrega (cada obra ou trecho)", entregaId: e.id });
    if (cat.cesta === "obrigatoria" && (e.cesta ?? []).length === 0)
      p.push({ nivel: "impeditivo", campo: "cesta", texto: "A categoria exige ao menos um item na Cesta de Produtividade", entregaId: e.id });
  }
  if (e.exigeOrcamento === false) {
    const soma = (e.marcos ?? []).reduce((t, m) => t + (Number(m.peso) || 0), 0);
    if (!(e.marcos ?? []).length) p.push({ nivel: "impeditivo", campo: "orcamento", texto: "Entrega sem orçamento próprio exige cronograma de marcos físicos", entregaId: e.id });
    else if (soma !== 100) p.push({ nivel: "impeditivo", campo: "orcamento", texto: `Os pesos dos marcos somam ${soma}% — devem somar 100%`, entregaId: e.id });
  }
  if (!e.nome.trim()) p.push({ nivel: "impeditivo", campo: "nome", texto: "Nome da Entrega n\xE3o informado", entregaId: e.id });
  if (!e.unidadeMedida) p.push({ nivel: "impeditivo", campo: "unidade", texto: "Unidade de medida n\xE3o informada", entregaId: e.id });
  const faltando = ANOS.filter((a) => e.metas[a] === null || e.metas[a] === void 0);
  if (faltando.length === ANOS.length)
    p.push({ nivel: "impeditivo", campo: "metas", texto: "Nenhuma meta anual informada", entregaId: e.id });
  else if (faltando.length > 0)
    p.push({
      nivel: "impeditivo",
      campo: "metas",
      texto: `Meta n\xE3o informada em ${faltando.join(", ")}`,
      entregaId: e.id
    });
  const comp = e.comportamento ?? e.comportamentoSugerido;
  if (!comp) p.push({ nivel: "impeditivo", campo: "comportamento", texto: "Comportamento da meta n\xE3o definido", entregaId: e.id });
  else if (!e.comportamentoValidado)
    p.push({
      nivel: "alerta",
      campo: "comportamento",
      texto: "Comportamento sugerido pelo sistema ainda n\xE3o validado pelo \xF3rg\xE3o",
      entregaId: e.id
    });
  if (!e.territorio.tipo)
    p.push({ nivel: "impeditivo", campo: "territorio", texto: "Rela\xE7\xE3o com o territ\xF3rio n\xE3o informada", entregaId: e.id });
  else if (e.territorio.tipo === "municipal" && (e.territorio.municipios ?? []).length === 0 && !(e.subentregas ?? []).length)
    p.push({ nivel: "impeditivo", campo: "territorio", texto: "Nenhum município informado", entregaId: e.id });
  else if ((e.territorio.tipo === "territorializavel" || e.territorio.tipo === "regional") && e.territorio.regioes.length === 0)
    p.push({ nivel: "impeditivo", campo: "territorio", texto: "Distribui\xE7\xE3o territorial pendente", entregaId: e.id });
  if (!e.metodoComprovacao.trim())
    p.push({ nivel: "alerta", campo: "comprovacao", texto: "M\xE9todo de comprova\xE7\xE3o n\xE3o informado", entregaId: e.id });
  const projs = projetosDaEntrega(state, e.id).length;
  if (projs > 0)
    p.push({ nivel: "informacao", campo: "projetos", texto: `${projs} Projeto(s) GOMAP associado(s)`, entregaId: e.id });
  const acoes = acoesDaEntrega(state, e.id);
  const financeiro = recursosDaEntrega(state, e.id);
  if (acoes.length === 0 && e.exigeOrcamento === false)
    p.push({ nivel: "informacao", campo: "orcamento", texto: "Entrega sem orçamento próprio — acompanhada pelos marcos físicos", entregaId: e.id });
  else if (acoes.length === 0)
    p.push({
      nivel: "alerta",
      campo: "orcamento",
      texto: "Nenhuma A\xE7\xE3o Or\xE7ament\xE1ria vinculada \u2014 a Entrega n\xE3o possui financeiro no PPA",
      entregaId: e.id
    });
  else
    p.push({
      nivel: "informacao",
      campo: "orcamento",
      texto: `${acoes.length} A\xE7\xE3o(\xF5es) vinculada(s) \xB7 ${moedaCurta(financeiro)} no plano`,
      entregaId: e.id
    });
  return p;
}
function pendenciasIniciativa(state, ini) {
  const p = [];
  if (!ini.nome.trim()) p.push({ nivel: "impeditivo", campo: "nome", texto: "Nome da Iniciativa n\xE3o informado" });
  if (!ini.descricao.trim()) p.push({ nivel: "alerta", campo: "descricao", texto: "Detalhamento da Iniciativa n\xE3o informado" });
  if (ini.causas.length === 0)
    p.push({ nivel: "impeditivo", campo: "causas", texto: "Nenhuma causa do Programa relacionada \xE0 Iniciativa" });
  return p;
}
function resumoPendencias(ps) {
  return {
    impeditivos: ps.filter((x) => x.nivel === "impeditivo").length,
    alertas: ps.filter((x) => x.nivel === "alerta").length,
    informacoes: ps.filter((x) => x.nivel === "informacao").length
  };
}
function situacaoEntrega(state, e) {
  const ps = pendenciasEntrega(state, e);
  const r = resumoPendencias(ps);
  if (r.impeditivos > 0)
    return { tom: "impeditivo", texto: `${r.impeditivos} pend\xEAncia${r.impeditivos > 1 ? "s" : ""} impeditiva${r.impeditivos > 1 ? "s" : ""}` };
  if (r.alertas > 0) return { tom: "alerta", texto: `${r.alertas} alerta${r.alertas > 1 ? "s" : ""}` };
  return { tom: "ok", texto: "Completa" };
}
function comentariosDaIniciativa(state, iniciativaId) {
  const ids = state.entregas.filter((e) => e.iniciativaId === iniciativaId).map((e) => e.id);
  return state.comentarios.filter(
    (c) => c.alvoTipo === "iniciativa" && c.alvoId === iniciativaId || c.alvoTipo === "entrega" && ids.includes(c.alvoId)
  );
}
function iniciativasDoOrgao(state, programaId, orgao) {
  return state.iniciativas.filter((i) => i.programaId === programaId && i.orgao === orgao);
}
function entregasDaIniciativa(state, iniciativaId) {
  return state.entregas.filter((e) => e.iniciativaId === iniciativaId);
}
const DISPONIBILIZACAO_LABEL = {
  em_estruturacao: "Em estrutura\xE7\xE3o",
  pronto: "Pronto para disponibiliza\xE7\xE3o",
  disponivel: "Dispon\xEDvel para contribui\xE7\xF5es",
  encerrado: "Encerrado para novas contribui\xE7\xF5es",
  vigente: "Vigente"
};
const APTIDAO_LABEL = {
  incompleto: "Diagn\xF3stico incompleto",
  apto: "Apto"
};
function eixos(programas) {
  return [...new Set(programas.map((p) => p.eixo))].sort((a, b) => a.localeCompare(b));
}
function objetivos(programas, eixo) {
  return [
    ...new Set(programas.filter((p) => !eixo || eixo === "todos" || p.eixo === eixo).map((p) => p.objetivoEstrategico))
  ].sort((a, b) => a.localeCompare(b));
}
function programaPorId(state, id) {
  return state.programas.find((p) => p.id === id);
}
function semContribuicao(state, programaId, orgao) {
  return state.semContribuicao.some((x) => x.programaId === programaId && x.orgao === orgao);
}
function participacaoOrgao(state, programaId, orgao) {
  if (iniciativasDoOrgao(state, programaId, orgao).length > 0) return "com_contribuicao";
  if (semContribuicao(state, programaId, orgao)) return "sem_contribuicao";
  return "nao_avaliado";
}
const PARTICIPACAO_LABEL = {
  com_contribuicao: "Com contribui\xE7\xE3o",
  sem_contribuicao: "Sem contribui\xE7\xE3o informada",
  nao_avaliado: "N\xE3o avaliado"
};
function executadoDaEntrega(entregaId) {
  return EXECUCAO_SIAFIC[entregaId] ?? 0;
}
function executadoDaIniciativa(state, iniciativaId) {
  return entregasDaIniciativa(state, iniciativaId).reduce((s, e) => s + executadoDaEntrega(e.id), 0);
}
function previstoDaIniciativa(state, iniciativaId) {
  return recursosDaIniciativa(state, iniciativaId);
}
function financeiroIniciativa(state, iniciativaId) {
  const previsto = previstoDaIniciativa(state, iniciativaId);
  const executado = executadoDaIniciativa(state, iniciativaId);
  return { previsto, executado, percentual: previsto > 0 ? executado / previsto * 100 : null };
}
function financeiroProgramaOrgao(state, programaId, orgao) {
  const inis = iniciativasDoOrgao(state, programaId, orgao);
  const previsto = inis.reduce((s, i) => s + previstoDaIniciativa(state, i.id), 0);
  const executado = inis.reduce((s, i) => s + executadoDaIniciativa(state, i.id), 0);
  return { previsto, executado, percentual: previsto > 0 ? executado / previsto * 100 : null };
}
function pct(v) {
  return v === null ? "\u2014" : `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
}
function orgaosComContribuicao(state) {
  return [...new Set(state.iniciativas.map((i) => i.orgao))].sort((a, b) => a.localeCompare(b));
}
function resumoOrgao(state, orgao) {
  const inis = state.iniciativas.filter((i) => i.orgao === orgao);
  const programas = [...new Set(inis.map((i) => i.programaId))];
  const entregas = inis.reduce((s, i) => s + entregasDaIniciativa(state, i.id).length, 0);
  const previsto = inis.reduce((s, i) => s + previstoDaIniciativa(state, i.id), 0);
  const executado = inis.reduce((s, i) => s + executadoDaIniciativa(state, i.id), 0);
  const conta = (st) => inis.filter((i) => i.status === st).length;
  return {
    orgao,
    inis,
    programas,
    entregas,
    previsto,
    executado,
    emPreenchimento: conta("em_preenchimento"),
    enviadas: conta("enviada"),
    emAnalise: conta("em_analise"),
    devolvidas: conta("devolvida"),
    validadas: conta("validada")
  };
}
function prioridadePrograma(state, programaId, orgao) {
  if (semContribuicao(state, programaId, orgao)) return 6;
  const inis = iniciativasDoOrgao(state, programaId, orgao);
  if (inis.length === 0) return 5;
  if (inis.some((i) => i.status === "devolvida")) return 1;
  if (inis.some((i) => i.status === "em_preenchimento")) return 2;
  if (inis.some((i) => i.status === "enviada" || i.status === "em_analise")) return 3;
  return 4;
}
function buscaGlobal(state, termo, orgao) {
  const semAcento = (t) => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = semAcento(termo.trim());
  if (q.length < 2) return [];
  const bate = (...campos) => campos.some((c) => semAcento(c).includes(q));
  const out = [];
  for (const p of state.programas) {
    if (bate(p.nome, p.codigo))
      out.push({ id: p.id, tipo: "Programa", titulo: `${p.codigo} \u2014 ${p.nome}`, contexto: `${p.eixo} \xB7 ${p.objetivoEstrategico}`, to: "/programa/$id", params: { id: p.id } });
    for (const ind of p.indicadores)
      if (bate(ind.nome))
        out.push({ id: `${p.id}-${ind.nome}`, tipo: "Indicador", titulo: ind.nome, contexto: `Indicador de Programa \xB7 ${p.nome}`, to: "/programa/$id", params: { id: p.id } });
  }
  const inis = state.iniciativas.filter((i) => !orgao || i.orgao === orgao);
  for (const i of inis) {
    const p = programaPorId(state, i.programaId);
    if (bate(i.nome))
      out.push({ id: i.id, tipo: "Iniciativa", titulo: i.nome, contexto: `Programa ${p?.nome ?? "\u2014"} \xB7 ${i.orgao}`, to: "/iniciativa/$id", params: { id: i.id } });
    for (const ind of i.indicadores ?? [])
      if (bate(ind.nome))
        out.push({ id: ind.id, tipo: "Indicador", titulo: ind.nome, contexto: `Indicador de Iniciativa \xB7 ${i.nome}`, to: "/iniciativa/$id", params: { id: i.id } });
  }
  for (const e of state.entregas) {
    const i = state.iniciativas.find((x) => x.id === e.iniciativaId);
    if (!i || orgao && i.orgao !== orgao) continue;
    const p = programaPorId(state, i.programaId);
    if (bate(e.nome))
      out.push({ id: e.id, tipo: "Entrega", titulo: e.nome, contexto: `${p?.nome ?? "\u2014"} \u203A ${i.nome}`, to: "/entrega/$id", params: { id: e.id } });
  }
  for (const prj of PROJETOS) {
    if (orgao && prj.orgao !== orgao) continue;
    if (!bate(prj.nome, prj.codigo)) continue;
    const ents = state.vinculos.filter((v) => v.projetoId === prj.id).length;
    out.push({
      id: prj.id,
      tipo: "Projeto GOMAP",
      titulo: `${prj.codigo} \u2014 ${prj.nome}`,
      contexto: `${prj.orgao} \xB7 ${ents} Entrega(s) do PPA relacionadas`,
      to: "/central/analises/projetos",
      search: { q: prj.codigo }
    });
  }
  for (const acao of ACOES) {
    if (orgao && acao.orgao !== orgao) continue;
    if (!bate(acao.codigo, acao.nome)) continue;
    const entregaId = entregaDaAcao(state, acao.id);
    const entrega = entregaId ? state.entregas.find((e) => e.id === entregaId) : null;
    out.push({
      id: acao.id,
      tipo: "A\xE7\xE3o Or\xE7ament\xE1ria",
      titulo: `${acao.codigo} \u2014 ${acao.nome}`,
      contexto: `${moedaCurta(totalDaAcao(acao.id))} no SIAFIC \xB7 ${entrega ? `financia ${entrega.nome}` : "sem Entrega vinculada"}`,
      to: "/central/analises/ipofs",
      search: { q: acao.codigo }
    });
  }
  for (const ipof of IPOFS) {
    if (orgao && ipof.orgao !== orgao) continue;
    const projeto = projetoPorIdSimples(ipof.projetoId);
    if (!bate(ipof.codigo, ipof.nome, ...fontesDoIpof(ipof))) continue;
    out.push({
      id: ipof.id,
      tipo: "IPOF",
      titulo: `${ipof.codigo} \u2014 ${ipof.nome}`,
      contexto: `${fontesDoIpof(ipof).join(", ")} \xB7 ${projeto ? projeto.codigo : "sem Projeto"} \xB7 ${moedaCurta(totalDoIpof(ipof))}`,
      to: "/central/analises/ipofs",
      search: { q: ipof.codigo }
    });
  }
  return out.slice(0, 30);
}
const COBERTURA_LABEL = {
  direta: "Cobertura direta",
  sem: "Sem atua\xE7\xE3o cadastrada"
};
function coberturaCausa(state, programaId, causaId) {
  const inisPrograma = state.iniciativas.filter((i) => i.programaId === programaId);
  const diretas = inisPrograma.filter((i) => i.causas.includes(causaId));
  const entregas = state.entregas.filter((e) => diretas.some((i) => i.id === e.iniciativaId));
  const orgaos = [...new Set(diretas.map((i) => i.orgao))].sort((a, b) => a.localeCompare(b));
  return {
    cobertura: diretas.length > 0 ? "direta" : "sem",
    iniciativas: diretas,
    entregas,
    orgaos,
    diretas
  };
}
export {
  APTIDAO_LABEL,
  COBERTURA_LABEL,
  COMPORTAMENTOS,
  DISPONIBILIZACAO_LABEL,
  PARTICIPACAO_LABEL,
  STATUS_CURTO,
  STATUS_LABEL,
  TERRITORIO_LABEL,
  buscaGlobal,
  coberturaCausa,
  comentariosDaIniciativa,
  descompassoProjeto,
  eixos,
  entregasDaIniciativa,
  executadoDaEntrega,
  executadoDaIniciativa,
  financeiroIniciativa,
  financeiroProgramaOrgao,
  iniciativasDoOrgao,
  ipofPorId,
  ipofsDaEntrega,
  moeda,
  moedaCurta,
  objetivos,
  orgaosComContribuicao,
  participacaoOrgao,
  pct,
  pendenciasEntrega,
  pendenciasIniciativa,
  podeEditar,
  previstoDaIniciativa,
  prioridadePrograma,
  programaPorId,
  projetosDaEntrega,
  recursosDaEntrega,
  recursosDaIniciativa,
  resumoIpof,
  resumoOrgao,
  resumoPendencias,
  semContribuicao,
  situacaoEntrega,
  temVinculoOrcamentario,
  totalDoIpofPpa
};
