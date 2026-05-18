"use client";

import {useEffect} from "react";
import {CheckCircle2, ExternalLink, X} from "lucide-react";

export type TicketSuccessData = {
    workItemId: number;
    workItemUrl?: string;
};

type TicketSuccessDialogProps = {
    open: boolean;
    data: TicketSuccessData | null;
    onClose: () => void;
};

export function TicketSuccessDialog({
                                        open,
                                        data,
                                        onClose,
                                    }: TicketSuccessDialogProps) {
    useEffect(() => {
        if (!open) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") onClose();
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [open, onClose]);

    if (!data) return null;

    return (
        <dialog className={`modal ${open ? "modal-open" : ""}`}>
            <div className="modal-box max-w-lg rounded-2xl border border-base-300/80 p-0 overflow-hidden">
                <button
                    type="button"
                    className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 z-10"
                    onClick={onClose}
                    aria-label="Fechar dialog"
                >
                    <X className="size-4"/>
                </button>

                <div className="bg-primary/10 px-6 py-8 text-center border-b border-base-300/60">
                    <div
                        className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
                        <CheckCircle2 className="size-8"/>
                    </div>
                    <h3 className="text-xl font-bold text-base-content">Chamado criado</h3>
                    <p className="mt-2 text-sm text-base-content/60">
                        Sua solicitação foi registrada com sucesso.
                    </p>
                </div>

                <ul className="px-6 py-5 space-y-3 text-sm">
                    <li className="flex justify-between items-center rounded-lg bg-base-200/60 px-4 py-3">
                        <span className="text-base-content/55">Ticket Azure</span>
                        <span className="font-bold text-primary text-lg">#{data.workItemId}</span>
                    </li>
                </ul>

                <div className="flex flex-col sm:flex-row gap-2 px-6 pb-6">
                    {data.workItemUrl ? (
                        <a
                            href={data.workItemUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary gap-2 flex-1"
                        >
                            <ExternalLink className="size-4"/>
                            Abrir no Azure
                        </a>
                    ) : null}
                    <button type="button" className="btn btn-ghost flex-1" onClick={onClose}>
                        Novo chamado
                    </button>
                </div>
            </div>
            <form method="dialog" className="modal-backdrop bg-black/50">
                <button type="button" onClick={onClose} aria-label="Fechar">
                    fechar
                </button>
            </form>
        </dialog>
    );
}
