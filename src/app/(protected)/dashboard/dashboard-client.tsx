"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { PageHeader } from "@/components/layout/page-header"
import { FiltrosPanel } from "@/components/filters/filtros-panel"
import { StatCard } from "@/components/ui/stat-card"
import { BarChartVertical } from "@/components/charts/bar-chart-vertical"
import { BarChartHorizontal } from "@/components/charts/bar-chart-horizontal"
import { ChartCard } from "@/components/ui/chart-card"
import { ProdutoTotaisTable } from "@/components/tables/produto-totais-table"
import { DashboardTable } from "./components/dashboard-table"
import type { Filtros } from "@/lib/validation/schemas"

type DashboardSummary = {
  cards: {
    totalPedidos: number
    qtdProdutos: number
    qtdClientes: number
    clientesSemPedido: number
    produtosSemPedido: number
  }
  graficoProduto: { produto: string; quantidade: number }[]
  graficoCliente: { cliente: string; quantidade: number }[]
  tabela: import("@/lib/db/pedidos").PedidoLinha[]
}

function buildQueryString(filtros: Filtros): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filtros)) {
    if (value !== undefined && value !== "") params.set(key, String(value))
  }
  return params.toString()
}

async function fetchDashboard(filtros: Filtros): Promise<DashboardSummary> {
  const qs = buildQueryString(filtros)
  const res = await fetch(`/api/dashboard/summary${qs ? `?${qs}` : ""}`)
  if (!res.ok) throw new Error("Falha ao carregar o dashboard.")
  return res.json()
}

export function DashboardClient() {
  const [filtros, setFiltros] = useState<Filtros>({})

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", "summary", filtros],
    queryFn: () => fetchDashboard(filtros),
  })

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Panorama dos pedidos sugeridos pela equipe de promotores."
      />

      <FiltrosPanel value={filtros} onChange={setFiltros} />

      {isLoading || !data ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Carregando...</p>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard label="Total de Pedidos" value={data.cards.totalPedidos} index={0} />
            <StatCard label="Qtd. de Produtos" value={data.cards.qtdProdutos} index={1} />
            <StatCard label="Qtd. de Clientes" value={data.cards.qtdClientes} index={2} />
            <StatCard label="Clientes sem Pedido" value={data.cards.clientesSemPedido} index={3} />
            <StatCard label="Produtos sem Pedido" value={data.cards.produtosSemPedido} index={4} />
          </div>

          <ChartCard title="Produto × Quantidade" delay={0.1}>
            <BarChartVertical
              data={data.graficoProduto.map((item) => ({
                label: item.produto,
                value: item.quantidade,
              }))}
            />
          </ChartCard>

          <ChartCard title="Cliente × Quantidade" delay={0.15}>
            <BarChartHorizontal
              data={data.graficoCliente.map((item) => ({
                label: item.cliente,
                value: item.quantidade,
              }))}
            />
          </ChartCard>

          <div className="mb-6">
            <h2 className="mb-3 text-sm font-medium">Totais por Produto</h2>
            <ProdutoTotaisTable totais={data.graficoProduto} />
          </div>

          <div>
            <h2 className="mb-3 text-sm font-medium">Tabela Resumo</h2>
            <DashboardTable linhas={data.tabela} />
          </div>
        </>
      )}
    </div>
  )
}
