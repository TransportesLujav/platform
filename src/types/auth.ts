import type { UserRole, WorkspacePort } from "@/plataforma/lib/workspaces"

export interface AuthUser {
  id: string
  email: string
  name: string
  initials: string
  avatarUrl: string | null
  role: UserRole
  workspaces: WorkspacePort[]
}
