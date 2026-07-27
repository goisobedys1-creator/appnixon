"use server"

import { redirect } from "next/navigation"
import { z } from "zod"

import { supabaseAdmin } from "@/lib/supabase/server"
import { verifyPassword } from "@/lib/auth/password"
import { setSessionCookie } from "@/lib/auth/session"

const loginSchema = z.object({
  login: z.string().trim().min(1, "Informe o usuário."),
  senha: z.string().min(1, "Informe a senha."),
})

export type LoginState = {
  error?: string
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    login: formData.get("login"),
    senha: formData.get("senha"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." }
  }

  const { login, senha } = parsed.data

  const { data: usuario, error } = await supabaseAdmin
    .from("usuarios")
    .select("id, login, senha_hash, perfil, nome, ativo")
    .eq("login", login)
    .maybeSingle()

  if (error || !usuario || !usuario.ativo) {
    return { error: "Usuário ou senha incorretos." }
  }

  const senhaOk = await verifyPassword(senha, usuario.senha_hash)
  if (!senhaOk) {
    return { error: "Usuário ou senha incorretos." }
  }

  await setSessionCookie({
    sub: String(usuario.id),
    login: usuario.login,
    nome: usuario.nome,
    perfil: usuario.perfil as "vendedor" | "promotor",
  })

  redirect(usuario.perfil === "vendedor" ? "/dashboard" : "/pedido")
}
