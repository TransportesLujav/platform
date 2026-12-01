"use client"

import { useCallback, useEffect, useState } from "react"

const STORAGE_KEY = "lujav.nav-favorites"

function readFavorites(): string[] {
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
    return parsed.filter((item): item is string => typeof item === "string")
  } catch {
    return []
  }
}

export function useNavFavorites(allowedHrefs: string[]) {
  const [favorites, setFavorites] = useState<string[]>([])

  useEffect(() => {
    setFavorites(readFavorites().filter((href) => allowedHrefs.includes(href)))
  }, [allowedHrefs])

  const toggleFavorite = useCallback(
    (href: string) => {
      if (!allowedHrefs.includes(href)) {
        return
      }

      setFavorites((current) => {
        const next = current.includes(href)
          ? current.filter((item) => item !== href)
          : [...current, href]
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        return next
      })
    },
    [allowedHrefs]
  )

  const isFavorite = useCallback(
    (href: string) => favorites.includes(href),
    [favorites]
  )

  return {
    favorites: favorites.filter((href) => allowedHrefs.includes(href)),
    toggleFavorite,
    isFavorite,
  }
}
