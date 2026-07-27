"use client"

import { motion } from "framer-motion"

type Item = { label: string; value: number }

export function BarChartHorizontal({
  data,
  maxItems = Number.POSITIVE_INFINITY,
}: {
  data: Item[]
  maxItems?: number
}) {
  const itens = data.slice(0, maxItems)
  const max = Math.max(1, ...itens.map((item) => item.value))

  if (itens.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Sem dados para o período selecionado.
      </p>
    )
  }

  return (
    <div className="grid gap-3">
      {itens.map((item, index) => {
        const larguraPct = Math.max((item.value / max) * 100, 3)
        return (
          <div key={item.label} className="grid grid-cols-[minmax(0,120px)_1fr] items-center gap-3">
            <span className="truncate text-right text-xs text-muted-foreground" title={item.label}>
              {item.label}
            </span>
            <div className="flex items-center gap-2" title={`${item.label}: ${item.value}`}>
              <div className="h-4 flex-1 rounded-r-[4px] bg-muted/40">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${larguraPct}%` }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.03,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ opacity: 0.8 }}
                  className="h-4 max-w-full rounded-r-[4px] bg-[color:var(--chart-1)] shadow-[0_2px_6px_-2px_var(--chart-1)]"
                />
              </div>
              <span className="w-8 shrink-0 text-xs font-medium tabular-nums text-foreground">
                {item.value}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
