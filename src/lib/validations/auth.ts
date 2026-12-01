import { z } from "zod"

export const loginSchema = z.object({
  email: z
    .email("Ingresa un correo válido")
    .min(1, "El correo es obligatorio"),
  password: z
    .string()
    .min(8, "Must be at least 8 characters."),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const signupSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(50),
  lastName: z.string().min(1, "Last name is required").max(50),
  email: z
    .email("Enter a valid email")
    .min(1, "Email is required"),
  password: z
    .string()
    .min(8, "Must be at least 8 characters."),
})

export type SignupFormValues = z.infer<typeof signupSchema>
