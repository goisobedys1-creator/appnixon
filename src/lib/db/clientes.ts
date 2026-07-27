import "server-only"

import { supabaseAdmin } from "@/lib/supabase/server"
import type { TablesInsert, TablesUpdate } from "@/types/database"

export async function listClientes(options?: { apenasAtivos?: boolean }) {
  let query = supabaseAdmin
    .from("clientes")
    .select("*")
    .order("nome_fantasia", { ascending: true })

  if (options?.apenasAtivos) {
    query = query.eq("ativo", true)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getCliente(id: number) {
  const { data, error } = await supabaseAdmin
    .from("clientes")
    .select("*")
    .eq("id", id)
    .single()

  if (error) throw error
  return data
}

export async function createCliente(input: TablesInsert<"clientes">) {
  const { data, error } = await supabaseAdmin
    .from("clientes")
    .insert(input)
    .select("*")
    .single()

  if (error) throw error
  return data
}

export async function updateCliente(
  id: number,
  input: TablesUpdate<"clientes">
) {
  const { data, error } = await supabaseAdmin
    .from("clientes")
    .update(input)
    .eq("id", id)
    .select("*")
    .single()

  if (error) throw error
  return data
}
