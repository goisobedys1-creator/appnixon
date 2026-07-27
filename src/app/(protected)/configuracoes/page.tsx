import type { Metadata } from "next"

import { requireVendedor } from "@/lib/auth/session"
import { ConfiguracoesClient } from "./configuracoes-client"

export const metadata: Metadata = {
  title: "Configurações | Docemel",
}

export default async function ConfiguracoesPage() {
  await requireVendedor()
  return <ConfiguracoesClient />
}
