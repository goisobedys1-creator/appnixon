import type { Metadata } from "next"

import { requireVendedor } from "@/lib/auth/session"
import { RelatoriosClient } from "./relatorios-client"

export const metadata: Metadata = {
  title: "Relatórios | Docemel",
}

export default async function RelatoriosPage() {
  await requireVendedor()
  return <RelatoriosClient />
}
