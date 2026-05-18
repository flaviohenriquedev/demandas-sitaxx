"use client";

import {useCallback, useEffect, useRef} from "react";
import type {TicketSuccessData} from "@/components/tickets/ticket-success-dialog";

export type TicketPollHandlers = {
    onSuccess: (data: TicketSuccessData) => void;
    onError: (message: string) => void;
    onTimeout: () => void;
};

const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 120_000;

export function useTicketStatusPoll(
    ticketId: string | null,
    enabled: boolean,
    handlers: TicketPollHandlers,
) {
    const handlersRef = useRef(handlers);
    const poll = useCallback(async (id: string) => {
        const response = await fetch(`/api/tickets/${id}/status`, {
            cache: "no-store",
        });

        if (response.status === 404) {
            return {
                status: "pending" as const,
                workItemId: undefined,
                workItemUrl: undefined,
                error: undefined,
            };
        }

        const json = (await response.json()) as {
            status?: string;
            workItemId?: number;
            workItemUrl?: string;
            error?: string;
        };

        return {
            status:
                json.status === "success" ||
                json.status === "error" ||
                json.status === "pending"
                    ? json.status
                    : "pending",
            workItemId: json.workItemId,
            workItemUrl: json.workItemUrl,
            error: json.error,
        };
    }, []);

    useEffect(() => {
        handlersRef.current = handlers;
    }, [handlers]);

    useEffect(() => {
        if (!enabled || !ticketId) return;

        let cancelled = false;
        const startedAt = Date.now();
        const activeTicketId = ticketId;

        async function run() {
            while (!cancelled) {
                try {
                    const result = await poll(activeTicketId);

                    if (cancelled) return;

                    if (result.status === "success" && result.workItemId != null) {
                        handlersRef.current.onSuccess({
                            workItemId: result.workItemId,
                            workItemUrl: result.workItemUrl,
                        });
                        return;
                    }

                    if (result.status === "error") {
                        handlersRef.current.onError(
                            result.error ?? "Falha ao criar chamado no Azure",
                        );
                        return;
                    }
                } catch {
                    if (cancelled) return;
                    handlersRef.current.onError("Erro ao consultar status do chamado");
                    return;
                }

                if (Date.now() - startedAt >= POLL_TIMEOUT_MS) {
                    handlersRef.current.onTimeout();
                    return;
                }

                await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
            }
        }

        void run();

        return () => {
            cancelled = true;
        };
    }, [enabled, ticketId, poll]);
}
