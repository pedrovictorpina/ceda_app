begin;
select plan(8);

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) values
  ('81000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'quick-cashier@example.test', '', now(), '{"roles":["member","cashier"]}', '{}', now(), now()),
  ('81000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'quick-member@example.test', '', now(), '{"roles":["member"]}', '{}', now(), now());

insert into public.profiles (id, full_name, email) values
  ('81000000-0000-0000-0000-000000000001', 'Quick Cashier', 'quick-cashier@example.test'),
  ('81000000-0000-0000-0000-000000000002', 'Quick Member', 'quick-member@example.test');

select set_config('request.jwt.claims', '{"sub":"81000000-0000-0000-0000-000000000002","role":"authenticated","app_metadata":{"roles":["member"]}}', true);
set local role authenticated;
select throws_ok(
  $$select public.add_quick_store_product(null, '81000000-0000-0000-0000-000000000003', 'Pão grande', 10, 1000)$$,
  '42501', null, 'member cannot use quick entry'
);

reset role;
select set_config('request.jwt.claims', '{"sub":"81000000-0000-0000-0000-000000000001","role":"authenticated","app_metadata":{"roles":["member","cashier"]}}', true);
set local role authenticated;
select set_config('test.quick_day', public.create_store_cash_day()::text, true);
select lives_ok(
  $$select public.add_quick_store_product(current_setting('test.quick_day')::uuid, '81000000-0000-0000-0000-000000000003', 'Pão grande', 10, 1000)$$,
  'cashier can create product and opening stock'
);
select is((select stock_available from public.store_products where id = '81000000-0000-0000-0000-000000000003'), 10::numeric, 'stock matches the initial batch');
select is((select sale_price from public.store_products where id = '81000000-0000-0000-0000-000000000003'), 10::numeric, 'price is in reais');
select is((select count(*)::integer from public.store_cash_day_products where cash_day_id = current_setting('test.quick_day')::uuid), 1, 'cash selection includes the product');
select is((select status from public.store_cash_days where id = current_setting('test.quick_day')::uuid), 'preparing', 'quick entry does not start sales');
select lives_ok(
  $$select public.add_quick_store_product(current_setting('test.quick_day')::uuid, '81000000-0000-0000-0000-000000000003', 'Pão grande', 10, 1000)$$,
  'retry reuses the same key'
);
select is((select count(*)::integer from public.inventory_batches where product_id = '81000000-0000-0000-0000-000000000003'), 1, 'retry does not duplicate stock');
select * from finish();
rollback;
