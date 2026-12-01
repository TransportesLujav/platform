"use client"

import { useEffect, useMemo } from "react"
import L from "leaflet"
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet"
import type { LatLngTuple } from "leaflet"
import "leaflet/dist/leaflet.css"

import type { CpRouteResult } from "@/plataforma/types/cp"

interface RouteMapProps {
  route: CpRouteResult
}

const ROUTE_COLOR = "#d62828"
const DESTINATION_COLOR = "#1f1f1f"

function downsamplePath(
  points: LatLngTuple[],
  maxPoints = 1200
): LatLngTuple[] {
  if (points.length <= maxPoints) {
    return points
  }

  const step = Math.ceil(points.length / maxPoints)
  const sampled: LatLngTuple[] = []

  for (let index = 0; index < points.length; index += step) {
    sampled.push(points[index])
  }

  const last = points[points.length - 1]
  const sampledLast = sampled[sampled.length - 1]
  if (
    !sampledLast ||
    sampledLast[0] !== last[0] ||
    sampledLast[1] !== last[1]
  ) {
    sampled.push(last)
  }

  return sampled
}

function MapViewport({ positions }: { positions: LatLngTuple[] }) {
  const map = useMap()

  useEffect(() => {
    const container = map.getContainer()

    const applyViewport = () => {
      map.invalidateSize({ animate: false })
      if (positions.length >= 2) {
        map.fitBounds(L.latLngBounds(positions), {
          padding: [56, 56],
          maxZoom: 11,
          animate: false,
        })
      }
    }

    const frame = window.requestAnimationFrame(applyViewport)
    const timeout = window.setTimeout(applyViewport, 180)
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false })
    })

    observer.observe(container)

    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timeout)
      observer.disconnect()
    }
  }, [map, positions])

  return null
}

export function RouteMap({ route }: RouteMapProps) {
  const path = useMemo(() => {
    const points = route.geometry.map(
      (point) => [point.latitude, point.longitude] as LatLngTuple
    )

    if (points.length >= 2) {
      return downsamplePath(points)
    }

    return [
      [route.origin.latitude, route.origin.longitude] as LatLngTuple,
      [route.destination.latitude, route.destination.longitude] as LatLngTuple,
    ]
  }, [route])

  const origin: LatLngTuple = [
    route.origin.latitude,
    route.origin.longitude,
  ]
  const destination: LatLngTuple = [
    route.destination.latitude,
    route.destination.longitude,
  ]

  const mapKey = `${route.origin.postalCode}-${route.destination.postalCode}-${route.distanceKm}-${path.length}`

  return (
    <MapContainer
      key={mapKey}
      center={origin}
      zoom={7}
      scrollWheelZoom
      preferCanvas
      className="h-full w-full [&_.leaflet-control-attribution]:bg-background/80 [&_.leaflet-control-attribution]:text-[10px] [&_.leaflet-control-zoom]:border-border [&_.leaflet-control-zoom]:shadow-none"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        subdomains={["a", "b", "c"]}
        maxZoom={19}
      />
      <MapViewport positions={path} />
      <Polyline
        positions={path}
        pathOptions={{
          color: ROUTE_COLOR,
          weight: 5,
          opacity: 0.95,
          lineCap: "round",
          lineJoin: "round",
        }}
      />
      <CircleMarker
        center={origin}
        radius={8}
        pathOptions={{
          color: "#ffffff",
          fillColor: ROUTE_COLOR,
          fillOpacity: 1,
          weight: 3,
        }}
      >
        <Popup>
          Origen · {route.origin.postalCode}
          <br />
          {route.origin.placeName}
          <br />
          {route.origin.municipality}, {route.origin.state}
        </Popup>
      </CircleMarker>
      <CircleMarker
        center={destination}
        radius={8}
        pathOptions={{
          color: "#ffffff",
          fillColor: DESTINATION_COLOR,
          fillOpacity: 1,
          weight: 3,
        }}
      >
        <Popup>
          Destino · {route.destination.postalCode}
          <br />
          {route.destination.placeName}
          <br />
          {route.destination.municipality}, {route.destination.state}
        </Popup>
      </CircleMarker>
    </MapContainer>
  )
}
