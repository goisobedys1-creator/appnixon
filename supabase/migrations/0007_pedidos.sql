create table public.pedidos (
  id bigint generated always as identity primary key,
  numero_pedido text not null unique,
  cliente_id bigint not null references public.clientes(id),
  usuario_id bigint not null references public.usuarios(id),
  status text not null default 'pendente' check (status in ('pendente', 'aprovado', 'rejeitado')),
  total_caixas integer not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index pedidos_cliente_id_idx on public.pedidos (cliente_id);
create index pedidos_usuario_id_criado_em_idx on public.pedidos (usuario_id, criado_em desc);
create index pedidos_status_idx on public.pedidos (status);
