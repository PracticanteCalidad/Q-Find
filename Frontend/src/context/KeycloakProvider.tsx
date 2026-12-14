"use client";

import { createContext, useContext } from "react";
import type { CurrentUser } from "@/types/auth";

/** Public access provider. Q-Find never initializes or contacts Keycloak. */
const publicUser: CurrentUser = {
  sub: "public", username: "consulta-publica", email: "", nombre: "Consulta pública", roles: ["public"], token_exp: 0,
  permisos: { es_admin: false, ver_gerencias: true, editar_gerencias: false, ver_areas: true, editar_areas: false, ver_estados: true, editar_estados: false, ver_tipos_automatizacion: true, editar_tipos_automatizacion: false, ver_automatizaciones: true, editar_automatizaciones: false, ver_monitoreos: true, editar_monitoreos: false },
};
type AuthContextType = { isAuthenticated: boolean; user: CurrentUser; logout: () => void };
const AuthContext = createContext<AuthContextType>({ isAuthenticated: true, user: publicUser, logout: () => {} });
export const useAuth = () => useContext(AuthContext);
export function KeycloakProvider({ children }: { children: React.ReactNode }) {
  return <AuthContext.Provider value={{ isAuthenticated: true, user: publicUser, logout: () => {} }}>{children}</AuthContext.Provider>;
}
