-- Execute uma vez no SQL Editor do seu projeto Supabase.
-- Cada conta autenticada possui sua própria base; a mesma conta em vários dispositivos compartilha os dados.
begin;
create table if not exists public.gestao_data (
  owner uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision >= 1),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.gestao_data enable row level security;
revoke all on table public.gestao_data from public, anon, authenticated;
grant select, insert, update on table public.gestao_data to authenticated;
drop policy if exists gestao_select on public.gestao_data;
create policy gestao_select on public.gestao_data for select to authenticated using ((select auth.uid()) = owner);
drop policy if exists gestao_insert on public.gestao_data;
create policy gestao_insert on public.gestao_data for insert to authenticated with check ((select auth.uid()) = owner and revision = 1);
drop policy if exists gestao_update on public.gestao_data;
create policy gestao_update on public.gestao_data for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create or replace function public.gestao_check_revision() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.owner <> old.owner or new.revision <> old.revision + 1 then
    raise exception 'Revisão inválida ou proprietário alterado';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists gestao_check_revision on public.gestao_data;
create trigger gestao_check_revision before update on public.gestao_data for each row execute function public.gestao_check_revision();
commit;
