import { connection } from "next/server"

import { CpView } from "@/plataforma/features/cp/cp-view"

export const instant = false

export default async function CpPage() {
  await connection()
  return <CpView />
}
