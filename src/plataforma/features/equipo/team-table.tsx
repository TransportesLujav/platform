"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DeleteMemberButton } from "@/plataforma/features/equipo/delete-member-button"
import { MemberAssignmentCells } from "@/plataforma/features/equipo/member-assignments"
import type { TeamMember } from "@/plataforma/types/team"

interface TeamTableProps {
  members: TeamMember[]
  currentUserId?: string
  currentUserEmail?: string
  canEdit: boolean
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export function TeamTable({
  members,
  currentUserId,
  currentUserEmail,
  canEdit,
}: TeamTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Usuario</TableHead>
            <TableHead className="hidden md:table-cell">Correo</TableHead>
            <TableHead className="w-[140px]">Rol</TableHead>
            <TableHead className="min-w-[220px]">Workspace</TableHead>
            <TableHead className="hidden sm:table-cell">Alta</TableHead>
            <TableHead className="w-[88px] text-right">Estado</TableHead>
            {canEdit ? (
              <TableHead className="w-[56px] text-right">
                <span className="sr-only">Acciones</span>
              </TableHead>
            ) : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => {
            const isCurrent =
              member.id === currentUserId || member.email === currentUserEmail

            return (
              <TableRow key={member.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-9">
                      {member.avatarUrl ? (
                        <AvatarImage
                          src={member.avatarUrl}
                          alt={member.fullName}
                        />
                      ) : null}
                      <AvatarFallback className="bg-primary text-xs text-primary-foreground">
                        {member.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium tracking-tight">
                        {member.fullName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground md:hidden">
                        {member.email}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                  {member.email}
                </TableCell>
                <MemberAssignmentCells member={member} canEdit={canEdit} />
                <TableCell className="hidden text-sm tabular-nums text-muted-foreground sm:table-cell">
                  {formatDate(member.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  {isCurrent ? (
                    <Badge>Tú</Badge>
                  ) : (
                    <Badge variant="secondary">Activo</Badge>
                  )}
                </TableCell>
                {canEdit ? (
                  <TableCell className="text-right">
                    {isCurrent ? null : <DeleteMemberButton member={member} />}
                  </TableCell>
                ) : null}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
