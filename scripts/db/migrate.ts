import { config } from "dotenv"
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"

config({ path: path.resolve(process.cwd(), ".env.local"), quiet: true })

const projectRef = requireEnv("SUPABASE_PROJECT_REF")
const accessToken = requireEnv("SUPABASE_ACCESS_TOKEN")
const migrationsDir = path.resolve(process.cwd(), "supabase/migrations")

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Variavel de ambiente ausente: ${name}`)
  return value
}

async function runQuery(query: string): Promise<unknown> {
  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/database/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    }
  )

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Query falhou (HTTP ${response.status}): ${body}`)
  }

  return response.json()
}

async function ensureMigrationsTable() {
  await runQuery(`
    create table if not exists public._schema_migrations (
      filename text primary key,
      applied_at timestamptz not null default now()
    );
  `)
}

async function getAppliedMigrations(): Promise<Set<string>> {
  const rows = (await runQuery(
    "select filename from public._schema_migrations order by filename;"
  )) as { filename: string }[]
  return new Set(rows.map((row) => row.filename))
}

async function main() {
  console.log(`Aplicando migrations no projeto ${projectRef}...`)

  await ensureMigrationsTable()
  const applied = await getAppliedMigrations()

  const files = readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort()

  let appliedCount = 0

  for (const file of files) {
    if (applied.has(file)) {
      console.log(`  [ja aplicada] ${file}`)
      continue
    }

    const sql = readFileSync(path.join(migrationsDir, file), "utf8")
    console.log(`  [aplicando]   ${file}`)

    await runQuery(sql)
    await runQuery(
      `insert into public._schema_migrations (filename) values ('${file.replace(/'/g, "''")}');`
    )

    appliedCount += 1
  }

  console.log(
    appliedCount === 0
      ? "Nenhuma migration pendente."
      : `${appliedCount} migration(s) aplicada(s) com sucesso.`
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
