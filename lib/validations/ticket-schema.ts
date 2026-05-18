import {z} from "zod";
import {
    DEPARTAMENTOS,
    FERRAMENTAS,
    IMPACTOS_OPERACIONAIS,
    ONDE_AFETANDO,
    UNIDADES_NEGOCIO,
} from "@/lib/constants/form-options";

const richHtmlField = z
    .string()
    .min(1, "Campo obrigatório")
    .refine(
        (value) => value.replace(/<[^>]*>/g, "").trim().length > 0,
        "Informe o conteúdo",
    );

function requiredOption<T extends readonly string[]>(
    options: T,
    message: string,
) {
    return z
        .string()
        .min(1, message)
        .refine(
            (value): value is T[number] =>
                (options as readonly string[]).includes(value),
            {message},
        );
}

const ticketCoreSchema = z.object({
    resumo: z
        .string()
        .min(5, "Resumo muito curto")
        .max(255, "Resumo deve ter no máximo 255 caracteres"),
    departamento: requiredOption(DEPARTAMENTOS, "Selecione um departamento"),
    unidadeNegocio: requiredOption(
        UNIDADES_NEGOCIO,
        "Selecione a unidade de negócio",
    ),
    oQueDeveSerFeito: richHtmlField,
    comoDeveFicar: richHtmlField,
    ferramentas: requiredOption(FERRAMENTAS, "Selecione a ferramenta"),
    travaOperacional: requiredOption(
        IMPACTOS_OPERACIONAIS,
        "Selecione o impacto",
    ),
    ondeAfetando: requiredOption(
        ONDE_AFETANDO,
        "Selecione onde está afetando",
    ),
});

const solicitanteSchema = z.object({
    nomeSolicitante: z.string().min(2, "Informe o nome do solicitante"),
    emailSolicitante: z.email("E-mail inválido"),
});

const solicitanteAnonimoSchema = z.object({
    nomeSolicitante: z.string().optional(),
    emailSolicitante: z.string().optional(),
});

export const createTicketSchema = ticketCoreSchema.merge(solicitanteSchema);

export type CreateTicketSchema = z.infer<typeof createTicketSchema>;

export function getCreateTicketSchema(anonymous: boolean) {
    return anonymous
        ? ticketCoreSchema.merge(solicitanteAnonimoSchema)
        : createTicketSchema;
}
