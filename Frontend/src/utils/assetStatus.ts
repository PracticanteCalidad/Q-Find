export function displayAssetStatus(status: string | null | undefined, fallback: "NO CALIFICADO" | "NO VALIDADO"): string {
  const text = status?.trim() ?? "";
  return !text || /^sin informaci[oó]n$/i.test(text) ? fallback : text;
}
