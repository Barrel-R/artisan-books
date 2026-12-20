import { expect, test } from '@playwright/test';

test.beforeEach(async ({ request }) => {
  await request.post('http://127.0.0.1:4399/__reset');
});

test.describe('Vitrine Pública da Gatinha Arteira', () => {
  test('exibe logo oficial, WhatsApp correto, textos novos e créditos no rodapé', async ({ page }) => {
    await page.goto('/');

    // Logo oficial no header
    const logo = page.locator('header img[src="/images/logo-gatinha-arteira.jpg"]');
    await expect(logo).toBeVisible();

    // Links de navegação e botão WhatsApp com +5575981885152 e ícone próprio SVG
    await expect(page.locator('header a[href="/#vitrine"]')).toBeVisible();
    await expect(page.locator('header a[href="/sobre"]')).toBeVisible();
    const headerWa = page.locator('header a', { hasText: 'Fale conosco' });
    await expect(headerWa).toHaveAttribute('href', /wa\.me\/5575981885152/);
    await expect(headerWa.locator('svg')).toHaveAttribute('viewBox', '0 0 24 24');

    // Hero e seções principais (inclui processo real de papel plastificado, espiral e velcro)
    await expect(page.locator('main h1')).toContainText('colar, descolar');
    await expect(page.getByText('Como funciona a encomenda')).toBeVisible();
    await expect(page.getByText(/papel fotográfico plastificado/i)).toBeVisible();
    await expect(page.getByText('Por que livros interativos?')).toBeVisible();
    await expect(page.getByText(/coordenação motora e da imaginação/i)).toBeVisible();

    // Ícones WhatsApp e Instagram reais e créditos no rodapé para GitHub
    const footerIg = page.locator('footer a', { hasText: /@gatinha_arteira/ });
    await expect(footerIg.locator('svg')).toHaveAttribute('viewBox', '0 0 24 24');
    const githubLink = page.locator('footer a[href="https://github.com/Barrel-R"]');
    await expect(githubLink).toHaveText('Henrique Barrel');
  });

  test('filtra livros por busca multi-palavras e categorias sem piscar cards já visíveis', async ({
    page,
  }) => {
    await page.goto('/');

    const cards = page.locator('[data-book-card]');
    await expect(cards).toHaveCount(3);

    // Busca por texto ("sonic"): card que já estava visível não pisca com animate-book-enter
    const searchInput = page.locator('#catalog-search-input');
    await searchInput.fill('sonic');
    const sonicVisible = page.locator('[data-book-card]:not(.hidden)');
    await expect(sonicVisible).toHaveCount(1);
    await expect(sonicVisible).not.toHaveClass(/animate-book-enter/);

    // Limpar busca com Escape restaura todos
    await searchInput.press('Escape');
    await expect(searchInput).toHaveValue('');
    await expect(page.locator('[data-book-card]:not(.hidden)')).toHaveCount(3);

    // Busca multi-palavras combinando nome e páginas ("barbie 10")
    await searchInput.fill('barbie 10');
    await expect(page.locator('[data-book-card]:not(.hidden)')).toHaveCount(1);
    await expect(page.locator('[data-book-card]:not(.hidden)')).toContainText('Barbie');

    // Limpar pelo botão X restaura todos
    await page.locator('#catalog-search-clear').click();
    await expect(searchInput).toHaveValue('');
    await expect(page.locator('[data-book-card]:not(.hidden)')).toHaveCount(3);

    // Filtrar pela categoria Barbie (com aria-pressed e contador live)
    const barbieFilter = page.locator('[data-filter-btn][data-filter="barbie"]');
    await barbieFilter.click();
    await expect(barbieFilter).toHaveAttribute('aria-pressed', 'true');
    const visibleAfterFilter = page.locator('[data-book-card]:not(.hidden)');
    await expect(visibleAfterFilter).toHaveCount(1);
    await expect(visibleAfterFilter).toContainText('Barbie');
    await expect(visibleAfterFilter).not.toHaveClass(/animate-book-enter/);
    await expect(page.locator('#catalog-results-status')).toContainText('1 livro encontrado');

    // Busca sem resultado exibe estado vazio com CTA WhatsApp e botão para resetar filtros
    await searchInput.fill('inexistente123');
    await expect(page.locator('#empty-filter-state')).toBeVisible();
    await expect(page.locator('#empty-filter-message')).toContainText('inexistente123');
    await expect(page.locator('#empty-filter-whatsapp')).toHaveAttribute('href', /inexistente123/);

    await page.locator('#empty-filter-reset').click();
    await expect(page.locator('#empty-filter-state')).toBeHidden();
    await expect(page.locator('[data-book-card]:not(.hidden)')).toHaveCount(3);
  });

  test('carrossel deslizante nos cards alterna fotos sem sair da página', async ({ page }) => {
    await page.goto('/');

    const barbieCard = page.locator('[data-book-card]', { hasText: 'Barbie' });
    const carousel = barbieCard.locator('[data-card-carousel]');
    const track = carousel.locator('[data-carousel-track]');

    await expect(carousel).toHaveAttribute('data-index', '0');

    // Clicar na seta próximo
    await carousel.locator('[data-carousel-next]').click();
    await expect(carousel).toHaveAttribute('data-index', '1');
    await expect(track).toHaveAttribute('style', /translateX\(-100%\)/);
    await expect(page).toHaveURL(/\/$/);

    // Clicar na bolinha 3 (índice 2)
    await carousel.locator('[data-carousel-dot="2"]').click();
    await expect(carousel).toHaveAttribute('data-index', '2');
    await expect(track).toHaveAttribute('style', /translateX\(-200%\)/);

    // Clicar em anterior volta para índice 1
    await carousel.locator('[data-carousel-prev]').click();
    await expect(carousel).toHaveAttribute('data-index', '1');
  });

  test('exibe selo Esgotado quando o livro está pausado e tem estoque', async ({ page, request }) => {
    const response = await request.patch(
      'http://127.0.0.1:4399/rest/v1/books?id=eq.22222222-2222-4222-8222-222222222203',
      { data: { stock_quantity: 1 } }
    );
    await expect(response).toBeOK();
    await page.goto('/');

    const soldOutCard = page.locator('[data-book-card]', { hasText: 'Era Uma Vez... Princesas' });
    await expect(soldOutCard.locator('span', { hasText: /^Esgotado$/ }).first()).toBeVisible();
    await expect(soldOutCard.locator('img').first()).toHaveClass(/grayscale/);
    await expect(soldOutCard.getByText('Ver detalhes', { exact: true })).toBeVisible();
    await expect(soldOutCard.getByText('Sob encomenda', { exact: true })).toHaveCount(0);
  });

  test('permite encomendar um livro pausado com estoque zerado', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('[data-book-card]', { hasText: 'Era Uma Vez... Princesas' });
    await expect(card.getByText('Esgotado', { exact: true })).toHaveCount(0);
    await expect(card.getByText('Sob encomenda', { exact: true })).toBeVisible();
    await expect(card.getByRole('img', { name: 'Capa Princesas' })).toHaveCSS('filter', 'none');
    await card.getByText('Ver detalhes', { exact: true }).click();

    await expect(page).toHaveURL(/\/livro\/era-uma-vez-princesas$/);
    await expect(page.getByText(/esgotado/i)).toHaveCount(0);
    await expect(page.locator('#main-book-image')).toHaveCSS('filter', 'none');
    const orderLink = page.getByRole('link', { name: 'Encomendar pelo WhatsApp' });
    await expect(orderLink).toBeVisible();
    const orderUrl = new URL((await orderLink.getAttribute('href')) ?? '');
    expect(orderUrl.origin + orderUrl.pathname).toBe('https://wa.me/5575981885152');
    expect(orderUrl.searchParams.get('text')).toContain('encomendar o livro "Era Uma Vez... Princesas"');
  });

  test('navega para /sobre e para página do livro /livro/[slug] com galeria interativa', async ({ page }) => {
    await page.goto('/');

    // Navegar para Sobre
    await page.locator('header a[href="/sobre"]').click();
    await expect(page).toHaveURL(/\/sobre$/);
    await expect(page.locator('main h1')).toContainText('Sobre a Gatinha Arteira');

    // Voltar e abrir livro da Barbie
    await page.goto('/');
    await page.locator('[data-book-card] h3', { hasText: 'Barbie' }).click();
    await expect(page).toHaveURL(/\/livro\/barbie-livro-interativo$/);

    // Galeria interativa na página do livro
    const mainImg = page.locator('#main-book-image');
    await expect(mainImg).toHaveAttribute('src', '/images/catalog/barbie/capa.jpg');
    await page.locator('[data-gallery-thumb]').nth(1).click();
    await expect(mainImg).toHaveAttribute('src', '/images/catalog/barbie/foto-1.jpg');

    // Botão WhatsApp com número atualizado
    await expect(page.locator('a', { hasText: 'Encomendar pelo WhatsApp' })).toHaveAttribute(
      'href',
      /wa\.me\/5575981885152/
    );
  });
});
