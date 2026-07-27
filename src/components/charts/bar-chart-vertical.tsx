"use client"

import { motion } from "framer-motion"

type Item = { label: string; value: number }

export function BarChartVertical({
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
    <div className="overflow-x-auto">
      <div className="flex min-w-max items-start gap-4 px-2">
        {itens.map((item, index) => {
          const alturaPct = Math.max((item.value / max) * 100, 3)
          return (
            <div
              key={item.label}
              className="flex w-14 flex-col items-center gap-2"
              title={`${item.label}: ${item.value}`}
            >
              <span className="text-xs font-medium tabular-nums text-foreground">
                {item.value}
              </span>
              <div className="flex h-40 w-full items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${alturaPct}%` }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.03,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ opacity: 0.8 }}
                  className="mx-auto w-full max-w-6 rounded-t-[4px] bg-[color:var(--chart-1)] shadow-[0_2px_6px_-2px_var(--chart-1)]"
                />
              </div>
              <span className="line-clamp-2 h-8 text-center text-[11px] leading-tight text-muted-foreground">
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
