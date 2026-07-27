"use client"

import { NumericFormat } from "react-number-format"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { Tables } from "@/types/database"

export type ItemState = { quantidade: string; observacao: string }

type Props = {
  produtos: Tables<"produtos">[]
  values: Record<number, ItemState>
  onChangeQuantidade: (produtoId: number, quantidade: string) => void
  onChangeObservacao: (produtoId: number, observacao: string) => void
}

export function ProductQuantityTable({
  produtos,
  values,
  onChangeQuantidade,
  onChangeObservacao,
}: Props) {
  return (
    <>
      {/* Mobile: lista em cartões */}
      <ul className="grid gap-2 sm:hidden">
        {produtos.map((produto) => {
          const item = values[produto.id] ?? { quantidade: "", observacao: "" }
          const preenchido = item.quantidade.trim() !== ""
          return (
            <li
              key={produto.id}
              data-filled={preenchido}
              className={cn(
                "rounded-lg border border-border p-3",
                preenchido && "bg-muted/40"
              )}
            >
              <p className="text-sm font-medium">{produto.nome}</p>
              <div className="mt-2 flex items-center gap-2">
                <NumericFormat
                  customInput={Input}
                  value={item.quantidade}
                  onValueChange={(values) =>
                    onChangeQuantidade(produto.id, values.value)
                  }
                  allowNegative={false}
                  decimalScale={0}
                  inputMode="numeric"
                  placeholder="Qtd"
                  className="h-9 w-20 shrink-0 text-center"
                />
                <Input
                  placeholder="Observação (opcional)"
                  value={item.observacao}
                  onChange={(e) => onChangeObservacao(produto.id, e.target.value)}
                  className="h-9 flex-1"
                />
              </div>
            </li>
          )
        })}
      </ul>

      {/* Desktop/tablet: tabela */}
      <div className="hidden overflow-hidden rounded-lg border border-border sm:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead className="w-28">Qtd (CXS)</TableHead>
              <TableHead>Observação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {produtos.map((produto) => {
              const item = values[produto.id] ?? { quantidade: "", observacao: "" }
              const preenchido = item.quantidade.trim() !== ""
              return (
                <TableRow
                  key={produto.id}
                  data-filled={preenchido}
                  className="data-[filled=true]:bg-muted/40"
                >
                  <TableCell className="font-medium">{produto.nome}</TableCell>
                  <TableCell>
                    <NumericFormat
                      customInput={Input}
                      value={item.quantidade}
                      onValueChange={(values) =>
                        onChangeQuantidade(produto.id, values.value)
                      }
                      allowNegative={false}
                      decimalScale={0}
                      inputMode="numeric"
                      placeholder="0"
                      className="h-8 w-20 text-center"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      placeholder="Opcional"
                      value={item.observacao}
                      onChange={(e) => onChangeObservacao(produto.id, e.target.value)}
                      className="h-8"
                    />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
