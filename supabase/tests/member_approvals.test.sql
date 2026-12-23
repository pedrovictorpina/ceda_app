begin;
select plan(9);

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at) values
  ('95000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'manager@approval.test', '', now(), '{"roles":["administrator"]}', '{}', now(), now()),
  ('95000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'self@approval.test', '', now(), '{}', '{}', now(), now());
insert into public.profiles (id, full_name, email) values
  ('95000000-0000-0000-0000-000000000001', 'Manager Approval', 'manager@approval.test'),
  ('95000000-0000-0000-0000-000000000002', 'Self Registered', 'self@approval.test');

select results_eq($$select user_id, status::text from public.member_approvals where user_id::text like '95000000%'$$, $$values ('95000000-0000-0000-0000-000000000002'::uuid, 'pending')$$, 'only the self registration waits for approval');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"95000000-0000-0000-0000-000000000002","role":"authenticated"}', true);
select set_config('request.path', '/events', true);
select throws_ok($$select public.require_member_approval()$$, '42501', 'registration_pending', 'pending accounts are blocked');
select set_config('request.path', '/profiles', true);
select lives_ok($$select public.require_member_approval()$$, 'pending accounts reach their own profile');
delete from public.member_approvals where user_id = '95000000-0000-0000-0000-000000000002';
select ok(not public.current_user_is_approved(), 'pending accounts cannot approve themselves');

select set_config('request.jwt.claims', '{"sub":"95000000-0000-0000-0000-000000000001","role":"authenticated","app_metadata":{"roles":["administrator"]}}', true);
select ok(public.current_user_is_approved(), 'accounts created by the management are approved');
update public.member_approvals set status = 'rejected' where user_id = '95000000-0000-0000-0000-000000000002';
select is((select status::text from public.member_approvals where user_id = '95000000-0000-0000-0000-000000000002'), 'rejected', 'managers can reject');
delete from public.member_approvals where user_id = '95000000-0000-0000-0000-000000000002';
select is((select count(*)::int from public.member_approvals where user_id = '95000000-0000-0000-0000-000000000002'), 0, 'managers can approve');

select set_config('request.jwt.claims', '{"sub":"95000000-0000-0000-0000-000000000002","role":"authenticated"}', true);
select set_config('request.path', '/events', true);
select lives_ok($$select public.require_member_approval()$$, 'approved accounts use the app');

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select lives_ok($$select public.require_member_approval()$$, 'visitors keep the public pages');

select * from finish();
rollback;
