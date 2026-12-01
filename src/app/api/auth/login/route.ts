import { NextResponse } from "next/server"

import { createClient } from "@/lib/supabase/server"
import { mapSupabaseUser } from "@/lib/auth/session"
import { loginSchema } from "@/lib/validations/auth"

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json()
    const parsed = loginSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos de acceso inválidos" },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    })

    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message ?? "Correo o contraseña incorrectos" },
        { status: 401 }
      )
    }

    return NextResponse.json({ user: mapSupabaseUser(data.user) })
  } catch {
    return NextResponse.json(
      { error: "No se pudo iniciar sesión" },
      { status: 500 }
    )
  }
}
