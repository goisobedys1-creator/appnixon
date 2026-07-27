-- Deny-by-default: RLS habilitado e forcado em todas as tabelas, sem nenhuma
-- policy. So o service_role (BYPASSRLS) consegue ler/escrever - e o unico
-- papel usado pelo backend Next.js, sempre server-side.
alter table public.usuarios enable row level security;
alter table public.usuarios force row level security;

alter table public.redes enable row level security;
alter table public.redes force row level security;

alter table public.clientes enable row level security;
alter table public.clientes force row level security;

alter table public.produtos enable row level security;
alter table public.produtos force row level security;

alter table public.pedido_contador enable row level security;
alter table public.pedido_contador force row level security;

alter table public.pedidos enable row level security;
alter table public.pedidos force row level security;

alter table public.pedido_itens enable row level security;
alter table public.pedido_itens force row level security;

alter table public.logs enable row level security;
alter table public.logs force row level security;
