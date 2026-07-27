"use client"

import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Send, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"
import { ClientPicker } from "./components/client-picker"
import {
  ProductQuantityTable,
  type ItemState,
} from "./components/product-quantity-table"
import { ConfirmOrderDialog } from "./components/confirm-order-dialog"
import { DailyOrdersModal } from "./components/daily-orders-modal"
import { WhatsappResultDialog } from "./components/whatsapp-result-dialog"
import { criarPedidoAction, editarPedidoAction } from "./actions"
import type { ClienteResumo } from "./types"
import type { Tables } from "@/types/database"
import type { PedidoComItens } from "@/lib/db/pedidos"

async function fetchProdutos(): Promise<Tables<"produtos">[]> {
  const res = await fetch("/api/produtos")
  if (!res.ok) throw new Error("Falha ao carregar produtos.")
  return res.json()
}

type WhatsappResult = { numeroPedido: string; texto: string; url: string }

export function PedidoClient() {
  const queryClient = useQueryClient()

  const [cliente, setCliente] = useState<ClienteResumo | null>(null)
  const [editingPedido, setEditingPedido] = useState<PedidoComItens | null>(null)
  const [itemValues, setItemValues] = useState<Record<number, ItemState>>({})
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [whatsappResult, setWhatsappResult] = useState<WhatsappResult | null>(null)

  const { data: produtos, isLoading: carregandoProdutos } = useQuery({
    queryKey: ["produtos"],
    queryFn: fetchProdutos,
  })

  const itensPreenchidos = useMemo(
    () =>
      Object.entries(itemValues)
        .map(([produtoId, item]) => ({
          produto_id: Number(produtoId),
          quantidade: Number(item.quantidade),
          observacao: item.observacao.trim() || null,
        }))
        .filter((item) => item.quantidade > 0),
    [itemValues]
  )

  const totalCaixas = itensPreenchidos.reduce((soma, item) => soma + item.quantidade, 0)

  function resetarFormulario() {
    setCliente(null)
    setEditingPedido(null)
    setItemValues({})
  }

  function iniciarEdicao(pedido: PedidoComItens) {
    setEditingPedido(pedido)
    setCliente(
      pedido.cliente
        ? {
            id: pedido.cliente.id,
            nome_fantasia: pedido.cliente.nome_fantasia,
            cidade: pedido.cliente.cidade,
            uf: pedido.cliente.uf,
            numero_loja: pedido.cliente.numero_loja,
          }
        : null
    )
    setItemValues(
      Object.fromEntries(
        pedido.itens
          .filter((item) => item.produto)
          .map((item) => [
            item.produto!.id,
            {
              quantidade: String(item.quantidade),
              observacao: item.observacao ?? "",
            },
          ])
      )
    )
  }

  const mutation = useMutation({
    mutationFn: async () => {
      if (editingPedido) {
        return editarPedidoAction({
          pedido_id: editingPedido.id,
          itens: itensPreenchidos,
        })
      }
      if (!cliente) throw new Error("Selecione um cliente.")
      return criarPedidoAction({
        cliente_id: cliente.id,
        itens: itensPreenchidos,
      })
    },
    onSuccess: (resultado) => {
      setConfirmOpen(false)
      queryClient.invalidateQueries({ queryKey: ["pedidos"] })
      setWhatsappResult({
        numeroPedido: resultado.pedido.numero_pedido,
        texto: resultado.whatsappTexto,
        url: resultado.whatsappUrl,
      })
      toast.success(
        editingPedido ? "Pedido atualizado com sucesso." : "Pedido registrado com sucesso."
      )
    },
    onError: (error: Error) => {
      toast.error(error.message || "Não foi possível salvar o pedido.")
    },
  })

  function handleGerarPedido() {
    if (!cliente) {
      toast.error("Selecione um cliente/loja antes de continuar.")
      return
    }
    if (itensPreenchidos.length === 0) {
      toast.error("Informe a quantidade de ao menos um produto.")
      return
    }
    setConfirmOpen(true)
  }

  return (
    <div>
      <PageHeader
        title="Pedido"
        description="Selecione a loja e registre a sugestão de pedido em caixas (CXS)."
        actions={<DailyOrdersModal onEditar={iniciarEdicao} />}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <ClientPicker clienteSelecionado={cliente} onSelecionar={setCliente} />

        {cliente ? (
          <Badge variant="secondary" className="gap-1.5 py-1.5 pr-1 pl-2.5">
            {cliente.nome_fantasia}
            {editingPedido ? null : (
              <button
                type="button"
                onClick={resetarFormulario}
                className="rounded-full p-0.5 hover:bg-background/60"
                aria-label="Remover seleção"
              >
                <X className="size-3" />
              </button>
            )}
          </Badge>
        ) : null}

        {editingPedido ? (
          <Badge>Editando {editingPedido.numero_pedido}</Badge>
        ) : null}
      </div>

      {!cliente ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Selecione um cliente/loja para começar a preencher o pedido.
        </div>
      ) : carregandoProdutos ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Carregando produtos...
        </p>
      ) : (
        <>
          <ProductQuantityTable
            produtos={produtos ?? []}
            values={itemValues}
            onChangeQuantidade={(produtoId, quantidade) =>
              setItemValues((prev) => ({
                ...prev,
                [produtoId]: { ...prev[produtoId], quantidade, observacao: prev[produtoId]?.observacao ?? "" },
              }))
            }
            onChangeObservacao={(produtoId, observacao) =>
              setItemValues((prev) => ({
                ...prev,
                [produtoId]: { ...prev[produtoId], observacao, quantidade: prev[produtoId]?.quantidade ?? "" },
              }))
            }
          />

          <div className="sticky bottom-16 mt-4 flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3 shadow-sm md:bottom-4">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{itensPreenchidos.length}</span> produto(s) ·{" "}
              <span className="font-medium text-foreground">{totalCaixas}</span> CXS
            </p>
            <Button onClick={handleGerarPedido}>
              <Send className="size-4" />
              {editingPedido ? "Salvar edição" : "Gerar Pedido"}
            </Button>
          </div>
        </>
      )}

      <ConfirmOrderDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onConfirm={() => mutation.mutate()}
        isPending={mutation.isPending}
        isEdicao={!!editingPedido}
      />

      {whatsappResult ? (
        <WhatsappResultDialog
          open={!!whatsappResult}
          onOpenChange={(open) => !open && setWhatsappResult(null)}
          numeroPedido={whatsappResult.numeroPedido}
          texto={whatsappResult.texto}
          url={whatsappResult.url}
          onNovoPedido={resetarFormulario}
        />
      ) : null}
    </div>
  )
}
