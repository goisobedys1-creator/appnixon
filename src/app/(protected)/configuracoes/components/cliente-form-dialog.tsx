"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Tables } from "@/types/database"
import { criarClienteAction, editarClienteAction } from "../actions"

const formSchema = z.object({
  nome_fantasia: z.string().trim().min(1, "Obrigatório"),
  vendedor: z.string().trim().min(1, "Obrigatório"),
  codigo: z.string().trim().optional(),
  numero_loja: z.string().trim().optional(),
  cidade: z.string().trim().optional(),
  uf: z.string().trim().max(2).optional(),
  ativo: z.boolean(),
})

type FormValues = z.infer<typeof formSchema>

export function ClienteFormDialog({
  open,
  onOpenChange,
  cliente,
  redeId,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  cliente: Tables<"clientes"> | null
  redeId: number
}) {
  const queryClient = useQueryClient()
  const isEdicao = !!cliente

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome_fantasia: "",
      vendedor: "Nixon",
      codigo: "",
      numero_loja: "",
      cidade: "",
      uf: "",
      ativo: true,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        nome_fantasia: cliente?.nome_fantasia ?? "",
        vendedor: cliente?.vendedor ?? "Nixon",
        codigo: cliente?.codigo ?? "",
        numero_loja: cliente?.numero_loja ? String(cliente.numero_loja) : "",
        cidade: cliente?.cidade ?? "",
        uf: cliente?.uf ?? "",
        ativo: cliente?.ativo ?? true,
      })
    }
  }, [open, cliente, form])

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const payload = {
        nome_fantasia: values.nome_fantasia,
        vendedor: values.vendedor,
        codigo: values.codigo || null,
        numero_loja: values.numero_loja ? Number(values.numero_loja) : null,
        cidade: values.cidade || null,
        uf: values.uf || null,
        ativo: values.ativo,
        rede_id: redeId,
      }
      return isEdicao ? editarClienteAction(cliente!.id, payload) : criarClienteAction(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clientes"] })
      toast.success(isEdicao ? "Cliente atualizado." : "Cliente criado.")
      onOpenChange(false)
    },
    onError: (e: Error) => toast.error(e.message || "Falha ao salvar cliente."),
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdicao ? "Editar cliente" : "Novo cliente"}</DialogTitle>
        </DialogHeader>

        <form
          className="grid gap-4"
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="nome_fantasia">Nome fantasia</Label>
            <Input id="nome_fantasia" {...form.register("nome_fantasia")} />
            {form.formState.errors.nome_fantasia ? (
              <p className="text-xs text-destructive">
                {form.formState.errors.nome_fantasia.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="cidade">Cidade</Label>
              <Input id="cidade" {...form.register("cidade")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="uf">UF</Label>
              <Input id="uf" maxLength={2} {...form.register("uf")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="codigo">Código</Label>
              <Input id="codigo" {...form.register("codigo")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="numero_loja">Nº Loja</Label>
              <Input id="numero_loja" inputMode="numeric" {...form.register("numero_loja")} />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="vendedor">Vendedor</Label>
            <Input id="vendedor" {...form.register("vendedor")} />
          </div>

          <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
            <Label htmlFor="ativo" className="text-sm">
              Cliente ativo
            </Label>
            <Switch
              id="ativo"
              checked={form.watch("ativo")}
              onCheckedChange={(checked) => form.setValue("ativo", checked)}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
