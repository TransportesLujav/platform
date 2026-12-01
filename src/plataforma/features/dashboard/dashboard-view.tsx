"use client"

import { motion } from "framer-motion"
import {
  ArrowUpRightIcon,
  CheckCircle2Icon,
  Clock3Icon,
  FolderKanbanIcon,
  UsersIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

const stats = [
  {
    label: "Proyectos activos",
    value: "18",
    delta: "+3 esta semana",
    icon: FolderKanbanIcon,
  },
  {
    label: "Tareas abiertas",
    value: "124",
    delta: "12 vencen hoy",
    icon: Clock3Icon,
  },
  {
    label: "Completadas",
    value: "86%",
    delta: "+4% vs mes anterior",
    icon: CheckCircle2Icon,
  },
  {
    label: "Miembros",
    value: "32",
    delta: "4 online",
    icon: UsersIcon,
  },
] as const

const recent = [
  {
    title: "Rediseño del onboarding",
    meta: "Producto · Actualizado hace 2 h",
    status: "En progreso",
  },
  {
    title: "Integración de facturación",
    meta: "Engineering · Actualizado hace 5 h",
    status: "Revisión",
  },
  {
    title: "Playbook de soporte Q1",
    meta: "Ops · Actualizado ayer",
    status: "Listo",
  },
] as const

export function DashboardView() {
  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Resumen del workspace y actividad reciente.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            onClick={() => toast.message("Búsqueda rápida: ⌘K")}
          >
            Explorar
          </Button>
          <Button
            size="sm"
            className="h-9"
            onClick={() => toast.success("Nuevo proyecto creado")}
          >
            Nuevo proyecto
            <ArrowUpRightIcon className="size-4" />
          </Button>
        </div>
      </motion.section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05 * index }}
            className="rounded-lg border border-border bg-card p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <stat.icon className="size-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{stat.delta}</p>
          </motion.div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-lg border border-border bg-card">
          <div className="flex h-10 items-center justify-between px-4">
            <h2 className="text-sm font-medium tracking-tight">
              Actividad reciente
            </h2>
            <Badge variant="secondary">Hoy</Badge>
          </div>
          <Separator />
          <ul className="divide-y divide-border">
            {recent.map((item) => (
              <li
                key={item.title}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.meta}
                  </p>
                </div>
                <Badge variant="outline">{item.status}</Badge>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-medium tracking-tight">
            Cargando módulo
          </h2>
          <div className="space-y-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
        </div>
      </section>
    </main>
  )
}
