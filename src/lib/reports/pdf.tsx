import "server-only"
import path from "node:path"
import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer"

import type { PedidoLinha } from "@/lib/db/pedidos"
import type { Filtros } from "@/lib/validation/schemas"
import { aggregateClienteProdutos, aggregateProdutoTotais } from "@/lib/aggregations"

const VERDE_DOCEMEL = "#0d3b2e"
const CREME = "#f7f3ea"

const styles = StyleSheet.create({
  page: {
    paddingTop: 0,
    paddingBottom: 32,
    paddingHorizontal: 0,
    fontSize: 9,
    fontFamily: "Helvetica",
    color: "#1a1a1a",
  },
  header: {
    backgroundColor: VERDE_DOCEMEL,
    color: "#ffffff",
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logo: { width: 40, height: 40, borderRadius: 8 },
  headerTitle: { fontSize: 15, fontFamily: "Helvetica-Bold" },
  headerSubtitle: { fontSize: 9, color: CREME, marginTop: 2 },
  body: { paddingHorizontal: 24, paddingTop: 16 },
  filtrosLine: { fontSize: 8, color: "#666", marginBottom: 12 },
  cardsRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  card: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e1e0d9",
    borderRadius: 6,
    padding: 8,
  },
  cardLabel: { fontSize: 7, color: "#898781", textTransform: "uppercase" },
  cardValue: { fontSize: 14, fontFamily: "Helvetica-Bold", marginTop: 2 },
  table: { borderWidth: 1, borderColor: "#e1e0d9", borderRadius: 4 },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#e1e0d9" },
  th: {
    padding: 5,
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    backgroundColor: "#f4f3f0",
    textTransform: "uppercase",
    color: "#52514e",
  },
  td: { padding: 5, fontSize: 8 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    marginTop: 18,
    marginBottom: 8,
  },
  clientesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  clienteCard: {
    width: "48%",
    borderWidth: 1,
    borderColor: "#e1e0d9",
    borderRadius: 4,
    padding: 8,
  },
  clienteNome: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  clienteSubtotal: { fontFamily: "Helvetica", color: "#52514e" },
  clienteItemRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 1.5 },
  clienteItemProduto: { fontSize: 7.5, flex: 1 },
  clienteItemQtd: { fontSize: 7.5, fontFamily: "Helvetica-Bold" },
  footer: {
    position: "absolute",
    bottom: 12,
    left: 24,
    right: 24,
    fontSize: 7,
    color: "#898781",
    flexDirection: "row",
    justifyContent: "space-between",
  },
})

const COLS = [
  { key: "data", label: "Data", width: "8%" },
  { key: "hora", label: "Hora", width: "7%" },
  { key: "numero_pedido", label: "Nº Pedido", width: "15%" },
  { key: "cliente_nome", label: "Cliente", width: "20%" },
  { key: "produto_nome", label: "Produto", width: "20%" },
  { key: "quantidade", label: "Qtd", width: "7%" },
  { key: "observacao", label: "Observação", width: "15%" },
  { key: "status", label: "Status", width: "8%" },
] as const

const STATUS_LABEL: Record<string, string> = {
  pendente: "Pendente",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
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

function ReportDocument({
  linhas,
  filtros,
  logoPath,
}: {
  linhas: PedidoLinha[]
  filtros: Filtros
  logoPath: string
}) {
  const totalCaixas = linhas.reduce((soma, l) => soma + l.quantidade, 0)
  const totalPedidos = new Set(linhas.map((l) => l.pedido_id)).size
  const totalClientes = new Set(linhas.map((l) => l.cliente_id)).size
  const geradoEm = new Date().toLocaleString("pt-BR")
  const totaisPorProduto = aggregateProdutoTotais(linhas)
  const clienteProdutos = aggregateClienteProdutos(linhas)

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header} fixed>
          <Image style={styles.logo} src={logoPath} />
          <View>
            <Text style={styles.headerTitle}>Grupo Docemel</Text>
            <Text style={styles.headerSubtitle}>
              Sugestão de Pedidos · Rede Hiperideal
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.filtrosLine}>{resumoFiltros(filtros)}</Text>

          <View style={styles.cardsRow}>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Total de Caixas</Text>
              <Text style={styles.cardValue}>{totalCaixas}</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Total de Pedidos</Text>
              <Text style={styles.cardValue}>{totalPedidos}</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Clientes Envolvidos</Text>
              <Text style={styles.cardValue}>{totalClientes}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Totais por Produto</Text>
          <View style={styles.table}>
            <View style={styles.tr}>
              <Text style={[styles.th, { width: "80%" }]}>Produto</Text>
              <Text style={[styles.th, { width: "20%" }]}>Qtd Total</Text>
            </View>
            {totaisPorProduto.map((item) => (
              <View key={item.produto} style={styles.tr} wrap={false}>
                <Text style={[styles.td, { width: "80%" }]}>{item.produto}</Text>
                <Text style={[styles.td, { width: "20%" }]}>{item.quantidade}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Produtos por Cliente</Text>
          <View style={styles.clientesGrid}>
            {clienteProdutos.map((grupo) => (
              <View key={grupo.cliente} style={styles.clienteCard} wrap={false}>
                <View style={styles.clienteNome}>
                  <Text>{grupo.cliente}</Text>
                  <Text style={styles.clienteSubtotal}>{grupo.totalCliente} CXS</Text>
                </View>
                {grupo.itens.map((item) => (
                  <View key={item.produto} style={styles.clienteItemRow}>
                    <Text style={styles.clienteItemProduto}>{item.produto}</Text>
                    <Text style={styles.clienteItemQtd}>{item.quantidade}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Detalhamento</Text>
          <View style={styles.table}>
            <View style={styles.tr}>
              {COLS.map((col) => (
                <Text key={col.key} style={[styles.th, { width: col.width }]}>
                  {col.label}
                </Text>
              ))}
            </View>
            {linhas.map((linha, i) => {
              const d = new Date(linha.criado_em)
              const valores: Record<string, string> = {
                data: d.toLocaleDateString("pt-BR"),
                hora: d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
                numero_pedido: linha.numero_pedido,
                cliente_nome: linha.cliente_nome,
                produto_nome: linha.produto_nome,
                quantidade: String(linha.quantidade),
                observacao: linha.observacao ?? "—",
                status: STATUS_LABEL[linha.status] ?? linha.status,
              }
              return (
                <View
                  key={`${linha.pedido_id}-${linha.produto_id}-${i}`}
                  style={styles.tr}
                  wrap={false}
                >
                  {COLS.map((col) => (
                    <Text key={col.key} style={[styles.td, { width: col.width }]}>
                      {valores[col.key]}
                    </Text>
                  ))}
                </View>
              )
            })}
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text>Gerado em {geradoEm}</Text>
          <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}

export async function gerarRelatorioPdf(
  linhas: PedidoLinha[],
  filtros: Filtros
): Promise<Buffer> {
  const logoPath = path.join(process.cwd(), "public", "pedidosnow.png")
  return renderToBuffer(
    <ReportDocument linhas={linhas} filtros={filtros} logoPath={logoPath} />
  )
}
