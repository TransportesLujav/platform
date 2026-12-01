import { createHash } from "crypto"
import type { User } from "@supabase/supabase-js"

import { createClient } from "@/lib/supabase/server"
import type { AuthUser } from "@/types/auth"
import {
  sanitizeWorkspaces,
  type UserRole,
} from "@/plataforma/lib/workspaces"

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

function readMetadataString(
  metadata: User["user_metadata"],
  key: string
): string | null {
  const value = metadata[key]
  return typeof value === "string" && value.trim().length > 0 ? value : null
}

function getGravatarUrl(email: string): string {
  const hash = createHash("md5")
    .update(email.trim().toLowerCase())
    .digest("hex")

  return `https://www.gravatar.com/avatar/${hash}?d=identicon&s=128`
}

function resolveAvatarUrl(user: User, email: string): string | null {
  const metadata = user.user_metadata
  const fromProvider =
    readMetadataString(metadata, "avatar_url") ??
    readMetadataString(metadata, "picture") ??
    readMetadataString(metadata, "avatar")

  if (fromProvider) {
    return fromProvider
  }

  if (!email || email === "sin-correo") {
    return null
  }

  return getGravatarUrl(email)
}

export function mapSupabaseUser(
  user: User,
  profile?: {
    role?: string | null
    workspaces?: string[] | null
  } | null
): AuthUser {
  const metadata = user.user_metadata
  const fullName =
    readMetadataString(metadata, "full_name") ??
    readMetadataString(metadata, "name") ??
    user.email?.split("@")[0] ??
    "Usuario"

  const email = user.email ?? "sin-correo"
  const role: UserRole = profile?.role === "admin" ? "admin" : "user"

  return {
    id: user.id,
    email,
    name: fullName,
    initials: getInitials(fullName, email),
    avatarUrl: resolveAvatarUrl(user, email),
    role,
    workspaces: sanitizeWorkspaces(profile?.workspaces ?? []),
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, workspaces")
    .eq("id", user.id)
    .maybeSingle()

  return mapSupabaseUser(user, profile)
}
