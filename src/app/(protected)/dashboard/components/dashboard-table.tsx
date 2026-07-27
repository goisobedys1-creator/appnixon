"use client"

import { useMemo, useState } from "react"
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table"
import { ChevronLeft, ChevronRight } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import type { PedidoLinha } from "@/lib/db/pedidos"

export function DashboardTable({ linhas }: { linhas: PedidoLinha[] }) {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })

  const columns = useMemo<ColumnDef<PedidoLinha>[]>(
    () => [
      {
        id: "data",
        header: "Data",
        cell: ({ row }) => new Date(row.original.criado_em).toLocaleDateString("pt-BR"),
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
      { accessorKey: "cliente_nome", header: "Cliente" },
      { accessorKey: "produto_nome", header: "Produto" },
      { accessorKey: "quantidade", header: "Qtd Pedido" },
      {
        accessorKey: "observacao",
        header: "Observação",
        cell: ({ row }) => row.original.observacao || "—",
      },
    ],
    []
  )

  const table = useReactTable({
    data: linhas,
    columns,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const totalQtd = linhas.reduce((soma, linha) => soma + linha.quantidade, 0)
  const clientesUnicos = new Set(linhas.map((linha) => linha.cliente_id)).size
  const produtosUnicos = new Set(linhas.map((linha) => linha.produto_id)).size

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
                  Nenhum registro encontrado.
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
          <TableFooter>
            <TableRow>
              <TableCell colSpan={4} className="text-xs text-muted-foreground">
                {clientesUnicos} cliente(s) único(s) · {produtosUnicos} produto(s) único(s)
              </TableCell>
              <TableCell className="font-semibold tabular-nums">{totalQtd}</TableCell>
              <TableCell />
            </TableRow>
          </TableFooter>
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
