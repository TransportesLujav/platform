export const WORKSPACE_PORTS = [
  "Veracruz",
  "Puebla",
  "Monterrey",
  "Altamira",
  "Manzanillo",
] as const

export type WorkspacePort = (typeof WORKSPACE_PORTS)[number]

export type UserRole = "admin" | "user"

export const MAX_WORKSPACES = 3

export function isWorkspacePort(value: string): value is WorkspacePort {
  return (WORKSPACE_PORTS as readonly string[]).includes(value)
}

export function sanitizeWorkspaces(values: string[]): WorkspacePort[] {
  const unique = Array.from(new Set(values.filter(isWorkspacePort)))
  return unique.slice(0, MAX_WORKSPACES)
}
