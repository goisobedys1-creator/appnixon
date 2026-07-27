-- Cria um pedido + itens + log em uma unica transacao, gerando o numero
-- sequencial do dia de forma atomica (PED-DDMMAAAA-NNNN, reinicia a cada dia).
create or replace function public.criar_pedido(
  p_cliente_id bigint,
  p_usuario_id bigint,
  p_itens jsonb -- [{produto_id, quantidade, observacao}, ...]
) returns public.pedidos
language plpgsql
as $$
declare
  v_numero integer;
  v_numero_pedido text;
  v_pedido public.pedidos;
  v_total integer;
begin
  insert into public.pedido_contador (dia, ultimo_numero)
  values (current_date, 1)
  on conflict (dia) do update
    set ultimo_numero = public.pedido_contador.ultimo_numero + 1
  returning ultimo_numero into v_numero;

  v_numero_pedido := 'PED-' || to_char(current_date, 'DDMMYYYY') || '-' || lpad(v_numero::text, 4, '0');

  select coalesce(sum((item ->> 'quantidade')::integer), 0)
    into v_total
    from jsonb_array_elements(p_itens) as item;

  insert into public.pedidos (numero_pedido, cliente_id, usuario_id, total_caixas)
  values (v_numero_pedido, p_cliente_id, p_usuario_id, v_total)
  returning * into v_pedido;

  insert into public.pedido_itens (pedido_id, produto_id, quantidade, observacao)
  select v_pedido.id, (item ->> 'produto_id')::bigint, (item ->> 'quantidade')::integer, item ->> 'observacao'
  from jsonb_array_elements(p_itens) as item;

  insert into public.logs (pedido_id, usuario_id, acao, detalhe_resumido)
  values (v_pedido.id, p_usuario_id, 'pedido_criado', v_numero_pedido);

  return v_pedido;
end;
$$;

-- Substitui os itens de um pedido existente (fluxo de edicao do pedido do dia)
-- e recalcula o total, tudo em uma unica transacao.
create or replace function public.editar_pedido(
  p_pedido_id bigint,
  p_usuario_id bigint,
  p_itens jsonb
) returns public.pedidos
language plpgsql
as $$
declare
  v_pedido public.pedidos;
  v_total integer;
begin
  select coalesce(sum((item ->> 'quantidade')::integer), 0)
    into v_total
    from jsonb_array_elements(p_itens) as item;

  delete from public.pedido_itens where pedido_id = p_pedido_id;

  insert into public.pedido_itens (pedido_id, produto_id, quantidade, observacao)
  select p_pedido_id, (item ->> 'produto_id')::bigint, (item ->> 'quantidade')::integer, item ->> 'observacao'
  from jsonb_array_elements(p_itens) as item;

  update public.pedidos
    set total_caixas = v_total,
        atualizado_em = now()
    where id = p_pedido_id
    returning * into v_pedido;

  insert into public.logs (pedido_id, usuario_id, acao, detalhe_resumido)
  values (p_pedido_id, p_usuario_id, 'pedido_editado', v_pedido.numero_pedido);

  return v_pedido;
end;
$$;

-- Aprova ou rejeita um pedido (somente perfil vendedor, verificado na camada de aplicacao).
create or replace function public.atualizar_status_pedido(
  p_pedido_id bigint,
  p_usuario_id bigint,
  p_status text
) returns public.pedidos
language plpgsql
as $$
declare
  v_pedido public.pedidos;
  v_acao text;
begin
  if p_status not in ('aprovado', 'rejeitado') then
    raise exception 'status invalido: %', p_status;
  end if;

  update public.pedidos
    set status = p_status,
        atualizado_em = now()
    where id = p_pedido_id
    returning * into v_pedido;

  v_acao := case p_status when 'aprovado' then 'pedido_aprovado' else 'pedido_rejeitado' end;

  insert into public.logs (pedido_id, usuario_id, acao, detalhe_resumido)
  values (p_pedido_id, p_usuario_id, v_acao, v_pedido.numero_pedido);

  return v_pedido;
end;
$$;
