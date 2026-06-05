-- JONATAN CREATIVE PROMPT LAB PRO
-- Cole este arquivo no Supabase SQL Editor e clique em Run.

create extension if not exists "uuid-ossp";

-- PERFIS / ACESSO
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  email text,
  full_name text,
  role text not null default 'member' check (role in ('admin', 'member')),
  access_status text not null default 'pending' check (access_status in ('pending', 'approved', 'blocked')),
  plan text not null default 'lab'
);

-- PROMPTS
create table if not exists public.prompts (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  code text unique not null,
  title text not null,
  category text,
  category_slug text,
  style text,
  style_slug text,
  objective text,
  impact_level text,
  composition text,
  format text,
  short_copy text,
  prompt_full text not null,
  prompt_short text,
  negative_prompt text,
  variant_dark text,
  variant_clean text,
  variant_surreal text,
  fix_1 text,
  fix_2 text,
  fix_3 text,
  is_premium boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published', 'archived'))
);

-- FAVORITOS
create table if not exists public.prompt_favorites (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt_id uuid not null references public.prompts(id) on delete cascade,
  unique(user_id, prompt_id)
);

-- LOG DE USO
create table if not exists public.prompt_usage_logs (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete set null,
  prompt_id uuid references public.prompts(id) on delete set null,
  action text not null default 'copy'
);

-- Função helper: usuário aprovado
create or replace function public.is_approved_user()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
    and access_status = 'approved'
  );
$$;

-- Função helper: admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
    and role = 'admin'
    and access_status = 'approved'
  );
$$;

-- Trigger para criar perfil pendente ao cadastrar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, access_status)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'member',
    'pending'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.prompts enable row level security;
alter table public.prompt_favorites enable row level security;
alter table public.prompt_usage_logs enable row level security;

-- Limpar políticas
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
drop policy if exists "profiles_update_admin" on public.profiles;
drop policy if exists "prompts_select_approved" on public.prompts;
drop policy if exists "prompts_write_admin" on public.prompts;
drop policy if exists "favorites_owner" on public.prompt_favorites;
drop policy if exists "logs_insert_approved" on public.prompt_usage_logs;
drop policy if exists "logs_select_admin" on public.prompt_usage_logs;

-- Perfis: usuário vê o próprio perfil; admin vê todos.
create policy "profiles_select_own_or_admin"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin());

-- Só admin altera perfis/aprova usuários.
create policy "profiles_update_admin"
on public.profiles
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Prompts: só usuários aprovados podem ler.
create policy "prompts_select_approved"
on public.prompts
for select
to authenticated
using (public.is_approved_user() and status = 'published');

-- Prompts: só admin cria/edita/deleta.
create policy "prompts_write_admin"
on public.prompts
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Favoritos: usuário só manipula o próprio.
create policy "favorites_owner"
on public.prompt_favorites
for all
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Logs: aprovado pode inserir; admin vê.
create policy "logs_insert_approved"
on public.prompt_usage_logs
for insert
to authenticated
with check (public.is_approved_user());

create policy "logs_select_admin"
on public.prompt_usage_logs
for select
to authenticated
using (public.is_admin());

-- Índices
create index if not exists idx_prompts_category on public.prompts(category);
create index if not exists idx_prompts_style on public.prompts(style);
create index if not exists idx_prompts_level on public.prompts(impact_level);
create index if not exists idx_profiles_status on public.profiles(access_status);

-- IMPORTANTE:
-- Depois de criar seu primeiro usuário no Authentication,
-- rode este comando trocando pelo e-mail:
--
-- update public.profiles
-- set role = 'admin', access_status = 'approved'
-- where email = 'SEU_EMAIL_AQUI';
