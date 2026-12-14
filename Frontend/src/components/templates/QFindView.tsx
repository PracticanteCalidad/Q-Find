"use client";

import { useEffect, useState } from "react";
import { Activity, Boxes, Search } from "lucide-react";
import { Pagination } from "@/components/molecules/Pagination";
import { AssetStatusLegend } from "@/components/molecules/AssetStatusLegend";
import { SelectedAssets } from "@/components/organisms/SelectedAssets";
import { BulkExportButton } from "@/components/molecules/BulkExportButton";
import { EmptyState } from "@/components/molecules/EmptyState";
import { PageHeader } from "@/components/molecules/PageHeader";
import { Input } from "@/components/atoms/Input";
import { Select } from "@/components/atoms/Select";
import { Spinner } from "@/components/atoms/Spinner";
import { AssetStatus } from "@/components/atoms/AssetStatus";
import { GaugeChart } from "@/components/atoms/charts/GaugeChart";
import { assetErrorMessage, useAssetDashboard, useAssets } from "@/hooks/useAssets";
import type { Asset } from "@/types/assets";

function equipmentStatusLabel(status: string): string {
  const code = status.trim().toUpperCase().replace(/\s+/g, " ");
  const names: Record<string, string> = { OPER: "Operativo", ALMA: "Almacenado", DESM: "Desmantelado", OBTO: "Obsoleto", SOLD: "Vendido" };
  const base = code.replace(/ CALI$/, "");
  return names[base] || status.trim() || "Sin información";
}

function AssetCard({ asset, selectionMode, selected, onToggle }: { asset: Asset; selectionMode: boolean; selected: boolean; onToggle: (asset: Asset) => void }) {
  return <article className="rounded-xl border p-4 shadow-sm" style={{ background: "var(--card-bg)", borderColor: selected ? "var(--atom-blue-500)" : "var(--list-border)" }}>
    {selectionMode && <label className="mb-3 flex cursor-pointer items-center gap-2 text-xs font-semibold" style={{ color: "var(--sect-title)" }}><input type="checkbox" checked={selected} onChange={() => onToggle(asset)} aria-label={`Seleccionar equipo ${asset.equipo}`} className="h-4 w-4 accent-[#143259]" /> Seleccionar tarjeta</label>}
    <div className="mb-3 flex flex-wrap items-start justify-between gap-2 text-xs font-semibold" style={{ color: "var(--chip-text-active)" }}><div className="flex flex-wrap gap-2">
      {asset.equipo && <span className="rounded-md border px-2 py-1" style={{ background: "var(--chip-bg-active)", borderColor: "var(--chip-border-active)" }}>SAP: {asset.equipo}</span>}
      {asset.campo_clasificacion && <span className="rounded-md border px-2 py-1" style={{ background: "var(--chip-bg-active)", borderColor: "var(--chip-border-active)" }}>Prebel: {asset.campo_clasificacion}</span>}
    </div><span className="rounded-md border px-2 py-1" style={{ background: "var(--chip-bg-active)", borderColor: "var(--chip-border-active)" }} title={`Status del equipo: ${asset.status_usuario || "Sin información"}`}>{equipmentStatusLabel(asset.status_usuario || "")}</span></div>
    <h2 className="min-h-12 text-sm font-bold" style={{ color: "var(--sect-title)" }}>{asset.denominacion || "SIN NOMBRE"}</h2>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <AssetStatus title="Calificación de equipo" status={asset.estado_calificacion} days={asset.dias_calificacion} missingStatus="NO CALIFICADO" />
      <AssetStatus title="Validación de limpieza" status={asset.estado_limpieza} days={asset.dias_limpieza} missingStatus="NO VALIDADO" />
    </div>
    <p className="mt-4 text-xs" style={{ color: "var(--sect-sub)" }}><b>Ubicación técnica:</b> {asset.ubicacion_tecnica || "N/A"}</p>
  </article>;
}

function DashboardCard({ icon: Icon, title, total, completed, percentage, noun }: { icon: typeof Boxes; title: string; total: number; completed: number; percentage: number; noun: string }) {
  return <section className="flex items-center justify-between gap-3 rounded-xl border p-5" style={{ background: "var(--kpi-bg)", borderColor: "var(--kpi-border)" }}>
    <div><Icon size={18} className="mb-3 text-[var(--atom-blue-500)]" /><p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--kpi-label)" }}>{title}</p><p className="mt-1 text-3xl font-bold" style={{ color: "var(--kpi-value)" }}>{total}</p><p className="mt-1 text-sm" style={{ color: "var(--kpi-sub)" }}>{completed} {noun}</p></div>
    <GaugeChart value={percentage} ariaLabel={`${percentage}% ${noun}`} size="sm" />
  </section>;
}

export function QFindView() {
  const [search, setSearch] = useState(""); const [qualification, setQualification] = useState("all"); const [validation, setValidation] = useState("all"); const [page, setPage] = useState(1);
  const [selectionMode, setSelectionMode] = useState(false);
  const [equipmentStatus, setEquipmentStatus] = useState("all");
  const [selected, setSelected] = useState<Record<number, Asset>>({});
  const toggleAsset = (asset: Asset) => setSelected((current) => { const next = { ...current }; if (next[asset.id]) delete next[asset.id]; else next[asset.id] = asset; return next; });
  const dashboard = useAssetDashboard("all"); const assets = useAssets(search, qualification, validation, "all", page, equipmentStatus);
  useEffect(() => setPage(1), [search, qualification, validation, equipmentStatus]);
  const error = dashboard.error || assets.error;
  if (error) return <><PageHeader title="Q-Find" description="Consulta el estado de equipos, calificaciones y validaciones en tiempo real." /><EmptyState icon={Search} title="No fue posible cargar Q-Find" description={assetErrorMessage(error)} action={<button type="button" className="rounded border px-3 py-2 text-sm" onClick={() => { dashboard.refetch(); assets.refetch(); }}>Reintentar</button>} /></>;
  return <><PageHeader title="Q-Find" description="Consulta el estado de equipos, calificaciones y validaciones en tiempo real." />
    <div className="mb-6 grid gap-4 sm:grid-cols-2">{dashboard.data ? <><DashboardCard icon={Boxes} title="Cantidad de equipos" total={dashboard.data.total_equipos} completed={dashboard.data.equipos_calificados} percentage={dashboard.data.pct_equipos} noun="calificados" /><DashboardCard icon={Activity} title="Cantidad de validaciones L&S" total={dashboard.data.total_validaciones} completed={dashboard.data.validaciones_validadas} percentage={dashboard.data.pct_validaciones} noun="validadas" /></> : <div className="col-span-2 flex justify-center py-5"><Spinner /></div>}</div>
    <section className="mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4"><div className="relative"><Search size={16} className="pointer-events-none absolute left-3 top-2.5" /><Input className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Código SAP, Prebel o nombre..." aria-label="Buscar equipos" /></div><Select value={qualification} onChange={(event) => setQualification(event.target.value)} aria-label="Filtro de calificaciones"><option value="all">Todas las calificaciones</option><option value="qualified">Calificados</option><option value="current">Calificados vigentes</option><option value="not_qualified">No calificados</option></Select><Select value={validation} onChange={(event) => setValidation(event.target.value)} aria-label="Filtro de validaciones"><option value="all">Todas las validaciones</option><option value="validated">Validados</option><option value="current">Validaciones vigentes</option><option value="not_validated">No validados</option></Select><Select value={equipmentStatus} onChange={(event) => setEquipmentStatus(event.target.value)} aria-label="Status del equipo"><option value="all">Todos los status del equipo</option><option value="operativo">Operativo</option><option value="almacenado">Almacenado</option><option value="desmantelado">Desmantelado</option><option value="obsoleto">Obsoleto</option><option value="vendido">Vendido</option></Select></section><div className="mb-5 flex flex-wrap items-center justify-between gap-4"><div className="flex flex-wrap items-center gap-3"><BulkExportButton filters={{ search, qualification, validation, equipment_status: equipmentStatus }} disabled={assets.isLoading || !assets.data?.pagination.count} /><button type="button" aria-pressed={selectionMode} onClick={() => setSelectionMode(!selectionMode)} className="rounded-md border px-3 py-2 text-sm font-semibold" style={{ borderColor: "var(--ctrl-border)", color: "var(--sect-title)", background: selectionMode ? "var(--chip-bg-active)" : "var(--ctrl-bg)" }}>{selectionMode ? "Terminar selección" : "Seleccionar tarjetas"}</button></div><AssetStatusLegend /></div>
    {error ? <EmptyState icon={Search} title="No fue posible cargar Q-Find" description="Verifica la configuración del API y del archivo Excel." /> : assets.isLoading ? <div className="flex justify-center py-16"><Spinner /></div> : <><p className="mb-3 text-sm font-bold tracking-wide" style={{ color: "var(--sect-title)" }}>{assets.data?.pagination.count ?? 0} resultados encontrados</p>{assets.data?.results.length ? <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{assets.data.results.map((asset) => <AssetCard key={asset.id} asset={asset} selectionMode={selectionMode} selected={Boolean(selected[asset.id])} onToggle={toggleAsset} />)}</div> : <EmptyState icon={Search} title="No se encontraron equipos" description="Prueba con otros criterios de búsqueda o filtros." />}{assets.data && assets.data.pagination.total_pages > 1 && <Pagination page={page} totalPages={assets.data.pagination.total_pages} count={assets.data.pagination.count} pageSize={assets.data.pagination.page_size} onChange={setPage} />}</>}
    <SelectedAssets assets={Object.values(selected)} onRemove={(id) => setSelected((current) => { const next = { ...current }; delete next[id]; return next; })} onClear={() => setSelected({})} />
  </>;
}
