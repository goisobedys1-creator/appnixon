type ItemResumo = {
  produtoNome: string
  quantidade: number
}

function formatDataHora(iso: string): { data: string; hora: string } {
  const d = new Date(iso)
  const data = d.toLocaleDateString("pt-BR", { timeZone: "America/Bahia" })
  const hora = d.toLocaleTimeString("pt-BR", {
    timeZone: "America/Bahia",
    hour: "2-digit",
    minute: "2-digit",
  })
  return { data, hora }
}

function formatNumeroPedidoExibicao(numeroPedido: string): string {
  const match = numeroPedido.match(/^PED-(\d{2})(\d{2})(\d{4})-(\d{4})$/)
  if (!match) return numeroPedido
  const [, dd, mm, yyyy, seq] = match
  return `PED-${dd}/${mm}/${yyyy}-${seq}`
}

export function buildWhatsAppSummary(input: {
  numeroPedido: string
  clienteNome: string
  criadoEm: string
  itens: ItemResumo[]
}): string {
  const { data, hora } = formatDataHora(input.criadoEm)
  const totalCaixas = input.itens.reduce((soma, item) => soma + item.quantidade, 0)

  const linhasProdutos = input.itens
    .map((item) => ` - ${item.produtoNome} = ${item.quantidade} CXS`)
    .join("\n")

  return [
    "🚀 SUGESTÃO HIPERIDEAL 🚀",
    "",
    `📅 DATA: ${data}`,
    `🎫 PEDIDO: ${formatNumeroPedidoExibicao(input.numeroPedido)}`,
    `🏪 CLIENTE: ${input.clienteNome}`,
    "",
    `📦 PRODUTOS: QTD = ${input.itens.length} produtos`,
    linhasProdutos,
    "",
    `📊 TOTAL CAIXAS: ${totalCaixas} CAIXAS`,
    "",
    `REGISTRADO EM ${data} ${hora} ✅`,
  ].join("\n")
}

export function buildWhatsAppShareUrl(texto: string): string {
  return `https://wa.me/?text=${encodeURIComponent(texto)}`
}

export function buildWhatsAppReportSummary(input: {
  linhas: { clienteNome: string; produtoNome: string; quantidade: number; pedidoId: number }[]
}): string {
  const agora = new Date().toISOString()
  const { data, hora } = formatDataHora(agora)

  const totalCaixas = input.linhas.reduce((soma, l) => soma + l.quantidade, 0)
  const totalPedidos = new Set(input.linhas.map((l) => l.pedidoId)).size
  const totalClientes = new Set(input.linhas.map((l) => l.clienteNome)).size

  const porProduto = new Map<string, number>()
  for (const linha of input.linhas) {
    porProduto.set(linha.produtoNome, (porProduto.get(linha.produtoNome) ?? 0) + linha.quantidade)
  }

  const linhasProdutos = Array.from(porProduto.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([produto, quantidade]) => ` - ${produto} = ${quantidade} CXS`)
    .join("\n")

  return [
    "📊 RELATÓRIO HIPERIDEAL 📊",
    "",
    `📅 GERADO EM: ${data} ${hora}`,
    `🎫 PEDIDOS: ${totalPedidos}`,
    `🏪 CLIENTES: ${totalClientes}`,
    "",
    `📦 PRODUTOS: QTD = ${porProduto.size} produtos`,
    linhasProdutos || " - Nenhum registro no período",
    "",
    `📊 TOTAL CAIXAS: ${totalCaixas} CAIXAS`,
    "",
    `REGISTRADO EM ${data} ${hora} ✅`,
  ].join("\n")
}
