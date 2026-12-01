"use server"

import { calculateCpRoute } from "@/plataforma/lib/cp/route"
import type { CpRouteResult } from "@/plataforma/types/cp"

export async function calculateCpRouteAction(input: {
  originCp: string
  destinationCp: string
}): Promise<{ ok: true; data: CpRouteResult } | { ok: false; error: string }> {
  try {
    const data = await calculateCpRoute(input)
    return { ok: true, data }
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "No se pudo calcular la consulta de CP",
    }
  }
}
