import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ProdutoTotal } from "@/lib/aggregations"

export function ProdutoTotaisTable({ totais }: { totais: ProdutoTotal[] }) {
  const totalGeral = totais.reduce((soma, item) => soma + item.quantidade, 0)

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Produto</TableHead>
            <TableHead className="text-right">Qtd Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {totais.length === 0 ? (
            <TableRow>
              <TableCell colSpan={2} className="py-8 text-center text-muted-foreground">
                Nenhum registro encontrado para os filtros selecionados.
              </TableCell>
            </TableRow>
          ) : (
            totais.map((item) => (
              <TableRow key={item.produto}>
                <TableCell className="font-medium">{item.produto}</TableCell>
                <TableCell className="text-right tabular-nums">{item.quantidade}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
        {totais.length > 0 ? (
          <TableFooter>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">
                {totalGeral}
              </TableCell>
            </TableRow>
          </TableFooter>
        ) : null}
      </Table>
    </div>
  )
}
