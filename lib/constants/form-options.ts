/** Valores espelhados do formulário n8n / campos Azure. */

export const UNIDADES_NEGOCIO = [
  "MATRIZ",
  "FILIAL",
  "REVENDAS",
  "BYTOKEN",
  "SITTAX GERAL",
] as const;

export const DEPARTAMENTOS = [
  "SISTEMAS INTERNOS",
  "RECEITA",
  "ENGENHARIA",
  "FINANCEIRO",
  "CX",
  "DIRETORIA",
  "RH / DP / JURIDICO",
] as const;

export const ONDE_AFETANDO = [
  "AUTOMAÇÕES",
  "DEPARTAMENTO PESSOAL",
  "COBRANÇA",
  "CONSULTOR",
  "PRE VENDAS",
  "PRODUTOS",
  "IMPLANTAÇÃO",
  "INSIDE SALES",
  "SUPORTE",
  "MARKETING",
  "RECLAME AQUI",
  "RECURSOS HUMANOS",
  "RETENÇÃO",
  "USABILIDADE",
  "CONTRATO",
] as const;

export const FERRAMENTAS = [
  "CHATWOOT",
  "PIPERUN",
  "MOVIDESK",
  "PAINEL ADMIN",
  "GOOGLE",
  "MICROSOFT",
  "SITTAX RT",
  "SITTAX REC",
  "CONEXA",
  "EQUIPAMENTOS",
  "DISPARO NO WHATSAPP",
  "RANKING DE VENDAS",
  "WHATSAPP API OFICIAL",
  "SITTAX SIMPLES",
  "ACESSOS",
  "SITTAX RECUPERA",
  "SITTAX ST",
  "API4COM",
  "FALEVONO",
  "DRIVA",
  "INBOTIX",
  "BYTOKEN",
  "AGILLIZA",
  "GREATPAGES",
  "TELEVISÃO",
  "INTERNET",
  "N8N",
  "TEAMS",
] as const;

export const IMPACTOS_OPERACIONAIS = [
  "REDUÇÃO DE CHURN",
  "AUMENTA MRR",
  "MELHORAR INDICE DE CLIMA ORGANIZACIONAL",
] as const;

export type UnidadeNegocio = (typeof UNIDADES_NEGOCIO)[number];
export type Departamento = (typeof DEPARTAMENTOS)[number];
export type OndeAfetando = (typeof ONDE_AFETANDO)[number];
export type Ferramenta = (typeof FERRAMENTAS)[number];
export type ImpactoOperacional = (typeof IMPACTOS_OPERACIONAIS)[number];
