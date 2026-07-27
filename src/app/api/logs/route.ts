import { NextRequest, NextResponse } from "next/server"

import { requireApiVendedor } from "@/lib/auth/api"
import { listLogsPaginados } from "@/lib/db/logs"

export async function GET(request: NextRequest) {
  const auth = await requireApiVendedor()
  if ("response" in auth) return auth.response

  const page = Number(request.nextUrl.searchParams.get("page") ?? "1") || 1
  const result = await listLogsPaginados(page)
  return NextResponse.json(result)
}
