export type CreateTicketInput = {
  resumo: string;
  nomeSolicitante: string;
  departamento: string;
  unidadeNegocio: string;
  oQueDeveSerFeito: string;
  comoDeveFicar: string;
  ferramentas: string;
  travaOperacional: string;
  ondeAfetando: string;
  emailSolicitante: string;
};

/** Corpo enviado ao webhook n8n (POST). */
export type TicketWebhookPayload = CreateTicketInput & {
  ticketId: string;
  submittedAt: string;
  anonymous: boolean;
  submittedBy: {
    id: string;
    email: string;
    name: string;
  } | null;
};

export type AzureWorkItemResponse = {
  id?: number;
  rev?: number;
  url?: string;
  fields?: Record<string, unknown>;
  _links?: {
    html?: { href?: string };
    workItemUpdates?: { href?: string };
  };
};
