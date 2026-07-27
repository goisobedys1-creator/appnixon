create table public.clientes (
  id bigint generated always as identity primary key,
  rede_id bigint not null references public.redes(id),
  vendedor text not null,
  nome_fantasia text not null,
  codigo text,
  numero_loja integer,
  cidade text,
  uf text,
  ativo boolean not null default true
);

create index clientes_rede_id_idx on public.clientes (rede_id);
create index clientes_nome_fantasia_trgm_idx on public.clientes using gin (nome_fantasia gin_trgm_ops);
