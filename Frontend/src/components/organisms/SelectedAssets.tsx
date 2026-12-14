"use client";

import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import apiClient from "@/lib/apiClient";
import type { Asset } from "@/types/assets";
import { displayAssetStatus } from "@/utils/assetStatus";

export function SelectedAssets({ assets, onRemove, onClear }: { assets: Asset[]; onRemove: (id: number) => void; onClear: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function download() {
    setLoading(true); setError("");
    try {
      const response = await apiClient.post("/assets/export/", { ids: assets.map((asset) => asset.id) }, { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a"); link.href = url; link.download = "equipos_seleccionados.xlsx"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setError("No fue posible exportar los equipos. Actualiza la página e inténtalo nuevamente."); }
    finally { setLoading(false); }
  }
  return <section className="mt-8 rounded-xl border p-5" style={{ background: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--sect-title)" }}>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-bold">Equipos seleccionados</h2><p className="mt-1 text-xs" style={{ color: "var(--sect-sub)" }}>{assets.length} equipos seleccionados</p></div><div className="flex gap-2"><button type="button" onClick={onClear} disabled={!assets.length} className="rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-40">Limpiar selección</button><button type="button" onClick={download} disabled={!assets.length || loading} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-40" style={{ background: "var(--atom-navy-700)" }}><Download size={15} />{loading ? "Exportando..." : "Exportar a Excel"}</button></div></div>
    {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
    {assets.length ? <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr className="border-b" style={{ borderColor: "var(--list-border)" }}>{["SAP", "Prebel", "Equipo", "Ubicación", "Calificación", "Validación", ""].map((heading, index) => <th key={index} scope="col" className="px-2 py-3">{heading}</th>)}</tr></thead><tbody>{assets.map((asset) => <tr key={asset.id} className="border-b" style={{ borderColor: "var(--list-border)" }}><td className="p-2">{asset.equipo}</td><td className="p-2">{asset.campo_clasificacion || "—"}</td><td className="p-2">{asset.denominacion || "—"}</td><td className="p-2">{asset.ubicacion_tecnica || "—"}</td><td className="p-2">{displayAssetStatus(asset.estado_calificacion, "NO CALIFICADO")}</td><td className="p-2">{displayAssetStatus(asset.estado_limpieza, "NO VALIDADO")}</td><td className="p-2"><button type="button" aria-label={`Quitar equipo ${asset.equipo}`} onClick={() => onRemove(asset.id)} className="rounded p-2 hover:bg-black/5"><Trash2 size={15} /></button></td></tr>)}</tbody></table></div> : <p className="mt-4 text-sm" style={{ color: "var(--sect-sub)" }}>Activa “Seleccionar tarjetas” y marca los equipos que quieras exportar.</p>}
  </section>;
}
