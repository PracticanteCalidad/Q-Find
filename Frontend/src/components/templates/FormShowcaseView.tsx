"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { showcaseFormSchema, type ShowcaseFormData } from "@/schemas/showcase.schema";
import { Surface } from "@/components/atoms/Surface";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Textarea } from "@/components/atoms/Textarea";
import { Select } from "@/components/atoms/Select";
import { Checkbox } from "@/components/atoms/Checkbox";
import { Switch } from "@/components/atoms/Switch";
import { RadioGroup } from "@/components/atoms/RadioGroup";
import { Alert } from "@/components/atoms/Alert";
import { Field } from "@/components/molecules/Field";
import { PageHeader } from "@/components/molecules/PageHeader";

type FormData = ShowcaseFormData;

const AREAS = [
  "Tecnología",
  "Finanzas",
  "Comercial",
  "Operaciones",
  "Talento Humano",
  "Jurídica",
];

const ROL_OPTIONS = [
  {
    label: "Administrador",
    value: "admin",
    description: "Acceso total a todos los módulos y configuraciones",
  },
  {
    label: "Editor",
    value: "editor",
    description: "Puede crear y editar contenido, sin acceso a configuración",
  },
  {
    label: "Visualizador",
    value: "viewer",
    description: "Solo lectura, sin capacidad de modificación",
  },
];

export function FormShowcaseView() {
  const [submitted, setSubmitted] = useState(false);
  const [notificaciones, setNotificaciones] = useState(true);
  const [submittedData, setSubmittedData] = useState<FormData | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(showcaseFormSchema),
    defaultValues: {
      notificaciones: true,
      terminos: false,
    },
  });

  const rolValue = watch("rol");
  const terminosValue = watch("terminos");

  const onSubmit = async (data: FormData) => {
    await new Promise((r) => setTimeout(r, 900));
    setSubmittedData(data);
    setSubmitted(true);
  };

  const handleReset = () => {
    reset();
    setSubmitted(false);
    setSubmittedData(null);
    setNotificaciones(true);
  };

  if (submitted && submittedData) {
    return (
      <>
        <PageHeader
          title="Formularios con validación"
          description="Ejemplo de formulario empresarial con validación en tiempo real usando Zod y React Hook Form."
        />
        <Surface className="p-6 max-w-lg">
          <div className="flex flex-col items-center text-center gap-4 py-6">
            <span
              className="flex h-14 w-14 items-center justify-center rounded-full"
              style={{ background: "rgba(114,166,137,0.14)", color: "var(--atom-green-500)" }}
            >
              <CheckCircle2 size={28} strokeWidth={1.8} />
            </span>
            <div>
              <h2 className="text-[17px] font-semibold" style={{ color: "var(--sect-title)" }}>
                ¡Formulario enviado!
              </h2>
              <p className="mt-1 text-[13px]" style={{ color: "var(--sect-sub)" }}>
                Los datos han sido procesados correctamente.
              </p>
            </div>
          </div>

          <div
            className="rounded-lg p-4 space-y-2"
            style={{ background: "var(--ctrl-bg)", border: "1px solid var(--ctrl-border)" }}
          >
            {[
              ["Nombre completo", `${submittedData.nombre} ${submittedData.apellido}`],
              ["Correo electrónico", submittedData.correo],
              ["Área", submittedData.area],
              ["Rol", ROL_OPTIONS.find((r) => r.value === submittedData.rol)?.label ?? submittedData.rol],
              ["Notificaciones", submittedData.notificaciones ? "Activadas" : "Desactivadas"],
            ].map(([key, val]) => (
              <div key={key} className="flex justify-between gap-4">
                <span className="text-[12px]" style={{ color: "var(--kpi-label)" }}>{key}</span>
                <span className="text-[12px] font-medium text-right" style={{ color: "var(--list-text)" }}>{val}</span>
              </div>
            ))}
          </div>

          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw size={13} />}
            onClick={handleReset}
            className="mt-5 w-full"
          >
            Nuevo registro
          </Button>
        </Surface>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Formularios con validación"
        description="Ejemplo de formulario empresarial con validación en tiempo real usando Zod y React Hook Form."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-2 space-y-5"
          noValidate
        >
          <Surface className="p-5 space-y-4">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.09em]"
              style={{ color: "var(--sect-sub)" }}
            >
              Información personal
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre" htmlFor="nombre" required error={errors.nombre?.message}>
                <Input
                  id="nombre"
                  placeholder="Ej. María"
                  invalid={!!errors.nombre}
                  {...register("nombre")}
                />
              </Field>

              <Field label="Apellido" htmlFor="apellido" required error={errors.apellido?.message}>
                <Input
                  id="apellido"
                  placeholder="Ej. García"
                  invalid={!!errors.apellido}
                  {...register("apellido")}
                />
              </Field>
            </div>

            <Field label="Correo electrónico" htmlFor="correo" required error={errors.correo?.message}>
              <Input
                id="correo"
                type="email"
                placeholder="correo@prebel.com.co"
                invalid={!!errors.correo}
                {...register("correo")}
              />
            </Field>

            <Field label="Área" htmlFor="area" required error={errors.area?.message}>
              <Select
                id="area"
                invalid={!!errors.area}
                defaultValue=""
                {...register("area")}
              >
                <option value="" disabled>Selecciona un área…</option>
                {AREAS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </Select>
            </Field>
          </Surface>

          <Surface className="p-5 space-y-4">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.09em]"
              style={{ color: "var(--sect-sub)" }}
            >
              Rol y permisos
            </p>

            <Field
              label="Rol asignado"
              htmlFor="rol"
              required
              error={errors.rol?.message}
            >
              <RadioGroup
                name="rol"
                options={ROL_OPTIONS}
                value={rolValue}
                onChange={(v) => setValue("rol", v as FormData["rol"], { shouldValidate: true })}
              />
            </Field>
          </Surface>

          <Surface className="p-5 space-y-4">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.09em]"
              style={{ color: "var(--sect-sub)" }}
            >
              Detalles adicionales
            </p>

            <Field
              label="Descripción"
              htmlFor="descripcion"
              required
              error={errors.descripcion?.message}
              hint="Describe brevemente el propósito de este acceso (10–500 caracteres)."
            >
              <Textarea
                id="descripcion"
                placeholder="Describir responsabilidades y alcance del acceso…"
                invalid={!!errors.descripcion}
                rows={4}
                {...register("descripcion")}
              />
            </Field>

            <div className="space-y-3">
              <Switch
                id="sw-notificaciones"
                label="Activar notificaciones"
                description="Recibir alertas del sistema por correo electrónico"
                checked={notificaciones}
                onChange={(v) => {
                  setNotificaciones(v);
                  setValue("notificaciones", v);
                }}
              />

              <Checkbox
                id="check-terminos"
                label="Acepto los términos de uso y políticas de privacidad de la plataforma"
                checked={terminosValue}
                onChange={(e) =>
                  setValue("terminos", e.target.checked, { shouldValidate: true })
                }
              />
              {errors.terminos && (
                <p
                  role="alert"
                  className="flex items-center gap-1.5 text-[11.5px]"
                  style={{ color: "var(--atom-coral-500)" }}
                >
                  {errors.terminos.message}
                </p>
              )}
            </div>
          </Surface>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={handleReset}>
              Limpiar
            </Button>
            <Button type="submit" variant="primary" loading={isSubmitting}>
              {isSubmitting ? "Enviando…" : "Crear registro"}
            </Button>
          </div>
        </form>

        {/* Side info */}
        <aside className="space-y-4 lg:pt-0">
          <Surface className="p-4">
            <p
              className="mb-3 text-[11px] font-bold uppercase tracking-[0.09em]"
              style={{ color: "var(--sect-sub)" }}
            >
              Componentes usados
            </p>
            <ul className="space-y-1.5">
              {[
                "Input (texto, email)",
                "Select (lista desplegable)",
                "Textarea (texto largo)",
                "RadioGroup (selección única)",
                "Switch (toggle booleano)",
                "Checkbox (aceptación)",
                "Field (label + error)",
                "Button (acciones)",
                "Alert (retroalimentación)",
              ].map((c) => (
                <li key={c} className="flex items-center gap-2 text-[12.5px]" style={{ color: "var(--list-text)" }}>
                  <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: "var(--atom-blue-500)" }} />
                  {c}
                </li>
              ))}
            </ul>
          </Surface>

          <Alert variant="info" title="Validación en tiempo real">
            Los campos se validan con Zod al tocar cada uno. Los errores desaparecen al corregir.
          </Alert>

          <Alert variant="warning" title="Datos de ejemplo">
            Este formulario no persiste datos. Es solo para demostrar los patrones de validación del template.
          </Alert>
        </aside>
      </div>
    </>
  );
}
