"use client"

import { motion } from "framer-motion"
import type { ReactNode } from "react"

export function ChartCard({
  title,
  children,
  delay = 0,
}: {
  title: string
  children: ReactNode
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      className="mb-6 rounded-lg border border-border bg-card p-4 shadow-sm"
    >
      <h2 className="mb-4 text-sm font-medium">{title}</h2>
      {children}
    </motion.div>
  )
}
