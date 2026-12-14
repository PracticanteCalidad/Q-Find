"use client";

import { ChevronDown } from "lucide-react";
import { Dropdown } from "@/components/molecules/Dropdown";
import { Avatar } from "@/components/atoms/Avatar";

/** Identity-free indicator for the public Q-Find consultation site. */
export function UserMenu() {
  return <Dropdown width={220} trigger={(props) => <button type="button" {...props} aria-label="Información de acceso" className="flex items-center gap-2 rounded-lg px-1.5 py-1"><Avatar initials="QP" /><span className="hidden text-left leading-tight sm:block"><span className="block text-[12.5px] font-medium" style={{ color: "var(--hd-user-title)" }}>Consulta pública</span><span className="block text-[11px]" style={{ color: "var(--hd-user-sub)" }}>Acceso abierto</span></span><ChevronDown size={12} aria-hidden="true" /></button>}>
    {() => <p className="px-3 py-3 text-[12px]" style={{ color: "var(--hd-user-sub)" }}>No necesitas iniciar sesión para consultar esta información.</p>}
  </Dropdown>;
}
