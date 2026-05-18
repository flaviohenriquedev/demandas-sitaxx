import {PublicShell} from "@/components/layout/public-shell";
import {TicketForm} from "@/components/tickets/ticket-form";

export const metadata = {
    title: "Chamado anônimo · Demandas Sittax",
    description: "Abra um chamado sem necessidade de login",
};

export default function ChamadoAnonimoPage() {
    return (
        <PublicShell>
            <TicketForm anonymous/>
        </PublicShell>
    );
}
