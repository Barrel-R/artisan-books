-- ============================================================================
-- Gatinha Arteira — Seed inicial com livros, categorias e fotos reais
-- Execute no SQL Editor do Supabase após rodar o supabase/schema.sql.
-- É idempotente: pode ser executado mais de uma vez sem duplicar livros.
-- ============================================================================

alter table public.books add column if not exists is_available boolean not null default true;
alter table public.books add column if not exists stock_quantity integer not null default 5;

-- 1. Garantir colunas recentes e permissões de leitura para a vitrine (anon)
alter table public.site_settings add column if not exists hero_badge text default 'Feito à mão com velcro e muito carinho';
alter table public.site_settings add column if not exists hero_title text default 'Livros interativos para colar, descolar e imaginar';
alter table public.site_settings add column if not exists hero_image_url text;
alter table public.site_settings add column if not exists about_image_url text;
alter table public.site_settings add column if not exists why_title text default 'Por que livros interativos?';
alter table public.site_settings add column if not exists why_text text default 'Nosso objetivo é incentivar nas crianças o desenvolvimento da coordenação motora e da imaginação por meio da interação com os livros, deixando que elas brinquem e customizem tudo do jeitinho que imaginarem. Assim, elas passam menos tempo nas telas e desenvolvem mais foco e criatividade.';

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
create policy "Leitura pública de templates" on public.book_templates for select using (true);
drop policy if exists "Admin gerencia templates" on public.book_templates;
create policy "Admin gerencia templates" on public.book_templates for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

grant usage on schema public to anon, authenticated;
grant select on public.categories, public.books, public.book_categories, public.book_media, public.site_settings, public.book_templates to anon;
grant all on public.categories, public.books, public.book_categories, public.book_media, public.site_settings, public.book_templates to authenticated;

-- 2. Atualizar configurações da loja com o Instagram @gatinha_arteira e imagens reais
insert into public.site_settings (
  id,
  site_name,
  tagline,
  hero_badge,
  hero_title,
  hero_image_url,
  about_title,
  about_text,
  about_image_url,
  why_title,
  why_text,
  whatsapp_number,
  instagram_handle,
  default_order_message,
  custom_order_message
)
values (
  1,
  'Gatinha Arteira',
  'Livros interativos feitos à mão, com peças de velcro que a criança move pelas páginas do jeitinho dela. Cada um pode ser personalizado sob encomenda.',
  'Feito à mão com velcro e muito carinho',
  'Livros interativos para colar, descolar e imaginar',
  '/images/catalog/barbie/capa.jpg',
  'Sobre a Gatinha Arteira',
  E'Os livros interativos da Gatinha Arteira não são só para brincar — são uma coleção mágica para brincar, aprender e soltar a criatividade.\n\nCada livro é montado artesanalmente com peças removíveis em velcro, cenários encantadores e acabamento resistente para acompanhar as crianças em casa, em passeios e viagens, longe das telas.',
  '/images/catalog/feira-stand.webp',
  'Por que livros interativos?',
  'Nosso objetivo é incentivar nas crianças o desenvolvimento da coordenação motora e da imaginação por meio da interação com os livros, deixando que elas brinquem e customizem tudo do jeitinho que imaginarem. Assim, elas passam menos tempo nas telas e desenvolvem mais foco e criatividade.',
  '5575981885152',
  'gatinha_arteira',
  'Olá! Gostaria de encomendar um livro interativo da Gatinha Arteira.',
  'Olá! Gostaria de pedir uma customização para um livro da Gatinha Arteira.'
)
on conflict (id) do update set
  whatsapp_number = excluded.whatsapp_number,
  instagram_handle = excluded.instagram_handle,
  why_title = excluded.why_title,
  why_text = excluded.why_text,
  hero_image_url = coalesce(public.site_settings.hero_image_url, excluded.hero_image_url),
  about_image_url = coalesce(public.site_settings.about_image_url, excluded.about_image_url),
  updated_at = now();

-- 3. Categorias
insert into public.categories (name, slug) values
  ('Sonic', 'sonic'),
  ('Barbie', 'barbie'),
  ('K-Pop', 'k-pop'),
  ('Paper Duck', 'paper-duck'),
  ('Princesas', 'princesas'),
  ('Super-Heróis', 'super-herois'),
  ('Bonecas', 'bonecas'),
  ('Patrulha Canina', 'patrulha-canina'),
  ('Sanrio', 'sanrio'),
  ('Toca Life', 'toca-life')
on conflict (slug) do update set name = excluded.name;

-- 4. Livros reais do catálogo @gatinha_arteira
insert into public.books (
  title, slug, short_description, long_description, price, age_range, gender,
  page_count, materials, dimensions, manufacturing_time, card_color, featured, cover_url, cover_alt
) values
  (
    'Sonic — Livro Interativo',
    'sonic-livro-interativo',
    'Páginas cheias de personagens do Sonic para colar e montar do seu jeitinho: quarto do Sonic, quarto da Amy, oficina do Eggman e garagem do Shadow.',
    'Um livrinho interativo cheio de ação para os fãs do Sonic! Traz cenários exclusivos como o quarto do Sonic, o quarto da Amy, a oficina do Eggman e a garagem do Shadow, com personagens e acessórios destacáveis para inventar novas aventuras a cada brincadeira.',
    75.00, '4-9 anos', 'Unissex', 8,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm', '5 a 7 dias úteis', 'blue-100', true,
    '/images/catalog/sonic/capa.jpg', 'Capa do Livro Interativo Sonic da Gatinha Arteira'
  ),
  (
    'Barbie — Livro Interativo',
    'barbie-livro-interativo',
    'Cenários encantadores de moda, quarto, passeio e looks completos com roupinhas e acessórios para trocar quantas vezes quiser.',
    'Um livro super colorido no universo Barbie! Com bonecas, guarda-roupa completo, sapatinhos, bolsas e cenários interativos que permitem combinar looks diferentes e criar histórias incríveis longe das telas.',
    79.90, '3-8 anos', 'Feminino', 10,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm', '5 a 7 dias úteis', 'pink-100', true,
    '/images/catalog/barbie/capa.jpg', 'Capa do Livro Interativo Barbie'
  ),
  (
    'Guerreiras K-Pop — Rumi',
    'guerreiras-k-pop-rumi',
    'Looks estilosos, salão de beleza, microfones e cenários de palco da Rumi para criar shows e produções musicais.',
    'Inspirado no universo K-Pop e na personagem Rumi, este livro traz camarim, salão de beleza, figurinos de show e acessórios brilhantes para colar, descolar e criar histórias musicais cheias de atitude.',
    79.90, '5-10 anos', 'Feminino', 10,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm', '5 a 7 dias úteis', 'purple-100', true,
    '/images/catalog/kpop-rumi/capa.jpg', 'Capa do livro Guerreiras K-Pop Rumi'
  ),
  (
    'Paper Duck — Quartinho e Roupinhas',
    'paper-duck-e-amigos',
    'O super fofo Paper Duck com roupinhas, cabelinhos, tiaras mágicas e cenários completos de quartinho e brinquedos.',
    'Um dos queridinhos das crianças! O Paper Duck chega acompanhado de roupinhas fofas, acessórios e um quartinho inteiro interativo para vestir, cuidar e inventar histórias todos os dias.',
    75.00, '3-8 anos', 'Unissex', 8,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm', '5 a 7 dias úteis', 'amber-100', true,
    '/images/catalog/paper-duck/capa.jpg', 'Capa do livro Paper Duck e Rumi'
  ),
  (
    'Era Uma Vez... Princesas',
    'era-uma-vez-princesas',
    'Conto de fadas interativo com princesas, príncipe, vestidos de gala e cenários de castelo para sonhar e brincar.',
    'Um livro encantado de contos de fadas! Com personagens de princesas e príncipe, vestidos intercambiáveis e cenários mágicos para estimular a imaginação e a criação de histórias clássicas.',
    79.90, '3-7 anos', 'Feminino', 8,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm', '5 a 7 dias úteis', 'pink-200', false,
    '/images/catalog/princesas/capa.jpg', 'Capa do livro Era Uma Vez Princesas'
  ),
  (
    'Super Boy — Heróis em Ação',
    'super-boy-herois',
    'Aventuras com Homem-Aranha, Batman e Homem de Ferro com trajes, bases secretas e acessórios destacáveis.',
    'Perfeito para pequenos fãs de super-heróis! Traz personagens inspirados em Homem-Aranha, Batman e Homem de Ferro, com uniformes, veículos e cenários de missão para salvar o dia.',
    79.90, '4-9 anos', 'Masculino', 10,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm', '5 a 7 dias úteis', 'blue-200', false,
    '/images/catalog/super-boy/capa.jpg', 'Capa do livro Super Boy Heróis'
  ),
  (
    'Super Girl — Camarim e Parque Aquático',
    'super-girl-palco-e-diversao',
    'Bonequinha estilosa com maquiagem, microfone de estrela pop e cenário divertido de parque aquático.',
    'Combina o charme do camarim e show musical com a diversão de um parque aquático! Cheio de peças móveis de roupas, acessórios de maquiagem e brinquedos para criar dias inesquecíveis.',
    75.00, '4-8 anos', 'Feminino', 8,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm', '5 a 7 dias úteis', 'pink-100', false,
    '/images/catalog/super-girl/capa.jpg', 'Capa do livro Super Girl'
  ),
  (
    'Patrulha Canina — Missão Resgate',
    'patrulha-canina-resgate',
    'Skye, Marshall, Chase, Rubble e seus veículos de resgate prontos para missões divertidas em cada página.',
    'Os filhotes mais amados em um livro interativo cheio de veículos — helicóptero, caminhão de bombeiro, caminhão de reciclagem e muito mais — para a criança montar missões de resgate.',
    75.00, '3-7 anos', 'Unissex', 8,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm', '5 a 7 dias úteis', 'blue-100', false,
    '/images/catalog/patrulha-canina/capa.jpg', 'Capa do livro Patrulha Canina'
  ),
  (
    'Meus Amigos — Universo Sanrio',
    'meus-amigos-sanrio',
    'Hello Kitty, Kuromi, Cinnamoroll, Keroppi, Pompompurin e Chococat reunidos em um livro super fofo.',
    'Para quem ama o estilo kawaii! Reúne Hello Kitty e toda a turma Sanrio em cenários pastel encantadores com comidinhas, roupinhas e acessórios para brincar em qualquer lugar.',
    79.90, '4-9 anos', 'Unissex', 10,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm', '5 a 7 dias úteis', 'purple-100', false,
    '/images/catalog/sanrio/capa.jpg', 'Capa do livro Meus Amigos Sanrio'
  ),
  (
    'Toca Life — Casinha e Rotina',
    'toca-life-casinha-e-historias',
    'Livro em formato maleta com alça, família, bebê, quartinhos e peças de rotina para brincar de casinha onde for.',
    'Inspirado em Toca Life World, este livro possui formato prático com alça para levar em passeios, trazendo cenários de casa, família, cuidados com o bebê e objetos do dia a dia.',
    85.00, '3-8 anos', 'Unissex', 10,
    'Papel fotográfico plastificado, encadernação em espiral, alça e pontos de velcro',
    '20 x 22 cm', '5 a 7 dias úteis', 'amber-100', false,
    '/images/catalog/toca-life/capa.jpg', 'Capa do livro Toca Life maleta'
  )
on conflict (slug) do update set
  title = excluded.title,
  short_description = excluded.short_description,
  long_description = excluded.long_description,
  price = excluded.price,
  age_range = excluded.age_range,
  page_count = excluded.page_count,
  materials = excluded.materials,
  dimensions = excluded.dimensions,
  manufacturing_time = excluded.manufacturing_time,
  card_color = excluded.card_color,
  featured = excluded.featured,
  cover_url = excluded.cover_url,
  cover_alt = excluded.cover_alt;

-- 5. Associar livros às categorias
insert into public.book_categories (book_id, category_id)
select b.id, c.id
from (values
  ('sonic-livro-interativo', 'sonic'),
  ('barbie-livro-interativo', 'barbie'),
  ('barbie-livro-interativo', 'bonecas'),
  ('guerreiras-k-pop-rumi', 'k-pop'),
  ('guerreiras-k-pop-rumi', 'bonecas'),
  ('paper-duck-e-amigos', 'paper-duck'),
  ('paper-duck-e-amigos', 'bonecas'),
  ('era-uma-vez-princesas', 'princesas'),
  ('era-uma-vez-princesas', 'bonecas'),
  ('super-boy-herois', 'super-herois'),
  ('super-girl-palco-e-diversao', 'super-herois'),
  ('super-girl-palco-e-diversao', 'bonecas'),
  ('patrulha-canina-resgate', 'patrulha-canina'),
  ('meus-amigos-sanrio', 'sanrio'),
  ('toca-life-casinha-e-historias', 'toca-life'),
  ('toca-life-casinha-e-historias', 'bonecas')
) as rel(book_slug, cat_slug)
join public.books b on b.slug = rel.book_slug
join public.categories c on c.slug = rel.cat_slug
on conflict (book_id, category_id) do nothing;

-- 6. Galerias de fotos de cada livro (limpa e recria apenas para os livros semeados)
delete from public.book_media
where book_id in (
  select id from public.books where slug in (
    'barbie-livro-interativo',
    'guerreiras-k-pop-rumi',
    'paper-duck-e-amigos',
    'era-uma-vez-princesas',
    'super-boy-herois',
    'super-girl-palco-e-diversao',
    'patrulha-canina-resgate',
    'toca-life-casinha-e-historias'
  )
);

insert into public.book_media (book_id, type, url, caption, sort_order)
select b.id, 'image', m.url, m.caption, m.sort_order
from (values
  ('barbie-livro-interativo', '/images/catalog/barbie/foto-1.jpg', 'Página interna do livro Barbie', 0),
  ('barbie-livro-interativo', '/images/catalog/barbie/foto-2.jpg', 'Cenários e roupinhas Barbie', 1),
  ('barbie-livro-interativo', '/images/catalog/barbie/foto-3.jpg', 'Acessórios destacáveis Barbie', 2),
  ('barbie-livro-interativo', '/images/catalog/barbie/foto-4.jpg', 'Detalhes do acabamento em espiral', 3),
  ('guerreiras-k-pop-rumi', '/images/catalog/kpop-rumi/foto-1.jpg', 'Cenário e figurinos K-Pop', 0),
  ('guerreiras-k-pop-rumi', '/images/catalog/kpop-rumi/foto-2.jpg', 'Camarim e palco Rumi', 1),
  ('guerreiras-k-pop-rumi', '/images/catalog/kpop-rumi/foto-3.jpg', 'Peças e acessórios K-Pop', 2),
  ('guerreiras-k-pop-rumi', '/images/catalog/kpop-rumi/foto-4.jpg', 'Versão Salão de Beleza K-Pop', 3),
  ('paper-duck-e-amigos', '/images/catalog/paper-duck/foto-1.jpg', 'Quartinho Paper Duck', 0),
  ('paper-duck-e-amigos', '/images/catalog/paper-duck/foto-2.jpg', 'Roupinhas e acessórios Paper Duck', 1),
  ('paper-duck-e-amigos', '/images/catalog/paper-duck/foto-3.jpg', 'Detalhes interativos Paper Duck', 2),
  ('paper-duck-e-amigos', '/images/catalog/paper-duck/foto-4.jpg', 'Páginas completas Paper Duck', 3),
  ('era-uma-vez-princesas', '/images/catalog/princesas/foto-1.jpg', 'Cenário do castelo', 0),
  ('era-uma-vez-princesas', '/images/catalog/princesas/foto-2.jpg', 'Vestidos e personagens', 1),
  ('era-uma-vez-princesas', '/images/catalog/princesas/foto-3.jpg', 'Detalhes Era Uma Vez', 2),
  ('super-boy-herois', '/images/catalog/super-boy/foto-1.jpg', 'Cenário Super-Heróis 1', 0),
  ('super-boy-herois', '/images/catalog/super-boy/foto-2.jpg', 'Cenário Super-Heróis 2', 1),
  ('super-boy-herois', '/images/catalog/super-boy/foto-3.jpg', 'Cenário Super-Heróis 3', 2),
  ('super-boy-herois', '/images/catalog/super-boy/foto-4.jpg', 'Cenário Super-Heróis 4', 3),
  ('super-girl-palco-e-diversao', '/images/catalog/super-girl/foto-1.jpg', 'Camarim e microfone Super Girl', 0),
  ('super-girl-palco-e-diversao', '/images/catalog/super-girl/foto-2.jpg', 'Parque aquático Super Girl', 1),
  ('patrulha-canina-resgate', '/images/catalog/patrulha-canina/foto-1.jpg', 'Veículos e filhotes da Patrulha Canina', 0),
  ('toca-life-casinha-e-historias', '/images/catalog/toca-life/foto-1.jpg', 'Cenário família Toca Life', 0),
  ('toca-life-casinha-e-historias', '/images/catalog/toca-life/foto-2.jpg', 'Cenário casinha Toca Life', 1)
) as m(book_slug, url, caption, sort_order)
join public.books b on b.slug = m.book_slug;

-- 7. Templates iniciais para cadastro em lote
insert into public.book_templates (
  name, price, age_range, page_count, materials, dimensions, manufacturing_time, card_color, featured, short_description_template, long_description_template
)
select * from (values
  (
    'Livro Espiral 8 páginas',
    75.00,
    '3-8 anos',
    8,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm',
    '5 a 7 dias úteis',
    'blue-100',
    false,
    'Livro interativo com peças destacáveis em velcro para colar, brincar e inventar histórias.',
    'Livro artesanal montado à mão com papel fotográfico plastificado, encadernação em espiral resistente e peças com pontos de velcro para estimular a criatividade longe das telas.'
  ),
  (
    'Livro Espiral 10 páginas',
    79.90,
    '4-9 anos',
    10,
    'Papel fotográfico plastificado, encadernação em espiral e pontos de velcro',
    '20 x 20 cm',
    '5 a 7 dias úteis',
    'pink-100',
    true,
    'Edição ampliada com 10 páginas repletas de cenários, roupinhas e personagens interativos.',
    'Edição especial com 10 páginas interativas, diversos cenários e personagens destacáveis em velcro para proporcionar horas de brincadeira criativa.'
  )
) as t(name, price, age_range, page_count, materials, dimensions, manufacturing_time, card_color, featured, short_description_template, long_description_template)
where not exists (select 1 from public.book_templates);
