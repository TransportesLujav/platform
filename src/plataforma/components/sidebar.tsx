"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  Clock3Icon,
  CommandIcon,
  MoonIcon,
  SearchIcon,
  StarIcon,
  SunIcon,
  WarehouseIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import { useNavFavorites } from "@/plataforma/hooks/use-nav-favorites"
import { useRecentNavigation } from "@/plataforma/hooks/use-recent-navigation"
import {
  findNavItem,
  getAllowedHrefs,
  getGreeting,
  getNavigationForRole,
  getShiftLabel,
  quickActions,
} from "@/plataforma/lib/navigation"
import type { AuthUser } from "@/types/auth"
import { cn } from "@/lib/utils"

interface PlataformaSidebarProps {
  user: AuthUser
}

function isPathActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/"
  }
  return pathname.startsWith(href)
}

export function PlataformaSidebar({ user }: PlataformaSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { state } = useSidebar()
  const { resolvedTheme, setTheme } = useTheme()
  const collapsed = state === "collapsed"
  const [query, setQuery] = useState("")

  const navigation = useMemo(
    () => getNavigationForRole(user.role),
    [user.role]
  )
  const allowedHrefs = useMemo(
    () => getAllowedHrefs(user.role),
    [user.role]
  )
  const recent = useRecentNavigation(allowedHrefs)
  const { favorites, toggleFavorite, isFavorite } = useNavFavorites(allowedHrefs)

  const greeting = getGreeting()
  const shiftLabel = getShiftLabel()
  const firstName = user.name.trim().split(/\s+/)[0] || "equipo"

  const normalizedQuery = query.trim().toLowerCase()

  const filteredNavigation = useMemo(() => {
    if (!normalizedQuery) {
      return navigation
    }

    return navigation
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          const haystack = `${item.title} ${item.description ?? ""}`.toLowerCase()
          return haystack.includes(normalizedQuery)
        }),
      }))
      .filter((group) => group.items.length > 0)
  }, [navigation, normalizedQuery])

  const visibleQuickActions = quickActions.filter((item) =>
    allowedHrefs.includes(item.href)
  )

  const favoriteItems = favorites
    .map((href) => findNavItem(href, user.role))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))

  const recentItems = recent
    .map((href) => findNavItem(href, user.role))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .filter((item) => !isPathActive(pathname, item.href))
    .filter((item) => !favorites.includes(item.href))
    .slice(0, 3)

  const workspaceLabel =
    user.workspaces.length > 0
      ? user.workspaces.slice(0, 2).join(" · ")
      : "Sin workspace"

  function openCommandPalette() {
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        metaKey: true,
        bubbles: true,
      })
    )
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/" />}
              tooltip="Transportes Lujav"
              className="gap-3 px-2"
            >
              <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden">
                <Image
                  src="/tls.svg"
                  alt="Transportes Lujav"
                  width={40}
                  height={40}
                  className="size-8 object-contain"
                  priority
                />
              </span>
              <span className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold tracking-tight">
                  Transportes Lujav
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {user.role === "admin" ? "Admin" : "Usuario"} ·{" "}
                  {workspaceLabel}
                </span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <div className="space-y-2 px-2 pb-2 group-data-[collapsible=icon]:hidden">
          <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/40 px-2.5 py-2">
            <p className="text-xs font-medium tracking-tight">
              {greeting}, {firstName}
            </p>
            <p className="text-[11px] text-muted-foreground">{shiftLabel}</p>
          </div>

          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-muted-foreground" />
            <SidebarInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar sección..."
              className="h-8 pl-8"
              aria-label="Buscar en el menú"
            />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Operación</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="grid grid-cols-2 gap-1.5 px-2">
              {visibleQuickActions.slice(0, 4).map((item) => {
                const active = isPathActive(pathname, item.href)
                return (
                  <Link
                    key={`chip-${item.href}`}
                    href={item.href}
                    className={cn(
                      "flex flex-col gap-1 rounded-lg border px-2.5 py-2 transition-colors",
                      active
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-sidebar-border bg-background/60 text-foreground hover:bg-sidebar-accent"
                    )}
                  >
                    <item.icon className="size-3.5" />
                    <span className="text-[11px] font-medium leading-tight">
                      {item.title}
                    </span>
                  </Link>
                )
              })}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        {user.workspaces.length > 0 ? (
          <SidebarGroup className="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel className="flex items-center gap-1.5">
              <WarehouseIcon className="size-3" />
              Workspaces
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <div className="flex flex-wrap gap-1.5 px-2">
                {user.workspaces.map((port) => (
                  <button
                    key={port}
                    type="button"
                    onClick={() => router.push("/cp")}
                    className="rounded-md border border-sidebar-border bg-background/70 px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
                  >
                    {port}
                  </button>
                ))}
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : (
          <SidebarGroup className="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>Workspaces</SidebarGroupLabel>
            <SidebarGroupContent>
              <p className="px-2 text-[11px] leading-4 text-muted-foreground">
                Aún sin puertos asignados. Un admin puede configurarlos en
                Equipo.
              </p>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {favoriteItems.length > 0 ? (
          <SidebarGroup>
            <SidebarGroupLabel className="flex items-center gap-1.5">
              <StarIcon className="size-3" />
              Favoritos
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {favoriteItems.map((item) => {
                  const active = isPathActive(pathname, item.href)
                  return (
                    <SidebarMenuItem key={`fav-${item.href}`}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={active}
                        tooltip={item.description ?? item.title}
                        className={cn(
                          "relative",
                          active &&
                            "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                        )}
                      >
                        <item.icon className="size-4" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                      <SidebarMenuAction
                        showOnHover
                        title="Quitar de favoritos"
                        onClick={() => toggleFavorite(item.href)}
                      >
                        <StarIcon className="size-3.5 fill-current text-primary" />
                      </SidebarMenuAction>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}

        {recentItems.length > 0 && !normalizedQuery ? (
          <SidebarGroup>
            <SidebarGroupLabel className="flex items-center gap-1.5">
              <Clock3Icon className="size-3" />
              Recientes
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {recentItems.map((item) => (
                  <SidebarMenuItem key={`recent-${item.href}`}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      tooltip={item.description ?? item.title}
                      className="text-muted-foreground"
                    >
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                    <SidebarMenuAction
                      showOnHover
                      title="Agregar a favoritos"
                      onClick={() => toggleFavorite(item.href)}
                    >
                      <StarIcon className="size-3.5" />
                    </SidebarMenuAction>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}

        <SidebarSeparator className="mx-0" />

        {filteredNavigation.length === 0 ? (
          <SidebarGroup className="group-data-[collapsible=icon]:hidden">
            <SidebarGroupContent>
              <p className="px-3 py-2 text-xs text-muted-foreground">
                Sin resultados para “{query}”.
              </p>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : (
          filteredNavigation.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const active = isPathActive(pathname, item.href)
                    const favorited = isFavorite(item.href)

                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          render={<Link href={item.href} />}
                          isActive={active}
                          tooltip={item.description ?? item.title}
                          className={cn(
                            "relative",
                            active &&
                              "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                          )}
                        >
                          {active ? (
                            <motion.span
                              layoutId="sidebar-active"
                              className="absolute inset-y-1 left-0 w-0.5 rounded-full bg-primary"
                              transition={{
                                type: "spring",
                                stiffness: 380,
                                damping: 30,
                              }}
                            />
                          ) : null}
                          <item.icon className="size-4" />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                        {item.badge ? (
                          <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                        ) : null}
                        <SidebarMenuAction
                          showOnHover
                          title={
                            favorited
                              ? "Quitar de favoritos"
                              : "Agregar a favoritos"
                          }
                          onClick={() => toggleFavorite(item.href)}
                          className={cn(
                            favorited && "opacity-100 text-primary"
                          )}
                        >
                          <StarIcon
                            className={cn(
                              "size-3.5",
                              favorited && "fill-current"
                            )}
                          />
                        </SidebarMenuAction>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem className="group-data-[collapsible=icon]:hidden">
            <div className="flex items-center gap-1 px-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 flex-1 justify-start gap-2 px-2 text-xs text-muted-foreground"
                onClick={openCommandPalette}
              >
                <CommandIcon className="size-3.5" />
                Buscar
                <kbd className="ml-auto rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Cambiar tema"
                onClick={() =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
              >
                {resolvedTheme === "dark" ? (
                  <SunIcon className="size-4" />
                ) : (
                  <MoonIcon className="size-4" />
                )}
              </Button>
            </div>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/ajustes" />}
              tooltip={`${user.name} · ${user.role}`}
              className="gap-3"
            >
              <span className="relative">
                <Avatar className="size-8 rounded-lg">
                  {user.avatarUrl ? (
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                  ) : null}
                  <AvatarFallback className="rounded-lg bg-primary text-[10px] text-primary-foreground">
                    {user.initials}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-sidebar bg-emerald-500" />
              </span>
              <span className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-medium">{user.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {collapsed
                    ? null
                    : user.workspaces.length > 0
                      ? user.workspaces.join(" · ")
                      : user.role === "admin"
                        ? "Administrador"
                        : "Usuario"}
                </span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
