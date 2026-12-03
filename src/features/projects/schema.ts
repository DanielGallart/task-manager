import { z } from "zod";

const name = z
  .string()
  .trim()
  .min(2, "El nombre debe tener al menos 2 caracteres")
  .max(255, "El nombre es demasiado largo");

const description = z
  .string()
  .trim()
  .max(2000, "La descripción no puede superar los 2000 caracteres")
  .transform((value) => value || null);

export const createProjectSchema = z.object({
  name,
  description,
  // Prefijo de los tickets (TASK-123): va en URLs, así que el formato es estricto.
  key: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z][A-Z0-9]{1,9}$/,
      "De 2 a 10 letras o números, empezando por una letra",
    ),
});

// La key no se puede editar: cambiarla rompería las referencias a los tickets.
export const updateProjectSchema = z.object({ name, description });

export type ProjectFormState = {
  message?: string;
  errors?: Partial<Record<"name" | "key" | "description", string[]>>;
  values?: { name?: string; key?: string; description?: string };
};
