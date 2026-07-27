"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type LogRow = {
  id: number
  data_hora: string
  acao: string
  detalhe_resumido: string | null
  pedido: { numero_pedido: string } | null
  usuario: { nome: string } | null
}

type LogsResponse = {
  logs: LogRow[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

const ACAO_LABEL: Record<string, string> = {
  pedido_criado: "Pedido criado",
  pedido_editado: "Pedido editado",
  pedido_aprovado: "Pedido aprovado",
  pedido_rejeitado: "Pedido rejeitado",
  sheets_sync_falhou: "Falha na sincronização (Sheets)",
  cliente_criado: "Cliente criado",
  cliente_editado: "Cliente editado",
  produto_criado: "Produto criado",
  produto_promovido_padrao: "Produto movido para lista padrão",
  produto_removido_padrao: "Produto movido para reserva",
}

async function fetchLogs(page: number): Promise<LogsResponse> {
  const res = await fetch(`/api/logs?page=${page}`)
  if (!res.ok) throw new Error("Falha ao carregar logs.")
  return res.json()
}

export function LogsClient() {
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ["logs", page],
    queryFn: () => fetchLogs(page),
  })

  return (
    <div>
      <PageHeader
        title="Logs"
        description="Histórico de ações registradas no sistema."
      />

      <div className="overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Hora</TableHead>
              <TableHead>Pedido</TableHead>
              <TableHead>Ação</TableHead>
              <TableHead>Detalhe Resumido</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : !data || data.logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  Nenhum log encontrado.
                </TableCell>
              </TableRow>
            ) : (
              data.logs.map((log) => {
                const d = new Date(log.data_hora)
                return (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap">
                      {d.toLocaleDateString("pt-BR")}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {log.pedido?.numero_pedido ?? "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {ACAO_LABEL[log.acao] ?? log.acao}
                    </TableCell>
                    <TableCell>{log.detalhe_resumido ?? "—"}</TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {data && data.totalPages > 1 ? (
        <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Página {data.page} de {data.totalPages} · {data.total} registros
          </span>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              disabled={page >= data.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
