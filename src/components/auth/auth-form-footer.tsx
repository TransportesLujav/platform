import Link from "next/link"

export function AuthFormFooter() {
  return (
    <div className="space-y-2 pt-2 text-center text-xs text-muted-foreground">
      <p>
        Plataforma desarrollada por{" "}
        <span className="font-medium text-foreground">
          MetaWeb Dev Solutions
        </span>
      </p>
      <Link
        href="/politicas-privacidad"
        className="inline-block font-medium text-foreground underline-offset-4 hover:underline"
      >
        Politicas-Privacidad
      </Link>
    </div>
  )
}
