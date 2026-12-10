/**
 * Modelos de e-mail do SIPLAM (proposta em validação, em validacao-ux.html).
 *
 * Um só esqueleto para todos: cabeçalho com a marca, título, o texto, um quadro com os dados do registro, um botão e o
 * rodapé. O HTML é em tabelas com estilo na própria linha porque é o que os programas de e-mail entendem — folha de
 * estilo externa e flexbox se perdem no Outlook. Pessoas e registros são de exemplo.
 */
const BASE = "https://felippeissa.github.io/SIPLAM/";

export const MODELOS = [
    {
        id: "devolvida", grupo: "Fluxo", nome: "Devolução", quando: "A Central ou a chefia devolve um registro", para: "Ana Paula Moreira <ana.moreira@goias.gov.br>",
        assunto: "[SIPLAM] Iniciativa devolvida para ajuste", tom: "#b7791f", titulo: "Sua iniciativa voltou para ajuste",
        texto: "Olá, Ana Paula. Maria Fonseca devolveu a iniciativa abaixo. Veja o que precisa ser ajustado e reenvie.",
        dados: [["Iniciativa", "Fortalecimento das cadeias curtas de alimentos"], ["Devolvida por", "Maria Fonseca, Área Central"], ["Justificativa", "Detalhar o público atendido e vincular a causa que a iniciativa enfrenta."], ["Quando", "04/12/2026 09:40"]],
        botao: "Ajustar iniciativa", link: "iniciativa.html?id=ini-3",
    },
    {
        id: "aprovar", grupo: "Fluxo", nome: "Aguardando aprovação", quando: "Algo passa a esperar uma decisão sua", para: "Renata Barbosa <renata.barbosa@goias.gov.br>",
        assunto: "[SIPLAM] Iniciativa aguardando sua aprovação", tom: "#1c84c6", titulo: "Há uma iniciativa esperando sua aprovação",
        texto: "Olá, Renata. A iniciativa abaixo foi enviada e só segue para a Área Central depois da sua aprovação.",
        dados: [["Iniciativa", "Ampliação da rede pública de alimentação"], ["Enviada por", "Vagner Ribeiro, Planejamento setorial"], ["Entregas", "3"], ["Quando", "04/12/2026 11:15"]],
        botao: "Revisar e decidir", link: "iniciativa.html?id=ini-1",
    },
    {
        id: "validada", grupo: "Fluxo", nome: "Validação", quando: "O registro é validado", para: "Vagner Ribeiro <vagner.ribeiro@goias.gov.br>",
        assunto: "[SIPLAM] Iniciativa validada", tom: "#157f68", titulo: "Sua iniciativa foi validada",
        texto: "Olá, Vagner. A Área Central validou a iniciativa abaixo. Nenhuma ação é necessária.",
        dados: [["Iniciativa", "Implantação da rede de centros-dia"], ["Validada por", "Maria Fonseca, Área Central"], ["Quando", "04/12/2026 15:20"]],
        botao: "Ver iniciativa", link: "iniciativas.html",
    },
    {
        id: "prazo", grupo: "Fluxo", nome: "Prazo", quando: "Faltam poucos dias para fechar a janela", para: "Ana Paula Moreira <ana.moreira@goias.gov.br>",
        assunto: "[SIPLAM] Faltam 3 dias para enviar sua contribuição", tom: "#c53030", titulo: "O prazo de envio está acabando",
        texto: "Olá, Ana Paula. A janela de contribuição do PPA 2028–2031 fecha em 3 dias, e ainda há iniciativas do órgão sem envio.",
        dados: [["Órgão", "Secretaria de Desenvolvimento Social"], ["Pendentes de envio", "2 iniciativas"], ["Prazo final", "16/12/2026 18:00"]],
        botao: "Ver pendências", link: "iniciativas.html",
    },
    {
        id: "mensagem", grupo: "Fluxo", nome: "Mensagem não lida", quando: "Uma mensagem do chat fica sem leitura", para: "Vagner Ribeiro <vagner.ribeiro@goias.gov.br>",
        assunto: "[SIPLAM] Você tem uma mensagem não lida", tom: "#157f68", titulo: "Maria Fonseca escreveu para você",
        texto: "Olá, Vagner. Há uma mensagem esperando sua resposta no chat do plano.",
        dados: [["De", "Maria Fonseca"], ["Mensagem", "Consegue confirmar a meta de 2029 da entrega de restaurantes?"], ["Quando", "04/12/2026 16:02"]],
        botao: "Responder", link: "ppa-detalhe.html",
    },
    {
        id: "solicitacao", grupo: "Acesso", nome: "Solicitação recebida", quando: "A pessoa pede acesso", para: "Marina Alves <marina.alves@goias.gov.br>",
        assunto: "[SIPLAM] Recebemos sua solicitação de acesso", tom: "#157f68", titulo: "Sua solicitação está em análise",
        texto: "Olá, Marina. Recebemos seu pedido de acesso. Você será avisada por e-mail quando houver uma decisão.",
        dados: [["Órgão", "Secretaria de Saúde"], ["Perfil pretendido", "Planejamento setorial"], ["Enviada em", "04/12/2026 10:00"]],
        botao: "", link: "",
    },
    {
        id: "aprovado", grupo: "Acesso", nome: "Acesso aprovado", quando: "O administrador aprova o cadastro", para: "Marina Alves <marina.alves@goias.gov.br>",
        assunto: "[SIPLAM] Seu acesso foi liberado", tom: "#157f68", titulo: "Seu acesso está liberado",
        texto: "Olá, Marina. Você já pode entrar no SIPLAM com o perfil abaixo.",
        dados: [["Perfil", "Planejamento setorial"], ["Órgão", "Secretaria de Saúde"], ["Login", "marina.alves"]],
        botao: "Entrar no SIPLAM", link: "index.html",
    },
    {
        id: "reprovado", grupo: "Acesso", nome: "Acesso não aprovado", quando: "O administrador reprova o cadastro", para: "Marina Alves <marina.alves@goias.gov.br>",
        assunto: "[SIPLAM] Sua solicitação de acesso não foi aprovada", tom: "#c53030", titulo: "Não foi possível liberar seu acesso",
        texto: "Olá, Marina. Sua solicitação não foi aprovada. Se achar que houve engano, ajuste os dados e peça novamente.",
        dados: [["Motivo", "O órgão informado não corresponde ao seu vínculo funcional."], ["Decidido em", "04/12/2026 14:30"]],
        botao: "Solicitar novamente", link: "registrar.html",
    },
    {
        id: "senha", grupo: "Acesso", nome: "Recuperar senha", quando: "A pessoa pede nova senha", para: "Marina Alves <marina.alves@goias.gov.br>",
        assunto: "[SIPLAM] Redefinição de senha", tom: "#157f68", titulo: "Defina uma nova senha",
        texto: "Olá, Marina. Recebemos um pedido para redefinir sua senha. O link vale por 30 minutos. Se não foi você, ignore este e-mail.",
        dados: [["Pedido em", "04/12/2026 17:45"], ["Validade do link", "30 minutos"]],
        botao: "Redefinir senha", link: "recuperar-senha.html",
    },
];

export const REMETENTE = "SIPLAM <nao-responda@goias.gov.br>";

const e = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const FONTE = "font-family:Arial,Helvetica,sans-serif;";

/** O corpo do e-mail, pronto para o programa de e-mail: 600 px, tabelas e estilo na linha. */
export function corpoDoEmail(m) {
    const linhas = m.dados
        .map(([r, v]) => `<tr><td style="${FONTE}padding:6px 12px;font-size:12px;color:#6b7684;width:150px;vertical-align:top">${e(r)}</td><td style="${FONTE}padding:6px 12px;font-size:13px;color:#2c2d39;vertical-align:top">${e(v)}</td></tr>`)
        .join("");
    const botao = m.botao
        ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 8px"><tr><td style="background:#157f68;border-radius:6px"><a href="${BASE}${m.link}" style="${FONTE}display:inline-block;padding:11px 22px;font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none">${e(m.botao)}</a></td></tr></table>`
        : "";
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(m.assunto)}</title></head>
<body style="margin:0;padding:0;background:#f1f3f6">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f3f6"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e3e7ee;border-radius:8px">
<tr><td style="${FONTE}padding:20px 28px;border-bottom:3px solid ${m.tom}"><span style="font-size:20px;font-weight:bold;color:#0f2f57">SIPLAM</span> <span style="font-size:20px;font-weight:bold;color:#1ab394">3.0</span><div style="font-size:11px;color:#6b7684">PPA 2028–2031 · Estado de Goiás</div></td></tr>
<tr><td style="padding:24px 28px">
<h1 style="${FONTE}margin:0 0 10px;font-size:18px;color:#2c2d39">${e(m.titulo)}</h1>
<p style="${FONTE}margin:0 0 16px;font-size:14px;line-height:21px;color:#4c4c5c">${e(m.texto)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f9fb;border:1px solid #e3e7ee;border-radius:6px">${linhas}</table>
${botao}
</td></tr>
<tr><td style="${FONTE}padding:16px 28px;border-top:1px solid #e3e7ee;font-size:11px;line-height:17px;color:#6b7684">Mensagem automática do SIPLAM. Não responda este e-mail.<br>Secretaria de Estado da Economia de Goiás</td></tr>
</table>
</td></tr></table>
</body></html>`;
}
