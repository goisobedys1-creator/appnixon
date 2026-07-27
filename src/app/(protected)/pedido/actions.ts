"use server"

import { requireSession } from "@/lib/auth/session"
import { criarPedido, editarPedido } from "@/lib/db/pedidos"
import { sincronizarPedidoComSheets } from "@/lib/pedidos/sync"
import { buildWhatsAppShareUrl, buildWhatsAppSummary } from "@/lib/whatsapp/templates"
import { criarPedidoSchema, editarPedidoSchema } from "@/lib/validation/schemas"

async function montarResultado(pedido: Awaited<ReturnType<typeof criarPedido>>) {
  const clienteNome = pedido.cliente?.nome_fantasia ?? ""

  await sincronizarPedidoComSheets(pedido)

  const whatsappTexto = buildWhatsAppSummary({
    numeroPedido: pedido.numero_pedido,
    clienteNome,
    criadoEm: pedido.criado_em,
    itens: pedido.itens.map((item) => ({
      produtoNome: item.produto?.nome ?? "",
      quantidade: item.quantidade,
    })),
  })

  return {
    pedido,
    whatsappTexto,
    whatsappUrl: buildWhatsAppShareUrl(whatsappTexto),
  }
}

export async function criarPedidoAction(input: unknown) {
  const session = await requireSession()
  const parsed = criarPedidoSchema.parse(input)

  const pedido = await criarPedido(
    parsed.cliente_id,
    Number(session.sub),
    parsed.itens
  )

  return montarResultado(pedido)
}

export async function editarPedidoAction(input: unknown) {
  const session = await requireSession()
  const parsed = editarPedidoSchema.parse(input)

  const pedido = await editarPedido(
    parsed.pedido_id,
    Number(session.sub),
    parsed.itens
  )

  return montarResultado(pedido)
}
