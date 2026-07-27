import { NextRequest, NextResponse } from "next/server"

import { requireApiVendedor } from "@/lib/auth/api"
import { listPedidosFlat } from "@/lib/db/pedidos"
import { parseFiltrosFromSearchParams } from "@/lib/validation/parse-filtros"
import { gerarRelatorioHtml } from "@/lib/reports/html"

export async function GET(request: NextRequest) {
  const auth = await requireApiVendedor()
  if ("response" in auth) return auth.response

  const filtros = parseFiltrosFromSearchParams(request.nextUrl.searchParams)
  const linhas = await listPedidosFlat(filtros)
  const html = gerarRelatorioHtml(linhas, filtros)

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  })
}
