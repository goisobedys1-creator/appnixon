import { requireSession } from "@/lib/auth/session"
import { Header } from "@/components/layout/header"
import { BottomNav } from "@/components/layout/bottom-nav"

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireSession()

  return (
    <div className="min-h-svh bg-background">
      <Header nome={session.nome} perfil={session.perfil} />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 md:pb-10">
        {children}
      </main>
      <BottomNav perfil={session.perfil} />
    </div>
  )
}
