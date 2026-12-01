"use client"

import { BellIcon } from "lucide-react"

import { LogoutButton } from "@/components/auth/logout-button"
import { PlataformaBreadcrumbs } from "@/plataforma/components/breadcrumbs"
import { CommandMenu } from "@/plataforma/components/command-menu"
import { UserMenu } from "@/plataforma/components/user-menu"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import type { AuthUser } from "@/types/auth"

interface PlataformaTopbarProps {
  user: AuthUser
}

export function PlataformaTopbar({ user }: PlataformaTopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/80 px-3 backdrop-blur-md md:px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-1 hidden h-5 sm:block" />
      <div className="hidden min-w-0 flex-1 md:block">
        <PlataformaBreadcrumbs />
      </div>
      <div className="ml-auto flex items-center gap-2">
        <CommandMenu role={user.role} />
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Notificaciones"
        >
          <BellIcon className="size-4" />
          <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-primary" />
        </Button>
        <LogoutButton />
        <UserMenu
          name={user.name}
          email={user.email}
          initials={user.initials}
          avatarUrl={user.avatarUrl}
        />
      </div>
    </header>
  )
}
