"use client"

import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Check, MapPin, Search, Store } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { ClienteResumo } from "@/app/(protected)/pedido/types"

type Cliente = ClienteResumo

async function fetchClientes(): Promise<Cliente[]> {
  const res = await fetch("/api/clientes")
  if (!res.ok) throw new Error("Falha ao carregar clientes.")
  return res.json()
}

export function ClientPicker({
  clienteSelecionado,
  onSelecionar,
}: {
  clienteSelecionado: Cliente | null
  onSelecionar: (cliente: Cliente) => void
}) {
  const [open, setOpen] = useState(false)
  const [busca, setBusca] = useState("")
  const [rascunho, setRascunho] = useState<Cliente | null>(clienteSelecionado)

  const { data: clientes, isLoading } = useQuery({
    queryKey: ["clientes"],
    queryFn: fetchClientes,
  })

  const filtrados = useMemo(() => {
    if (!clientes) return []
    const termo = busca.trim().toLowerCase()
    if (!termo) return clientes
    return clientes.filter(
      (c) =>
        c.nome_fantasia.toLowerCase().includes(termo) ||
        (c.cidade ?? "").toLowerCase().includes(termo)
    )
  }, [clientes, busca])

  function abrir() {
    setRascunho(clienteSelecionado)
    setOpen(true)
  }

  function salvar() {
    if (rascunho) onSelecionar(rascunho)
    setOpen(false)
  }

  return (
    <>
      <Button variant={clienteSelecionado ? "outline" : "default"} onClick={abrir}>
        <Store className="size-4" />
        {clienteSelecionado ? "Trocar cliente/loja" : "Selecionar Cliente/Loja"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-h-[80vh] flex-col sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Selecionar cliente/loja</DialogTitle>
          </DialogHeader>

          <div className="relative">
            <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por loja ou cidade..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-8"
              autoFocus
            />
          </div>

          <div className="-mx-1 flex-1 overflow-y-auto px-1">
            {isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Carregando...
              </p>
            ) : filtrados.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhum cliente encontrado.
              </p>
            ) : (
              <ul className="grid gap-1">
                {filtrados.map((cliente) => {
                  const selecionado = rascunho?.id === cliente.id
                  return (
                    <li key={cliente.id}>
                      <button
                        type="button"
                        onClick={() => setRascunho(cliente)}
                        className={cn(
                          "flex w-full items-start justify-between gap-2 rounded-md border border-transparent px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted",
                          selecionado && "border-border bg-muted"
                        )}
                      >
                        <span>
                          <span className="block font-medium">
                            {cliente.nome_fantasia}
                          </span>
                          <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="size-3" />
                            {[cliente.cidade, cliente.uf].filter(Boolean).join(" / ") ||
                              "Cidade não informada"}
                            {cliente.numero_loja ? ` · Loja ${cliente.numero_loja}` : ""}
                          </span>
                        </span>
                        {selecionado ? (
                          <Check className="mt-0.5 size-4 shrink-0 text-foreground" />
                        ) : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={salvar} disabled={!rascunho}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
