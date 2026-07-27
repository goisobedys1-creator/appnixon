import { config } from "dotenv"
import path from "node:path"
import bcrypt from "bcryptjs"
import ExcelJS from "exceljs"
import { createClient } from "@supabase/supabase-js"

config({ path: path.resolve(process.cwd(), ".env.local"), quiet: true })

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Variavel de ambiente ausente: ${name}`)
  return value
}

const supabase = createClient(
  requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
  requireEnv("SUPABASE_SECRET_KEY"),
  { auth: { persistSession: false } }
)

const REDE_XLSX = path.resolve(process.cwd(), "REDE HIPERIDEAL.xlsx")
const PRODUTOS_XLSX = path.resolve(process.cwd(), "produtos.xlsx")

async function seedUsuarios() {
  const { count } = await supabase
    .from("usuarios")
    .select("id", { count: "exact", head: true })

  if (count && count > 0) {
    console.log("  [usuarios] ja existem registros, pulando.")
    return
  }

  const usuarios = [
    { login: "nixon", senha: "vendedor123@", perfil: "vendedor", nome: "Nixon" },
    { login: "promotor", senha: "promotor123@", perfil: "promotor", nome: "Promotor" },
  ]

  const rows = await Promise.all(
    usuarios.map(async (u) => ({
      login: u.login,
      senha_hash: await bcrypt.hash(u.senha, 10),
      perfil: u.perfil,
      nome: u.nome,
    }))
  )

  const { error } = await supabase.from("usuarios").insert(rows)
  if (error) throw error
  console.log(`  [usuarios] ${rows.length} inseridos.`)
}

async function seedRede(): Promise<number> {
  const { data: existing } = await supabase
    .from("redes")
    .select("id")
    .eq("nome", "Hiperideal")
    .maybeSingle()

  if (existing) {
    console.log("  [redes] Hiperideal ja existe.")
    return existing.id as number
  }

  const { data, error } = await supabase
    .from("redes")
    .insert({ nome: "Hiperideal" })
    .select("id")
    .single()

  if (error) throw error
  console.log("  [redes] Hiperideal criada.")
  return data.id as number
}

async function seedClientes(redeId: number) {
  const { count } = await supabase
    .from("clientes")
    .select("id", { count: "exact", head: true })
    .eq("rede_id", redeId)

  if (count && count > 0) {
    console.log("  [clientes] ja existem registros para a rede, pulando.")
    return
  }

  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(REDE_XLSX)
  const sheet = workbook.worksheets[0]

  const header = (sheet.getRow(1).values as unknown[]).map((v) =>
    String(v ?? "").trim()
  )
  const col = (name: string) => header.indexOf(name)

  const rows: Record<string, unknown>[] = []

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return
    const values = row.values as unknown[]
    const get = (name: string) => {
      const idx = col(name)
      const raw = idx >= 0 ? values[idx] : undefined
      return raw === undefined || raw === null || raw === "" ? null : raw
    }

    rows.push({
      rede_id: redeId,
      vendedor: String(get("VENDEDOR") ?? "").trim(),
      nome_fantasia: String(get("nome fantasia") ?? "").trim(),
      codigo: get("CODIGO") !== null ? String(get("CODIGO")) : null,
      numero_loja: get("LOJA") !== null ? Number(get("LOJA")) : null,
      cidade: get("CIDADE") !== null ? String(get("CIDADE")).trim() : null,
      uf: get("UF") !== null ? String(get("UF")).trim() : null,
    })
  })

  const { error } = await supabase.from("clientes").insert(rows)
  if (error) throw error
  console.log(`  [clientes] ${rows.length} inseridos.`)
}

async function seedProdutos() {
  const { count } = await supabase
    .from("produtos")
    .select("id", { count: "exact", head: true })

  if (count && count > 0) {
    console.log("  [produtos] ja existem registros, pulando.")
    return
  }

  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(PRODUTOS_XLSX)

  const readSheet = (sheetName: string): string[] => {
    const sheet = workbook.getWorksheet(sheetName)
    if (!sheet) throw new Error(`Aba nao encontrada: ${sheetName}`)
    const names: string[] = []
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return
      const value = row.getCell(1).value
      if (value !== null && value !== undefined && String(value).trim() !== "") {
        names.push(String(value).trim())
      }
    })
    return names
  }

  const padrao = Array.from(new Set(readSheet("padrao")))
  const reserva = Array.from(new Set(readSheet("outros - base reserva")))

  const rows = [
    ...padrao.map((nome) => ({ nome, tipo: "padrao", ativo: true })),
    ...reserva.map((nome) => ({ nome, tipo: "reserva", ativo: false })),
  ]

  const { error } = await supabase.from("produtos").insert(rows)
  if (error) throw error
  console.log(
    `  [produtos] ${padrao.length} padrao + ${reserva.length} reserva inseridos.`
  )
}

async function main() {
  console.log("Executando seed dos dados reais (Hiperideal / Docemel)...")
  await seedUsuarios()
  const redeId = await seedRede()
  await seedClientes(redeId)
  await seedProdutos()
  console.log("Seed concluido.")
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
