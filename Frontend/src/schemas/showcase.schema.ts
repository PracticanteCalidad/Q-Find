import { z } from "zod";

/**
 * Example schema for the form showcase page.
 * Demonstrates Zod validation patterns for enterprise forms.
 */
export const showcaseFormSchema = z.object({
  nombre: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(60, "Máximo 60 caracteres"),

  apellido: z
    .string()
    .min(2, "El apellido debe tener al menos 2 caracteres")
    .max(60, "Máximo 60 caracteres"),

  correo: z.string().email("Ingresa un correo electrónico válido"),

  area: z.string().min(1, "Selecciona un área"),

  rol: z.enum(["admin", "editor", "viewer"], {
    required_error: "Selecciona un rol",
  }),

  descripcion: z
    .string()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(500, "Máximo 500 caracteres"),

  notificaciones: z.boolean().optional(),

  terminos: z
    .boolean()
    .refine((v) => v === true, "Debes aceptar los términos y condiciones"),
});

export type ShowcaseFormData = z.infer<typeof showcaseFormSchema>;

/** Generic entity schema — reuse this pattern for CRUD modules. */
export const entitySchema = z.object({
  nombre: z
    .string()
    .min(1, "El nombre es requerido")
    .max(80, "Máximo 80 caracteres"),
  descripcion: z.string().max(240, "Máximo 240 caracteres").optional(),
  activo: z.boolean().default(true),
});

export type EntityFormData = z.infer<typeof entitySchema>;
