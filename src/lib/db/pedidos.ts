import "server-only"

import { supabaseAdmin } from "@/lib/supabase/server"
import type { Filtros } from "@/lib/validation/schemas"

type ItemInput = {
  produto_id: number
  quantidade: number
  observacao?: string | null
}

const PEDIDO_COM_ITENS_SELECT = `
  id,
  numero_pedido,
  status,
  total_caixas,
  criado_em,
  atualizado_em,
  cliente_id,
  usuario_id,
  cliente:clientes ( id, nome_fantasia, cidade, uf, numero_loja ),
  usuario:usuarios ( id, nome ),
  itens:pedido_itens (
    id,
    quantidade,
    observacao,
    produto:produtos ( id, nome )
  )
`

export async function criarPedido(
  clienteId: number,
  usuarioId: number,
  itens: ItemInput[]
) {
  const { data, error } = await supabaseAdmin.rpc("criar_pedido", {
    p_cliente_id: clienteId,
    p_usuario_id: usuarioId,
    p_itens: itens,
  })

  if (error) throw error
  return getPedidoComItens(data.id)
}

export async function editarPedido(
  pedidoId: number,
  usuarioId: number,
  itens: ItemInput[]
) {
  const { data, error } = await supabaseAdmin.rpc("editar_pedido", {
    p_pedido_id: pedidoId,
    p_usuario_id: usuarioId,
    p_itens: itens,
  })

  if (error) throw error
  return getPedidoComItens(data.id)
}

export async function atualizarStatusPedido(
  pedidoId: number,
  usuarioId: number,
  status: "pendente" | "aprovado" | "rejeitado"
) {
  const { data, error } = await supabaseAdmin.rpc("atualizar_status_pedido", {
    p_pedido_id: pedidoId,
    p_usuario_id: usuarioId,
    p_status: status,
  })

  if (error) throw error
  return getPedidoComItens(data.id)
}

export async function getPedidoComItens(pedidoId: number) {
  const { data, error } = await supabaseAdmin
    .from("pedidos")
    .select(PEDIDO_COM_ITENS_SELECT)
    .eq("id", pedidoId)
    .single()

  if (error) throw error
  return data
}

export type PedidoComItens = Awaited<ReturnType<typeof getPedidoComItens>>

/**
 * Lista os pedidos criados hoje por qualquer usuario (promotor ou vendedor) -
 * a visibilidade do "pedidos de hoje" e compartilhada entre toda a equipe.
 */
export async function listPedidosDoDia() {
  const inicioDoDia = new Date()
  inicioDoDia.setHours(0, 0, 0, 0)

  const { data, error } = await supabaseAdmin
    .from("pedidos")
    .select(PEDIDO_COM_ITENS_SELECT)
    .gte("criado_em", inicioDoDia.toISOString())
    .order("criado_em", { ascending: false })

  if (error) throw error
  return data
}

export type PedidoLinha = {
  pedido_id: number
  numero_pedido: string
  status: string
  criado_em: string
  cliente_id: number
  cliente_nome: string
  produto_id: number
  produto_nome: string
  quantidade: number
  observacao: string | null
}

export async function listPedidosFlat(
  filtros: Filtros,
  options?: { usuarioId?: number }
): Promise<PedidoLinha[]> {
  let query = supabaseAdmin
    .from("pedidos")
    .select(
      `
      id,
      numero_pedido,
      status,
      criado_em,
      cliente_id,
      cliente:clientes ( id, nome_fantasia ),
      itens:pedido_itens (
        quantidade,
        observacao,
        produto:produtos ( id, nome )
      )
    `
    )
    .order("criado_em", { ascending: false })

  if (options?.usuarioId) query = query.eq("usuario_id", options.usuarioId)
  if (filtros.dataInicio) query = query.gte("criado_em", filtros.dataInicio)
  if (filtros.dataFim) query = query.lte("criado_em", filtros.dataFim)
  if (filtros.clienteId) query = query.eq("cliente_id", filtros.clienteId)

  if (filtros.ano) {
    const inicio = new Date(Date.UTC(filtros.ano, filtros.mes ? filtros.mes - 1 : 0, 1))
    const fim = filtros.mes
      ? new Date(Date.UTC(filtros.ano, filtros.mes, 1))
      : new Date(Date.UTC(filtros.ano + 1, 0, 1))
    query = query.gte("criado_em", inicio.toISOString()).lt("criado_em", fim.toISOString())
  }

  const { data, error } = await query
  if (error) throw error

  const buscaLower = filtros.busca?.trim().toLowerCase()

  const linhas: PedidoLinha[] = []
  for (const pedido of data) {
    for (const item of pedido.itens) {
      if (filtros.produtoId && item.produto?.id !== filtros.produtoId) continue

      const clienteNome = pedido.cliente?.nome_fantasia ?? ""
      const produtoNome = item.produto?.nome ?? ""

      if (
        buscaLower &&
        !clienteNome.toLowerCase().includes(buscaLower) &&
        !produtoNome.toLowerCase().includes(buscaLower)
      ) {
        continue
      }

      linhas.push({
        pedido_id: pedido.id,
        numero_pedido: pedido.numero_pedido,
        status: pedido.status,
        criado_em: pedido.criado_em,
        cliente_id: pedido.cliente_id,
        cliente_nome: clienteNome,
        produto_id: item.produto?.id ?? 0,
        produto_nome: produtoNome,
        quantidade: item.quantidade,
        observacao: item.observacao,
      })
    }
  }

  return linhas
}
