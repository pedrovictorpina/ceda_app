-- Confirmed new-product command: product, opening lot and daily selection are atomic.
-- Runs with the cashier's existing table permissions; it cannot open sales.
create function public.add_quick_store_product(
  p_day uuid, p_product uuid, p_name text, p_qty integer, p_cents integer, p_image text default null
)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  day_row public.store_cash_days%rowtype;
  existing public.store_products%rowtype;
  item_name text := regexp_replace(btrim(p_name), '[[:space:]]+', ' ', 'g');
begin
  if actor is null or not (public.current_user_is_manager() or public.current_user_has_role('cashier')) then
    raise exception 'Somente o caixa ou gestor pode cadastrar produtos.' using errcode = '42501';
  end if;
  if p_day is null or p_product is null or item_name is null or char_length(item_name) not between 2 and 120
    or p_qty is null or p_qty not between 1 and 9999 or p_cents is null or p_cents not between 1 and 99999999
    or (p_image is not null and p_image not in (p_product::text || '/photo.jpg', p_product::text || '/photo.png', p_product::text || '/photo.webp')) then
    raise exception 'Confira o nome, o preço, a quantidade e a foto.' using errcode = '22023';
  end if;
  -- Serializes identical quick-entry names from concurrent tills.
  perform pg_advisory_xact_lock(hashtextextended('quick-store:' || lower(item_name), 0));
  select * into day_row from public.store_cash_days where id = p_day;
  if not found or day_row.business_date <> (now() at time zone 'America/Sao_Paulo')::date
    or day_row.status not in ('preparing', 'open') or (day_row.auto_close_at is not null and day_row.auto_close_at <= now()) then
    raise exception 'O caixa selecionado não está disponível para hoje.' using errcode = 'P0001';
  end if;
  select * into existing from public.store_products where id = p_product;
  if found then
    if existing.created_by = actor and existing.name = item_name
      and existing.sale_price = p_cents::numeric / 100
      and existing.image_path is not distinct from p_image
      and exists (select 1 from public.inventory_batches where product_id = p_product and quantity_received = p_qty and received_by = actor)
      and exists (select 1 from public.store_cash_day_products where cash_day_id = p_day and product_id = p_product)
    then
      return p_product;
    end if;
    raise exception 'O produto já existe. Atualize o caixa antes de tentar novamente.' using errcode = '23505';
  end if;
  if exists (select 1 from public.store_products where lower(regexp_replace(btrim(name), '[[:space:]]+', ' ', 'g')) = lower(item_name)) then
    raise exception 'Já existe um produto com esse nome. Use o cadastro existente.' using errcode = '23505';
  end if;

  insert into public.store_products (id, name, sale_price, image_path, created_by)
    values (p_product, item_name, p_cents::numeric / 100, p_image, actor);
  insert into public.inventory_batches (product_id, quantity_received, quantity_on_hand, received_by)
    values (p_product, p_qty, p_qty, actor);
  insert into public.store_cash_day_products (cash_day_id, product_id) values (p_day, p_product);
  return p_product;
end;
$$;

revoke all on function public.add_quick_store_product(uuid, uuid, text, integer, integer, text) from public, anon;
grant execute on function public.add_quick_store_product(uuid, uuid, text, integer, integer, text) to authenticated;
