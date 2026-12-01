import { calculateCpRoute } from "@/plataforma/lib/cp/route"
import {
  calculateQuoteAmount,
  formatMxn,
  getUnitRate,
  type HaulMode,
  type UnitTypeId,
} from "@/plataforma/lib/cotizacion/rates"
import type { QuoteResult } from "@/plataforma/types/cotizacion"

export async function calculateQuote(input: {
  originCp: string
  destinationCp: string
  unitId: UnitTypeId
  mode: HaulMode
}): Promise<QuoteResult> {
  const unit = getUnitRate(input.unitId)

  if (input.mode === "full" && unit.factorFullPerKm === null) {
    throw new Error(`${unit.label} solo cotiza en modalidad Sencillo`)
  }

  const route = await calculateCpRoute({
    originCp: input.originCp,
    destinationCp: input.destinationCp,
  })

  const amount = calculateQuoteAmount({
    distanceKm: route.distanceKm,
    unitId: input.unitId,
    mode: input.mode,
  })

  return {
    unitId: unit.id,
    unitLabel: unit.label,
    mode: input.mode,
    factorPerKm: amount.factorPerKm,
    distanceKm: amount.distanceKm,
    subtotal: amount.subtotal,
    subtotalLabel: formatMxn(amount.subtotal),
    durationLabel: route.durationLabel,
    origin: route.origin,
    destination: route.destination,
    maxWeightKg: unit.maxWeightKg,
    dimensions: unit.dimensions,
    notes: unit.notes,
  }
}
