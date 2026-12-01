import { connection } from "next/server"

import { CotizacionView } from "@/plataforma/features/cotizacion/cotizacion-view"

export const instant = false

export default async function CotizacionPage() {
  await connection()
  return <CotizacionView />
}
