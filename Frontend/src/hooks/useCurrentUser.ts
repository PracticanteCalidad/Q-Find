"use client";

import { useAuth } from "@/context/KeycloakProvider";
import type { Permisos } from "@/types/auth";

export function useCurrentUser() {
  const { user } = useAuth();
  return { data: user ?? undefined };
}

/** "John Doe" → "JD", "Ana" → "AN" */
export function getInitials(nombre: string): string {
  const parts = nombre.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Map permisos to a human-readable role label. */
export function getRoleLabel(permisos: Permisos | undefined): string {
  if (!permisos) return "Usuario";
  if (permisos.es_admin) return "Administrador";
  if (permisos.editar_automatizaciones) return "Editor";
  if (permisos.ver_automatizaciones) return "Viewer";
  return "Usuario";
}
