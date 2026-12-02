"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Building2Icon, SearchIcon, UsersIcon } from "lucide-react"
import Link from "next/link"

import { AddClientDialog } from "@/plataforma/features/clientes/add-client-dialog"
import { ClientCard } from "@/plataforma/features/clientes/client-card"
import type { Client } from "@/plataforma/types/client"
import { Input } from "@/components/ui/input"

interface ClientesViewProps {
  clients: Client[]
  canDelete: boolean
  error: string | null
  needsSetup: boolean
}

export function ClientesView({
  clients,
  canDelete,
  error,
  needsSetup,
}: ClientesViewProps) {
  const router = useRouter()
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) {
      return clients
    }

    return clients.filter((client) => {
      const haystack = [
        client.name,
        client.contactName,
        client.email,
        client.phone,
        client.rfc,
        client.city,
        client.state,
        client.notes,
      ]
        .join(" ")
        .toLowerCase()
      return haystack.includes(normalized)
    })
  }, [clients, query])

  function refresh() {
    router.refresh()
  }

  return (
    <main className="flex flex-1 flex-col gap-5 p-4 md:gap-6 md:p-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Clientes</h1>
          <p className="text-sm text-muted-foreground">
            Alta y consulta de clientes para operación y cotización.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm tabular-nums text-muted-foreground">
            {clients.length}{" "}
            {clients.length === 1 ? "cliente" : "clientes"}
          </p>
          {!needsSetup ? <AddClientDialog onCreated={refresh} /> : null}
        </div>
      </section>

      {needsSetup ? (
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold tracking-tight">
            Configura la tabla de clientes
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Ejecuta en Supabase SQL Editor, en orden:{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
              003_clients.sql
            </code>{" "}
            y{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
              004_client_logos.sql
            </code>
            . Luego recarga esta página.
          </p>
          {error ? (
            <p className="mt-3 text-xs text-destructive">{error}</p>
          ) : null}
          <Link
            href="https://supabase.com/dashboard/project/gvfrcypxqoxvxhghgfjv/sql/new"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Abrir SQL Editor
          </Link>
        </div>
      ) : null}

      {!needsSetup && error ? (
        <div className="rounded-lg border border-border bg-card p-5 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {!needsSetup ? (
        <div className="relative max-w-md">
          <SearchIcon className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nombre, RFC, ciudad..."
            className="h-9 pl-9"
          />
        </div>
      ) : null}

      {!needsSetup && !error && clients.length === 0 ? (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex min-h-[280px] flex-col items-start justify-end rounded-lg border border-dashed border-border bg-muted/20 p-6 md:p-8"
        >
          <div className="mb-3 flex size-10 items-center justify-center rounded-lg border border-border bg-background">
            <UsersIcon className="size-5 text-primary" />
          </div>
          <h2 className="text-lg font-semibold tracking-tight">
            Aún no hay clientes
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Agrega el primero para tenerlo listo en cotizaciones y operación.
          </p>
          <div className="mt-4">
            <AddClientDialog onCreated={refresh} />
          </div>
        </motion.section>
      ) : null}

      {!needsSetup && clients.length > 0 && filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">
          No hay coincidencias para “{query}”.
        </div>
      ) : null}

      {!needsSetup && filtered.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((client, index) => (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.2) }}
            >
              <ClientCard
                client={client}
                canDelete={canDelete}
                onDeleted={refresh}
              />
            </motion.div>
          ))}
        </section>
      ) : null}

      {!needsSetup && clients.length > 0 ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Building2Icon className="size-3.5" />
          Vista en cards · {filtered.length} visibles
        </p>
      ) : null}
    </main>
  )
}
