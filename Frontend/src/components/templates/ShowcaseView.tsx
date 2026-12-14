"use client";

import { useState } from "react";
import {
  Palette,
  MousePointerClick,
  Tag,
  ToggleLeft,
  Bell,
  Table2,
} from "lucide-react";
import { Surface } from "@/components/atoms/Surface";
import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { StatusBadge } from "@/components/atoms/StatusBadge";
import { FilterChip } from "@/components/atoms/FilterChip";
import { Spinner } from "@/components/atoms/Spinner";
import { Avatar } from "@/components/atoms/Avatar";
import { Divider } from "@/components/atoms/Divider";
import { Checkbox } from "@/components/atoms/Checkbox";
import { Switch } from "@/components/atoms/Switch";
import { RadioGroup } from "@/components/atoms/RadioGroup";
import { Alert } from "@/components/atoms/Alert";
import { Tabs, TabsPanel } from "@/components/molecules/Tabs";
import { Modal } from "@/components/molecules/Modal";
import { PageHeader } from "@/components/molecules/PageHeader";

function Section({ title, children, span2 = false }: { title: string; children: React.ReactNode; span2?: boolean }) {
  return (
    <Surface className={`p-5 ${span2 ? "lg:col-span-2" : ""}`}>
      <h3
        className="mb-4 text-[11px] font-bold uppercase tracking-[0.10em]"
        style={{ color: "var(--sect-sub)" }}
      >
        {title}
      </h3>
      {children}
    </Surface>
  );
}

function ColorSwatch({ name, value, hex }: { name: string; value: string; hex: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span
        className="h-10 w-10 rounded-lg shadow-sm"
        style={{ background: value, border: "1px solid rgba(0,0,0,0.06)" }}
      />
      <span className="text-[10px] font-semibold" style={{ color: "var(--sect-sub)" }}>
        {name}
      </span>
      <span className="text-[9.5px] font-mono" style={{ color: "var(--result-text)" }}>
        {hex}
      </span>
    </div>
  );
}

const TAB_ITEMS = [
  { value: "colores", label: "Colores", icon: <Palette size={13} /> },
  { value: "controles", label: "Controles", icon: <MousePointerClick size={13} /> },
  { value: "etiquetas", label: "Etiquetas", icon: <Tag size={13} /> },
  { value: "seleccion", label: "Selección", icon: <ToggleLeft size={13} /> },
  { value: "alertas", label: "Alertas", icon: <Bell size={13} /> },
  { value: "datos", label: "Datos", icon: <Table2 size={13} /> },
];

const RADIO_OPTIONS = [
  { label: "Opción A", value: "a", description: "Primera opción disponible" },
  { label: "Opción B", value: "b", description: "Segunda opción disponible" },
  { label: "Opción C", value: "c", description: "Tercera opción disponible", disabled: true },
];

const TABLE_ROWS = [
  { id: 1, nombre: "María García", área: "Tecnología", estado: "active" as const, rol: "Administradora" },
  { id: 2, nombre: "Carlos López", área: "Finanzas", estado: "warning" as const, rol: "Analista" },
  { id: 3, nombre: "Ana Martínez", área: "Comercial", estado: "inactive" as const, rol: "Consultor" },
  { id: 4, nombre: "Luis Rodríguez", área: "Operaciones", estado: "active" as const, rol: "Operador" },
];

export function ShowcaseView() {
  const [tab, setTab] = useState("colores");
  const [activeChip, setActiveChip] = useState("Todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [radioVal, setRadioVal] = useState("a");
  const [switches, setSwitches] = useState({ notifs: true, dark: false, sync: true });
  const [checks, setChecks] = useState({ terms: false, newsletter: true });
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  const chips = [
    { label: "Todos", count: 12 },
    { label: "Activos", count: 8 },
    { label: "Inactivos", count: 4 },
  ];

  const isDismissed = (id: string) => dismissedAlerts.includes(id);
  const dismiss = (id: string) => setDismissedAlerts((p) => [...p, id]);

  return (
    <>
      <PageHeader
        title="Sistema de diseño"
        description="Catálogo completo de componentes de la plataforma Prebel Enterprise."
      />

      <Tabs items={TAB_ITEMS} value={tab} onChange={setTab} className="mb-6" />

      {/* ── Colores ── */}
      <TabsPanel value="colores" activeValue={tab}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Section title="Paleta de marca" span2={false}>
            <div className="flex flex-wrap gap-4">
              <ColorSwatch name="Navy" value="#143259" hex="#143259" />
              <ColorSwatch name="Blue" value="#6595BF" hex="#6595BF" />
              <ColorSwatch name="Green" value="#72A689" hex="#72A689" />
              <ColorSwatch name="Coral" value="#F27D72" hex="#F27D72" />
              <ColorSwatch name="Blue Lt" value="#9BBDD9" hex="#9BBDD9" />
            </div>
          </Section>

          <Section title="Tipografía">
            <div className="space-y-3">
              <div>
                <p className="text-[22px] font-bold leading-tight" style={{ color: "var(--sect-title)" }}>
                  Título principal
                </p>
                <p className="text-[11px]" style={{ color: "var(--sect-sub)" }}>22px · Bold · Inter</p>
              </div>
              <div>
                <p className="text-[16px] font-semibold" style={{ color: "var(--sect-title)" }}>
                  Encabezado de sección
                </p>
                <p className="text-[11px]" style={{ color: "var(--sect-sub)" }}>16px · Semibold</p>
              </div>
              <div>
                <p className="text-[13px]" style={{ color: "var(--list-text)" }}>
                  Cuerpo de texto estándar con lectura optimizada.
                </p>
                <p className="text-[11px]" style={{ color: "var(--sect-sub)" }}>13px · Regular</p>
              </div>
              <div>
                <p className="font-mono text-[12px]" style={{ color: "var(--atom-blue-500)" }}>
                  código.monoespaciado()
                </p>
                <p className="text-[11px]" style={{ color: "var(--sect-sub)" }}>12px · DM Mono</p>
              </div>
            </div>
          </Section>

          <Section title="Tokens semánticos">
            <div className="space-y-2">
              {[
                ["--sect-title", "Título principal"],
                ["--sect-sub", "Subtítulo / meta"],
                ["--atom-blue-500", "Acento azul"],
                ["--atom-green-500", "Éxito / verde"],
                ["--atom-coral-500", "Alerta / coral"],
                ["--ctrl-border", "Borde de control"],
              ].map(([token, label]) => (
                <div key={token} className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 flex-shrink-0 rounded-full border"
                    style={{ background: `var(${token})`, borderColor: "var(--ctrl-border)" }}
                  />
                  <span className="text-[12px]" style={{ color: "var(--list-text)" }}>{label}</span>
                  <span className="ml-auto font-mono text-[10px]" style={{ color: "var(--result-text)" }}>
                    {token}
                  </span>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </TabsPanel>

      {/* ── Controles ── */}
      <TabsPanel value="controles" activeValue={tab}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Section title="Botones — variantes">
            <div className="flex flex-wrap gap-2">
              <Button variant="primary">Primario</Button>
              <Button variant="secondary">Secundario</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Peligro</Button>
              <Button variant="nav">Navegación</Button>
            </div>
          </Section>

          <Section title="Botones — tamaños">
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm">Pequeño</Button>
              <Button size="md">Mediano</Button>
              <Button size="lg">Grande</Button>
            </div>
          </Section>

          <Section title="Botones — estados">
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" loading>Cargando</Button>
              <Button variant="secondary" disabled>Deshabilitado</Button>
              <Button
                variant="primary"
                leftIcon={<Bell size={14} />}
              >
                Con icono
              </Button>
            </div>
          </Section>

          <Section title="Spinner">
            <div className="flex items-center gap-4">
              <Spinner size={16} />
              <Spinner size={22} />
              <Spinner size={28} />
            </div>
          </Section>

          <Section title="Avatar">
            <div className="flex items-center gap-3">
              <Avatar initials="MG" size={22} />
              <Avatar initials="CL" size={28} />
              <Avatar initials="AM" size={36} />
            </div>
          </Section>

          <Section title="Divider">
            <div className="space-y-3">
              <Divider />
              <p className="text-[12px]" style={{ color: "var(--sect-sub)" }}>
                El divider separa secciones de contenido.
              </p>
              <div className="flex items-center gap-3">
                <Divider className="flex-1" />
                <span className="text-[11px] flex-shrink-0" style={{ color: "var(--sect-sub)" }}>O continúa</span>
                <Divider className="flex-1" />
              </div>
            </div>
          </Section>

          <Section title="Modal" span2={false}>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setModalOpen(true)}>
                Abrir modal
              </Button>
            </div>
            <Modal
              open={modalOpen}
              onClose={() => setModalOpen(false)}
              title="Ejemplo de modal"
              description="Los modales se usan para confirmar acciones o capturar información adicional."
              footer={
                <>
                  <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancelar</Button>
                  <Button variant="primary" onClick={() => setModalOpen(false)}>Confirmar</Button>
                </>
              }
            >
              <p className="text-[13px]" style={{ color: "var(--sect-sub)" }}>
                Este es el contenido del modal. Puede incluir formularios, información detallada
                o cualquier componente de la biblioteca.
              </p>
            </Modal>
          </Section>
        </div>
      </TabsPanel>

      {/* ── Etiquetas ── */}
      <TabsPanel value="etiquetas" activeValue={tab}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Section title="Badges">
            <div className="flex flex-wrap gap-2">
              <Badge tone="blue">Documentos</Badge>
              <Badge tone="green">99.7% uptime</Badge>
              <Badge tone="coral">Atención</Badge>
              <Badge tone="slate">12 pendientes</Badge>
            </div>
          </Section>

          <Section title="Estado del sistema">
            <div className="flex flex-wrap gap-2">
              <StatusBadge status="active" />
              <StatusBadge status="warning" />
              <StatusBadge status="maintenance" />
              <StatusBadge status="inactive" />
            </div>
          </Section>

          <Section title="Chips de filtro">
            <div className="flex flex-wrap gap-2">
              {chips.map((c) => (
                <FilterChip
                  key={c.label}
                  label={c.label}
                  count={c.count}
                  active={activeChip === c.label}
                  onClick={() => setActiveChip(c.label)}
                />
              ))}
            </div>
          </Section>
        </div>
      </TabsPanel>

      {/* ── Selección ── */}
      <TabsPanel value="seleccion" activeValue={tab}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Section title="Checkboxes">
            <div className="space-y-3">
              <Checkbox
                id="check-terms"
                label="Acepto los términos y condiciones"
                checked={checks.terms}
                onChange={(e) => setChecks((p) => ({ ...p, terms: e.target.checked }))}
              />
              <Checkbox
                id="check-newsletter"
                label="Suscribirse al boletín informativo"
                checked={checks.newsletter}
                onChange={(e) => setChecks((p) => ({ ...p, newsletter: e.target.checked }))}
              />
              <Checkbox id="check-indeterminate" label="Estado indeterminado" indeterminate />
              <Checkbox id="check-disabled" label="Deshabilitado" disabled />
            </div>
          </Section>

          <Section title="Switches">
            <div className="space-y-4">
              <Switch
                id="sw-notifs"
                label="Notificaciones push"
                description="Recibir alertas en tiempo real"
                checked={switches.notifs}
                onChange={(v) => setSwitches((p) => ({ ...p, notifs: v }))}
              />
              <Switch
                id="sw-dark"
                label="Tema oscuro"
                description="Cambiar apariencia de la interfaz"
                checked={switches.dark}
                onChange={(v) => setSwitches((p) => ({ ...p, dark: v }))}
              />
              <Switch
                id="sw-sync"
                label="Sincronización automática"
                checked={switches.sync}
                onChange={(v) => setSwitches((p) => ({ ...p, sync: v }))}
                size="sm"
              />
              <Switch id="sw-disabled" label="Deshabilitado" disabled />
            </div>
          </Section>

          <Section title="Radio buttons">
            <RadioGroup
              name="demo-radio"
              options={RADIO_OPTIONS}
              value={radioVal}
              onChange={setRadioVal}
            />
            <p className="mt-3 text-[12px]" style={{ color: "var(--sect-sub)" }}>
              Seleccionado: <strong style={{ color: "var(--atom-blue-500)" }}>{radioVal.toUpperCase()}</strong>
            </p>
          </Section>
        </div>
      </TabsPanel>

      {/* ── Alertas ── */}
      <TabsPanel value="alertas" activeValue={tab}>
        <div className="flex flex-col gap-3 max-w-2xl">
          {!isDismissed("info") && (
            <Alert variant="info" title="Información" onClose={() => dismiss("info")}>
              Esta es una alerta informativa. Úsala para comunicar mensajes neutrales.
            </Alert>
          )}
          {!isDismissed("success") && (
            <Alert variant="success" title="Operación exitosa" onClose={() => dismiss("success")}>
              Los datos han sido guardados correctamente en el sistema.
            </Alert>
          )}
          {!isDismissed("warning") && (
            <Alert variant="warning" title="Advertencia" onClose={() => dismiss("warning")}>
              Hay cambios sin guardar. Recuerda confirmar antes de salir.
            </Alert>
          )}
          {!isDismissed("error") && (
            <Alert variant="error" title="Error de validación" onClose={() => dismiss("error")}>
              No se pudo completar la operación. Verifica los campos e intenta nuevamente.
            </Alert>
          )}
          {dismissedAlerts.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDismissedAlerts([])}
              className="self-start"
            >
              Restaurar alertas
            </Button>
          )}
          <div className="mt-2">
            <Alert variant="info" title="Sin botón de cierre">
              Esta alerta no tiene opción de cierre y permanece visible.
            </Alert>
          </div>
        </div>
      </TabsPanel>

      {/* ── Datos ── */}
      <TabsPanel value="datos" activeValue={tab}>
        <Surface className="overflow-hidden">
          <div
            className="flex items-center justify-between px-5 py-3.5"
            style={{ borderBottom: "1px solid var(--list-row-divider)" }}
          >
            <p className="text-[13px] font-semibold" style={{ color: "var(--sect-title)" }}>
              Usuarios del sistema
            </p>
            <Badge tone="blue">{TABLE_ROWS.length} registros</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px]">
              <thead>
                <tr style={{ background: "var(--list-header-bg)", borderBottom: "1px solid var(--list-row-divider)" }}>
                  {["Nombre", "Área", "Rol", "Estado"].map((col) => (
                    <th
                      key={col}
                      className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-[0.07em]"
                      style={{ color: "var(--list-header-text)" }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TABLE_ROWS.map((row, i) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[var(--list-row-hover)]"
                    style={{
                      borderBottom: i < TABLE_ROWS.length - 1 ? "1px solid var(--list-row-divider)" : "none",
                    }}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar initials={row.nombre.split(" ").map((n) => n[0]).join("").slice(0, 2)} size={24} />
                        <span className="text-[13px] font-medium" style={{ color: "var(--list-text)" }}>
                          {row.nombre}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-[13px]" style={{ color: "var(--list-text-sub)" }}>
                      {row.área}
                    </td>
                    <td className="px-5 py-3 text-[13px]" style={{ color: "var(--list-text)" }}>
                      {row.rol}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={row.estado} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Surface>
      </TabsPanel>
    </>
  );
}
