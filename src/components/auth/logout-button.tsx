"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2Icon, LogOutIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

interface LogoutButtonProps {
  className?: string
  showLabel?: boolean
}

export function LogoutButton({
  className,
  showLabel = true,
}: LogoutButtonProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  async function handleLogout() {
    setIsLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()

    if (error) {
      toast.error("No se pudo cerrar sesión")
      setIsLoading(false)
      return
    }

    toast.success("Sesión cerrada")
    router.replace("/login")
    router.refresh()
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={showLabel ? "sm" : "icon"}
      className={cn("h-9", className)}
      onClick={handleLogout}
      disabled={isLoading}
      aria-label="Salir de sesión"
    >
      {isLoading ? (
        <Loader2Icon className="size-4 animate-spin" />
      ) : (
        <LogOutIcon className="size-4" />
      )}
      {showLabel ? (
        <span className="hidden sm:inline">Salir de sesión</span>
      ) : null}
    </Button>
  )
}
