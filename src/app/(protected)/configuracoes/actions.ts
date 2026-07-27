"use server"

import { requireVendedor } from "@/lib/auth/session"
import { createCliente, updateCliente } from "@/lib/db/clientes"
import { createProduto, updateProduto } from "@/lib/db/produtos"
import { registrarLog } from "@/lib/db/logs"
import { clienteInputSchema, produtoInputSchema } from "@/lib/validation/schemas"

export async function criarClienteAction(input: unknown) {
  const session = await requireVendedor()
  const parsed = clienteInputSchema.parse(input)
  const cliente = await createCliente(parsed)
  await registrarLog({
    usuarioId: Number(session.sub),
    acao: "cliente_criado",
    detalheResumido: cliente.nome_fantasia,
  })
  return cliente
}

export async function editarClienteAction(id: number, input: unknown) {
  const session = await requireVendedor()
  const parsed = clienteInputSchema.partial().parse(input)
  const cliente = await updateCliente(id, parsed)
  await registrarLog({
    usuarioId: Number(session.sub),
    acao: "cliente_editado",
    detalheResumido: cliente.nome_fantasia,
  })
  return cliente
}

export async function promoverProdutoAction(produtoId: number) {
  const session = await requireVendedor()
  const produto = await updateProduto(produtoId, { tipo: "padrao", ativo: true })
  await registrarLog({
    usuarioId: Number(session.sub),
    acao: "produto_promovido_padrao",
    detalheResumido: produto.nome,
  })
  return produto
}

export async function removerDaListaPadraoAction(produtoId: number) {
  const session = await requireVendedor()
  const produto = await updateProduto(produtoId, { tipo: "reserva", ativo: false })
  await registrarLog({
    usuarioId: Number(session.sub),
    acao: "produto_removido_padrao",
    detalheResumido: produto.nome,
  })
  return produto
}

export async function criarProdutoPadraoAction(nome: string) {
  const session = await requireVendedor()
  const parsed = produtoInputSchema.parse({ nome, tipo: "padrao", ativo: true })
  const produto = await createProduto(parsed)
  await registrarLog({
    usuarioId: Number(session.sub),
    acao: "produto_criado",
    detalheResumido: produto.nome,
  })
  return produto
}
