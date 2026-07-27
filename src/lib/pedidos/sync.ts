import "server-only"

import type { PedidoComItens } from "@/lib/db/pedidos"
import { syncPedidoParaSheets } from "@/lib/google/sheets"
import { registrarLog } from "@/lib/db/logs"

/**
 * Sincroniza o estado atual do pedido (itens + status) com a planilha do
 * Google Sheets. Deve ser chamada apos qualquer alteracao (criacao, edicao,
 * aprovacao, rejeicao, reversao de status). Falhas nao bloqueiam o fluxo
 * principal - ficam registradas em logs.
 */
export async function sincronizarPedidoComSheets(pedido: PedidoComItens) {
  const clienteNome = pedido.cliente?.nome_fantasia ?? ""
  const criadoEm = new Date(pedido.criado_em)

  const linhas = pedido.itens.map((item) => ({
    numeroPedido: pedido.numero_pedido,
    data: criadoEm.toLocaleDateString("pt-BR"),
    hora: criadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    cliente: clienteNome,
    produto: item.produto?.nome ?? "",
    quantidade: item.quantidade,
    observacao: item.observacao ?? "",
    status: pedido.status,
  }))

  const resultado = await syncPedidoParaSheets(linhas)

  if (!resultado.ok) {
    await registrarLog({
      usuarioId: pedido.usuario_id,
      acao: "sheets_sync_falhou",
      detalheResumido: `${pedido.numero_pedido}: ${resultado.erro}`,
      pedidoId: pedido.id,
    })
  }

  return resultado
}
