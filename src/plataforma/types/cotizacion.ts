import type { CpRouteResult } from "@/plataforma/types/cp"
import type { HaulMode, UnitTypeId } from "@/plataforma/lib/cotizacion/rates"

export interface QuoteResult {
  unitId: UnitTypeId
  unitLabel: string
  mode: HaulMode
  factorPerKm: number
  distanceKm: number
  subtotal: number
  subtotalLabel: string
  durationLabel: string
  origin: CpRouteResult["origin"]
  destination: CpRouteResult["destination"]
  maxWeightKg: number
  dimensions: string | null
  notes: string | null
}
