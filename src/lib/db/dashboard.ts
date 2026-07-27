import "server-only"

import { listPedidosFlat } from "@/lib/db/pedidos"
import { listClientes } from "@/lib/db/clientes"
import { listProdutos } from "@/lib/db/produtos"
import type { Filtros } from "@/lib/validation/schemas"

export async function getDashboardSummary(filtros: Filtros) {
  const [linhas, clientes, produtos] = await Promise.all([
    listPedidosFlat(filtros),
    listClientes(),
    listProdutos({ apenasAtivos: true }),
  ])

  const pedidosUnicos = new Set(linhas.map((linha) => linha.pedido_id))
  const clientesComPedido = new Set(linhas.map((linha) => linha.cliente_id))
  const produtosComPedido = new Set(linhas.map((linha) => linha.produto_id))

  const porProduto = new Map<string, number>()
  const porCliente = new Map<string, number>()

  for (const linha of linhas) {
    porProduto.set(
      linha.produto_nome,
      (porProduto.get(linha.produto_nome) ?? 0) + linha.quantidade
    )
    porCliente.set(
      linha.cliente_nome,
      (porCliente.get(linha.cliente_nome) ?? 0) + linha.quantidade
    )
  }

  return {
    cards: {
      totalPedidos: pedidosUnicos.size,
      qtdProdutos: produtosComPedido.size,
      qtdClientes: clientesComPedido.size,
      clientesSemPedido: clientes.filter((c) => !clientesComPedido.has(c.id)).length,
      produtosSemPedido: produtos.filter((p) => !produtosComPedido.has(p.id)).length,
    },
    graficoProduto: Array.from(porProduto.entries())
      .map(([produto, quantidade]) => ({ produto, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade),
    graficoCliente: Array.from(porCliente.entries())
      .map(([cliente, quantidade]) => ({ cliente, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade),
    tabela: linhas,
  }
}
