"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Pencil, Plus, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Tables } from "@/types/database"
import { ClienteFormDialog } from "./cliente-form-dialog"

async function fetchClientesTodos(): Promise<Tables<"clientes">[]> {
  const res = await fetch("/api/clientes/todos")
  if (!res.ok) throw new Error("Falha ao carregar clientes.")
  return res.json()
}

async function fetchRedes(): Promise<Tables<"redes">[]> {
  const res = await fetch("/api/redes")
  if (!res.ok) throw new Error("Falha ao carregar redes.")
  return res.json()
}

export function ClientesTab() {
  const [busca, setBusca] = useState("")
  const [dialogAberto, setDialogAberto] = useState(false)
  const [clienteEditando, setClienteEditando] = useState<Tables<"clientes"> | null>(null)

  const { data: clientes, isLoading } = useQuery({
    queryKey: ["clientes", "todos"],
    queryFn: fetchClientesTodos,
  })
  const { data: redes } = useQuery({ queryKey: ["redes"], queryFn: fetchRedes })

  const termo = busca.trim().toLowerCase()
  const filtrados = (clientes ?? []).filter(
    (c) =>
      !termo ||
      c.nome_fantasia.toLowerCase().includes(termo) ||
      (c.cidade ?? "").toLowerCase().includes(termo)
  )

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar cliente..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button
          size="sm"
          onClick={() => {
            setClienteEditando(null)
            setDialogAberto(true)
          }}
        >
          <Plus className="size-3.5" />
          Novo cliente
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome fantasia</TableHead>
              <TableHead>Cidade/UF</TableHead>
              <TableHead>Loja</TableHead>
              <TableHead>Código</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : filtrados.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  Nenhum cliente encontrado.
                </TableCell>
              </TableRow>
            ) : (
              filtrados.map((cliente) => (
                <TableRow key={cliente.id}>
                  <TableCell className="font-medium">{cliente.nome_fantasia}</TableCell>
                  <TableCell>
                    {[cliente.cidade, cliente.uf].filter(Boolean).join(" / ") || "—"}
                  </TableCell>
                  <TableCell>{cliente.numero_loja ?? "—"}</TableCell>
                  <TableCell>{cliente.codigo ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={cliente.ativo ? "default" : "secondary"}>
                      {cliente.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Editar cliente"
                      onClick={() => {
                        setClienteEditando(cliente)
                        setDialogAberto(true)
                      }}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ClienteFormDialog
        open={dialogAberto}
        onOpenChange={setDialogAberto}
        cliente={clienteEditando}
        redeId={redes?.[0]?.id ?? 1}
      />
    </div>
  )
}
