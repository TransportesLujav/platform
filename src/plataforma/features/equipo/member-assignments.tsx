"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { CheckIcon, ChevronsUpDownIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"

import { saveTeamMemberAssignment } from "@/plataforma/actions/team"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TableCell } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import {
  MAX_WORKSPACES,
  WORKSPACE_PORTS,
  type UserRole,
  type WorkspacePort,
} from "@/plataforma/lib/workspaces"
import type { TeamMember } from "@/plataforma/types/team"

interface MemberAssignmentCellsProps {
  member: TeamMember
  canEdit: boolean
}

export function MemberAssignmentCells({
  member,
  canEdit,
}: MemberAssignmentCellsProps) {
  const [role, setRole] = useState<UserRole>(member.role)
  const [workspaces, setWorkspaces] = useState<WorkspacePort[]>(
    member.workspaces
  )
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const lastSaved = useRef({
    role: member.role,
    workspaces: member.workspaces,
  })

  useEffect(() => {
    setRole(member.role)
    setWorkspaces(member.workspaces)
    lastSaved.current = {
      role: member.role,
      workspaces: member.workspaces,
    }
  }, [member.role, member.workspaces])

  function persist(nextRole: UserRole, nextWorkspaces: WorkspacePort[]) {
    startTransition(async () => {
      const result = await saveTeamMemberAssignment({
        memberId: member.id,
        role: nextRole,
        workspaces: nextWorkspaces,
      })

      if (!result.ok) {
        setRole(lastSaved.current.role)
        setWorkspaces(lastSaved.current.workspaces)
        toast.error(result.error)
        return
      }

      lastSaved.current = {
        role: nextRole,
        workspaces: nextWorkspaces,
      }
    })
  }

  function handleRoleChange(value: string | null) {
    if (value !== "admin" && value !== "user") {
      return
    }

    setRole(value)
    persist(value, workspaces)
  }

  function toggleWorkspace(port: WorkspacePort) {
    const alreadySelected = workspaces.includes(port)

    if (!alreadySelected && workspaces.length >= MAX_WORKSPACES) {
      toast.message(`Máximo ${MAX_WORKSPACES} puertos`)
      return
    }

    const next = alreadySelected
      ? workspaces.filter((item) => item !== port)
      : [...workspaces, port]

    setWorkspaces(next)
    persist(role, next)
  }

  if (!canEdit) {
    return (
      <>
        <TableCell>
          <Badge variant={member.role === "admin" ? "default" : "secondary"}>
            {member.role === "admin" ? "Admin" : "Usuario"}
          </Badge>
        </TableCell>
        <TableCell>
          {member.workspaces.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {member.workspaces.map((port) => (
                <span
                  key={port}
                  className="inline-flex h-6 items-center rounded-md border border-border bg-muted/40 px-2 text-xs text-foreground"
                >
                  {port}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          )}
        </TableCell>
      </>
    )
  }

  return (
    <>
      <TableCell>
        <div className="flex items-center gap-2">
          <Select value={role} onValueChange={handleRoleChange}>
            <SelectTrigger
              className="h-8 w-[118px] border-border/80 bg-background shadow-none"
              disabled={isPending}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="user">Usuario</SelectItem>
            </SelectContent>
          </Select>
          {isPending ? (
            <Loader2Icon className="size-3.5 animate-spin text-muted-foreground" />
          ) : null}
        </div>
      </TableCell>
      <TableCell>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                className="h-auto min-h-8 w-full max-w-[280px] justify-between gap-2 border-border/80 bg-background px-2.5 py-1.5 shadow-none hover:bg-muted/50"
              />
            }
          >
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
              {workspaces.length > 0 ? (
                workspaces.map((port) => (
                  <span
                    key={port}
                    className="inline-flex h-5 items-center rounded-md bg-muted px-1.5 text-[11px] font-medium text-foreground"
                  >
                    {port}
                  </span>
                ))
              ) : (
                <span className="text-xs text-muted-foreground">
                  Elegir puertos
                </span>
              )}
            </span>
            <ChevronsUpDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-60 gap-1 p-1.5">
            <p className="px-2 py-1.5 text-[11px] text-muted-foreground">
              Hasta {MAX_WORKSPACES} puertos
            </p>
            {WORKSPACE_PORTS.map((port) => {
              const checked = workspaces.includes(port)
              const disabled = !checked && workspaces.length >= MAX_WORKSPACES

              return (
                <button
                  key={port}
                  type="button"
                  disabled={disabled || isPending}
                  onClick={() => toggleWorkspace(port)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
                    checked
                      ? "bg-muted text-foreground"
                      : "text-foreground hover:bg-muted/60",
                    disabled && "cursor-not-allowed opacity-40"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-4 items-center justify-center rounded border",
                      checked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background"
                    )}
                  >
                    {checked ? <CheckIcon className="size-3" /> : null}
                  </span>
                  {port}
                </button>
              )
            })}
          </PopoverContent>
        </Popover>
      </TableCell>
    </>
  )
}
