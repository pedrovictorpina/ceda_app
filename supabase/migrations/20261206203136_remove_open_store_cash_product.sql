-- Withdraw only the sale selection, never stock or an order.
create function public.remove_open_store_cash_product(p_day_id uuid, p_product_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  day_row public.store_cash_days%rowtype;
begin
  if (select auth.uid()) is null
    or not (public.current_user_is_manager() or public.current_user_has_role('cashier')) then
    raise exception 'Somente o caixa ou gestor pode retirar produtos da venda.' using errcode = '42501';
  end if;

  select * into day_row from public.store_cash_days where id = p_day_id for update;
  if not found or day_row.status <> 'open'
    or (day_row.auto_close_at is not null and day_row.auto_close_at <= now()) then
    raise exception 'O caixa informado não está aberto.' using errcode = 'P0001';
  end if;

  if exists (
    select 1 from public.store_orders o
    join public.store_order_items i on i.order_id = o.id
    where o.cash_day_id = p_day_id and i.product_id = p_product_id
      and o.status in ('awaiting_payment', 'ready_for_pickup')
  ) then
    raise exception 'Há pedidos em andamento com este produto.' using errcode = '23514';
  end if;

  delete from public.store_cash_day_products
  where cash_day_id = p_day_id and product_id = p_product_id;
  return found;
end;
$$;

revoke all on function public.remove_open_store_cash_product(uuid, uuid) from public, anon;
grant execute on function public.remove_open_store_cash_product(uuid, uuid) to authenticated;
