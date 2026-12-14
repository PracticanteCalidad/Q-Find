"use client";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/apiClient";
import type { Dashboard, PaginatedAssets } from "@/types/assets";
import axios from "axios";

export function assetErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const details = error.response?.data?.error?.details;
    if (Array.isArray(details) && details[0]?.message) return details[0].message;
    if (!error.response) return "No se pudo conectar con el servidor. Verifica que el backend esté activo.";
  }
  return "No fue posible consultar los equipos. Intenta nuevamente.";
}
export function useAssetDashboard(automation: string) { return useQuery({ queryKey: ["qfind", "dashboard", automation], queryFn: async () => (await apiClient.get<{ data: Dashboard }>("/assets/dashboard/", { params: { automation } })).data.data }); }
export function useAssets(search: string, qualification: string, validation: string, automation: string, page: number, equipment_status: string) { return useQuery({ queryKey: ["qfind", "assets", search, qualification, validation, automation, equipment_status, page], queryFn: async () => (await apiClient.get<PaginatedAssets>("/assets/", { params: { search, qualification, validation, automation, equipment_status, page, page_size: 24 } })).data }); }
