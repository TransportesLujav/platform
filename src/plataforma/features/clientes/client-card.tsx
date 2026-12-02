"use client"

import { useTransition } from "react"
import {
  Building2Icon,
  Loader2Icon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  Trash2Icon,
  UserRoundIcon,
} from "lucide-react"
import { toast } from "sonner"

import { deleteClientAction } from "@/plataforma/actions/clientes"
import type { Client } from "@/plataforma/types/client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface ClientCardProps {
  client: Client
  canDelete: boolean
  onDeleted?: () => void
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
  }).format(date)
}

export function ClientCard({ client, canDelete, onDeleted }: ClientCardProps) {
  const [isPending, startTransition] = useTransition()
  const location = [client.city, client.state].filter(Boolean).join(", ")

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteClientAction(client.id)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success("Cliente eliminado")
      onDeleted?.()
    })
  }

  return (
    <Card size="sm" className="h-full transition-colors hover:bg-muted/20">
      <CardHeader className="border-b">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background">
            {client.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={client.logoUrl}
                alt={`Logo de ${client.name}`}
                className="size-full object-contain p-1"
              />
            ) : (
              <span className="flex size-full items-center justify-center bg-primary/10 text-primary">
                <Building2Icon className="size-5" />
              </span>
            )}
          </span>
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate">{client.name}</CardTitle>
            <CardDescription className="mt-0.5 truncate">
              {client.contactName || "Sin contacto"}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-2.5">
        {client.rfc ? (
          <Badge variant="secondary" className="font-mono text-[11px]">
            {client.rfc}
          </Badge>
        ) : null}

        {client.contactName ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <UserRoundIcon className="size-3.5 shrink-0" />
            <span className="truncate">{client.contactName}</span>
          </p>
        ) : null}

        {client.email ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <MailIcon className="size-3.5 shrink-0" />
            <span className="truncate">{client.email}</span>
          </p>
        ) : null}

        {client.phone ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <PhoneIcon className="size-3.5 shrink-0" />
            <span className="truncate">{client.phone}</span>
          </p>
        ) : null}

        {location ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPinIcon className="size-3.5 shrink-0" />
            <span className="truncate">{location}</span>
          </p>
        ) : null}

        {client.notes ? (
          <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
            {client.notes}
          </p>
        ) : null}
      </CardContent>

      <CardFooter className="justify-between gap-2 border-t text-xs text-muted-foreground">
        <span>Alta {formatDate(client.createdAt)}</span>
        {canDelete ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-destructive"
            disabled={isPending}
            aria-label={`Eliminar ${client.name}`}
            onClick={handleDelete}
          >
            {isPending ? (
              <Loader2Icon className="size-3.5 animate-spin" />
            ) : (
              <Trash2Icon className="size-3.5" />
            )}
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  )
}
