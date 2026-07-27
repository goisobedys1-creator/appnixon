"use client"

import { MessageCircle, PlusCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function WhatsappResultDialog({
  open,
  onOpenChange,
  numeroPedido,
  texto,
  url,
  onNovoPedido,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  numeroPedido: string
  texto: string
  url: string
  onNovoPedido: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pedido {numeroPedido} registrado</DialogTitle>
          <DialogDescription>
            Confira o resumo abaixo e envie para o cliente pelo WhatsApp.
          </DialogDescription>
        </DialogHeader>

        <pre className="max-h-64 overflow-y-auto rounded-md border border-border bg-muted/40 p-3 text-xs whitespace-pre-wrap">
          {texto}
        </pre>

        <DialogFooter className="sm:justify-between">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false)
              onNovoPedido()
            }}
          >
            <PlusCircle className="size-4" />
            Novo pedido
          </Button>
          <Button
            nativeButton={false}
            render={<a href={url} target="_blank" rel="noopener noreferrer" />}
          >
            <MessageCircle className="size-4" />
            Enviar no WhatsApp
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
