import "server-only"

import { supabaseAdmin } from "@/lib/supabase/server"

const PAGE_SIZE = 100

export async function listLogsPaginados(page: number) {
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const { data, error, count } = await supabaseAdmin
    .from("logs")
    .select(
      `
      id,
      data_hora,
      acao,
      detalhe_resumido,
      pedido:pedidos ( numero_pedido ),
      usuario:usuarios ( nome )
    `,
      { count: "exact" }
    )
    .order("data_hora", { ascending: false })
    .range(from, to)

  if (error) throw error

  return {
    logs: data,
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE)),
  }
}

export async function registrarLog(input: {
  usuarioId: number
  acao: string
  detalheResumido?: string
  pedidoId?: number
}) {
  const { error } = await supabaseAdmin.from("logs").insert({
    usuario_id: input.usuarioId,
    acao: input.acao,
    detalhe_resumido: input.detalheResumido,
    pedido_id: input.pedidoId,
  })

  if (error) throw error
}
