import { NextResponse } from "next/server"

import { requireApiVendedor } from "@/lib/auth/api"
import { listRedes } from "@/lib/db/redes"

export async function GET() {
  const auth = await requireApiVendedor()
  if ("response" in auth) return auth.response

  const redes = await listRedes()
  return NextResponse.json(redes)
}
