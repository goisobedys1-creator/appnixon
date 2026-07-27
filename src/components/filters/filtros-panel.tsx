"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { ChevronDown, ListFilter, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { Filtros } from "@/lib/validation/schemas"
import type { Tables } from "@/types/database"

async function fetchClientes(): Promise<Tables<"clientes">[]> {
  const res = await fetch("/api/clientes")
  if (!res.ok) throw new Error("Falha ao carregar clientes.")
  return res.json()
}

async function fetchProdutos(): Promise<Tables<"produtos">[]> {
  const res = await fetch("/api/produtos?ativos=false")
  if (!res.ok) throw new Error("Falha ao carregar produtos.")
  return res.json()
}

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
]

function contarFiltrosAtivos(filtros: Filtros): number {
  return Object.values(filtros).filter((v) => v !== undefined && v !== "").length
}

export function FiltrosPanel({
  value,
  onChange,
}: {
  value: Filtros
  onChange: (filtros: Filtros) => void
}) {
  const [aberto, setAberto] = useState(false)

  const { data: clientes } = useQuery({ queryKey: ["clientes"], queryFn: fetchClientes })
  const { data: produtos } = useQuery({ queryKey: ["produtos", "todos"], queryFn: fetchProdutos })

  const ativos = contarFiltrosAtivos(value)
  const anoAtual = new Date().getFullYear()

  function patch(partial: Partial<Filtros>) {
    onChange({ ...value, ...partial })
  }

  return (
    <div className="mb-6 rounded-lg border border-border">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
      >
        <span className="flex items-center gap-2">
          <ListFilter className="size-4" />
          Filtros
          {ativos > 0 ? (
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
              {ativos}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={cn("size-4 transition-transform", aberto && "rotate-180")}
        />
      </button>

      {aberto ? (
        <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="grid gap-1.5">
            <Label>Busca (produto ou cliente)</Label>
            <Input
              value={value.busca ?? ""}
              onChange={(e) => patch({ busca: e.target.value || undefined })}
              placeholder="Buscar..."
            />
          </div>

          <div className="grid gap-1.5">
            <Label>Data início</Label>
            <Input
              type="date"
              value={value.dataInicio?.slice(0, 10) ?? ""}
              onChange={(e) => patch({ dataInicio: e.target.value || undefined })}
            />
          </div>

          <div className="grid gap-1.5">
            <Label>Data fim</Label>
            <Input
              type="date"
              value={value.dataFim?.slice(0, 10) ?? ""}
              onChange={(e) => patch({ dataFim: e.target.value || undefined })}
            />
          </div>

          <div className="grid gap-1.5">
            <Label>Mês</Label>
            <Select
              value={value.mes ? String(value.mes) : "todos"}
              onValueChange={(v) => patch({ mes: v === "todos" ? undefined : Number(v) })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                {MESES.map((mes, i) => (
                  <SelectItem key={mes} value={String(i + 1)}>
                    {mes}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label>Ano</Label>
            <Select
              value={value.ano ? String(value.ano) : "todos"}
              onValueChange={(v) => patch({ ano: v === "todos" ? undefined : Number(v) })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                {[anoAtual, anoAtual - 1, anoAtual - 2].map((ano) => (
                  <SelectItem key={ano} value={String(ano)}>
                    {ano}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label>Cliente</Label>
            <Select
              value={value.clienteId ? String(value.clienteId) : "todos"}
              onValueChange={(v) => patch({ clienteId: v === "todos" ? undefined : Number(v) })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                {clientes?.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.nome_fantasia}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label>Produto</Label>
            <Select
              value={value.produtoId ? String(value.produtoId) : "todos"}
              onValueChange={(v) => patch({ produtoId: v === "todos" ? undefined : Number(v) })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                {produtos?.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>
                    {p.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {ativos > 0 ? (
            <div className="flex items-end">
              <Button variant="ghost" size="sm" onClick={() => onChange({})}>
                <X className="size-3.5" />
                Limpar filtros
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
