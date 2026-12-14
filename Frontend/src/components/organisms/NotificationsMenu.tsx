"use client";

import { Bell, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { Dropdown } from "@/components/molecules/Dropdown";
import { IconButton } from "@/components/atoms/IconButton";

interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "info" | "success" | "warning";
  read: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    title: "Configuración actualizada",
    description: "Los catálogos han sido sincronizados correctamente.",
    time: "Hace 5 min",
    type: "success",
    read: false,
  },
  {
    id: "2",
    title: "Acceso pendiente de aprobación",
    description: "Nuevo usuario requiere validación de permisos.",
    time: "Hace 32 min",
    type: "warning",
    read: false,
  },
  {
    id: "3",
    title: "Bienvenido a la plataforma",
    description: "Explora los módulos disponibles desde el menú lateral.",
    time: "Hace 2 h",
    type: "info",
    read: true,
  },
];

const TYPE_CONFIG = {
  success: { icon: CheckCircle2, color: "var(--atom-green-500)" },
  warning: { icon: AlertCircle, color: "#d97706" },
  info: { icon: Info, color: "var(--atom-blue-500)" },
};

const unreadCount = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

export function NotificationsMenu() {
  return (
    <Dropdown
      width={320}
      trigger={(props) => (
        <IconButton label="Notificaciones" {...props}>
          <span className="relative flex">
            <Bell size={15} strokeWidth={1.6} />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full"
                style={{ background: "var(--hd-notif-dot)" }}
              />
            )}
          </span>
        </IconButton>
      )}
    >
      {() => (
        <div>
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: "1px solid var(--card-divider)" }}
          >
            <span className="text-[13px] font-semibold" style={{ color: "var(--sect-title)" }}>
              Notificaciones
            </span>
            {unreadCount > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{ background: "var(--sb-badge-bg)", color: "var(--sb-badge-text)" }}
              >
                {unreadCount} nuevas
              </span>
            )}
          </div>

          <ul className="max-h-[360px] overflow-y-auto py-1">
            {MOCK_NOTIFICATIONS.map((n) => {
              const { icon: Icon, color } = TYPE_CONFIG[n.type];
              return (
                <li
                  key={n.id}
                  className="flex items-start gap-3 px-4 py-3 transition-colors"
                  style={{
                    background: n.read ? "transparent" : "var(--chip-bg-active)",
                  }}
                >
                  <Icon size={14} strokeWidth={2} className="mt-0.5 flex-shrink-0" style={{ color }} />
                  <span className="min-w-0 flex-1">
                    <span
                      className="block text-[12.5px] font-medium"
                      style={{ color: "var(--sect-title)" }}
                    >
                      {n.title}
                    </span>
                    <span
                      className="mt-0.5 block text-[11.5px] leading-relaxed"
                      style={{ color: "var(--sect-sub)" }}
                    >
                      {n.description}
                    </span>
                    <span className="mt-1 block text-[11px]" style={{ color: "var(--result-text)" }}>
                      {n.time}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>

          <div
            className="px-4 py-2.5 text-center text-[12px]"
            style={{ color: "var(--sect-sub)", borderTop: "1px solid var(--card-divider)" }}
          >
            Solo se muestran las últimas notificaciones
          </div>
        </div>
      )}
    </Dropdown>
  );
}
