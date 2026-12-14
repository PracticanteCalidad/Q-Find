"use client";

import { useState, useMemo } from "react";
import { Search, MoreHorizontal, ShieldCheck } from "lucide-react";
import { PageContainer } from "@/components/templates/PageContainer";
import { PageHeader } from "@/components/molecules/PageHeader";
import { Input } from "@/components/atoms/Input";
import { Select } from "@/components/atoms/Select";
import { Avatar } from "@/components/atoms/Avatar";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { IconButton } from "@/components/atoms/IconButton";
import { StatusBadge } from "@/components/atoms/StatusBadge";
import { DataTable, type Column } from "@/components/molecules/DataTable";
import type { StatusTone } from "@/types/ui";

function formatFechaRelativa(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Hace un momento";
  if (m < 60) return `Hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Hace ${h} h`;
  const d = Math.floor(h / 24);
  return `Hace ${d} día${d !== 1 ? "s" : ""}`;
}

interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: "Administrador" | "Editor" | "Analista" | "Lector";
  estado: StatusTone;
  ultimoAcceso: string;
}

const USUARIOS: Usuario[] = [
  { id: 1, nombre: "James Mitchell", email: "james.mitchell@prebel.com", rol: "Administrador", estado: "active", ultimoAcceso: "2026-06-20T08:10" },
  { id: 2, nombre: "Laura Gómez", email: "laura.gomez@prebel.com", rol: "Editor", estado: "active", ultimoAcceso: "2026-06-20T07:25" },
  { id: 3, nombre: "Carlos Ruiz", email: "carlos.ruiz@prebel.com", rol: "Analista", estado: "active", ultimoAcceso: "2026-06-19T18:40" },
  { id: 4, nombre: "Ana Torres", email: "ana.torres@prebel.com", rol: "Lector", estado: "inactive", ultimoAcceso: "2026-06-12T11:05" },
  { id: 5, nombre: "Diego Sánchez", email: "diego.sanchez@prebel.com", rol: "Editor", estado: "warning", ultimoAcceso: "2026-06-19T22:15" },
  { id: 6, nombre: "María Peña", email: "maria.pena@prebel.com", rol: "Analista", estado: "active", ultimoAcceso: "2026-06-20T06:55" },
];

const ROLE_TONE: Record<Usuario["rol"], "blue" | "green" | "coral" | "slate"> = {
  Administrador: "coral",
  Editor: "blue",
  Analista: "green",
  Lector: "slate",
};

export function AccesosView() {
  const [search, setSearch] = useState("");
  const [rol, setRol] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return USUARIOS.filter((u) => {
      const matchSearch = !q || u.nombre.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchRol = rol === "all" || u.rol === rol;
      return matchSearch && matchRol;
    });
  }, [search, rol]);

  const initials = (name: string) =>
    name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const columns: Column<Usuario>[] = [
    {
      key: "usuario",
      header: "Usuario",
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar initials={initials(u.nombre)} size={32} />
          <div className="min-w-0">
            <div className="truncate font-medium" style={{ color: "var(--list-text)" }}>{u.nombre}</div>
            <div className="truncate text-[11px]" style={{ color: "var(--list-text-sub)" }}>{u.email}</div>
          </div>
        </div>
      ),
    },
    { key: "rol", header: "Rol", render: (u) => <Badge tone={ROLE_TONE[u.rol]} size="sm">{u.rol}</Badge> },
    { key: "estado", header: "Estado", hideOnMobile: true, render: (u) => <StatusBadge status={u.estado} variant="list" /> },
    { key: "acceso", header: "Último acceso", hideOnMobile: true, render: (u) => <span style={{ color: "var(--list-text-sub)" }}>{formatFechaRelativa(u.ultimoAcceso)}</span> },
    {
      key: "acciones",
      header: "Acciones",
      align: "right",
      width: "80px",
      render: () => (
        <div className="flex justify-end">
          <IconButton label="Más opciones">
            <MoreHorizontal size={15} strokeWidth={1.8} />
          </IconButton>
        </div>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Accesos"
        description="Gestión de usuarios, roles y permisos de la plataforma."
        actions={
          <Button leftIcon={<ShieldCheck size={15} strokeWidth={2} />}>Invitar usuario</Button>
        }
      />

      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex flex-1 items-center">
          <Search size={13} strokeWidth={2} aria-hidden="true" className="pointer-events-none absolute left-2.5" style={{ color: "var(--ctrl-text)" }} />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o correo…"
            aria-label="Buscar usuarios"
            className="h-[34px] w-full pl-8 text-[12.5px] sm:max-w-xs"
          />
        </div>
        <Select value={rol} onChange={(e) => setRol(e.target.value)} aria-label="Filtrar por rol" className="h-[34px] text-[12.5px] sm:w-48">
          <option value="all">Todos los roles</option>
          <option value="Administrador">Administrador</option>
          <option value="Editor">Editor</option>
          <option value="Analista">Analista</option>
          <option value="Lector">Lector</option>
        </Select>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(u) => u.id}
        caption="Listado de usuarios y accesos"
      />
    </PageContainer>
  );
}
