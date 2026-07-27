-- Permite que o vendedor reverta a decisao (aprovado/rejeitado/pendente)
-- a qualquer momento, nao apenas aprovar/rejeitar uma unica vez.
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
  if p_status not in ('pendente', 'aprovado', 'rejeitado') then
    raise exception 'status invalido: %', p_status;
  end if;

  update public.pedidos
    set status = p_status,
        atualizado_em = now()
    where id = p_pedido_id
    returning * into v_pedido;

  v_acao := case p_status
    when 'aprovado' then 'pedido_aprovado'
    when 'rejeitado' then 'pedido_rejeitado'
    else 'pedido_revertido_para_pendente'
  end;

  insert into public.logs (pedido_id, usuario_id, acao, detalhe_resumido)
  values (p_pedido_id, p_usuario_id, v_acao, v_pedido.numero_pedido);

  return v_pedido;
end;
$$;
