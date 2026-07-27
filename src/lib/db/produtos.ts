import "server-only"

import { supabaseAdmin } from "@/lib/supabase/server"
import type { TablesInsert, TablesUpdate } from "@/types/database"

export async function listProdutos(options?: {
  apenasAtivos?: boolean
  tipo?: "padrao" | "reserva"
}) {
  let query = supabaseAdmin
    .from("produtos")
    .select("*")
    .order("nome", { ascending: true })

  if (options?.apenasAtivos) {
    query = query.eq("ativo", true)
  }
  if (options?.tipo) {
    query = query.eq("tipo", options.tipo)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function createProduto(input: TablesInsert<"produtos">) {
  const { data, error } = await supabaseAdmin
    .from("produtos")
    .insert(input)
    .select("*")
    .single()

  if (error) throw error
  return data
}

export async function updateProduto(
  id: number,
  input: TablesUpdate<"produtos">
) {
  const { data, error } = await supabaseAdmin
    .from("produtos")
    .update(input)
    .eq("id", id)
    .select("*")
    .single()

  if (error) throw error
  return data
}
