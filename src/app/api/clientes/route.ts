import { NextResponse } from "next/server"

import { requireApiSession } from "@/lib/auth/api"
import { listClientes } from "@/lib/db/clientes"

export async function GET() {
  const auth = await requireApiSession()
  if ("response" in auth) return auth.response

  const clientes = await listClientes({ apenasAtivos: true })
  return NextResponse.json(clientes)
}
