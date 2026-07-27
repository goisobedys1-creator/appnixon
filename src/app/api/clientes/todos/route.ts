import { NextResponse } from "next/server"

import { requireApiVendedor } from "@/lib/auth/api"
import { listClientes } from "@/lib/db/clientes"

export async function GET() {
  const auth = await requireApiVendedor()
  if ("response" in auth) return auth.response

  const clientes = await listClientes()
  return NextResponse.json(clientes)
}
