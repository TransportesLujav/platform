import { z } from "zod"

export const projectFormSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(80, "Máximo 80 caracteres"),
  description: z
    .string()
    .max(500, "Máximo 500 caracteres")
    .optional()
    .or(z.literal("")),
  priority: z.enum(["low", "medium", "high"]),
})

export type ProjectFormValues = z.infer<typeof projectFormSchema>
