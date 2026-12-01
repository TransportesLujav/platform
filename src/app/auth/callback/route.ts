import { NextResponse } from "next/server"

import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get("code")
  const errorParam = url.searchParams.get("error")
  const errorDescription = url.searchParams.get("error_description")
  const next = url.searchParams.get("next")
  const safeNext = next && next.startsWith("/") ? next : "/"

  const forwardedHost = request.headers.get("x-forwarded-host")
  const isLocal = process.env.NODE_ENV === "development"
  const origin = isLocal
    ? url.origin
    : forwardedHost
      ? `https://${forwardedHost}`
      : url.origin

  if (errorParam) {
    const loginUrl = new URL("/login", origin)
    loginUrl.searchParams.set(
      "error",
      errorDescription ?? errorParam ?? "No se pudo autenticar con Google"
    )
    return NextResponse.redirect(loginUrl)
  }

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(`${origin}${safeNext}`)
    }

    const loginUrl = new URL("/login", origin)
    loginUrl.searchParams.set(
      "error",
      error.message || "No se pudo completar el acceso con Google"
    )
    return NextResponse.redirect(loginUrl)
  }

  const loginUrl = new URL("/login", origin)
  loginUrl.searchParams.set("error", "Falta el código de autenticación de Google")
  return NextResponse.redirect(loginUrl)
}
