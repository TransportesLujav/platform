import type { PostalPlace } from "@/plataforma/types/cp"

interface PostaliSettlement {
  nombre?: string
  tipo?: string
  ciudad?: string
}

interface PostaliResponse {
  cp?: string
  estado?: string
  municipio?: string
  asentamientos?: PostaliSettlement[]
}

interface NominatimResult {
  lat?: string
  lon?: string
  type?: string
  class?: string
  importance?: number
  display_name?: string
  address?: {
    postcode?: string
    city?: string
    town?: string
    village?: string
    municipality?: string
    county?: string
    state?: string
    suburb?: string
    neighbourhood?: string
  }
}

interface ZippopotamPlace {
  "place name"?: string
  state?: string
  "state abbreviation"?: string
  latitude?: string
  longitude?: string
}

interface ZippopotamResponse {
  "post code"?: string
  places?: ZippopotamPlace[]
}

interface PostalMeta {
  postalCode: string
  placeName: string
  municipality: string
  state: string
  stateAbbreviation: string
}

interface Coordinates {
  latitude: number
  longitude: number
}

const MEXICO_BOUNDS = {
  minLat: 14.5,
  maxLat: 32.8,
  minLng: -118.5,
  maxLng: -86.5,
} as const

const NOMINATIM_HEADERS = {
  Accept: "application/json",
  "User-Agent": "TransportesLujav/1.0 (cp-route; contact@lujav.local)",
} as const

function normalizePostalCode(value: string): string | null {
  const digits = value.replace(/\D/g, "")
  if (digits.length !== 5) {
    return null
  }
  return digits
}

function isInMexico(latitude: number, longitude: number): boolean {
  return (
    latitude >= MEXICO_BOUNDS.minLat &&
    latitude <= MEXICO_BOUNDS.maxLat &&
    longitude >= MEXICO_BOUNDS.minLng &&
    longitude <= MEXICO_BOUNDS.maxLng
  )
}

function parseCoordinate(value: string | undefined): number | null {
  if (!value) {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

async function lookupPostali(postalCode: string): Promise<PostalMeta | null> {
  try {
    const response = await fetch(
      `https://postali.app/api/v1/mx/cp/${postalCode}`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 60 * 60 * 24 },
      }
    )

    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as PostaliResponse
    const settlements = data.asentamientos ?? []
    const centro = settlements.find((item) =>
      (item.nombre ?? "").toLowerCase().includes("centro")
    )
    const municipality = data.municipio?.trim() || ""
    const city =
      centro?.ciudad?.trim() ||
      settlements[0]?.ciudad?.trim() ||
      municipality ||
      `CP ${postalCode}`

    return {
      postalCode: data.cp || postalCode,
      placeName: city,
      municipality: municipality || city,
      state: data.estado?.trim() || "México",
      stateAbbreviation: "",
    }
  } catch {
    return null
  }
}

function pickNominatimResult(
  results: NominatimResult[],
  postalCode: string
): NominatimResult | null {
  if (results.length === 0) {
    return null
  }

  const exactPostcode = results.find(
    (item) =>
      (item.type === "postcode" || item.class === "place") &&
      item.address?.postcode === postalCode
  )
  if (exactPostcode) {
    return exactPostcode
  }

  const anyPostcode = results.find((item) => item.type === "postcode")
  if (anyPostcode) {
    return anyPostcode
  }

  return results[0] ?? null
}

async function lookupNominatimCoords(
  postalCode: string
): Promise<(Coordinates & { displayName?: string; state?: string; municipality?: string }) | null> {
  const attempts: URLSearchParams[] = [
    new URLSearchParams({
      postalcode: postalCode,
      countrycodes: "mx",
      format: "json",
      addressdetails: "1",
      limit: "5",
    }),
    new URLSearchParams({
      q: `${postalCode}, México`,
      countrycodes: "mx",
      format: "json",
      addressdetails: "1",
      limit: "5",
    }),
  ]

  for (const params of attempts) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params.toString()}`,
        {
          headers: NOMINATIM_HEADERS,
          next: { revalidate: 60 * 60 * 24 },
        }
      )

      if (!response.ok) {
        continue
      }

      const results = (await response.json()) as NominatimResult[]
      const selected = pickNominatimResult(results, postalCode)
      if (!selected) {
        continue
      }

      const latitude = parseCoordinate(selected.lat)
      const longitude = parseCoordinate(selected.lon)
      if (
        latitude === null ||
        longitude === null ||
        !isInMexico(latitude, longitude)
      ) {
        continue
      }

      return {
        latitude,
        longitude,
        displayName: selected.display_name,
        state: selected.address?.state,
        municipality:
          selected.address?.municipality ||
          selected.address?.city ||
          selected.address?.town ||
          selected.address?.county,
      }
    } catch {
      // Prueba el siguiente método de búsqueda.
    }
  }

  return null
}

async function lookupZippopotamCoords(
  postalCode: string
): Promise<(Coordinates & PostalMeta) | null> {
  try {
    const response = await fetch(`https://api.zippopotam.us/mx/${postalCode}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 * 60 * 24 },
    })

    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as ZippopotamResponse
    const places = data.places ?? []
    if (places.length === 0) {
      return null
    }

    const preferred =
      places.find((place) =>
        (place["place name"] ?? "").toLowerCase().includes("centro")
      ) ?? places[0]

    const latitude = parseCoordinate(preferred.latitude)
    const longitude = parseCoordinate(preferred.longitude)
    if (
      latitude === null ||
      longitude === null ||
      !isInMexico(latitude, longitude)
    ) {
      return null
    }

    return {
      postalCode: data["post code"] || postalCode,
      placeName: preferred["place name"]?.trim() || `CP ${postalCode}`,
      municipality: preferred["place name"]?.trim() || `CP ${postalCode}`,
      state: preferred.state?.trim() || "México",
      stateAbbreviation: preferred["state abbreviation"]?.trim() || "",
      latitude,
      longitude,
    }
  } catch {
    return null
  }
}

export async function lookupMexicoPostalCode(
  value: string
): Promise<PostalPlace> {
  const postalCode = normalizePostalCode(value)

  if (!postalCode) {
    throw new Error("El código postal debe tener 5 dígitos")
  }

  const [meta, nominatim] = await Promise.all([
    lookupPostali(postalCode),
    lookupNominatimCoords(postalCode),
  ])

  if (nominatim) {
    return {
      postalCode: meta?.postalCode || postalCode,
      placeName:
        meta?.placeName ||
        nominatim.municipality ||
        `CP ${postalCode}`,
      municipality:
        meta?.municipality || nominatim.municipality || `CP ${postalCode}`,
      state: meta?.state || nominatim.state || "México",
      stateAbbreviation: meta?.stateAbbreviation || "",
      latitude: nominatim.latitude,
      longitude: nominatim.longitude,
    }
  }

  const zip = await lookupZippopotamCoords(postalCode)
  if (zip) {
    return {
      postalCode: meta?.postalCode || zip.postalCode,
      placeName: meta?.placeName || zip.placeName,
      municipality: meta?.municipality || zip.municipality,
      state: meta?.state || zip.state,
      stateAbbreviation:
        meta?.stateAbbreviation || zip.stateAbbreviation,
      latitude: zip.latitude,
      longitude: zip.longitude,
    }
  }

  throw new Error(`No se encontró el código postal ${postalCode}`)
}
