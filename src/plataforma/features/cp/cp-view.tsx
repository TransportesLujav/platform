"use client"

import dynamic from "next/dynamic"
import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowDownUpIcon,
  ArrowRightIcon,
  Clock3Icon,
  Loader2Icon,
  MapPinnedIcon,
  NavigationIcon,
  RouteIcon,
} from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { calculateCpRouteAction } from "@/plataforma/actions/cp"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import type { CpRouteResult } from "@/plataforma/types/cp"

const RouteMap = dynamic(
  () =>
    import("@/plataforma/features/cp/route-map").then((mod) => mod.RouteMap),
  {
    ssr: false,
    loading: () => <Skeleton className="h-full w-full" />,
  }
)

const cpSchema = z.object({
  originCp: z.string().regex(/^\d{5}$/, "CP de 5 dígitos"),
  destinationCp: z.string().regex(/^\d{5}$/, "CP de 5 dígitos"),
})

type CpFormValues = z.infer<typeof cpSchema>

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "").slice(0, 5)
}

export function CpView() {
  const [route, setRoute] = useState<CpRouteResult | null>(null)
  const [isPending, startTransition] = useTransition()

  const form = useForm<CpFormValues>({
    resolver: zodResolver(cpSchema),
    defaultValues: {
      originCp: "",
      destinationCp: "",
    },
  })

  function swapPoints() {
    const origin = form.getValues("originCp")
    const destination = form.getValues("destinationCp")
    form.setValue("originCp", destination, { shouldValidate: false })
    form.setValue("destinationCp", origin, { shouldValidate: false })
  }

  function onSubmit(values: CpFormValues) {
    startTransition(async () => {
      const result = await calculateCpRouteAction(values)

      if (!result.ok) {
        toast.error(result.error)
        setRoute(null)
        return
      }

      setRoute(result.data)
    })
  }

  return (
    <main className="box-border flex h-[calc(100dvh-3.5rem)] max-h-[calc(100dvh-3.5rem)] min-h-0 w-full max-w-full flex-col gap-3 overflow-hidden p-3 md:gap-3 md:p-4">
      <header className="flex shrink-0 items-end justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <h1 className="text-xl font-semibold tracking-tight md:text-2xl">
            CP
          </h1>
          <p className="truncate text-xs text-muted-foreground md:text-sm">
            Distancia y tiempo estimado para transporte de carga.
          </p>
        </div>
      </header>

      <section className="shrink-0 rounded-lg border border-border bg-card px-3 py-2.5">
        <form
          className="flex flex-col gap-2 sm:flex-row sm:items-end"
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
        >
          <FieldGroup className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
            <Controller
              name="originCp"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-1">
                  <FieldLabel htmlFor="origin-cp" className="text-xs">
                    Origen
                  </FieldLabel>
                  <Input
                    {...field}
                    id="origin-cp"
                    inputMode="numeric"
                    maxLength={5}
                    placeholder="91700"
                    autoComplete="off"
                    className="h-9 font-medium tracking-[0.18em] tabular-nums"
                    onChange={(event) => {
                      field.onChange(digitsOnly(event.target.value))
                    }}
                  />
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} />
                  ) : null}
                </Field>
              )}
            />

            <div className="flex justify-center">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground"
                onClick={swapPoints}
                aria-label="Intercambiar origen y destino"
              >
                <ArrowDownUpIcon className="size-4" />
              </Button>
            </div>

            <Controller
              name="destinationCp"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-1">
                  <FieldLabel htmlFor="destination-cp" className="text-xs">
                    Destino
                  </FieldLabel>
                  <Input
                    {...field}
                    id="destination-cp"
                    inputMode="numeric"
                    maxLength={5}
                    placeholder="72000"
                    autoComplete="off"
                    className="h-9 font-medium tracking-[0.18em] tabular-nums"
                    onChange={(event) => {
                      field.onChange(digitsOnly(event.target.value))
                    }}
                  />
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} />
                  ) : null}
                </Field>
              )}
            />
          </FieldGroup>

          <Button
            type="submit"
            className="h-9 shrink-0 sm:min-w-[132px]"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Calculando
              </>
            ) : (
              <>
                <NavigationIcon className="size-4" />
                Ver ruta
              </>
            )}
          </Button>
        </form>
      </section>

      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {isPending ? (
            <motion.section
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-full min-h-0 overflow-hidden rounded-lg border border-border"
            >
              <div className="grid h-full min-h-0 w-full min-w-0 grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]">
                <div className="hidden space-y-3 border-r border-border bg-card p-4 lg:block">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-7 w-24" />
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="mt-4 h-3 w-16" />
                  <Skeleton className="h-7 w-24" />
                  <Skeleton className="h-4 w-36" />
                </div>
                <Skeleton className="h-full w-full rounded-none" />
              </div>
            </motion.section>
          ) : null}

          {!isPending && route ? (
            <motion.section
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex h-full min-h-0 overflow-hidden rounded-lg border border-border"
            >
              <div className="grid h-full min-h-0 w-full min-w-0 grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)] lg:grid-rows-1">
                <aside className="flex min-h-0 min-w-0 shrink-0 flex-col overflow-hidden border-b border-border bg-card lg:h-full lg:border-r lg:border-b-0">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2 overflow-hidden p-3 lg:grid-cols-1 lg:gap-3 lg:p-4">
                    <div className="min-w-0 space-y-0.5 lg:space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-primary" />
                        <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                          Origen
                        </p>
                      </div>
                      <p className="text-xl font-semibold tracking-tight tabular-nums lg:text-2xl">
                        {route.origin.postalCode}
                      </p>
                      <p className="truncate text-xs font-medium lg:text-sm">
                        {route.origin.placeName}
                      </p>
                      <p className="hidden truncate text-xs text-muted-foreground lg:block">
                        {route.origin.municipality}, {route.origin.state}
                      </p>
                    </div>

                    <div className="flex items-center justify-center pt-5 text-muted-foreground lg:hidden">
                      <ArrowRightIcon className="size-3.5" />
                    </div>
                    <div className="hidden items-center gap-3 text-muted-foreground lg:flex">
                      <div className="h-px flex-1 bg-border" />
                      <ArrowRightIcon className="size-3.5" />
                      <div className="h-px flex-1 bg-border" />
                    </div>

                    <div className="min-w-0 space-y-0.5 text-right lg:space-y-1 lg:text-left">
                      <div className="flex items-center justify-end gap-2 lg:justify-start">
                        <span className="size-2 rounded-full bg-foreground" />
                        <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                          Destino
                        </p>
                      </div>
                      <p className="text-xl font-semibold tracking-tight tabular-nums lg:text-2xl">
                        {route.destination.postalCode}
                      </p>
                      <p className="truncate text-xs font-medium lg:text-sm">
                        {route.destination.placeName}
                      </p>
                      <p className="hidden truncate text-xs text-muted-foreground lg:block">
                        {route.destination.municipality},{" "}
                        {route.destination.state}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 border-t border-border">
                    <div className="grid grid-cols-2">
                      <div className="border-r border-border p-2.5 lg:p-3">
                        <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
                          <MapPinnedIcon className="size-3.5" />
                          <p className="text-[10px] tracking-wide uppercase">
                            Distancia
                          </p>
                        </div>
                        <p className="text-lg font-semibold tracking-tight tabular-nums lg:text-xl">
                          {route.distanceKm.toLocaleString("es-MX", {
                            maximumFractionDigits: 1,
                          })}
                          <span className="ml-1 text-xs font-medium text-muted-foreground">
                            km
                          </span>
                        </p>
                      </div>
                      <div className="p-2.5 lg:p-3">
                        <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
                          <Clock3Icon className="size-3.5" />
                          <p className="text-[10px] tracking-wide uppercase">
                            Tiempo viaje
                          </p>
                        </div>
                        <p className="text-lg font-semibold tracking-tight tabular-nums lg:text-xl">
                          {route.durationLabel}
                        </p>
                      </div>
                    </div>
                    <div className="border-t border-border bg-muted/30 px-3 py-1.5 text-[10px] leading-4 text-muted-foreground">
                      <p>Solo tiempo en ruta · carga ~{route.planningSpeedKmh} km/h</p>
                    </div>
                  </div>
                </aside>

                <div className="relative min-h-0 min-w-0 overflow-hidden bg-muted/30">
                  <RouteMap
                    key={`${route.origin.postalCode}-${route.destination.postalCode}-${route.distanceKm}`}
                    route={route}
                  />
                  <div className="pointer-events-none absolute top-2 right-2 rounded-md border border-border/80 bg-background/90 px-2 py-1 text-[10px] text-muted-foreground backdrop-blur-sm">
                    Transporte de carga
                  </div>
                </div>
              </div>
            </motion.section>
          ) : null}

          {!isPending && !route ? (
            <motion.section
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative flex h-full min-h-0 flex-col justify-end overflow-hidden rounded-lg border border-border"
            >
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_color-mix(in_oklch,var(--primary)_14%,transparent),_transparent_55%),linear-gradient(to_bottom,var(--muted)_0%,var(--background)_70%)]"
              />
              <div
                aria-hidden
                className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
              />
              <div className="relative z-10 max-w-lg space-y-2 p-5 md:p-6">
                <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-background">
                  <RouteIcon className="size-4 text-primary" />
                </div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Define origen y destino
                </h2>
                <p className="text-sm text-muted-foreground">
                  Ejemplo:{" "}
                  <span className="font-medium text-foreground tabular-nums">
                    91700
                  </span>{" "}
                  a{" "}
                  <span className="font-medium text-foreground tabular-nums">
                    72000
                  </span>
                  .
                </p>
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>
      </div>
    </main>
  )
}
