import { NextRequest, NextResponse } from "next/server"

import { requireApiVendedor } from "@/lib/auth/api"
import { listPedidosFlat } from "@/lib/db/pedidos"
import { parseFiltrosFromSearchParams } from "@/lib/validation/parse-filtros"
import { gerarRelatorioPdf } from "@/lib/reports/pdf"

export async function GET(request: NextRequest) {
  const auth = await requireApiVendedor()
  if ("response" in auth) return auth.response

  const filtros = parseFiltrosFromSearchParams(request.nextUrl.searchParams)
  const linhas = await listPedidosFlat(filtros)
  const buffer = await gerarRelatorioPdf(linhas, filtros)

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="relatorio-docemel-${Date.now()}.pdf"`,
    },
  })
}
