"use client"

import { PageHeader } from "@/components/layout/page-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ClientesTab } from "./components/clientes-tab"
import { ProdutosTab } from "./components/produtos-tab"

export function ConfiguracoesClient() {
  return (
    <div>
      <PageHeader
        title="Configurações"
        description="Gerencie clientes e a lista padrão de produtos."
      />

      <Tabs defaultValue="clientes">
        <TabsList>
          <TabsTrigger value="clientes">Clientes</TabsTrigger>
          <TabsTrigger value="produtos">Produtos</TabsTrigger>
        </TabsList>
        <TabsContent value="clientes" className="mt-4">
          <ClientesTab />
        </TabsContent>
        <TabsContent value="produtos" className="mt-4">
          <ProdutosTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
