import {
  LayoutDashboard,
  Calculator,
  MapPinned,
  ContactRound,
  Users,
  Settings,
  BarChart3,
  type LucideIcon,
} from "lucide-react"

import type { NavGroup, NavItem } from "@/plataforma/types/navigation"
import type { UserRole } from "@/plataforma/lib/workspaces"

export const mainNavigation: NavGroup[] = [
  {
    label: "Principal",
    items: [
      {
        title: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
        description: "Resumen del workspace",
      },
      {
        title: "Cotizacion",
        href: "/cotizacion",
        icon: Calculator,
        description: "Precio por km y unidad",
        shortcut: "C",
      },
      {
        title: "CP",
        href: "/cp",
        icon: MapPinned,
        description: "Rutas y tiempos de carga",
        shortcut: "R",
      },
      {
        title: "Clientes",
        href: "/clientes",
        icon: ContactRound,
        description: "Directorio comercial",
      },
    ],
  },
  {
    label: "Gestión",
    items: [
      {
        title: "Equipo",
        href: "/equipo",
        icon: Users,
        description: "Roles y workspaces",
      },
      {
        title: "Reportes",
        href: "/reportes",
        icon: BarChart3,
        description: "Indicadores operativos",
      },
      {
        title: "Ajustes",
        href: "/ajustes",
        icon: Settings,
        description: "Preferencias de cuenta",
      },
    ],
  },
]

export const quickActions: NavItem[] = [
  {
    title: "Cotizar",
    href: "/cotizacion",
    icon: Calculator,
    description: "Nueva cotización",
  },
  {
    title: "Ruta CP",
    href: "/cp",
    icon: MapPinned,
    description: "Consultar trayecto",
  },
  {
    title: "Clientes",
    href: "/clientes",
    icon: ContactRound,
    description: "Buscar cliente",
  },
]

export function getNavigationForRole(role: UserRole): NavGroup[] {
  return mainNavigation
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.href === "/equipo") {
          return role === "admin"
        }
        return true
      }),
    }))
    .filter((group) => group.items.length > 0)
}

export function getAllowedHrefs(role: UserRole): string[] {
  return getNavigationForRole(role).flatMap((group) =>
    group.items.map((item) => item.href)
  )
}

export function findNavItem(
  href: string,
  role: UserRole
): NavItem | undefined {
  for (const group of getNavigationForRole(role)) {
    const found = group.items.find((item) => item.href === href)
    if (found) {
      return found
    }
  }
  return undefined
}

export function getNavIcon(href: string): LucideIcon {
  for (const group of mainNavigation) {
    const found = group.items.find((item) => item.href === href)
    if (found) {
      return found.icon
    }
  }
  return LayoutDashboard
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 12) {
    return "Buenos días"
  }
  if (hour < 19) {
    return "Buenas tardes"
  }
  return "Buenas noches"
}

export function getShiftLabel(date = new Date()): string {
  const hour = date.getHours()
  if (hour >= 6 && hour < 14) {
    return "Turno matutino"
  }
  if (hour >= 14 && hour < 22) {
    return "Turno vespertino"
  }
  return "Turno nocturno"
}
