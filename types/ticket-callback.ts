export type TicketCallbackStatus = "pending" | "success" | "error";

export type TicketCallbackRecord = {
  ticketId: string;
  status: TicketCallbackStatus;
  workItemId?: number;
  workItemUrl?: string;
  error?: string;
  updatedAt: string;
};
