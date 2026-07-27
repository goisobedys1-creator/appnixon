"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { MoreHorizontal } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Perfil } from "@/lib/auth/jwt"
import { navItemsForPerfil } from "@/components/layout/nav-items"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

const MAX_VISIBLE = 4

export function BottomNav({ perfil }: { perfil: Perfil }) {
  const pathname = usePathname()
  const [maisAberto, setMaisAberto] = useState(false)
  const items = navItemsForPerfil(perfil)

  const visiveis = items.length > MAX_VISIBLE ? items.slice(0, MAX_VISIBLE) : items
  const restantes = items.length > MAX_VISIBLE ? items.slice(MAX_VISIBLE) : []

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur md:hidden">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${visiveis.length + (restantes.length ? 1 : 0)}, minmax(0, 1fr))`,
          }}
        >
          {visiveis.map((item) => {
            const ativo = pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  ativo ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <Icon className="size-5" strokeWidth={ativo ? 2.25 : 1.75} />
                {item.label}
              </Link>
            )
          })}

          {restantes.length > 0 ? (
            <button
              type="button"
              onClick={() => setMaisAberto(true)}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                restantes.some((item) => pathname.startsWith(item.href))
                  ? "text-foreground"
                  : "text-muted-foreground"
              )}
            >
              <MoreHorizontal className="size-5" strokeWidth={1.75} />
              Mais
            </button>
          ) : null}
        </div>
      </nav>

      <Sheet open={maisAberto} onOpenChange={setMaisAberto}>
        <SheetContent side="bottom" className="pb-8">
          <SheetHeader>
            <SheetTitle>Mais opções</SheetTitle>
          </SheetHeader>
          <div className="grid gap-1 px-4">
            {restantes.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMaisAberto(false)}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  <Icon className="size-4.5" strokeWidth={1.75} />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
