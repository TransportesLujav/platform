"use client"

import { useMemo, useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowDownUpIcon,
  ArrowRightIcon,
  CalculatorIcon,
  Clock3Icon,
  Loader2Icon,
  MapPinnedIcon,
} from "lucide-react"
import { UnitTruckIcon } from "@/plataforma/features/cotizacion/unit-truck-icon"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { calculateQuoteAction } from "@/plataforma/actions/cotizacion"
import {
  UNIT_RATES,
  formatMxn,
  getUnitRate,
  type UnitTypeId,
} from "@/plataforma/lib/cotizacion/rates"
import type { QuoteResult } from "@/plataforma/types/cotizacion"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const quoteSchema = z.object({
  originCp: z.string().regex(/^\d{5}$/, "CP de 5 dígitos"),
  destinationCp: z.string().regex(/^\d{5}$/, "CP de 5 dígitos"),
  unitId: z.enum(["rabon", "portacontenedor", "plataforma"]),
  mode: z.enum(["sencillo", "full"]),
})

type QuoteFormValues = z.infer<typeof quoteSchema>

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "").slice(0, 5)
}

function formatWeight(kg: number): string {
  if (kg >= 1000) {
    return `${(kg / 1000).toLocaleString("es-MX", {
      maximumFractionDigits: 1,
    })} ton`
  }
  return `${kg.toLocaleString("es-MX")} kg`
}

export function CotizacionView() {
  const [quote, setQuote] = useState<QuoteResult | null>(null)
  const [isPending, startTransition] = useTransition()

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      originCp: "",
      destinationCp: "",
      unitId: "rabon",
      mode: "sencillo",
    },
  })

  const unitId = useWatch({ control: form.control, name: "unitId" })
  const mode = useWatch({ control: form.control, name: "mode" })

  const selectedUnit = useMemo(
    () => getUnitRate(unitId as UnitTypeId),
    [unitId]
  )
  const fullAvailable = selectedUnit.factorFullPerKm !== null

  const previewFactor =
    mode === "full" && selectedUnit.factorFullPerKm !== null
      ? selectedUnit.factorFullPerKm
      : selectedUnit.factorSencilloPerKm

  function swapPoints() {
    const origin = form.getValues("originCp")
    const destination = form.getValues("destinationCp")
    form.setValue("originCp", destination, { shouldValidate: false })
    form.setValue("destinationCp", origin, { shouldValidate: false })
  }

  function selectUnit(id: UnitTypeId) {
    form.setValue("unitId", id, { shouldValidate: true })
    const rate = getUnitRate(id)
    if (rate.factorFullPerKm === null && form.getValues("mode") === "full") {
      form.setValue("mode", "sencillo")
    }
  }

  function onSubmit(values: QuoteFormValues) {
    startTransition(async () => {
      const result = await calculateQuoteAction(values)

      if (!result.ok) {
        toast.error(result.error)
        setQuote(null)
        return
      }

      setQuote(result.data)
    })
  }

  return (
    <main className="flex flex-1 flex-col gap-5 overflow-auto p-4 md:gap-6 md:p-6">
      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Cotización</h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            Precio de viaje: kilómetros × factor por unidad.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex h-7 items-center rounded-md border border-border bg-card px-2.5 tabular-nums">
            Factor {formatMxn(previewFactor)}/km
          </span>
        </div>
      </motion.header>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.04 }}
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <form
          className="flex flex-col"
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
        >
          <div className="border-b border-border px-4 py-4 md:px-5">
            <FieldGroup className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
              <Controller
                name="originCp"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-1.5">
                    <FieldLabel htmlFor="quote-origin">CP origen</FieldLabel>
                    <Input
                      {...field}
                      id="quote-origin"
                      inputMode="numeric"
                      maxLength={5}
                      placeholder="91700"
                      autoComplete="off"
                      className="h-10 font-medium tracking-[0.18em] tabular-nums"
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

              <div className="flex justify-center pb-0.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-9 text-muted-foreground"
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
                  <Field data-invalid={fieldState.invalid} className="gap-1.5">
                    <FieldLabel htmlFor="quote-destination">
                      CP destino
                    </FieldLabel>
                    <Input
                      {...field}
                      id="quote-destination"
                      inputMode="numeric"
                      maxLength={5}
                      placeholder="72000"
                      autoComplete="off"
                      className="h-10 font-medium tracking-[0.18em] tabular-nums"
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
          </div>

          <div className="grid gap-5 border-b border-border px-4 py-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)] md:px-5">
            <div className="space-y-2.5">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Unidad
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {UNIT_RATES.map((unit) => {
                  const selected = unitId === unit.id
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => selectUnit(unit.id)}
                      className={cn(
                        "rounded-lg border px-3 py-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        selected
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:bg-muted/50"
                      )}
                    >
                      <UnitTruckIcon
                        unitId={unit.id}
                        selected={selected}
                        className="mb-2"
                      />
                      <p className="text-sm font-medium tracking-tight">
                        {unit.label}
                      </p>
                      <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
                        {formatMxn(unit.factorSencilloPerKm)}/km
                        {unit.factorFullPerKm
                          ? ` · Full ${formatMxn(unit.factorFullPerKm)}`
                          : ""}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Modalidad
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => form.setValue("mode", "sencillo")}
                  className={cn(
                    "rounded-lg border px-3 py-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    mode === "sencillo"
                      ? "border-primary bg-primary/5"
                      : "border-border bg-background hover:bg-muted/50"
                  )}
                >
                  <p className="text-sm font-medium">Sencillo</p>
                  <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
                    {formatMxn(selectedUnit.factorSencilloPerKm)}/km
                  </p>
                </button>
                <button
                  type="button"
                  disabled={!fullAvailable}
                  onClick={() => {
                    if (fullAvailable) {
                      form.setValue("mode", "full")
                    }
                  }}
                  className={cn(
                    "rounded-lg border px-3 py-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    mode === "full" && fullAvailable
                      ? "border-primary bg-primary/5"
                      : "border-border bg-background hover:bg-muted/50",
                    !fullAvailable && "cursor-not-allowed opacity-45 hover:bg-background"
                  )}
                >
                  <p className="text-sm font-medium">Full</p>
                  <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
                    {fullAvailable && selectedUnit.factorFullPerKm
                      ? `${formatMxn(selectedUnit.factorFullPerKm)}/km`
                      : "No aplica"}
                  </p>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-5">
            <div className="flex min-w-0 items-center gap-3 text-xs text-muted-foreground">
              <UnitTruckIcon unitId={selectedUnit.id} selected className="shrink-0" />
              <div className="min-w-0 space-y-0.5">
                <p className="font-medium text-foreground">
                  {selectedUnit.label}
                </p>
                <p className="truncate">
                  Peso máx. {formatWeight(selectedUnit.maxWeightKg)}
                  {selectedUnit.dimensions
                    ? ` · ${selectedUnit.dimensions}`
                    : ""}
                  {selectedUnit.notes ? ` · ${selectedUnit.notes}` : ""}
                </p>
              </div>
            </div>
            <Button
              type="submit"
              className="h-10 shrink-0 sm:min-w-[168px]"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2Icon className="size-4 animate-spin" />
                  Cotizando
                </>
              ) : (
                <>
                  <CalculatorIcon className="size-4" />
                  Calcular precio
                </>
              )}
            </Button>
          </div>
        </form>
      </motion.section>

      <AnimatePresence mode="wait">
        {isPending ? (
          <motion.section
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="overflow-hidden rounded-lg border border-border"
          >
            <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-4 border-b border-border bg-card p-5 lg:border-r lg:border-b-0">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-4 w-40" />
                <div className="grid grid-cols-3 gap-3 pt-2">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              </div>
              <div className="space-y-3 bg-muted/20 p-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-12 w-48" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>
          </motion.section>
        ) : null}

        {!isPending && quote ? (
          <motion.section
            key="quote"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.32 }}
            className="overflow-hidden rounded-lg border border-border"
          >
            <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
              <div className="space-y-5 border-b border-border bg-card p-5 lg:border-r lg:border-b-0 md:p-6">
                <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-start">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-primary" />
                      <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                        Origen
                      </p>
                    </div>
                    <p className="text-3xl font-semibold tracking-tight tabular-nums">
                      {quote.origin.postalCode}
                    </p>
                    <p className="truncate text-sm font-medium">
                      {quote.origin.placeName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {quote.origin.municipality}, {quote.origin.state}
                    </p>
                  </div>

                  <div className="hidden items-center justify-center pt-10 text-muted-foreground sm:flex">
                    <ArrowRightIcon className="size-4" />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-foreground" />
                      <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                        Destino
                      </p>
                    </div>
                    <p className="text-3xl font-semibold tracking-tight tabular-nums">
                      {quote.destination.postalCode}
                    </p>
                    <p className="truncate text-sm font-medium">
                      {quote.destination.placeName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {quote.destination.municipality},{" "}
                      {quote.destination.state}
                    </p>
                  </div>
                </div>

                <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
                  <div className="bg-card p-3.5">
                    <div className="mb-1.5 flex items-center gap-1.5 text-muted-foreground">
                      <p className="text-[10px] tracking-wide uppercase">
                        Unidad
                      </p>
                    </div>
                    <UnitTruckIcon
                      unitId={quote.unitId}
                      selected
                      className="mb-1.5 h-9 w-16"
                    />
                    <p className="text-sm font-medium tracking-tight">
                      {quote.unitLabel}
                    </p>
                    <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                      {quote.mode}
                    </p>
                  </div>
                  <div className="bg-card p-3.5">
                    <div className="mb-1.5 flex items-center gap-1.5 text-muted-foreground">
                      <MapPinnedIcon className="size-3.5" />
                      <p className="text-[10px] tracking-wide uppercase">
                        Distancia
                      </p>
                    </div>
                    <p className="text-lg font-semibold tracking-tight tabular-nums">
                      {quote.distanceKm.toLocaleString("es-MX", {
                        maximumFractionDigits: 1,
                      })}
                      <span className="ml-1 text-xs font-medium text-muted-foreground">
                        km
                      </span>
                    </p>
                  </div>
                  <div className="bg-card p-3.5">
                    <div className="mb-1.5 flex items-center gap-1.5 text-muted-foreground">
                      <Clock3Icon className="size-3.5" />
                      <p className="text-[10px] tracking-wide uppercase">
                        Tiempo viaje
                      </p>
                    </div>
                    <p className="text-lg font-semibold tracking-tight tabular-nums">
                      {quote.durationLabel}
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative flex flex-col justify-between gap-6 overflow-hidden bg-[linear-gradient(160deg,color-mix(in_oklch,var(--primary)_12%,var(--card)),var(--card)_42%)] p-5 md:p-6">
                <div className="space-y-2">
                  <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    Precio cotizado
                  </p>
                  <motion.p
                    key={quote.subtotalLabel}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl font-semibold tracking-tight tabular-nums text-primary md:text-5xl"
                  >
                    {quote.subtotalLabel}
                  </motion.p>
                  <p className="text-sm text-muted-foreground">
                    <span className="tabular-nums">
                      {quote.distanceKm.toLocaleString("es-MX", {
                        maximumFractionDigits: 1,
                      })}{" "}
                      km
                    </span>
                    {" × "}
                    <span className="tabular-nums">
                      {formatMxn(quote.factorPerKm)}/km
                    </span>
                  </p>
                </div>

                <div className="space-y-1 border-t border-border/80 pt-4 text-xs leading-5 text-muted-foreground">
                  <p>
                    Peso máx. {formatWeight(quote.maxWeightKg)}
                    {quote.dimensions ? ` · ${quote.dimensions}` : ""}
                  </p>
                  {quote.notes ? <p>{quote.notes}</p> : null}
                  <p>Tarifa del formato cotizador.</p>
                </div>
              </div>
            </div>
          </motion.section>
        ) : null}

        {!isPending && !quote ? (
          <motion.section
            key="empty"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-lg border border-border"
          >
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_color-mix(in_oklch,var(--primary)_16%,transparent),_transparent_55%),linear-gradient(to_bottom,var(--muted)_0%,var(--background)_72%)]"
            />
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.3] [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
            />
            <div className="relative z-10 max-w-lg space-y-3 p-6 md:p-8">
              <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-background">
                <CalculatorIcon className="size-5 text-primary" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">
                Arma la cotización
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">
                Elige origen, destino y unidad. El precio sale de km × factor:
                Rabón {formatMxn(50)}/km · Portacontenedor / Plataforma{" "}
                {formatMxn(75)}/km o Full {formatMxn(110)}/km.
              </p>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </main>
  )
}
