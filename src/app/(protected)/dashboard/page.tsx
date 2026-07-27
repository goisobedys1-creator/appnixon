import type { Metadata } from "next"

import { requireVendedor } from "@/lib/auth/session"
import { DashboardClient } from "./dashboard-client"

export const metadata: Metadata = {
  title: "Dashboard | Docemel",
}

export default async function DashboardPage() {
  await requireVendedor()
  return <DashboardClient />
}
