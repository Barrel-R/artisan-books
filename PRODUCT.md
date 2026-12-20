# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Compradores (vitrine pública):** pais, familiares e compradores de presentes procurando livros infantis interativos, que navegam pelo catálogo e fecham o pedido ou personalização pelo WhatsApp (com entrega local, retirada em feiras ou envio).
- **Operadora do painel (`/admin`):** a própria artesã/dona da loja, com perfil não técnico, que gerencia livros, estoque, disponibilidade, preços e textos da loja no dia a dia.

## Product Purpose

- Apresentar o catálogo real de livros infantis interativos artesanais da Gatinha Arteira e transformar visitas (vindas do Instagram, feiras artesanais e indicações) em conversas de encomenda ou personalização pelo WhatsApp.
- Permitir que a artesã mantenha livros, fotos, categorias, estoque, disponibilidade, preços e informações institucionais sempre atualizados pelo painel `/admin`, com autonomia e sem depender de suporte técnico.

## Positioning

- Livros interativos artesanais montados à mão com papel fotográfico plastificado, encadernação em espiral resistente e peças destacáveis em velcro para colar, descolar e criar histórias.
- Todos os modelos podem ser personalizados sob encomenda (nome, cores e personagens), incentivando coordenação motora, foco e imaginação longe das telas.

## Operating Context

- **Vitrine pública** (`/`, `/livro/[slug]`, `/sobre`) conectada diretamente ao Supabase (sem dados mockados), com busca, filtros por categoria e carrossel de fotos nos cards. Livros sem estoque exibem o selo "Sob encomenda". Livros pausados com estoque exibem o selo "Esgotado". A página de cada livro oferece atendimento pelo WhatsApp.
- **Painel administrativo** (`/admin`, `/admin/livros/novo`, `/admin/livros/[id]`, `/admin/categorias`, `/admin/precos`, `/admin/lote`, `/admin/configuracoes`) com pesquisa de livros, controle rápido de estoque e disponibilidade, alteração de preços em massa, cadastro em lote a partir de templates e edição inline de categorias.
- **Fechamento e entrega:** vendas, customizações e combinações de entrega (local, feiras ou envio) acontecem diretamente no atendimento via WhatsApp.

## Capabilities and Constraints

- Sem carrinho de compras nem pagamento online no site (decisão intencional: pedidos e personalizações são combinados diretamente no WhatsApp).
- A vitrine pública nunca deve exibir livros fictícios ou dados mockados de catálogo; sempre consome dados reais do Supabase.
- Rotas públicas de produto usam slug (`/livro/[slug]`); rotas de edição no admin mantêm UUID (`/admin/livros/[id]`) para estabilidade caso o título do livro seja alterado.
- O painel administrativo evita diálogos nativos do navegador (`alert`, `confirm`, `prompt`), usando confirmações, avisos e formulários próprios na interface.
- **Em aberto / não decidido:** o uso do `/admin` no celular versus computador não foi restringido a apenas um formato (o painel precisa funcionar bem nos dois); eventual checkout online no futuro permanece em aberto.

## Brand Commitments

- **Nome oficial:** Gatinha Arteira.
- **Canais oficiais:** Instagram `@gatinha_arteira` e WhatsApp `+5575981885152`.
- **Logo oficial:** `public/images/logo-gatinha-arteira.jpg`.
- **Crédito no rodapé:** "Feito à mão, com amor por Henrique Barrel" com link para `https://github.com/Barrel-R`.
- **Voz e copy:** português brasileiro humano, leve e acolhedor, evitando texto com cara de IA e sem travessão longo.

## Evidence on Hand

- Fotos reais de catálogo em `public/images/catalog/` (10 modelos reais, incluindo Sonic, Barbie, Guerreiras K-Pop, Paper Duck, Princesas e Super-Heróis) e foto real do estande de feira em `public/images/catalog/feira-stand.webp`.
- Logo oficial em `public/images/logo-gatinha-arteira.jpg`.
- Estrutura e dados iniciais reais documentados em `supabase/schema.sql` e `supabase/seed.sql`.
- **Ausências que não devem ser fabricadas:** não há depoimentos verificados de clientes, notas/avaliações, números de vendas, prêmios nem vídeos hospedados no repositório. Trabalhos futuros não devem inventar depoimentos, selos ou métricas.

## Product Principles

- **Simplicidade para quem produz:** fluxos do `/admin` diretos, em linguagem clara e sem termos técnicos, com atalhos para tarefas repetitivas (estoque, preços em massa e criação em lote).
- **Conversa antes do carrinho:** a vitrine apresenta cada livro com clareza (fotos reais, faixa etária, páginas, dimensões e prazo) e leva direto ao WhatsApp com mensagem contextualizada.
- **Catálogo fiel ao estoque real:** exibir apenas livros reais do banco e oferecer encomenda quando o estoque de um modelo chegar a zero.
- **Prova real e texto humano:** manter textos naturais em português brasileiro, apoiados somente nas fotos e fatos reais da marca.
