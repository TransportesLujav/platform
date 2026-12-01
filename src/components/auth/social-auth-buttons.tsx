"use client"

import { useState } from "react"
import { Loader2Icon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  readCookieConsent,
  writeCookieConsent,
} from "@/lib/cookies/consent"
import { createClient } from "@/lib/supabase/client"

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-primary-foreground" aria-hidden>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 fill-primary-foreground"
      aria-hidden
    >
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 .1.8 1.6 2.7 2.2.8-.2 1.5-.6 1.8-1.1-2.7-.3-5.5-1.3-5.5-6a4.7 4.7 0 0 1 1.2-3.2 4.4 4.4 0 0 1 .1-3.2s1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2a4.4 4.4 0 0 1 .1 3.2 4.7 4.7 0 0 1 1.2 3.2c0 4.7-2.8 5.7-5.5 6 .5.4 1.4 1.4 1.4 2.9v4.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3z" />
    </svg>
  )
}

interface SocialAuthButtonsProps {
  nextPath?: string
}

export function SocialAuthButtons({ nextPath = "/" }: SocialAuthButtonsProps) {
  const [loadingProvider, setLoadingProvider] = useState<"google" | "github" | null>(
    null
  )

  async function handleOAuth(provider: "google" | "github") {
    const consent = readCookieConsent()
    if (consent === "rejected") {
      toast.error("Debes aceptar las cookies para iniciar sesión con Google")
      return
    }

    if (consent !== "accepted") {
      writeCookieConsent("accepted")
    }

    setLoadingProvider(provider)
    const toastId = toast.loading(
      provider === "google"
        ? "Conectando con Google..."
        : "Conectando con Github..."
    )

    const supabase = createClient()
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
        skipBrowserRedirect: false,
        queryParams:
          provider === "google"
            ? {
                access_type: "offline",
                prompt: "select_account",
              }
            : undefined,
      },
    })

    if (error) {
      toast.error(error.message || "No se pudo iniciar el acceso social", {
        id: toastId,
      })
      setLoadingProvider(null)
      return
    }

    if (!data.url) {
      toast.error("Supabase no devolvió la URL de autenticación", {
        id: toastId,
      })
      setLoadingProvider(null)
      return
    }

    toast.success("Redirigiendo...", { id: toastId })
    window.location.assign(data.url)
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Button
        type="button"
        className="h-11 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
        disabled={loadingProvider !== null}
        onClick={() => handleOAuth("google")}
      >
        {loadingProvider === "google" ? (
          <Loader2Icon className="size-4 animate-spin text-primary-foreground" />
        ) : (
          <GoogleIcon />
        )}
        Google
      </Button>
      <Button
        type="button"
        className="h-11 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
        disabled={loadingProvider !== null}
        onClick={() => handleOAuth("github")}
      >
        {loadingProvider === "github" ? (
          <Loader2Icon className="size-4 animate-spin text-primary-foreground" />
        ) : (
          <GitHubIcon />
        )}
        Github
      </Button>
    </div>
  )
}
