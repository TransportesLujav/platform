import { connection } from "next/server"
import { redirect } from "next/navigation"

import { getCurrentUser } from "@/lib/auth/session"
import { EquipoView } from "@/plataforma/features/equipo/equipo-view"
import { listTeamMembers } from "@/plataforma/lib/team"

export const instant = false

export default async function EquipoPage() {
  await connection()
  const currentUser = await getCurrentUser()

  if (!currentUser) {
    redirect("/login")
  }

  const { members, error, needsSetup } = await listTeamMembers()

  if (!needsSetup && currentUser.role !== "admin") {
    redirect("/")
  }

  return (
    <EquipoView
      members={members}
      currentUserId={currentUser.id}
      currentUserEmail={currentUser.email}
      canEdit={currentUser.role === "admin"}
      error={error}
      needsSetup={needsSetup}
    />
  )
}
