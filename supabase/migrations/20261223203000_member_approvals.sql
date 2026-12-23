-- Quem se cadastra sozinho só usa o app depois da aprovação da gestão.
-- Contas com papéis em app_metadata foram criadas pela administração e já entram liberadas.
create table public.member_approvals (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  status public.membership_status not null default 'pending' check (status in ('pending', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.member_approvals enable row level security;
revoke all on public.member_approvals from anon, authenticated;
grant select, delete, update (status) on public.member_approvals to authenticated;
create policy member_approvals_manager on public.member_approvals for all to authenticated
  using ((select public.current_user_is_manager())) with check ((select public.current_user_is_manager()));

create function private.require_registration_approval()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from auth.users where id = new.id and raw_app_meta_data ? 'roles') then
    return new;
  end if;
  insert into public.member_approvals (user_id) values (new.id);
  insert into public.notifications (user_id, title, body, deep_link)
  select distinct manager.id, 'Novo cadastro para aprovar', new.full_name, '/admin/pessoas'
  from public.profiles manager
  join public.user_system_roles granted on granted.user_id = manager.id
  where granted.role in ('administrator', 'pastor') and manager.notifications_enabled;
  return new;
end;
$$;
revoke all on function private.require_registration_approval() from public, anon, authenticated;

create trigger profiles_require_approval
after insert on public.profiles
for each row execute function private.require_registration_approval();

create function public.current_user_is_approved()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid())
    and not exists (select 1 from public.member_approvals where user_id = auth.uid())
$$;
revoke all on function public.current_user_is_approved() from public, anon;
grant execute on function public.current_user_is_approved() to authenticated;

-- Executada pela API antes de cada consulta ou RPC; só o próprio perfil fica acessível enquanto espera.
create function public.require_member_approval()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.role() = 'authenticated'
    and coalesce(current_setting('request.path', true), '') <> '/profiles'
    and not public.current_user_is_approved() then
    raise exception 'registration_pending' using errcode = '42501';
  end if;
end;
$$;
revoke all on function public.require_member_approval() from public;
grant execute on function public.require_member_approval() to anon, authenticated, service_role;

alter role authenticator set pgrst.db_pre_request = 'public.require_member_approval';
notify pgrst, 'reload config';

-- Storage e Realtime não passam pela função acima.
create policy member_approval_required on storage.objects as restrictive for all to authenticated
  using ((select public.current_user_is_approved())) with check ((select public.current_user_is_approved()));
create policy member_approval_required on public.daily_messages as restrictive for select to authenticated
  using ((select public.current_user_is_approved()));
create policy member_approval_required on public.events as restrictive for select to authenticated
  using ((select public.current_user_is_approved()));

-- O servidor cria membros e altera papéis com a chave administrativa.
grant select, insert, update, delete on public.profiles, public.user_system_roles to service_role;
