import "server-only"
import ExcelJS from "exceljs"

import type { PedidoLinha } from "@/lib/db/pedidos"
import { aggregateClienteProdutos, aggregateProdutoTotais } from "@/lib/aggregations"

const STATUS_LABEL: Record<string, string> = {
  pendente: "Pendente",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
}

export async function gerarRelatorioXlsx(linhas: PedidoLinha[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = "Grupo Docemel"
  workbook.created = new Date()

  const sheet = workbook.addWorksheet("Pedidos")

  sheet.columns = [
    { header: "Data", key: "data", width: 12 },
    { header: "Hora", key: "hora", width: 8 },
    { header: "Nº Pedido", key: "numero_pedido", width: 20 },
    { header: "Cliente", key: "cliente", width: 28 },
    { header: "Produto", key: "produto", width: 28 },
    { header: "Qtd (CXS)", key: "quantidade", width: 10 },
    { header: "Observação", key: "observacao", width: 24 },
    { header: "Status", key: "status", width: 12 },
  ]

  sheet.getRow(1).font = { bold: true }

  for (const linha of linhas) {
    const d = new Date(linha.criado_em)
    sheet.addRow({
      data: d.toLocaleDateString("pt-BR"),
      hora: d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      numero_pedido: linha.numero_pedido,
      cliente: linha.cliente_nome,
      produto: linha.produto_nome,
      quantidade: linha.quantidade,
      observacao: linha.observacao ?? "",
      status: STATUS_LABEL[linha.status] ?? linha.status,
    })
  }

  const totalRow = sheet.addRow({
    cliente: "TOTAL",
    quantidade: linhas.reduce((soma, l) => soma + l.quantidade, 0),
  })
  totalRow.font = { bold: true }

  // Aba: Totais por Produto
  const totaisSheet = workbook.addWorksheet("Totais por Produto")
  totaisSheet.columns = [
    { header: "Produto", key: "produto", width: 32 },
    { header: "Qtd Total", key: "quantidade", width: 12 },
  ]
  totaisSheet.getRow(1).font = { bold: true }

  const totaisPorProduto = aggregateProdutoTotais(linhas)
  for (const item of totaisPorProduto) {
    totaisSheet.addRow({ produto: item.produto, quantidade: item.quantidade })
  }
  const totaisTotalRow = totaisSheet.addRow({
    produto: "TOTAL",
    quantidade: totaisPorProduto.reduce((soma, item) => soma + item.quantidade, 0),
  })
  totaisTotalRow.font = { bold: true }

  // Aba: Por Cliente (produtos x quantidade agrupados por cliente)
  const clienteSheet = workbook.addWorksheet("Por Cliente")
  clienteSheet.columns = [
    { header: "Cliente", key: "cliente", width: 32 },
    { header: "Produto", key: "produto", width: 32 },
    { header: "Qtd", key: "quantidade", width: 10 },
  ]
  clienteSheet.getRow(1).font = { bold: true }

  for (const grupo of aggregateClienteProdutos(linhas)) {
    const headerRow = clienteSheet.addRow({ cliente: grupo.cliente })
    headerRow.font = { bold: true }
    for (const item of grupo.itens) {
      clienteSheet.addRow({ produto: item.produto, quantidade: item.quantidade })
    }
    const subtotalRow = clienteSheet.addRow({ produto: "Subtotal", quantidade: grupo.totalCliente })
    subtotalRow.font = { italic: true }
    clienteSheet.addRow({})
  }

  const buffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(buffer)
}
