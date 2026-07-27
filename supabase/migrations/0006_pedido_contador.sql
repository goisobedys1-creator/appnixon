create table public.pedido_contador (
  dia date primary key,
  ultimo_numero integer not null default 0
);
