import type { TicketCallbackRecord, TicketCallbackStatus } from "@/types/ticket-callback";

const TTL_MS = 30 * 60 * 1000;

type StoreEntry = TicketCallbackRecord & { expiresAt: number };

declare global {
  // eslint-disable-next-line no-var
  var ticketCallbackStore: Map<string, StoreEntry> | undefined;
}

function getStore(): Map<string, StoreEntry> {
  if (!global.ticketCallbackStore) {
    global.ticketCallbackStore = new Map();
  }
  return global.ticketCallbackStore;
}

function pruneExpired(): void {
  const store = getStore();
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (entry.expiresAt <= now) store.delete(key);
  }
}

function write(entry: TicketCallbackRecord): TicketCallbackRecord {
  pruneExpired();
  const store = getStore();
  const record: StoreEntry = {
    ...entry,
    expiresAt: Date.now() + TTL_MS,
  };
  store.set(entry.ticketId, record);
  return {
    ticketId: record.ticketId,
    status: record.status,
    workItemId: record.workItemId,
    workItemUrl: record.workItemUrl,
    error: record.error,
    updatedAt: record.updatedAt,
  };
}

export function setTicketPending(ticketId: string): TicketCallbackRecord {
  return write({
    ticketId,
    status: "pending",
    updatedAt: new Date().toISOString(),
  });
}

export function setTicketSuccess(
  ticketId: string,
  data: { workItemId?: number; workItemUrl?: string },
): TicketCallbackRecord {
  return write({
    ticketId,
    status: "success",
    workItemId: data.workItemId,
    workItemUrl: data.workItemUrl,
    updatedAt: new Date().toISOString(),
  });
}

export function setTicketError(
  ticketId: string,
  error: string,
): TicketCallbackRecord {
  return write({
    ticketId,
    status: "error",
    error,
    updatedAt: new Date().toISOString(),
  });
}

export function getTicketStatus(
  ticketId: string,
): TicketCallbackRecord | null {
  pruneExpired();
  const entry = getStore().get(ticketId);
  if (!entry) return null;
  return {
    ticketId: entry.ticketId,
    status: entry.status,
    workItemId: entry.workItemId,
    workItemUrl: entry.workItemUrl,
    error: entry.error,
    updatedAt: entry.updatedAt,
  };
}
