import "server-only"
import { z } from "zod"

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  SUPABASE_SECRET_KEY: z.string().min(1),
  SUPABASE_ACCESS_TOKEN: z.string().min(1),
  SUPABASE_PROJECT_REF: z.string().min(1),
  SESSION_SECRET: z.string().min(16),
  GOOGLE_SERVICE_ACCOUNT_EMAIL: z.email(),
  GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: z.string().min(1),
  GOOGLE_SHEETS_SPREADSHEET_ID: z.string().min(1),
})

type Env = z.infer<typeof envSchema>

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env)

  if (!parsed.success) {
    const missing = parsed.error.issues
      .map((issue) => issue.path.join("."))
      .join(", ")
    throw new Error(
      `Variaveis de ambiente invalidas ou ausentes: ${missing}. Confira o .env.local (veja .env.example).`
    )
  }

  return parsed.data
}

export const env = loadEnv()
