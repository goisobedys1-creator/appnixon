create table public.usuarios (
  id bigint generated always as identity primary key,
  login text not null unique,
  senha_hash text not null,
  perfil text not null check (perfil in ('vendedor', 'promotor')),
  nome text not null,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
