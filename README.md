# Gatinha Arteira — Catálogo de Livros Infantis Artesanais

Catálogo dinâmico construído com **Astro (SSR)**, **Tailwind CSS v4** e **Supabase** (Postgres + Auth + Storage), com painel administrativo próprio em `/admin`, visual acolhedor e encomendas diretas pelo WhatsApp.

> **Código anterior (Laravel 12 + Inertia + Vue):** preservado intacto na branch `legacy/laravel`.

---

## Estrutura do Projeto

- `src/pages/index.astro` e `src/pages/livro/[slug].astro` — Vitrine pública e página de detalhes de cada livro
- `src/pages/admin/` — Painel administrativo próprio (em português, pensado para usuários não técnicos):
  - `/admin/login` — Login com e-mail e senha
  - `/admin` — Lista visual dos livros com criação, edição e exclusão
  - `/admin/livros/novo` e `/admin/livros/[id]` — Cadastro e edição de livros, capa, galeria de fotos e vídeos
  - `/admin/categorias` — Gerenciamento simples de categorias
  - `/admin/configuracoes` — Edição de nome da marca, textos, WhatsApp e Instagram
- `supabase/schema.sql` — Script SQL completo (tabelas, bucket de mídia `books-media` e regras de segurança RLS)

---

## Como Configurar o Supabase (Plano Gratuito)

1. Crie uma conta gratuita em [supabase.com](https://supabase.com/) e crie um novo projeto.
2. No menu lateral do Supabase, abra **SQL Editor → New query**, cole todo o conteúdo do arquivo `supabase/schema.sql` e clique em **Run**.
3. Crie o usuário administrador que vai acessar o painel `/admin`:
   - Vá em **Authentication → Users → Add user → Create new user**
   - Informe o e-mail e a senha desejados (deixe **Auto Confirm User** marcado).
4. Pegue as credenciais em **Project Settings → API**:
   - **Project URL** (`PUBLIC_SUPABASE_URL`)
   - **anon / public key** (`PUBLIC_SUPABASE_ANON_KEY`)
5. Na raiz do projeto, crie o arquivo `.env`:
   ```bash
   cp .env.example .env
   ```
   E preencha:
   ```env
   PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
   PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon_publica
   ```

---

## Rodando Localmente

```bash
npm install
npm run dev
```

- **Vitrine:** `http://localhost:4321`
- **Painel Administrativo:** `http://localhost:4321/admin`

*(Enquanto `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY` não estiverem no `.env`, a vitrine exibe livros de exemplo automaticamente.)*

---

## Deploy

O projeto usa `@astrojs/vercel` com renderização no servidor. Defina `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY` nas variáveis de ambiente do projeto Vercel.

- O otimizador da Vercel serve imagens responsivas em WebP a partir de `/images/` e do bucket público `books-media` no Supabase configurado. As capas da vitrine carregam sob demanda.
- As páginas `/`, `/livro/[slug]` e `/sobre` ficam até 60 segundos no cache da Vercel. O painel invalida esse cache após gravações que afetam a vitrine. Alterações feitas diretamente no Supabase aparecem após o vencimento do cache.
- Em um deploy de prévia, confira o cabeçalho `x-vercel-cache`. A mesma página pública deve passar de `MISS` para `HIT`; depois de alterar estoque ou preço pelo painel, abra a página para verificar o valor atualizado.

---

## Scripts Úteis

- `npm run dev` — servidor de desenvolvimento Astro
- `npm run check` — checagem de tipos Astro e TypeScript
- `npm run build` — build de produção (`dist/`)
- `npm run preview` — pré-visualização local do build
