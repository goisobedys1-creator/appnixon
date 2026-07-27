"use client"

import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ChevronDown, Loader2, Plus, Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { Tables } from "@/types/database"
import {
  criarProdutoPadraoAction,
  promoverProdutoAction,
  removerDaListaPadraoAction,
} from "../actions"

async function fetchProdutos(): Promise<Tables<"produtos">[]> {
  const res = await fetch("/api/produtos?ativos=false")
  if (!res.ok) throw new Error("Falha ao carregar produtos.")
  return res.json()
}

export function ListaPadrao() {
  const queryClient = useQueryClient()
  const [aberto, setAberto] = useState(false)
  const [dialogAberto, setDialogAberto] = useState(false)
  const [busca, setBusca] = useState("")

  const { data: produtos, isLoading } = useQuery({
    queryKey: ["produtos", "todos"],
    queryFn: fetchProdutos,
    enabled: aberto || dialogAberto,
  })

  const padrao = useMemo(
    () => (produtos ?? []).filter((p) => p.tipo === "padrao").sort((a, b) => a.nome.localeCompare(b.nome)),
    [produtos]
  )
  const reserva = useMemo(
    () => (produtos ?? []).filter((p) => p.tipo === "reserva"),
    [produtos]
  )
  const reservaFiltrada = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    const base = termo ? reserva.filter((p) => p.nome.toLowerCase().includes(termo)) : reserva
    return base.slice(0, 50)
  }, [reserva, busca])

  function invalidar() {
    queryClient.invalidateQueries({ queryKey: ["produtos"] })
  }

  const promoverMutation = useMutation({
    mutationFn: (produtoId: number) => promoverProdutoAction(produtoId),
    onSuccess: (produto) => {
      invalidar()
      toast.success(`"${produto.nome}" adicionado à lista padrão.`)
    },
    onError: (e: Error) => toast.error(e.message || "Falha ao adicionar produto."),
  })

  const removerMutation = useMutation({
    mutationFn: (produtoId: number) => removerDaListaPadraoAction(produtoId),
    onSuccess: (produto) => {
      invalidar()
      toast.success(`"${produto.nome}" movido para a base de reserva.`)
    },
    onError: (e: Error) => toast.error(e.message || "Falha ao remover produto."),
  })

  const criarMutation = useMutation({
    mutationFn: (nome: string) => criarProdutoPadraoAction(nome),
    onSuccess: (produto) => {
      invalidar()
      setBusca("")
      toast.success(`"${produto.nome}" criado e adicionado à lista padrão.`)
    },
    onError: (e: Error) => toast.error(e.message || "Falha ao criar produto."),
  })

  const buscaJaExisteNaReserva = reservaFiltrada.some(
    (p) => p.nome.toLowerCase() === busca.trim().toLowerCase()
  )

  return (
    <div className="rounded-lg border border-border">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
      >
        <span className="flex items-center gap-2">
          Lista Padrão
          <Badge variant="secondary">{padrao.length}</Badge>
        </span>
        <ChevronDown className={cn("size-4 transition-transform", aberto && "rotate-180")} />
      </button>

      {aberto ? (
        <div className="border-t border-border p-4">
          <p className="mb-3 text-xs text-muted-foreground">
            Produtos exibidos por padrão na tela de Pedido. Remover um item aqui o
            realoca automaticamente para a base de reserva.
          </p>

          <Button size="sm" variant="outline" onClick={() => setDialogAberto(true)} className="mb-3">
            <Plus className="size-3.5" />
            Adicionar produto
          </Button>

          {isLoading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Carregando...</p>
          ) : (
            <ul className="grid gap-1.5">
              {padrao.map((produto) => (
                <li
                  key={produto.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
                >
                  {produto.nome}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Remover da lista padrão"
                    disabled={removerMutation.isPending}
                    onClick={() => removerMutation.mutate(produto.id)}
                  >
                    {removerMutation.isPending && removerMutation.variables === produto.id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <X className="size-3.5" />
                    )}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
        <DialogContent className="flex max-h-[80vh] flex-col sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar produto à lista padrão</DialogTitle>
          </DialogHeader>

          <div className="relative">
            <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar na base de reserva..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-8"
              autoFocus
            />
          </div>

          <div className="-mx-1 flex-1 overflow-y-auto px-1">
            {reservaFiltrada.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhum produto encontrado na base de reserva.
              </p>
            ) : (
              <ul className="grid gap-1">
                {reservaFiltrada.map((produto) => (
                  <li key={produto.id}>
                    <button
                      type="button"
                      onClick={() => promoverMutation.mutate(produto.id)}
                      disabled={promoverMutation.isPending}
                      className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                    >
                      {produto.nome}
                      {promoverMutation.isPending && promoverMutation.variables === produto.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Plus className="size-3.5 text-muted-foreground" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {busca.trim() && !buscaJaExisteNaReserva ? (
            <div className="border-t border-border pt-3">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                disabled={criarMutation.isPending}
                onClick={() => criarMutation.mutate(busca.trim())}
              >
                {criarMutation.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Plus className="size-3.5" />
                )}
                Criar novo produto &quot;{busca.trim()}&quot;
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
