"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import apiClient from "@/lib/apiClient";

export function BulkExportButton({ filters, disabled }: { filters: { search: string; qualification: string; validation: string; equipment_status: string }; disabled: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  async function download() {
    setLoading(true); setError(false);
    try {
      const response = await apiClient.post("/assets/export/", { all_filtered: true, filters }, { responseType: "blob" });
      const url = URL.createObjectURL(response.data); const link = document.createElement("a"); link.href = url; link.download = "equipos_filtrados.xlsx"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setError(true); } finally { setLoading(false); }
  }
  return <div><button type="button" onClick={download} disabled={disabled || loading} className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-white disabled:opacity-40" style={{ background: "var(--atom-navy-700)" }}><Download size={16} />{loading ? "Exportando..." : "Exportar resultados a Excel"}</button>{error && <p role="alert" className="mt-2 text-xs text-red-600">No fue posible exportar. Inténtalo nuevamente.</p>}</div>;
}
