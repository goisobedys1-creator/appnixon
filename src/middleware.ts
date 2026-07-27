import { NextRequest, NextResponse } from "next/server"

import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/jwt"

const PROMOTOR_ALLOWED_PREFIXES = ["/pedido", "/resumo"]

function homeFor(perfil: "vendedor" | "promotor"): string {
  return perfil === "vendedor" ? "/dashboard" : "/pedido"
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const session = token ? await verifySessionToken(token) : null

  if (pathname === "/login") {
    if (session) {
      return NextResponse.redirect(new URL(homeFor(session.perfil), request.url))
    }
    return NextResponse.next()
  }

  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  if (pathname === "/") {
    return NextResponse.redirect(new URL(homeFor(session.perfil), request.url))
  }

  const isApiRoute = pathname.startsWith("/api/")

  if (
    !isApiRoute &&
    session.perfil === "promotor" &&
    !PROMOTOR_ALLOWED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    return NextResponse.redirect(new URL("/pedido", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icons/|sw.js|workbox-|.*\\.(?:png|jpg|jpeg|svg|webp|gif|ico)$).*)",
  ],
}
