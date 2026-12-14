"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, totalPages, count, pageSize, onChange }: { page: number; totalPages: number; count: number; pageSize: number; onChange: (page: number) => void }) {
  const [input, setInput] = useState(String(page));
  useEffect(() => setInput(String(page)), [page]);
  const pages = Array.from(new Set([1, page - 1, page, page + 1, totalPages])).filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const buttonClass = "flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-semibold transition-colors hover:border-[var(--atom-blue-500)] disabled:cursor-not-allowed disabled:opacity-40";
  return <nav aria-label="Paginación de equipos" className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4" style={{ background: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--sect-title)" }}>
    <span className="text-xs" style={{ color: "var(--sect-sub)" }}>Mostrando {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, count)} de {count} equipos</span>
    <div className="flex items-center gap-1">
      <button type="button" aria-label="Página anterior" className={buttonClass} disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={16} /></button>
      {pages.map((n, i) => <span key={n} className="flex items-center gap-1">{i > 0 && n - pages[i - 1] > 1 && <span aria-hidden="true" className="px-1">…</span>}<button type="button" aria-label={`Página ${n}`} aria-current={n === page ? "page" : undefined} className={buttonClass} style={n === page ? { background: "var(--atom-navy-700)", color: "white", borderColor: "var(--atom-navy-700)" } : { borderColor: "var(--ctrl-border)" }} onClick={() => onChange(n)}>{n}</button></span>)}
      <button type="button" aria-label="Página siguiente" className={buttonClass} disabled={page >= totalPages} onClick={() => onChange(page + 1)}><ChevronRight size={16} /></button>
    </div>
    <form className="flex items-center gap-2 text-xs" onSubmit={(event) => { event.preventDefault(); const target = Number(input); if (Number.isInteger(target) && target >= 1 && target <= totalPages) onChange(target); else setInput(String(page)); }}>
      <label htmlFor="page-jump">Ir a página</label><input id="page-jump" type="number" min={1} max={totalPages} value={input} onChange={(event) => setInput(event.target.value)} className="h-9 w-16 rounded-lg border px-2 text-sm" style={{ background: "var(--ctrl-bg)", borderColor: "var(--ctrl-border)", color: "var(--list-text)" }} /><button type="submit" className={buttonClass} style={{ borderColor: "var(--ctrl-border)" }}>Ir</button>
    </form>
  </nav>;
}
