import type { Filtros } from "@/lib/validation/schemas"

export function parseFiltrosFromSearchParams(
  searchParams: URLSearchParams
): Filtros {
  const numberParam = (name: string) => {
    const raw = searchParams.get(name)
    if (!raw) return undefined
    const value = Number(raw)
    return Number.isFinite(value) ? value : undefined
  }

  return {
    dataInicio: searchParams.get("dataInicio") ?? undefined,
    dataFim: searchParams.get("dataFim") ?? undefined,
    mes: numberParam("mes"),
    ano: numberParam("ano"),
    produtoId: numberParam("produtoId"),
    clienteId: numberParam("clienteId"),
    busca: searchParams.get("busca") ?? undefined,
  }
}
