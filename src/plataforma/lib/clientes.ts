import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import type { Client, ClientInput } from "@/plataforma/types/client"

const CLIENT_LOGO_BUCKET = "client-logos"
const MAX_LOGO_BYTES = 2 * 1024 * 1024
const ALLOWED_LOGO_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
])

interface ClientRow {
  id: string
  name: string
  contact_name: string | null
  email: string | null
  phone: string | null
  rfc: string | null
  city: string | null
  state: string | null
  notes: string | null
  logo_url: string | null
  created_by: string | null
  created_at: string
}

const CLIENT_SELECT =
  "id, name, contact_name, email, phone, rfc, city, state, notes, logo_url, created_by, created_at"

function mapClient(row: ClientRow): Client {
  return {
    id: row.id,
    name: row.name,
    contactName: row.contact_name ?? "",
    email: row.email ?? "",
    phone: row.phone ?? "",
    rfc: row.rfc ?? "",
    city: row.city ?? "",
    state: row.state ?? "",
    notes: row.notes ?? "",
    logoUrl: row.logo_url ?? "",
    createdBy: row.created_by,
    createdAt: row.created_at,
  }
}

function extensionForMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg"
    case "image/png":
      return "png"
    case "image/webp":
      return "webp"
    case "image/svg+xml":
      return "svg"
    default:
      return "bin"
  }
}

function logoPathFromUrl(logoUrl: string): string | null {
  const marker = `/object/public/${CLIENT_LOGO_BUCKET}/`
  const index = logoUrl.indexOf(marker)
  if (index === -1) {
    return null
  }
  return decodeURIComponent(logoUrl.slice(index + marker.length))
}

export async function listClients(): Promise<{
  clients: Client[]
  error: string | null
  needsSetup: boolean
}> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("clients")
    .select(CLIENT_SELECT)
    .order("created_at", { ascending: false })

  if (error) {
    const needsSetup =
      error.code === "42P01" ||
      error.code === "PGRST205" ||
      error.message.toLowerCase().includes("does not exist") ||
      error.message.toLowerCase().includes("relation") ||
      error.message.toLowerCase().includes("clients")

    return {
      clients: [],
      error: error.message,
      needsSetup,
    }
  }

  return {
    clients: ((data ?? []) as ClientRow[]).map(mapClient),
    error: null,
    needsSetup: false,
  }
}

async function uploadClientLogo(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  file: File
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!ALLOWED_LOGO_TYPES.has(file.type)) {
    return {
      ok: false,
      error: "El logo debe ser JPG, PNG, WEBP o SVG",
    }
  }

  if (file.size > MAX_LOGO_BYTES) {
    return { ok: false, error: "El logo no puede superar 2 MB" }
  }

  const ext = extensionForMime(file.type)
  const path = `${userId}/${crypto.randomUUID()}.${ext}`
  const bytes = new Uint8Array(await file.arrayBuffer())

  const { error } = await supabase.storage
    .from(CLIENT_LOGO_BUCKET)
    .upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    return { ok: false, error: error.message }
  }

  const { data } = supabase.storage.from(CLIENT_LOGO_BUCKET).getPublicUrl(path)
  return { ok: true, url: data.publicUrl }
}

export async function createClientRecord(
  input: ClientInput,
  logoFile?: File | null
): Promise<{ ok: true; client: Client } | { ok: false; error: string }> {
  const name = input.name.trim()
  if (!name) {
    return { ok: false, error: "El nombre del cliente es obligatorio" }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: "No autenticado" }
  }

  let logoUrl = input.logoUrl?.trim() ?? ""

  if (logoFile && logoFile.size > 0) {
    const uploaded = await uploadClientLogo(supabase, user.id, logoFile)
    if (!uploaded.ok) {
      return uploaded
    }
    logoUrl = uploaded.url
  }

  const { data, error } = await supabase
    .from("clients")
    .insert({
      name,
      contact_name: input.contactName?.trim() ?? "",
      email: input.email?.trim() ?? "",
      phone: input.phone?.trim() ?? "",
      rfc: input.rfc?.trim().toUpperCase() ?? "",
      city: input.city?.trim() ?? "",
      state: input.state?.trim() ?? "",
      notes: input.notes?.trim() ?? "",
      logo_url: logoUrl,
      created_by: user.id,
    })
    .select(CLIENT_SELECT)
    .single()

  if (error || !data) {
    if (logoUrl) {
      const path = logoPathFromUrl(logoUrl)
      if (path) {
        await supabase.storage.from(CLIENT_LOGO_BUCKET).remove([path])
      }
    }

    return {
      ok: false,
      error: error?.message ?? "No se pudo crear el cliente",
    }
  }

  revalidatePath("/clientes")
  return { ok: true, client: mapClient(data as ClientRow) }
}

export async function deleteClientRecord(
  clientId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: "No autenticado" }
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle()

  if (profile?.role !== "admin") {
    return { ok: false, error: "Solo un admin puede eliminar clientes" }
  }

  const { data: existing } = await supabase
    .from("clients")
    .select("logo_url")
    .eq("id", clientId)
    .maybeSingle()

  const { error } = await supabase.from("clients").delete().eq("id", clientId)

  if (error) {
    return { ok: false, error: error.message }
  }

  const logoUrl =
    typeof existing?.logo_url === "string" ? existing.logo_url : ""
  const path = logoUrl ? logoPathFromUrl(logoUrl) : null
  if (path) {
    await supabase.storage.from(CLIENT_LOGO_BUCKET).remove([path])
  }

  revalidatePath("/clientes")
  return { ok: true }
}
