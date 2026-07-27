import type { Metadata } from "next"

import { requireSession } from "@/lib/auth/session"
import { ResumoClient } from "./resumo-client"

export const metadata: Metadata = {
  title: "Resumo | Docemel",
}

export default async function ResumoPage() {
  const session = await requireSession()
  return <ResumoClient perfil={session.perfil} />
}
