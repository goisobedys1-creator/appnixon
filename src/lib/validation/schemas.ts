import { z } from "zod"

export const pedidoItemInputSchema = z.object({
  produto_id: z.number().int().positive(),
  quantidade: z.number().int().positive(),
  observacao: z.string().trim().max(500).optional().nullable(),
})

export const criarPedidoSchema = z.object({
  cliente_id: z.number().int().positive(),
  itens: z.array(pedidoItemInputSchema).min(1, "Informe ao menos um produto."),
})

export const editarPedidoSchema = z.object({
  pedido_id: z.number().int().positive(),
  itens: z.array(pedidoItemInputSchema).min(1, "Informe ao menos um produto."),
})

export const atualizarStatusPedidoSchema = z.object({
  pedido_id: z.number().int().positive(),
  status: z.enum(["pendente", "aprovado", "rejeitado"]),
})

export const clienteInputSchema = z.object({
  rede_id: z.number().int().positive(),
  vendedor: z.string().trim().min(1),
  nome_fantasia: z.string().trim().min(1),
  codigo: z.string().trim().optional().nullable(),
  numero_loja: z.number().int().optional().nullable(),
  cidade: z.string().trim().optional().nullable(),
  uf: z.string().trim().length(2).optional().nullable(),
  ativo: z.boolean().optional(),
})

export const produtoInputSchema = z.object({
  nome: z.string().trim().min(1),
  tipo: z.enum(["padrao", "reserva"]),
  ativo: z.boolean().optional(),
})

export const filtrosSchema = z.object({
  dataInicio: z.string().optional(),
  dataFim: z.string().optional(),
  mes: z.number().int().min(1).max(12).optional(),
  ano: z.number().int().optional(),
  produtoId: z.number().int().optional(),
  clienteId: z.number().int().optional(),
  busca: z.string().trim().optional(),
})

export type PedidoItemInput = z.infer<typeof pedidoItemInputSchema>
export type CriarPedidoInput = z.infer<typeof criarPedidoSchema>
export type EditarPedidoInput = z.infer<typeof editarPedidoSchema>
export type Filtros = z.infer<typeof filtrosSchema>
