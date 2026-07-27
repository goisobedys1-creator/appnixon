import "server-only"

import type { PedidoLinha } from "@/lib/db/pedidos"
import type { Filtros } from "@/lib/validation/schemas"
import { aggregateClienteProdutos, aggregateProdutoTotais } from "@/lib/aggregations"

const STATUS_LABEL: Record<string, string> = {
  pendente: "Pendente",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function resumoFiltros(filtros: Filtros): string {
  const partes: string[] = []
  if (filtros.dataInicio) partes.push(`de ${filtros.dataInicio}`)
  if (filtros.dataFim) partes.push(`até ${filtros.dataFim}`)
  if (filtros.mes) partes.push(`mês ${filtros.mes}`)
  if (filtros.ano) partes.push(`ano ${filtros.ano}`)
  if (filtros.clienteId) partes.push(`cliente #${filtros.clienteId}`)
  if (filtros.produtoId) partes.push(`produto #${filtros.produtoId}`)
  if (filtros.busca) partes.push(`busca "${filtros.busca}"`)
  return partes.length ? `Filtros aplicados: ${partes.join(" · ")}` : "Sem filtros aplicados."
}

export function gerarRelatorioHtml(linhas: PedidoLinha[], filtros: Filtros): string {
  const totalCaixas = linhas.reduce((soma, l) => soma + l.quantidade, 0)
  const totalPedidos = new Set(linhas.map((l) => l.pedido_id)).size
  const totalClientes = new Set(linhas.map((l) => l.cliente_id)).size
  const geradoEm = new Date().toLocaleString("pt-BR")

  const linhasHtml = linhas
    .map((linha) => {
      const d = new Date(linha.criado_em)
      return `<tr>
        <td>${d.toLocaleDateString("pt-BR")}</td>
        <td>${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</td>
        <td>${escapeHtml(linha.numero_pedido)}</td>
        <td>${escapeHtml(linha.cliente_nome)}</td>
        <td>${escapeHtml(linha.produto_nome)}</td>
        <td class="num">${linha.quantidade}</td>
        <td>${escapeHtml(linha.observacao ?? "—")}</td>
        <td>${STATUS_LABEL[linha.status] ?? linha.status}</td>
      </tr>`
    })
    .join("\n")

  const totaisPorProdutoHtml = aggregateProdutoTotais(linhas)
    .map(
      (item) => `<tr><td>${escapeHtml(item.produto)}</td><td class="num">${item.quantidade}</td></tr>`
    )
    .join("\n")

  const clienteProdutosHtml = aggregateClienteProdutos(linhas)
    .map((grupo) => {
      const itens = grupo.itens
        .map(
          (item) =>
            `<tr><td>${escapeHtml(item.produto)}</td><td class="num">${item.quantidade}</td></tr>`
        )
        .join("\n")
      return `<div class="grupo-cliente">
        <h3>${escapeHtml(grupo.cliente)} <span class="subtotal">${grupo.totalCliente} CXS</span></h3>
        <table>
          <thead><tr><th>Produto</th><th>Qtd</th></tr></thead>
          <tbody>${itens}</tbody>
        </table>
      </div>`
    })
    .join("\n")

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>Relatório Docemel · Pedidos Hiperideal</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    margin: 0;
    color: #1a1a1a;
    background: #f9f9f7;
  }
  header {
    background: #0d3b2e;
    color: #ffffff;
    padding: 20px 28px;
    display: flex;
    align-items: center;
    gap: 14px;
  }
  header img { width: 48px; height: 48px; border-radius: 10px; }
  header h1 { font-size: 18px; margin: 0; }
  header p { margin: 2px 0 0; font-size: 12px; color: #d7ece4; }
  main { padding: 24px 28px 48px; max-width: 1100px; margin: 0 auto; }
  .filtros { font-size: 12px; color: #666; margin-bottom: 16px; }
  .cards { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
  .card {
    flex: 1;
    min-width: 140px;
    border: 1px solid #e1e0d9;
    border-radius: 8px;
    padding: 12px 14px;
    background: #fff;
  }
  .card .label { font-size: 10px; text-transform: uppercase; letter-spacing: .05em; color: #898781; }
  .card .value { font-size: 22px; font-weight: 600; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e1e0d9; border-radius: 8px; overflow: hidden; }
  th, td { text-align: left; padding: 8px 10px; font-size: 12px; border-bottom: 1px solid #e1e0d9; }
  th { background: #f4f3f0; text-transform: uppercase; font-size: 10px; color: #52514e; }
  td.num { text-align: right; font-variant-numeric: tabular-nums; }
  tfoot td { font-weight: 600; border-top: 2px solid #c3c2b7; border-bottom: none; }
  .rodape { margin-top: 16px; font-size: 11px; color: #898781; display: flex; justify-content: space-between; }
  .section-title { font-size: 13px; font-weight: 600; margin: 28px 0 10px; }
  .grupo-cliente { margin-bottom: 18px; }
  .grupo-cliente h3 { font-size: 12px; font-weight: 600; margin: 0 0 6px; display: flex; justify-content: space-between; }
  .grupo-cliente .subtotal { font-weight: 500; color: #52514e; }
  .grupo-cliente table { margin-bottom: 0; }
  .clientes-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; align-items: start; }
  .print-bar { position: sticky; top: 0; z-index: 10; background: #fff; border-bottom: 1px solid #e1e0d9; padding: 10px 28px; display: flex; justify-content: flex-end; }
  .print-bar button {
    background: #0d3b2e; color: #fff; border: none; border-radius: 6px;
    padding: 8px 16px; font-size: 13px; cursor: pointer;
  }
  @media print {
    .print-bar { display: none; }
    body { background: #fff; }
  }
</style>
</head>
<body>
  <div class="print-bar"><button onclick="window.print()">Imprimir / Salvar como PDF</button></div>
  <header>
    <img src="/pedidosnow.png" alt="Grupo Docemel" />
    <div>
      <h1>Grupo Docemel</h1>
      <p>Sugestão de Pedidos · Rede Hiperideal</p>
    </div>
  </header>
  <main>
    <p class="filtros">${escapeHtml(resumoFiltros(filtros))}</p>
    <div class="cards">
      <div class="card"><div class="label">Total de Caixas</div><div class="value">${totalCaixas}</div></div>
      <div class="card"><div class="label">Total de Pedidos</div><div class="value">${totalPedidos}</div></div>
      <div class="card"><div class="label">Clientes Envolvidos</div><div class="value">${totalClientes}</div></div>
    </div>
    <h2 class="section-title">Totais por Produto</h2>
    <table>
      <thead><tr><th>Produto</th><th>Qtd Total</th></tr></thead>
      <tbody>
        ${totaisPorProdutoHtml || `<tr><td colspan="2" style="text-align:center;color:#898781;padding:24px;">Nenhum registro encontrado.</td></tr>`}
      </tbody>
      <tfoot>
        <tr><td>Total</td><td class="num">${totalCaixas}</td></tr>
      </tfoot>
    </table>

    <h2 class="section-title">Produtos por Cliente</h2>
    <div class="clientes-grid">
      ${clienteProdutosHtml || `<p style="color:#898781;">Nenhum registro encontrado.</p>`}
    </div>

    <h2 class="section-title">Detalhamento</h2>
    <table>
      <thead>
        <tr>
          <th>Data</th><th>Hora</th><th>Nº Pedido</th><th>Cliente</th>
          <th>Produto</th><th>Qtd</th><th>Observação</th><th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${linhasHtml || `<tr><td colspan="8" style="text-align:center;color:#898781;padding:24px;">Nenhum registro encontrado.</td></tr>`}
      </tbody>
      <tfoot>
        <tr><td colspan="5">Total</td><td class="num">${totalCaixas}</td><td colspan="2"></td></tr>
      </tfoot>
    </table>
    <p class="rodape"><span>Gerado em ${geradoEm}</span></p>
  </main>
</body>
</html>`
}
