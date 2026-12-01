/**
 * Tarifas del formato "FORMATO COTIZADOR JOEL.xlsx" (Hoja1).
 * Precio = kilómetros de ruta × factor ($ / km).
 */
export type UnitTypeId = "rabon" | "portacontenedor" | "plataforma"

export type HaulMode = "sencillo" | "full"

export interface UnitRate {
  id: UnitTypeId
  label: string
  dimensions: string | null
  maxWeightKg: number
  factorSencilloPerKm: number
  factorFullPerKm: number | null
  notes: string | null
}

export const UNIT_RATES: readonly UnitRate[] = [
  {
    id: "rabon",
    label: "Rabón",
    dimensions: "Largo 7.60 m · Ancho 2.60 m · Alto 2.85 m",
    maxWeightKg: 8000,
    factorSencilloPerKm: 50,
    factorFullPerKm: null,
    notes: null,
  },
  {
    id: "portacontenedor",
    label: "Portacontenedor 20'/40'",
    dimensions: null,
    maxWeightKg: 25000,
    factorSencilloPerKm: 75,
    factorFullPerKm: 110,
    notes: "Máximo 25 ton por contenedor",
  },
  {
    id: "plataforma",
    label: "Plataforma 40'",
    dimensions: "Largo 12.20 m · Ancho 2.60 m · Alto 2.85 m",
    maxWeightKg: 25000,
    factorSencilloPerKm: 75,
    factorFullPerKm: 110,
    notes: "Máximo 25 ton por contenedor",
  },
] as const

export function getUnitRate(id: UnitTypeId): UnitRate {
  const rate = UNIT_RATES.find((item) => item.id === id)
  if (!rate) {
    throw new Error("Tipo de unidad no válido")
  }
  return rate
}

export function getFactorPerKm(
  unitId: UnitTypeId,
  mode: HaulMode
): number {
  const rate = getUnitRate(unitId)

  if (mode === "full") {
    if (rate.factorFullPerKm === null) {
      throw new Error(`${rate.label} no aplica modalidad Full`)
    }
    return rate.factorFullPerKm
  }

  return rate.factorSencilloPerKm
}

export function calculateQuoteAmount(input: {
  distanceKm: number
  unitId: UnitTypeId
  mode: HaulMode
}): {
  factorPerKm: number
  subtotal: number
  distanceKm: number
} {
  const distanceKm = Math.max(0, input.distanceKm)
  const factorPerKm = getFactorPerKm(input.unitId, input.mode)
  const subtotal = Math.round(distanceKm * factorPerKm * 100) / 100

  return {
    factorPerKm,
    subtotal,
    distanceKm,
  }
}

export function formatMxn(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2,
  }).format(amount)
}
