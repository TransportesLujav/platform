"use server"

import {
  createTeamMember,
  deleteTeamMember,
  updateTeamMemberAssignment,
} from "@/plataforma/lib/team"
import {
  sanitizeWorkspaces,
  type UserRole,
} from "@/plataforma/lib/workspaces"

export async function saveTeamMemberAssignment(formData: {
  memberId: string
  role: UserRole
  workspaces: string[]
}) {
  return updateTeamMemberAssignment({
    memberId: formData.memberId,
    role: formData.role,
    workspaces: sanitizeWorkspaces(formData.workspaces),
  })
}

export async function createTeamMemberAction(formData: {
  fullName: string
  email: string
  password: string
  role: UserRole
}) {
  return createTeamMember(formData)
}

export async function deleteTeamMemberAction(formData: { memberId: string }) {
  return deleteTeamMember(formData)
}
