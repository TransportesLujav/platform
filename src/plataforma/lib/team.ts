import { createHash } from "crypto"
import { revalidatePath } from "next/cache"

import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { mapSupabaseUser } from "@/lib/auth/session"
import type { TeamMember } from "@/plataforma/types/team"
import {
  sanitizeWorkspaces,
  type UserRole,
  type WorkspacePort,
} from "@/plataforma/lib/workspaces"

interface ProfileRow {
  id: string
  email: string
  full_name: string
  avatar_url: string | null
  role: string | null
  workspaces: string[] | null
  created_at: string
}

function getInitials(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase()
  }
  return email.slice(0, 2).toUpperCase()
}

function gravatarUrl(email: string): string {
  const hash = createHash("md5")
    .update(email.trim().toLowerCase())
    .digest("hex")
  return `https://www.gravatar.com/avatar/${hash}?d=identicon&s=128`
}

function mapProfile(row: ProfileRow): TeamMember {
  const email = row.email || "sin-correo"
  const fullName = row.full_name || email.split("@")[0] || "Usuario"
  const avatarUrl = row.avatar_url || gravatarUrl(email)
  const role: UserRole = row.role === "admin" ? "admin" : "user"

  return {
    id: row.id,
    email,
    fullName,
    avatarUrl,
    initials: getInitials(fullName, email),
    role,
    workspaces: sanitizeWorkspaces(row.workspaces ?? []),
    createdAt: row.created_at,
  }
}

export async function syncCurrentUserProfile(): Promise<void> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return
  }

  const mapped = mapSupabaseUser(user)
  const { data: existing } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .maybeSingle()

  if (existing) {
    await supabase
      .from("profiles")
      .update({
        email: mapped.email,
        full_name: mapped.name,
        avatar_url: mapped.avatarUrl,
      })
      .eq("id", user.id)
    return
  }

  const { count } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin")

  const role: UserRole = (count ?? 0) === 0 ? "admin" : "user"

  await supabase.from("profiles").insert({
    id: user.id,
    email: mapped.email,
    full_name: mapped.name,
    avatar_url: mapped.avatarUrl,
    role,
    workspaces: [],
  })
}

export async function listTeamMembers(): Promise<{
  members: TeamMember[]
  error: string | null
  needsSetup: boolean
}> {
  const supabase = await createClient()

  await syncCurrentUserProfile()

  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, avatar_url, role, workspaces, created_at")
    .order("created_at", { ascending: true })

  if (error) {
    const needsSetup =
      error.code === "42P01" ||
      error.message.toLowerCase().includes("does not exist") ||
      error.message.toLowerCase().includes("relation") ||
      error.code === "PGRST205" ||
      error.message.toLowerCase().includes("workspaces") ||
      error.message.toLowerCase().includes("role")

    return {
      members: [],
      error: error.message,
      needsSetup,
    }
  }

  const rows = (data ?? []) as ProfileRow[]

  return {
    members: rows.map(mapProfile),
    error: null,
    needsSetup: false,
  }
}

export async function updateTeamMemberAssignment(input: {
  memberId: string
  role: UserRole
  workspaces: WorkspacePort[]
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: "No autenticado" }
  }

  const { data: currentProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle()

  if (currentProfile?.role !== "admin") {
    return { ok: false, error: "Solo un admin puede asignar roles y workspaces" }
  }

  const workspaces = sanitizeWorkspaces(input.workspaces)

  if (workspaces.length > 3) {
    return { ok: false, error: "Máximo 3 puertos por persona" }
  }

  if (input.role !== "admin") {
    const { data: admins } = await supabase
      .from("profiles")
      .select("id")
      .eq("role", "admin")

    const otherAdmins = (admins ?? []).filter((item) => item.id !== input.memberId)
    if (otherAdmins.length === 0) {
      return {
        ok: false,
        error: "Debe existir al menos un admin en la plataforma",
      }
    }
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      role: input.role,
      workspaces,
    })
    .eq("id", input.memberId)

  if (error) {
    return { ok: false, error: error.message }
  }

  revalidatePath("/equipo")
  return { ok: true }
}

async function requireAdmin(): Promise<
  | { ok: true; userId: string }
  | { ok: false; error: string }
> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: "No autenticado" }
  }

  const { data: currentProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle()

  if (currentProfile?.role !== "admin") {
    return { ok: false, error: "Solo un admin puede gestionar usuarios" }
  }

  return { ok: true, userId: user.id }
}

export async function createTeamMember(input: {
  fullName: string
  email: string
  password: string
  role: UserRole
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const auth = await requireAdmin()
  if (!auth.ok) {
    return auth
  }

  const fullName = input.fullName.trim()
  const email = input.email.trim().toLowerCase()
  const password = input.password
  const role: UserRole = input.role === "admin" ? "admin" : "user"

  if (!fullName || !email || password.length < 8) {
    return {
      ok: false,
      error: "Nombre, correo y contraseña (mín. 8) son obligatorios",
    }
  }

  let admin
  try {
    admin = createAdminClient()
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "No se pudo inicializar el cliente admin",
    }
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
    },
  })

  if (error || !data.user) {
    return {
      ok: false,
      error: error?.message ?? "No se pudo crear el usuario",
    }
  }

  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: data.user.id,
      email,
      full_name: fullName,
      role,
      workspaces: [],
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  )

  if (profileError) {
    return { ok: false, error: profileError.message }
  }

  revalidatePath("/equipo")
  return { ok: true }
}

export async function deleteTeamMember(input: {
  memberId: string
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const auth = await requireAdmin()
  if (!auth.ok) {
    return auth
  }

  if (input.memberId === auth.userId) {
    return { ok: false, error: "No puedes eliminar tu propia cuenta" }
  }

  const supabase = await createClient()
  const { data: target } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", input.memberId)
    .maybeSingle()

  if (!target) {
    return { ok: false, error: "Usuario no encontrado" }
  }

  if (target.role === "admin") {
    const { data: admins } = await supabase
      .from("profiles")
      .select("id")
      .eq("role", "admin")

    const otherAdmins = (admins ?? []).filter(
      (item) => item.id !== input.memberId
    )
    if (otherAdmins.length === 0) {
      return {
        ok: false,
        error: "Debe existir al menos un admin en la plataforma",
      }
    }
  }

  let admin
  try {
    admin = createAdminClient()
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "No se pudo inicializar el cliente admin",
    }
  }

  const { error } = await admin.auth.admin.deleteUser(input.memberId)

  if (error) {
    return { ok: false, error: error.message }
  }

  revalidatePath("/equipo")
  return { ok: true }
}
