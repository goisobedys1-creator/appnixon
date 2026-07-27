"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { History, Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { PedidoComItens } from "@/lib/db/pedidos"

async function fetchPedidosDoDia(): Promise<PedidoComItens[]> {
  const res = await fetch("/api/pedidos/dia")
  if (!res.ok) throw new Error("Falha ao carregar pedidos do dia.")
  return res.json()
}

const STATUS_LABEL: Record<string, string> = {
  pendente: "Pendente",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
}

export function DailyOrdersModal({
  onEditar,
}: {
  onEditar: (pedido: PedidoComItens) => void
}) {
  const [open, setOpen] = useState(false)

  const { data: pedidos } = useQuery({
    queryKey: ["pedidos", "dia"],
    queryFn: fetchPedidosDoDia,
  })

  if (!pedidos || pedidos.length === 0) return null

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <History className="size-4" />
        Pedidos de hoje
        <Badge variant="secondary" className="ml-1">
          {pedidos.length}
        </Badge>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Pedidos de hoje</DialogTitle>
          </DialogHeader>

          <ul className="grid gap-2">
            {pedidos.map((pedido) => (
              <li
                key={pedido.id}
                className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium">{pedido.numero_pedido}</p>
                  <p className="text-xs text-muted-foreground">
                    {pedido.cliente?.nome_fantasia} · {pedido.total_caixas} CXS ·{" "}
                    {STATUS_LABEL[pedido.status] ?? pedido.status}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Criado por {pedido.usuario?.nome ?? "—"}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Editar pedido"
                  onClick={() => {
                    onEditar(pedido)
                    setOpen(false)
                  }}
                >
                  <Pencil className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  )
}
