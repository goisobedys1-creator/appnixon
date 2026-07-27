"use client"

import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { FileSpreadsheet, FileText, Globe, MessageCircle } from "lucide-react"

import { PageHeader } from "@/components/layout/page-header"
import { FiltrosPanel } from "@/components/filters/filtros-panel"
import { StatCard } from "@/components/ui/stat-card"
import { Button } from "@/components/ui/button"
import { RelatorioTable } from "./components/relatorio-table"
import type { Filtros } from "@/lib/validation/schemas"
import type { PedidoLinha } from "@/lib/db/pedidos"
import { buildWhatsAppReportSummary, buildWhatsAppShareUrl } from "@/lib/whatsapp/templates"

function buildQueryString(filtros: Filtros): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filtros)) {
    if (value !== undefined && value !== "") params.set(key, String(value))
  }
  return params.toString()
}

async function fetchPedidos(filtros: Filtros): Promise<PedidoLinha[]> {
  const qs = buildQueryString(filtros)
  const res = await fetch(`/api/pedidos${qs ? `?${qs}` : ""}`)
  if (!res.ok) throw new Error("Falha ao carregar pedidos.")
  return res.json()
}

export function RelatoriosClient() {
  const [filtros, setFiltros] = useState<Filtros>({})
  const qs = buildQueryString(filtros)

  const { data: linhas, isLoading } = useQuery({
    queryKey: ["pedidos", filtros],
    queryFn: () => fetchPedidos(filtros),
  })

  const cards = useMemo(() => {
    const rows = linhas ?? []
    return {
      totalCaixas: rows.reduce((soma, linha) => soma + linha.quantidade, 0),
      totalPedidos: new Set(rows.map((linha) => linha.pedido_id)).size,
      totalProdutos: new Set(rows.map((linha) => linha.produto_id)).size,
    }
  }, [linhas])

  function abrirWhatsapp() {
    const texto = buildWhatsAppReportSummary({
      linhas: (linhas ?? []).map((l) => ({
        clienteNome: l.cliente_nome,
        produtoNome: l.produto_nome,
        quantidade: l.quantidade,
        pedidoId: l.pedido_id,
      })),
    })
    window.open(buildWhatsAppShareUrl(texto), "_blank")
  }

  return (
    <div>
      <PageHeader
        title="Relatórios"
        description="Exporte os pedidos filtrados em XLSX, PDF, HTML ou envie o resumo pelo WhatsApp."
      />

      <FiltrosPanel value={filtros} onChange={setFiltros} />

      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          variant="outline"
          nativeButton={false}
          render={<a href={`/api/relatorios/xlsx${qs ? `?${qs}` : ""}`} />}
        >
          <FileSpreadsheet className="size-4" />
          XLSX
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<a href={`/api/relatorios/pdf${qs ? `?${qs}` : ""}`} />}
        >
          <FileText className="size-4" />
          PDF
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<a href={`/api/relatorios/html${qs ? `?${qs}` : ""}`} target="_blank" rel="noopener noreferrer" />}
        >
          <Globe className="size-4" />
          HTML
        </Button>
        <Button variant="outline" onClick={abrirWhatsapp}>
          <MessageCircle className="size-4" />
          WhatsApp
        </Button>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3">
        <StatCard label="Total de Caixas" value={cards.totalCaixas} index={0} />
        <StatCard label="Total de Pedidos" value={cards.totalPedidos} index={1} />
        <StatCard label="Total de Produtos" value={cards.totalProdutos} index={2} />
      </div>

      {isLoading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Carregando...</p>
      ) : (
        <RelatorioTable linhas={linhas ?? []} />
      )}
    </div>
  )
}
