/**
 * Estimación de tiempo de viaje para transporte de carga en México.
 * Solo tránsito en ruta (sin patio, maniobras ni pausas).
 */
export interface LogisticsEtaInput {
  distanceKm: number
  /** Duración OSRM auto (minutos), solo como referencia. */
  carDurationMinutes: number
}

export interface LogisticsEta {
  totalMinutes: number
  drivingMinutes: number
  planningSpeedKmh: number
}

/** Velocidad media de planeación para carga general en red mexicana. */
const FREIGHT_PLANNING_SPEED_KMH = 55

/**
 * Factor mínimo vs tiempo auto: el camión suele ser más lento
 * (límites, peso, pendientes, tráfico de carga).
 */
const MIN_TRUCK_VS_CAR_FACTOR = 1.28

export function estimateLogisticsEta(input: LogisticsEtaInput): LogisticsEta {
  const distanceKm = Math.max(0, input.distanceKm)
  const carDurationMinutes = Math.max(0, input.carDurationMinutes)

  const byPlanningSpeedMinutes =
    distanceKm > 0 ? (distanceKm / FREIGHT_PLANNING_SPEED_KMH) * 60 : 0

  const byCarFactorMinutes = carDurationMinutes * MIN_TRUCK_VS_CAR_FACTOR

  const drivingMinutes = Math.max(byPlanningSpeedMinutes, byCarFactorMinutes)

  const planningSpeedKmh =
    drivingMinutes > 0
      ? Math.round((distanceKm / (drivingMinutes / 60)) * 10) / 10
      : FREIGHT_PLANNING_SPEED_KMH

  return {
    totalMinutes: drivingMinutes,
    drivingMinutes,
    planningSpeedKmh,
  }
}
