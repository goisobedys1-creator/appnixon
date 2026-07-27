create table public.logs (
  id bigint generated always as identity primary key,
  data_hora timestamptz not null default now(),
  pedido_id bigint references public.pedidos(id) on delete set null,
  usuario_id bigint not null references public.usuarios(id),
  acao text not null,
  detalhe_resumido text
);

create index logs_data_hora_idx on public.logs (data_hora desc);
create index logs_pedido_id_idx on public.logs (pedido_id);
