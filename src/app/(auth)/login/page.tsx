import type { Metadata } from "next"
import Image from "next/image"

import { LoginForm } from "./login-form"

export const metadata: Metadata = {
  title: "Entrar | Docemel",
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden px-4">
      <Image
        src="/background.png"
        alt=""
        fill
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-black/35" />

      <div className="relative w-full max-w-sm">
        <div className="rounded-2xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="mb-6 flex justify-center">
            <Image
              src="/pedidosnow.png"
              alt="Grupo Docemel · Pedidos NOW"
              width={104}
              height={104}
              priority
              className="rounded-2xl shadow-lg"
            />
          </div>

          <p className="mb-6 text-center text-sm text-white/80">
            Entre com seu usuário e senha para continuar.
          </p>

          <LoginForm />
        </div>
      </div>
    </div>
  )
}
