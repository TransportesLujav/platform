"use client"

import { usePathname } from "next/navigation"

import { PlataformaSidebar } from "@/plataforma/components/sidebar"
import { PlataformaTopbar } from "@/plataforma/components/topbar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import type { AuthUser } from "@/types/auth"

interface PlataformaShellProps {
  children: React.ReactNode
  user: AuthUser
}

export function PlataformaShell({ children, user }: PlataformaShellProps) {
  const pathname = usePathname()
  const lockScroll = pathname === "/cp" || pathname.startsWith("/cp/")

  return (
    <SidebarProvider>
      <PlataformaSidebar user={user} />
      <SidebarInset className="overflow-hidden">
        <PlataformaTopbar user={user} />
        <div
          className={cn(
            "flex min-h-0 min-w-0 flex-1 flex-col bg-muted/30",
            lockScroll ? "overflow-hidden" : "overflow-auto"
          )}
        >
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
