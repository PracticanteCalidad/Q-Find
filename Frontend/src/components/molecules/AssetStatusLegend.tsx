const entries = [
  { label: "Vigente", color: "var(--asset-success-text)" },
  { label: "Próximo a vencer (≤ 30 días)", color: "var(--asset-warning-text)" },
  { label: "Vencido / no calificado / no validado", color: "var(--asset-danger-text)" },
];

export function AssetStatusLegend() {
  return <div aria-label="Leyenda de estados" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium" style={{ color: "var(--sect-title)" }}>
    {entries.map((entry) => <span key={entry.label} className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: entry.color }} />{entry.label}</span>)}
  </div>;
}
