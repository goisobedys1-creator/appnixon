import type { Metadata } from "next"

import { requireVendedor } from "@/lib/auth/session"
import { LogsClient } from "./logs-client"

export const metadata: Metadata = {
  title: "Logs | Docemel",
}

export default async function LogsPage() {
  await requireVendedor()
  return <LogsClient />
}
