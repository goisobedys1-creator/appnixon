import "server-only"

import { supabaseAdmin } from "@/lib/supabase/server"

export async function listRedes() {
  const { data, error } = await supabaseAdmin.from("redes").select("*").order("nome")
  if (error) throw error
  return data
}
