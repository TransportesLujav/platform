import Link from "next/link"

import { AddMemberDialog } from "@/plataforma/features/equipo/add-member-dialog"
import { TeamTable } from "@/plataforma/features/equipo/team-table"
import type { TeamMember } from "@/plataforma/types/team"

interface EquipoViewProps {
  members: TeamMember[]
  currentUserId?: string
  currentUserEmail?: string
  canEdit: boolean
  error: string | null
  needsSetup: boolean
}

export function EquipoView({
  members,
  currentUserId,
  currentUserEmail,
  canEdit,
  error,
  needsSetup,
}: EquipoViewProps) {
  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Equipo</h1>
          <p className="text-sm text-muted-foreground">
            Roles y hasta 3 puertos por persona. Los cambios se guardan al
            seleccionar.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm tabular-nums text-muted-foreground">
            {members.length}{" "}
            {members.length === 1 ? "usuario" : "usuarios"}
          </p>
          {canEdit && !needsSetup ? <AddMemberDialog /> : null}
        </div>
      </section>

      {needsSetup ? (
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold tracking-tight">
            Configura perfiles, roles y workspaces
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Ejecuta en el SQL Editor de Supabase, en este orden:{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
              supabase/migrations/001_profiles.sql
            </code>{" "}
            y{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
              supabase/migrations/002_roles_workspaces.sql
            </code>
            . Luego recarga esta página.
          </p>
          {error ? (
            <p className="mt-3 text-xs text-destructive">{error}</p>
          ) : null}
          <Link
            href="https://supabase.com/dashboard/project/gvfrcypxqoxvxhghgfjv/sql/new"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Abrir SQL Editor
          </Link>
        </div>
      ) : null}

      {!needsSetup && error ? (
        <div className="rounded-lg border border-border bg-card p-5 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {!needsSetup && !error && members.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">
          Aún no hay usuarios. Usa{" "}
          <span className="font-medium text-foreground">Agregar usuario</span>{" "}
          para crear el primero.
        </div>
      ) : null}

      {!needsSetup && members.length > 0 ? (
        <TeamTable
          members={members}
          currentUserId={currentUserId}
          currentUserEmail={currentUserEmail}
          canEdit={canEdit}
        />
      ) : null}
    </main>
  )
}
