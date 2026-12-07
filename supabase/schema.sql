-- ============================================================================
-- Gatinha Arteira — Schema SQL para Supabase (Postgres + Storage + RLS)
-- Cole e execute este script inteiro no SQL Editor do seu projeto Supabase.
-- ============================================================================

-- Extensão para geração de UUIDs
create extension if not exists "pgcrypto";

-- 1. Categorias
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- 2. Livros
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  short_description text not null,
  long_description text,
  price numeric(10, 2) not null default 0,
  age_range text not null default 'Livre',
  gender text default 'Unissex',
  page_count integer not null default 0,
  materials text,
  dimensions text,
  manufacturing_time text,
  card_color text not null default 'blue-100',
  featured boolean not null default false,
  is_available boolean not null default true,
  stock_quantity integer not null default 5,
  cover_url text,
  cover_alt text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Migração idempotente caso a tabela books já exista
alter table public.books add column if not exists is_available boolean not null default true;
alter table public.books add column if not exists stock_quantity integer not null default 5;

-- 3. Relação N:N entre livros e categorias
create table if not exists public.book_categories (
  book_id uuid not null references public.books(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (book_id, category_id)
);

-- 4. Galeria de fotos e vídeos de cada livro
create table if not exists public.book_media (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  type text not null check (type in ('image', 'video')),
  url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Configurações do site (linha única id = 1)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  site_name text not null default 'Gatinha Arteira',
  tagline text not null default 'Livros interativos feitos à mão, com peças de velcro que a criança move pelas páginas do jeitinho dela. Cada um pode ser personalizado sob encomenda.',
  hero_badge text not null default 'Feito à mão em feltro e velcro',
  hero_title text not null default 'Livros de feltro para colar, descolar e imaginar',
  hero_image_url text,
  about_title text not null default 'Sobre a Gatinha Arteira',
  about_text text not null default 'Cada livro na nossa coleção é feito à mão com amor e carinho. Usamos materiais de alta qualidade para criar experiências únicas e táteis para crianças, incentivando a imaginação e a criatividade todos os dias.',
  about_image_url text,
  why_title text not null default 'Por que livros interativos?',
  why_text text not null default 'Nosso objetivo é incentivar nas crianças o desenvolvimento da coordenação motora e da imaginação por meio da interação com os livros, deixando que elas brinquem e customizem tudo do jeitinho que imaginarem. Assim, elas passam menos tempo nas telas e desenvolvem mais foco e criatividade.',
  whatsapp_number text not null default '5575981885152',
  instagram_handle text not null default 'gatinha_arteira',
  default_order_message text not null default 'Olá! Gostaria de encomendar um livro artesanal da Gatinha Arteira.',
  custom_order_message text not null default 'Olá! Gostaria de pedir uma customização para um livro da Gatinha Arteira.',
  updated_at timestamptz not null default now()
);

-- Migração idempotente caso a tabela já tenha sido criada anteriormente
alter table public.site_settings add column if not exists hero_badge text default 'Feito à mão em feltro e velcro';
alter table public.site_settings add column if not exists hero_title text default 'Livros de feltro para colar, descolar e imaginar';
alter table public.site_settings add column if not exists hero_image_url text;
alter table public.site_settings add column if not exists about_image_url text;
alter table public.site_settings add column if not exists why_title text default 'Por que livros interativos?';
alter table public.site_settings add column if not exists why_text text default 'Nosso objetivo é incentivar nas crianças o desenvolvimento da coordenação motora e da imaginação por meio da interação com os livros, deixando que elas brinquem e customizem tudo do jeitinho que imaginarem. Assim, elas passam menos tempo nas telas e desenvolvem mais foco e criatividade.';

insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

-- ============================================================================
-- Row Level Security (RLS): leitura pública e escrita apenas para admins logados
-- ============================================================================
alter table public.categories enable row level security;
alter table public.books enable row level security;
alter table public.book_categories enable row level security;
alter table public.book_media enable row level security;
alter table public.site_settings enable row level security;

-- Leitura pública
drop policy if exists "Leitura pública de categorias" on public.categories;
create policy "Leitura pública de categorias"
  on public.categories for select
  using (true);

drop policy if exists "Leitura pública de livros" on public.books;
create policy "Leitura pública de livros"
  on public.books for select
  using (true);

drop policy if exists "Leitura pública de book_categories" on public.book_categories;
create policy "Leitura pública de book_categories"
  on public.book_categories for select
  using (true);

drop policy if exists "Leitura pública de mídias" on public.book_media;
create policy "Leitura pública de mídias"
  on public.book_media for select
  using (true);

drop policy if exists "Leitura pública de configurações" on public.site_settings;
create policy "Leitura pública de configurações"
  on public.site_settings for select
  using (true);

-- Escrita apenas para usuários autenticados
drop policy if exists "Admin gerencia categorias" on public.categories;
create policy "Admin gerencia categorias"
  on public.categories for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin gerencia livros" on public.books;
create policy "Admin gerencia livros"
  on public.books for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin gerencia book_categories" on public.book_categories;
create policy "Admin gerencia book_categories"
  on public.book_categories for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin gerencia mídias" on public.book_media;
create policy "Admin gerencia mídias"
  on public.book_media for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin atualiza configurações" on public.site_settings;
create policy "Admin atualiza configurações"
  on public.site_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 6. Templates para cadastro em lote no painel administrativo
create table if not exists public.book_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(10, 2) not null default 75.00,
  age_range text not null default '3-8 anos',
  page_count integer not null default 8,
  materials text,
  dimensions text,
  manufacturing_time text,
  card_color text not null default 'blue-100',
  featured boolean not null default false,
  short_description_template text,
  long_description_template text,
  category_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.book_templates enable row level security;

drop policy if exists "Leitura pública de templates" on public.book_templates;
create policy "Leitura pública de templates"
  on public.book_templates for select
  using (true);

drop policy if exists "Admin gerencia templates" on public.book_templates;
create policy "Admin gerencia templates"
  on public.book_templates for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ============================================================================
-- Storage: bucket público para fotos de capa, galeria e vídeos
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('books-media', 'books-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Leitura pública de arquivos books-media" on storage.objects;
create policy "Leitura pública de arquivos books-media"
  on storage.objects for select
  using (bucket_id = 'books-media');

drop policy if exists "Admin envia arquivos books-media" on storage.objects;
create policy "Admin envia arquivos books-media"
  on storage.objects for insert
  with check (bucket_id = 'books-media' and auth.role() = 'authenticated');

drop policy if exists "Admin atualiza arquivos books-media" on storage.objects;
create policy "Admin atualiza arquivos books-media"
  on storage.objects for update
  using (bucket_id = 'books-media' and auth.role() = 'authenticated');

drop policy if exists "Admin remove arquivos books-media" on storage.objects;
create policy "Admin remove arquivos books-media"
  on storage.objects for delete
  using (bucket_id = 'books-media' and auth.role() = 'authenticated');

-- ============================================================================
-- Permissões explícitas de acesso para anon (leitura) e authenticated (CRUD)
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.books, public.book_categories, public.book_media, public.site_settings, public.book_templates to anon;
grant all on public.categories, public.books, public.book_categories, public.book_media, public.site_settings, public.book_templates to authenticated;
