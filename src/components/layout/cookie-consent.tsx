"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"

import { Button } from "@/components/ui/button"
import {
  readCookieConsent,
  writeCookieConsent,
  type CookieConsentValue,
} from "@/lib/cookies/consent"
import { createClient } from "@/lib/supabase/client"

type ConsentState = CookieConsentValue | "pending" | null

const acceptButtonClassName =
  "h-9 w-full bg-primary text-primary-foreground hover:bg-primary/90"

export function CookieConsent() {
  const router = useRouter()
  const [state, setState] = useState<ConsentState>(null)

  useEffect(() => {
    const consent = readCookieConsent()
    setState(consent ?? "pending")
  }, [])

  async function handleChoice(value: CookieConsentValue) {
    if (value === "rejected") {
      const supabase = createClient()
      await supabase.auth.signOut()
      writeCookieConsent("rejected")
      setState("rejected")
      router.replace("/login")
      router.refresh()
      return
    }

    writeCookieConsent("accepted")
    setState("accepted")
  }

  return (
    <AnimatePresence>
      {state === "pending" ? (
        <motion.div
          key="cookie-banner"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-x-4 bottom-4 z-[90] mx-auto w-auto max-w-3xl md:inset-x-6"
          role="dialog"
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-description"
        >
          <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-lg md:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1 space-y-2">
                <h2
                  id="cookie-consent-title"
                  className="text-sm font-semibold tracking-tight"
                >
                  Uso de cookies
                </h2>
                <p
                  id="cookie-consent-description"
                  className="text-sm leading-6 text-muted-foreground"
                >
                  Usamos cookies propias para autenticación, preferencias y
                  mejorar tu experiencia en Lujav. Si las rechazas, no podrás
                  ingresar a la plataforma. Consulta nuestras{" "}
                  <Link
                    href="/politicas-privacidad"
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    Politicas-Privacidad
                  </Link>
                  .
                </p>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:min-w-40">
                <Button
                  type="button"
                  className={acceptButtonClassName}
                  onClick={() => handleChoice("accepted")}
                >
                  Aceptar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 w-full"
                  onClick={() => handleChoice("rejected")}
                >
                  Rechazar
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}

      {state === "rejected" ? (
        <motion.div
          key="cookie-blocked"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
          role="alertdialog"
          aria-labelledby="cookie-blocked-title"
          aria-describedby="cookie-blocked-description"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg">
            <h2
              id="cookie-blocked-title"
              className="text-lg font-semibold tracking-tight"
            >
              Acceso bloqueado
            </h2>
            <p
              id="cookie-blocked-description"
              className="mt-2 text-sm leading-6 text-muted-foreground"
            >
              Rechazaste el uso de cookies. Sin aceptarlas no es posible ingresar
              ni usar la plataforma Lujav.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <Button
                type="button"
                className="h-10 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => handleChoice("accepted")}
              >
                Aceptar cookies y continuar
              </Button>
              <Link
                href="/politicas-privacidad"
                className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted"
              >
                Politicas-Privacidad
              </Link>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
