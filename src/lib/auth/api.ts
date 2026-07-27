import "server-only"
import { NextResponse } from "next/server"

import { getSession, type SessionPayload } from "@/lib/auth/session"

export async function requireApiSession(): Promise<
  { session: SessionPayload } | { response: NextResponse }
> {
  const session = await getSession()
  if (!session) {
    return { response: NextResponse.json({ error: "Não autenticado." }, { status: 401 }) }
  }
  return { session }
}

export async function requireApiVendedor(): Promise<
  { session: SessionPayload } | { response: NextResponse }
> {
  const result = await requireApiSession()
  if ("response" in result) return result
  if (result.session.perfil !== "vendedor") {
    return { response: NextResponse.json({ error: "Acesso negado." }, { status: 403 }) }
  }
  return result
}
