import { NextRequest, NextResponse } from "next/server"

import { requireApiSession } from "@/lib/auth/api"
import { listPedidosFlat } from "@/lib/db/pedidos"
import { parseFiltrosFromSearchParams } from "@/lib/validation/parse-filtros"

export async function GET(request: NextRequest) {
  const auth = await requireApiSession()
  if ("response" in auth) return auth.response

  const filtros = parseFiltrosFromSearchParams(request.nextUrl.searchParams)
  const usuarioId =
    auth.session.perfil === "promotor" ? Number(auth.session.sub) : undefined

  const linhas = await listPedidosFlat(filtros, { usuarioId })
  return NextResponse.json(linhas)
}
