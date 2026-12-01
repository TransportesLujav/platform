"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"

const STORAGE_KEY = "lujav.recent-nav"
const MAX_RECENT = 4

const TRACKED_PATHS = [
  "/",
  "/cotizacion",
  "/cp",
  "/clientes",
  "/equipo",
  "/reportes",
  "/ajustes",
] as const

export type TrackedPath = (typeof TRACKED_PATHS)[number]

function normalizePath(pathname: string): TrackedPath | null {
  if (pathname === "/") {
    return "/"
  }

  const match = TRACKED_PATHS.find(
    (path) => path !== "/" && pathname.startsWith(path)
  )

  return match ?? null
}

function readRecent(): TrackedPath[] {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(
      (item): item is TrackedPath =>
        typeof item === "string" &&
        (TRACKED_PATHS as readonly string[]).includes(item)
    )
  } catch {
    return []
  }
}

function writeRecent(paths: TrackedPath[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(paths))
}

export function useRecentNavigation(allowedHrefs: string[]): TrackedPath[] {
  const pathname = usePathname()
  const [recent, setRecent] = useState<TrackedPath[]>([])

  useEffect(() => {
    setRecent(readRecent())
  }, [])

  useEffect(() => {
    const current = normalizePath(pathname)
    if (!current || !allowedHrefs.includes(current)) {
      return
    }

    setRecent((prev) => {
      const next = [
        current,
        ...prev.filter((item) => item !== current),
      ].slice(0, MAX_RECENT)
      writeRecent(next)
      return next
    })
  }, [pathname, allowedHrefs])

  return recent.filter((href) => allowedHrefs.includes(href))
}
