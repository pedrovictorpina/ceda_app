-- Cadastro iniciado por outra pessoa e concluído pelo link pessoal (7 dias, uso único).
-- Só o servidor acessa; o token do link é guardado apenas como hash.
create table public.member_drafts (
  token_hash text primary key,
  created_by uuid not null references public.profiles(id) on delete cascade,
  approved boolean not null default false,
  full_name text not null,
  email text,
  phone text,
  birth_date date,
  claimed_at timestamptz,
  expires_at timestamptz not null default now() + interval '7 days'
);
create index member_drafts_created_by_idx on public.member_drafts (created_by);

alter table public.member_drafts enable row level security;
revoke all on public.member_drafts from anon, authenticated;
grant select, insert, update, delete on public.member_drafts to service_role;
grant select on public.member_approvals to service_role;
notify pgrst, 'reload schema';
