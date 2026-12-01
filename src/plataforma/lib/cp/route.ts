import { estimateLogisticsEta } from "@/plataforma/lib/cp/logistics-eta"
import { lookupMexicoPostalCode } from "@/plataforma/lib/cp/mexico-postal"
import type { CpRouteResult, RoutePoint } from "@/plataforma/types/cp"

interface OsrmRoute {
  distance?: number
  duration?: number
  geometry?: {
    coordinates?: [number, number][]
  }
}

interface OsrmResponse {
  code?: string
  routes?: OsrmRoute[]
}

function formatDuration(totalMinutes: number): string {
  const minutes = Math.max(1, Math.round(totalMinutes))
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  if (hours <= 0) {
    return `${rest} min`
  }

  if (rest === 0) {
    return `${hours} h`
  }

  return `${hours} h ${rest} min`
}

export async function calculateCpRoute(input: {
  originCp: string
  destinationCp: string
}): Promise<CpRouteResult> {
  // Nominatim pide ~1 req/s: resolvemos origen y destino en secuencia.
  const origin = await lookupMexicoPostalCode(input.originCp)
  await new Promise((resolve) => setTimeout(resolve, 1100))
  const destination = await lookupMexicoPostalCode(input.destinationCp)

  if (
    origin.postalCode === destination.postalCode &&
    origin.latitude === destination.latitude &&
    origin.longitude === destination.longitude
  ) {
    throw new Error("Origen y destino deben ser distintos")
  }

  const endpoints = [
    "https://router.project-osrm.org",
    "https://routing.openstreetmap.de/routed-car",
  ]

  const path =
    `/route/v1/driving/` +
    `${origin.longitude},${origin.latitude};` +
    `${destination.longitude},${destination.latitude}` +
    `?overview=full&geometries=geojson&alternatives=false&steps=false`

  let data: OsrmResponse | null = null

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(`${endpoint}${path}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      })

      if (!response.ok) {
        continue
      }

      const payload = (await response.json()) as OsrmResponse
      if (payload.code === "Ok" && payload.routes?.[0]) {
        data = payload
        break
      }
    } catch {
      // Intenta el siguiente proveedor de rutas.
    }
  }

  const route = data?.routes?.[0]

  if (!route || data?.code !== "Ok") {
    throw new Error("No hay ruta vial disponible entre esos puntos")
  }

  const distanceKm = Math.round(((route.distance ?? 0) / 1000) * 10) / 10
  const carDurationMinutes = (route.duration ?? 0) / 60
  const logistics = estimateLogisticsEta({
    distanceKm,
    carDurationMinutes,
  })

  const geometry: RoutePoint[] = (route.geometry?.coordinates ?? []).map(
    ([longitude, latitude]) => ({
      latitude,
      longitude,
    })
  )

  if (geometry.length === 0) {
    geometry.push(
      { latitude: origin.latitude, longitude: origin.longitude },
      { latitude: destination.latitude, longitude: destination.longitude }
    )
  }

  return {
    origin,
    destination,
    distanceKm,
    durationMinutes: logistics.totalMinutes,
    durationLabel: formatDuration(logistics.totalMinutes),
    planningSpeedKmh: logistics.planningSpeedKmh,
    geometry,
  }
}
