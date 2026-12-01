import Link from "next/link"

import { AuthShell } from "@/components/auth/auth-shell"

export default function PrivacyPolicyPage() {
  return (
    <AuthShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Politicas-Privacidad
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            En Lujav protegemos tus datos personales y solo los usamos para
            operar la plataforma, autenticación y mejora del servicio. No
            compartimos tu información con terceros sin tu consentimiento,
            salvo obligación legal.
          </p>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          Plataforma desarrollada por{" "}
          <span className="font-medium text-foreground">
            MetaWeb Dev Solutions
          </span>
          .
        </p>
        <Link
          href="/login"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Volver al login
        </Link>
      </div>
    </AuthShell>
  )
}
