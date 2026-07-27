import { NextRequest, NextResponse } from "next/server"

import { requireApiSession } from "@/lib/auth/api"
import { listProdutos } from "@/lib/db/produtos"

export async function GET(request: NextRequest) {
  const auth = await requireApiSession()
  if ("response" in auth) return auth.response

  const apenasAtivos = request.nextUrl.searchParams.get("ativos") !== "false"
  const produtos = await listProdutos({ apenasAtivos })
  return NextResponse.json(produtos)
}
