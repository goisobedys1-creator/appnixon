import type { LucideIcon } from "lucide-react"
import {
  LayoutDashboard,
  ClipboardList,
  ListChecks,
  FileBarChart,
  Settings,
  History,
} from "lucide-react"

import type { Perfil } from "@/lib/auth/jwt"

export type NavItem = {
  href: string
  label: string
  icon: LucideIcon
  perfis: Perfil[]
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    perfis: ["vendedor"],
  },
  {
    href: "/pedido",
    label: "Pedido",
    icon: ClipboardList,
    perfis: ["vendedor", "promotor"],
  },
  {
    href: "/resumo",
    label: "Resumo",
    icon: ListChecks,
    perfis: ["vendedor", "promotor"],
  },
  {
    href: "/relatorios",
    label: "Relatórios",
    icon: FileBarChart,
    perfis: ["vendedor"],
  },
  {
    href: "/configuracoes",
    label: "Configurações",
    icon: Settings,
    perfis: ["vendedor"],
  },
  {
    href: "/logs",
    label: "Logs",
    icon: History,
    perfis: ["vendedor"],
  },
]

export function navItemsForPerfil(perfil: Perfil): NavItem[] {
  return NAV_ITEMS.filter((item) => item.perfis.includes(perfil))
}
