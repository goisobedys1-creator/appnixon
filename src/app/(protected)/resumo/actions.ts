"use server"

import { requireVendedor } from "@/lib/auth/session"
import { atualizarStatusPedido } from "@/lib/db/pedidos"
import { sincronizarPedidoComSheets } from "@/lib/pedidos/sync"
import { atualizarStatusPedidoSchema } from "@/lib/validation/schemas"

export async function atualizarStatusPedidoAction(input: unknown) {
  const session = await requireVendedor()
  const parsed = atualizarStatusPedidoSchema.parse(input)

  const pedido = await atualizarStatusPedido(
    parsed.pedido_id,
    Number(session.sub),
    parsed.status
  )

  await sincronizarPedidoComSheets(pedido)

  return pedido
}
