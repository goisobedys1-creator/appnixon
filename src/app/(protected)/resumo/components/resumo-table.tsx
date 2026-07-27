"use client"

import { useMemo, useState } from "react"
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Check, ChevronLeft, ChevronRight, Clock, Loader2, X } from "lucide-react"

import { cn } from "@/lib/utils"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { PedidoLinha } from "@/lib/db/pedidos"
import type { Perfil } from "@/lib/auth/jwt"
import { atualizarStatusPedidoAction } from "../actions"

const STATUS_LABEL: Record<string, string> = {
  pendente: "Pendente",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
}

const STATUS_VARIANT: Record<string, "secondary" | "default" | "destructive"> = {
  pendente: "secondary",
  aprovado: "default",
  rejeitado: "destructive",
}

export function ResumoTable({
  linhas,
  perfil,
}: {
  linhas: PedidoLinha[]
  perfil: Perfil
}) {
  const queryClient = useQueryClient()
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })
  const [pendingId, setPendingId] = useState<number | null>(null)

  const mutation = useMutation({
    mutationFn: (input: { pedido_id: number; status: "pendente" | "aprovado" | "rejeitado" }) =>
      atualizarStatusPedidoAction(input),
    onMutate: (input) => setPendingId(input.pedido_id),
    onSuccess: (_data, input) => {
      queryClient.invalidateQueries({ queryKey: ["pedidos"] })
      toast.success(
        input.status === "aprovado"
          ? "Pedido aprovado."
          : input.status === "rejeitado"
            ? "Pedido rejeitado."
            : "Pedido revertido para pendente."
      )
    },
    onError: (error: Error) => toast.error(error.message || "Falha ao atualizar status."),
    onSettled: () => setPendingId(null),
  })

  const columns = useMemo<ColumnDef<PedidoLinha>[]>(() => {
    const base: ColumnDef<PedidoLinha>[] = [
      {
        id: "data",
        header: "Data",
        cell: ({ row }) =>
          new Date(row.original.criado_em).toLocaleDateString("pt-BR"),
      },
      {
        id: "hora",
        header: "Hora",
        cell: ({ row }) =>
          new Date(row.original.criado_em).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
      },
      { accessorKey: "numero_pedido", header: "Nº Pedido" },
      { accessorKey: "cliente_nome", header: "Cliente" },
      { accessorKey: "produto_nome", header: "Produto" },
      { accessorKey: "quantidade", header: "Qtd" },
      {
        accessorKey: "observacao",
        header: "Observação",
        cell: ({ row }) => row.original.observacao || "—",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={STATUS_VARIANT[row.original.status] ?? "secondary"}>
            {STATUS_LABEL[row.original.status] ?? row.original.status}
          </Badge>
        ),
      },
    ]

    if (perfil === "vendedor") {
      base.push({
        id: "acoes",
        header: "Ações",
        cell: ({ row }) => {
          const isPending = mutation.isPending && pendingId === row.original.pedido_id
          const status = row.original.status

          const opcoes: {
            status: "pendente" | "aprovado" | "rejeitado"
            label: string
            icon: typeof Clock
            ativoClass: string
          }[] = [
            { status: "pendente", label: "Marcar como pendente", icon: Clock, ativoClass: "bg-secondary text-secondary-foreground" },
            { status: "aprovado", label: "Aprovar pedido", icon: Check, ativoClass: "bg-primary text-primary-foreground" },
            { status: "rejeitado", label: "Rejeitar pedido", icon: X, ativoClass: "bg-destructive/15 text-destructive" },
          ]

          return (
            <div className="flex gap-1">
              {opcoes.map((opcao) => {
                const ativo = status === opcao.status
                const Icon = opcao.icon
                return (
                  <Button
                    key={opcao.status}
                    size="icon-sm"
                    variant="ghost"
                    aria-label={opcao.label}
                    disabled={ativo || isPending}
                    className={cn(ativo && opcao.ativoClass, ativo && "opacity-100")}
                    onClick={() =>
                      mutation.mutate({ pedido_id: row.original.pedido_id, status: opcao.status })
                    }
                  >
                    {isPending && mutation.variables?.status === opcao.status ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Icon className="size-3.5" />
                    )}
                  </Button>
                )
              })}
            </div>
          )
        },
      })
    }

    return base
  }, [perfil, mutation, pendingId])

  const table = useReactTable({
    data: linhas,
    columns,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="whitespace-nowrap">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-8 text-center text-muted-foreground">
                  Nenhum registro encontrado para os filtros selecionados.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="whitespace-nowrap">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {table.getPageCount() > 1 ? (
        <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Página {pagination.pageIndex + 1} de {table.getPageCount()}
          </span>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
