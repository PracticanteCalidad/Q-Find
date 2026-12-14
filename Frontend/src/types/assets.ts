export type Asset = {
  id: number; equipo: string; status_usuario: string; campo_clasificacion: string; denominacion: string;
  ubicacion_tecnica: string; estado_calificacion: string; dias_calificacion: string;
  estado_limpieza: string; dias_limpieza: string; nombre_proceso_validacion: string;
};
export type Dashboard = { total_equipos: number; equipos_calificados: number; pct_equipos: number; total_validaciones: number; validaciones_validadas: number; pct_validaciones: number };
export type PaginatedAssets = { success: boolean; pagination: { count: number; page: number; page_size: number; total_pages: number }; results: Asset[] };
