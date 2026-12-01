import { connection } from "next/server"
import { redirect } from "next/navigation"

import { getCurrentUser } from "@/lib/auth/session"
import { PlataformaShell } from "@/plataforma/components/shell"
import { syncCurrentUserProfile } from "@/plataforma/lib/team"

export const instant = false

export default async function PlataformaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await connection()
  const sessionUser = await getCurrentUser()

  if (!sessionUser) {
    redirect("/login")
  }

  await syncCurrentUserProfile()
  const user = (await getCurrentUser()) ?? sessionUser

  return <PlataformaShell user={user}>{children}</PlataformaShell>
}
