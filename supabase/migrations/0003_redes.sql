create table public.redes (
  id bigint generated always as identity primary key,
  nome text not null unique
);
