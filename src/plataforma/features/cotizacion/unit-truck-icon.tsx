import type { UnitTypeId } from "@/plataforma/lib/cotizacion/rates"
import { cn } from "@/lib/utils"

interface UnitTruckIconProps {
  unitId: UnitTypeId
  className?: string
  selected?: boolean
}

function CabAndWheels({
  accent,
}: {
  accent: string
}) {
  return (
    <>
      <path
        d="M8 28h12l3-8h7v12H8z"
        fill="currentColor"
        className="text-foreground/90"
      />
      <path
        d="M14 18h6l2 4h-10l2-4z"
        fill="currentColor"
        className={accent}
        opacity={0.9}
      />
      <rect x="16" y="20" width="4" height="3" rx="0.5" className="fill-background" />
      <circle cx="14" cy="33" r="3.2" className="fill-foreground" />
      <circle cx="14" cy="33" r="1.3" className="fill-background" />
      <circle cx="26" cy="33" r="3.2" className="fill-foreground" />
      <circle cx="26" cy="33" r="1.3" className="fill-background" />
    </>
  )
}

function RabonTruck({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 72 40" fill="none" aria-hidden className="h-full w-full">
      <CabAndWheels accent={accent} />
      {/* Caja corta tipo rabón */}
      <rect
        x="30"
        y="12"
        width="34"
        height="20"
        rx="2"
        fill="currentColor"
        className={accent}
      />
      <path
        d="M34 16h26M34 20h26M34 24h18"
        stroke="currentColor"
        className="text-primary-foreground/50"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="58" cy="33" r="3.2" className="fill-foreground" />
      <circle cx="58" cy="33" r="1.3" className="fill-background" />
    </svg>
  )
}

function PortacontenedorTruck({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 72 40" fill="none" aria-hidden className="h-full w-full">
      <CabAndWheels accent={accent} />
      {/* Chasis + contenedor corrugado */}
      <rect x="30" y="26" width="36" height="3" rx="1" className="fill-foreground/70" />
      <rect
        x="32"
        y="10"
        width="32"
        height="16"
        rx="1.5"
        fill="currentColor"
        className={accent}
      />
      <path
        d="M36 10v16M40 10v16M44 10v16M48 10v16M52 10v16M56 10v16M60 10v16"
        stroke="currentColor"
        className="text-primary-foreground/35"
        strokeWidth="1.4"
      />
      <circle cx="44" cy="33" r="3.2" className="fill-foreground" />
      <circle cx="44" cy="33" r="1.3" className="fill-background" />
      <circle cx="58" cy="33" r="3.2" className="fill-foreground" />
      <circle cx="58" cy="33" r="1.3" className="fill-background" />
    </svg>
  )
}

function PlataformaTruck({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 72 40" fill="none" aria-hidden className="h-full w-full">
      <CabAndWheels accent={accent} />
      {/* Plataforma plana + carga baja */}
      <rect x="30" y="24" width="36" height="4" rx="1" className="fill-foreground/80" />
      <rect
        x="34"
        y="16"
        width="12"
        height="8"
        rx="1"
        fill="currentColor"
        className={accent}
        opacity={0.85}
      />
      <rect
        x="48"
        y="18"
        width="14"
        height="6"
        rx="1"
        fill="currentColor"
        className={accent}
        opacity={0.55}
      />
      <circle cx="44" cy="33" r="3.2" className="fill-foreground" />
      <circle cx="44" cy="33" r="1.3" className="fill-background" />
      <circle cx="58" cy="33" r="3.2" className="fill-foreground" />
      <circle cx="58" cy="33" r="1.3" className="fill-background" />
    </svg>
  )
}

export function UnitTruckIcon({
  unitId,
  className,
  selected = false,
}: UnitTruckIconProps) {
  const accent = selected ? "text-primary" : "text-muted-foreground"

  return (
    <span
      className={cn(
        "inline-flex h-10 w-[4.5rem] items-center justify-center",
        className
      )}
      aria-hidden
    >
      {unitId === "rabon" ? <RabonTruck accent={accent} /> : null}
      {unitId === "portacontenedor" ? (
        <PortacontenedorTruck accent={accent} />
      ) : null}
      {unitId === "plataforma" ? <PlataformaTruck accent={accent} /> : null}
    </span>
  )
}
