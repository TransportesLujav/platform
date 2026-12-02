"use server"

import {
  createClientRecord,
  deleteClientRecord,
} from "@/plataforma/lib/clientes"
import type { ClientInput } from "@/plataforma/types/client"

export async function createClientAction(
  input: ClientInput,
  formData?: FormData
) {
  const logoFile = formData?.get("logo")
  const file =
    logoFile instanceof File && logoFile.size > 0 ? logoFile : null

  return createClientRecord(input, file)
}

export async function deleteClientAction(clientId: string) {
  return deleteClientRecord(clientId)
}
