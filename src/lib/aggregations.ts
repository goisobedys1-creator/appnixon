import type { PedidoLinha } from "@/lib/db/pedidos"

export type ProdutoTotal = { produto: string; quantidade: number }
export type ClienteProdutos = {
  cliente: string
  itens: ProdutoTotal[]
  totalCliente: number
}

export function aggregateProdutoTotais(linhas: PedidoLinha[]): ProdutoTotal[] {
  const totais = new Map<string, number>()
  for (const linha of linhas) {
    totais.set(linha.produto_nome, (totais.get(linha.produto_nome) ?? 0) + linha.quantidade)
  }
  return Array.from(totais.entries())
    .map(([produto, quantidade]) => ({ produto, quantidade }))
    .sort((a, b) => b.quantidade - a.quantidade || a.produto.localeCompare(b.produto))
}

export function aggregateClienteProdutos(linhas: PedidoLinha[]): ClienteProdutos[] {
  const porCliente = new Map<string, Map<string, number>>()

  for (const linha of linhas) {
    if (!porCliente.has(linha.cliente_nome)) {
      porCliente.set(linha.cliente_nome, new Map())
    }
    const produtos = porCliente.get(linha.cliente_nome)!
    produtos.set(linha.produto_nome, (produtos.get(linha.produto_nome) ?? 0) + linha.quantidade)
  }

  return Array.from(porCliente.entries())
    .map(([cliente, produtos]) => {
      const itens = Array.from(produtos.entries())
        .map(([produto, quantidade]) => ({ produto, quantidade }))
        .sort((a, b) => b.quantidade - a.quantidade || a.produto.localeCompare(b.produto))
      return {
        cliente,
        itens,
        totalCliente: itens.reduce((soma, item) => soma + item.quantidade, 0),
      }
    })
    .sort((a, b) => a.cliente.localeCompare(b.cliente))
}
