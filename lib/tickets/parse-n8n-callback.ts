export type ParsedN8nCallback = {
  ticketId: string;
  workItemId?: number;
  workItemUrl?: string;
  error?: string;
  status: "success" | "error";
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function pickTicketId(data: Record<string, unknown>): string | null {
  const id = data.ticketId ?? data.ticket_id ?? data.TicketNumero;
  if (typeof id !== "string" && typeof id !== "number") return null;
  const text = String(id).trim();
  return text.length > 0 ? text : null;
}

function pickWorkItemId(data: Record<string, unknown>): number | undefined {
  const candidates = [
    data.workItemId,
    data.work_item_id,
    data.id,
    asRecord(data.fields)?.["System.Id"],
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      return candidate;
    }
    if (typeof candidate === "string" && /^\d+$/.test(candidate)) {
      return Number(candidate);
    }
  }
  return undefined;
}

function pickWorkItemUrl(data: Record<string, unknown>): string | undefined {
  const links = asRecord(data._links);
  const html = links ? asRecord(links.html) : null;
  const href = html?.href;
  if (typeof href === "string" && href.startsWith("http")) return href;

  const url = data.workItemUrl ?? data.url;
  if (typeof url === "string" && url.startsWith("http")) return url;
  return undefined;
}

function pickError(data: Record<string, unknown>): string | undefined {
  const err = data.error ?? data.message ?? data.erro;
  return typeof err === "string" && err.trim() ? err.trim() : undefined;
}

/** Interpreta o corpo enviado pelo n8n após criar o work item no Azure. */
export function parseN8nCallbackBody(body: unknown): ParsedN8nCallback | null {
  const data = asRecord(body);
  if (!data) return null;

  const ticketId = pickTicketId(data);
  if (!ticketId) return null;

  const error = pickError(data);
  const workItemId = pickWorkItemId(data);
  const workItemUrl = pickWorkItemUrl(data);

  if (error) {
    return { ticketId, status: "error", error, workItemId, workItemUrl };
  }

  return {
    ticketId,
    status: "success",
    workItemId,
    workItemUrl,
  };
}
