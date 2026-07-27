create table public.pedido_itens (
  id bigint generated always as identity primary key,
  pedido_id bigint not null references public.pedidos(id) on delete cascade,
  produto_id bigint not null references public.produtos(id),
  quantidade integer not null check (quantidade > 0),
  observacao text,
  unique (pedido_id, produto_id)
);

create index pedido_itens_pedido_id_idx on public.pedido_itens (pedido_id);
create index pedido_itens_produto_id_idx on public.pedido_itens (produto_id);
