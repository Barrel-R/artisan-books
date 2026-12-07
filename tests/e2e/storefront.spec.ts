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

    // Links de navegação e botão WhatsApp com +5575981885152
    await expect(page.locator('header a[href="/#vitrine"]')).toBeVisible();
    await expect(page.locator('header a[href="/sobre"]')).toBeVisible();
    const headerWa = page.locator('header a', { hasText: 'Fale conosco' });
    await expect(headerWa).toHaveAttribute('href', /wa\.me\/5575981885152/);

    // Hero e seções principais
    await expect(page.locator('main h1')).toContainText('colar, descolar');
    await expect(page.getByText('Como funciona a encomenda')).toBeVisible();
    await expect(page.getByText('Por que livros interativos?')).toBeVisible();
    await expect(page.getByText(/coordenação motora e da imaginação/i)).toBeVisible();

    // Créditos no rodapé para GitHub
    const githubLink = page.locator('footer a[href="https://github.com/Barrel-R"]');
    await expect(githubLink).toHaveText('Henrique Barrel');
  });

  test('filtra livros por busca e categorias com animação leve', async ({ page }) => {
    await page.goto('/');

    const cards = page.locator('[data-book-card]');
    await expect(cards).toHaveCount(3);

    // Busca por texto ("sonic")
    const searchInput = page.locator('#catalog-search-input');
    await searchInput.fill('sonic');
    await expect(page.locator('[data-book-card]:not(.hidden)')).toHaveCount(1);
    await expect(page.locator('[data-book-card]:not(.hidden)')).toHaveClass(/animate-book-enter/);

    // Limpar busca restaura todos
    await page.locator('#catalog-search-clear').click();
    await expect(searchInput).toHaveValue('');
    await expect(page.locator('[data-book-card]:not(.hidden)')).toHaveCount(3);

    // Filtrar pela categoria Barbie
    await page.locator('[data-filter-btn][data-filter="barbie"]').click();
    const visibleAfterFilter = page.locator('[data-book-card]:not(.hidden)');
    await expect(visibleAfterFilter).toHaveCount(1);
    await expect(visibleAfterFilter).toContainText('Barbie');
    await expect(visibleAfterFilter).toHaveClass(/animate-book-enter/);

    // Busca sem resultado exibe estado vazio amigável
    await searchInput.fill('inexistente123');
    await expect(page.locator('#empty-filter-state')).toBeVisible();
    await expect(page.locator('#empty-filter-state')).toContainText('inexistente123');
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

  test('exibe selo Esgotado quando livro está indisponível ou sem estoque', async ({ page }) => {
    await page.goto('/');

    const soldOutCard = page.locator('[data-book-card]', { hasText: 'Era Uma Vez... Princesas' });
    await expect(soldOutCard.locator('span', { hasText: /^Esgotado$/ }).first()).toBeVisible();
    await expect(soldOutCard.locator('img').first()).toHaveClass(/grayscale/);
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
