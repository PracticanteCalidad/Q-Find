import { displayAssetStatus } from "@/utils/assetStatus";

type Tone = "danger" | "warning" | "success" | "unknown";

const colors: Record<Tone, { background: string; foreground: string; border: string }> = {
  danger: { background: "var(--asset-danger-bg)", foreground: "var(--asset-danger-text)", border: "var(--asset-danger-border)" },
  warning: { background: "var(--asset-warning-bg)", foreground: "var(--asset-warning-text)", border: "var(--asset-warning-border)" },
  success: { background: "var(--asset-success-bg)", foreground: "var(--asset-success-text)", border: "var(--asset-success-border)" },
  unknown: { background: "var(--asset-unknown-bg)", foreground: "var(--asset-unknown-text)", border: "var(--asset-unknown-border)" },
};

function getTone(status: string, days: string): Tone {
  const text = status.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  const numericDays = days.trim() ? Number(days.replace(",", ".")) : NaN;
  if (/vencido|pendiente|no vigente|rechazado|no validado|no calificado/.test(text) || numericDays < 0) return "danger";
  if (/proximo/.test(text) || (Number.isFinite(numericDays) && numericDays >= 0 && numericDays <= 30)) return "warning";
  if (/vigente|validado|calificado|aprobado|\bok\b|cumple/.test(text)) return "success";
  return "unknown";
}

export function AssetStatus({ title, status, days, missingStatus }: {
  title: string;
  status: string;
  days: string;
  missingStatus: "NO CALIFICADO" | "NO VALIDADO";
}) {
  const shownStatus = displayAssetStatus(status, missingStatus);
  const shownDays = /no calificado|no validado/i.test(shownStatus) ? "N/A" : days || "N/A";
  const tone = getTone(shownStatus, shownDays);
  const color = colors[tone];
  const daysLabel = tone === "danger" && (/vencido/i.test(shownStatus) || Number(shownDays.replace(",", ".")) < 0) ? "días vencido" : "días de vigencia";
  return <div className="space-y-2 rounded-lg border p-3" style={{ borderColor: "var(--list-border)", background: "var(--card-bg)" }}>
    <p className="text-xs font-semibold" style={{ color: "var(--sect-title)" }}>{title}</p>
    <span className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-semibold" style={{ color: color.foreground, background: color.background }}>
      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color.foreground }} />{shownStatus}
    </span>
    <p className="text-xs" style={{ color: "var(--sect-sub)" }}>{shownDays} {daysLabel}</p>
  </div>;
}
