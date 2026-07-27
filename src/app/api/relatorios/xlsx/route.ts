import { NextRequest, NextResponse } from "next/server"

import { requireApiVendedor } from "@/lib/auth/api"
import { listPedidosFlat } from "@/lib/db/pedidos"
import { parseFiltrosFromSearchParams } from "@/lib/validation/parse-filtros"
import { gerarRelatorioXlsx } from "@/lib/reports/xlsx"

export async function GET(request: NextRequest) {
  const auth = await requireApiVendedor()
  if ("response" in auth) return auth.response

  const filtros = parseFiltrosFromSearchParams(request.nextUrl.searchParams)
  const linhas = await listPedidosFlat(filtros)
  const buffer = await gerarRelatorioXlsx(linhas)

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="relatorio-docemel-${Date.now()}.xlsx"`,
    },
  })
}
