"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { SearchIcon } from "lucide-react"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { getNavigationForRole } from "@/plataforma/lib/navigation"
import type { UserRole } from "@/plataforma/lib/workspaces"

interface CommandMenuProps {
  role: UserRole
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function CommandMenu({
  role,
  open: openProp,
  onOpenChange,
}: CommandMenuProps) {
  const router = useRouter()
  const { setTheme } = useTheme()
  const [internalOpen, setInternalOpen] = React.useState(false)
  const open = openProp ?? internalOpen
  const setOpen = onOpenChange ?? setInternalOpen

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen(!open)
      }
    }

    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open, setOpen])

  const runCommand = React.useCallback(
    (command: () => void) => {
      setOpen(false)
      command()
    },
    [setOpen]
  )

  return (
    <>
      <Button
        variant="outline"
        className="relative h-9 w-full justify-start gap-2 px-3 text-sm text-muted-foreground sm:w-56 md:w-64"
        onClick={() => setOpen(true)}
        aria-label="Abrir búsqueda rápida"
      >
        <SearchIcon className="size-4" />
        <span className="hidden sm:inline">Buscar...</span>
        <kbd className="pointer-events-none absolute top-1.5 right-1.5 hidden h-6 items-center gap-1 rounded-md border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Buscar páginas, acciones..." />
        <CommandList>
          <CommandEmpty>Sin resultados.</CommandEmpty>
          {getNavigationForRole(role).map((group) => (
            <CommandGroup key={group.label} heading={group.label}>
              {group.items.map((item) => (
                <CommandItem
                  key={item.href}
                  value={item.title}
                  onSelect={() => runCommand(() => router.push(item.href))}
                >
                  <item.icon className="size-4" />
                  {item.title}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
          <CommandSeparator />
          <CommandGroup heading="Acciones">
            <CommandItem
              value="tema claro"
              onSelect={() => runCommand(() => setTheme("light"))}
            >
              Tema claro
            </CommandItem>
            <CommandItem
              value="tema oscuro"
              onSelect={() => runCommand(() => setTheme("dark"))}
            >
              Tema oscuro
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
