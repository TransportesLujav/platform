import { connection } from "next/server"
import { redirect } from "next/navigation"

import { getCurrentUser } from "@/lib/auth/session"
import { ClientesView } from "@/plataforma/features/clientes/clientes-view"
import { listClients } from "@/plataforma/lib/clientes"

export const instant = false

export default async function ClientesPage() {
  await connection()
  const currentUser = await getCurrentUser()

  if (!currentUser) {
    redirect("/login")
  }

  const { clients, error, needsSetup } = await listClients()

  return (
    <ClientesView
      clients={clients}
      canDelete={currentUser.role === "admin"}
      error={error}
      needsSetup={needsSetup}
    />
  )
}
