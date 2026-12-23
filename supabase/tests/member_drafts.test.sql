begin;
select plan(4);
select ok((select relrowsecurity from pg_class where oid = 'public.member_drafts'::regclass), 'RLS ativo');
select ok(not has_table_privilege('authenticated', 'public.member_drafts', 'select'), 'membro não lê rascunhos');
select ok(not has_table_privilege('anon', 'public.member_drafts', 'select, insert, update, delete'), 'visitante não acessa rascunhos');
select ok(has_table_privilege('service_role', 'public.member_drafts', 'insert'), 'servidor grava rascunhos');
select * from finish();
rollback;
