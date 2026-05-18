/** Converte quebras de linha em texto simples para HTML compatível com Azure. */
export function plainTextToAzureHtml(value: string): string {
  return value.replace(/\n/g, "<br>");
}

/** Garante HTML mínimo válido para campos rich text (TipTap). */
export function normalizeRichHtml(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("<")) return trimmed;
  return plainTextToAzureHtml(trimmed);
}
