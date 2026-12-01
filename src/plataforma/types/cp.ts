export interface PostalPlace {
  postalCode: string
  placeName: string
  municipality: string
  state: string
  stateAbbreviation: string
  latitude: number
  longitude: number
}

export interface RoutePoint {
  latitude: number
  longitude: number
}

export interface CpRouteResult {
  origin: PostalPlace
  destination: PostalPlace
  distanceKm: number
  durationMinutes: number
  durationLabel: string
  planningSpeedKmh: number
  geometry: RoutePoint[]
}
