import { NextRequest, NextResponse } from "next/server"

import { requireApiVendedor } from "@/lib/auth/api"
import { getDashboardSummary } from "@/lib/db/dashboard"
import { parseFiltrosFromSearchParams } from "@/lib/validation/parse-filtros"

export async function GET(request: NextRequest) {
  const auth = await requireApiVendedor()
  if ("response" in auth) return auth.response

  const filtros = parseFiltrosFromSearchParams(request.nextUrl.searchParams)
  const summary = await getDashboardSummary(filtros)
  return NextResponse.json(summary)
}
