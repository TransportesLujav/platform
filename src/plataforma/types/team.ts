import type { UserRole, WorkspacePort } from "@/plataforma/lib/workspaces"

export interface TeamMember {
  id: string
  email: string
  fullName: string
  avatarUrl: string | null
  initials: string
  role: UserRole
  workspaces: WorkspacePort[]
  createdAt: string
}
