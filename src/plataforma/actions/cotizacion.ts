"use server"

import { calculateQuote } from "@/plataforma/lib/cotizacion/quote"
import type { HaulMode, UnitTypeId } from "@/plataforma/lib/cotizacion/rates"
import type { QuoteResult } from "@/plataforma/types/cotizacion"

export async function calculateQuoteAction(input: {
  originCp: string
  destinationCp: string
  unitId: UnitTypeId
  mode: HaulMode
}): Promise<{ ok: true; data: QuoteResult } | { ok: false; error: string }> {
  try {
    const data = await calculateQuote(input)
    return { ok: true, data }
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "No se pudo calcular la cotización",
    }
  }
}
