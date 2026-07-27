import { NextResponse } from "next/server"

import { requireApiSession } from "@/lib/auth/api"
import { listPedidosDoDia } from "@/lib/db/pedidos"

export async function GET() {
  const auth = await requireApiSession()
  if ("response" in auth) return auth.response

  const pedidos = await listPedidosDoDia()
  return NextResponse.json(pedidos)
}
