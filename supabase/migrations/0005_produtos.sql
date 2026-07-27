create table public.produtos (
  id bigint generated always as identity primary key,
  nome text not null,
  tipo text not null check (tipo in ('padrao', 'reserva')),
  ativo boolean not null default false,
  unique (tipo, nome)
);
