import type { Metadata } from "next"

import { PedidoClient } from "./pedido-client"

export const metadata: Metadata = {
  title: "Pedido | Docemel",
}

export default function PedidoPage() {
  return <PedidoClient />
}
