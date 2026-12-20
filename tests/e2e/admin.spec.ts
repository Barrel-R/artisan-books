import { expect, test, type Page } from '@playwright/test';

async function loginAsAdmin(page: Page) {
  await page.goto('/admin/login');
  await page.locator('#email').fill('admin@gatinha.test');
  await page.locator('#password').fill('senha123');
  await page.locator('#login-submit').click();
  await page.waitForURL('**/admin');
  await expect(page.locator('#admin-protected-content')).toBeVisible();
}

test.beforeEach(async ({ request }) => {
  await request.post('http://127.0.0.1:4399/__reset');
});

test.describe('Painel Administrativo (/admin)', () => {
  test('redireciona para /admin/login quando não está autenticado', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForURL('**/admin/login');
    await expect(page.locator('#login-form')).toBeVisible();
  });

  test('gerencia livros no /admin: card clicável, status animado, Pausar/Ativar, estoque e exclusão com modal DaisyUI', async ({
    page,
  }) => {
    await loginAsAdmin(page);

    // Navbar com "Loja" e "Configurações" à direita
    await expect(page.locator('header a', { hasText: /^Loja$/ })).toBeVisible();
    await expect(page.locator('header a', { hasText: 'Configurações' })).toBeVisible();

    const sonicCard = page.locator('[data-admin-book-card]', { hasText: 'Sonic' });
    const barbieCardInitial = page.locator('[data-admin-book-card]', { hasText: 'Barbie' });
    await expect(sonicCard).toBeVisible();
    await expect(barbieCardInitial).toBeVisible();

    // Pesquisa de livros no /admin (sem piscar card já visível, com busca por status e Escape)
    const searchInput = page.locator('#admin-books-search');
    await searchInput.fill('Barbie');
    await expect(barbieCardInitial).toBeVisible();
    await expect(barbieCardInitial).not.toHaveClass(/animate-book-enter/);
    await expect(sonicCard).toBeHidden();
    await expect(page.locator('#admin-books-count')).toContainText('1 de');

    await searchInput.fill('sob encomenda');
    await expect(page.locator('[data-admin-book-card]:not(.hidden)')).toHaveCount(1);
    await expect(page.locator('[data-admin-book-card]:not(.hidden)')).toContainText('Princesas');

    await searchInput.press('Escape');
    await expect(searchInput).toHaveValue('');
    await expect(sonicCard).toBeVisible();
    await expect(barbieCardInitial).toBeVisible();

    await searchInput.fill('XYZLivroInexistente');
    await expect(page.locator('#admin-books-search-empty')).toBeVisible();

    await page.locator('#admin-books-search-clear').click();
    await expect(page.locator('#admin-books-search-empty')).toBeHidden();
    await expect(sonicCard).toBeVisible();
    await expect(barbieCardInitial).toBeVisible();

    // Não existe botão "Editar" separado
    await expect(sonicCard.locator('a', { hasText: 'Editar' })).toHaveCount(0);

    // Status verde animado e botão Pausar em laranja/âmbar
    await expect(sonicCard.locator('[data-status-text]')).toHaveText('Disponível');
    await expect(sonicCard.locator('[data-status-dot]')).toHaveClass(/bg-emerald-500/);
    const toggleBtn = sonicCard.locator('[data-toggle-available]');
    await expect(toggleBtn).toHaveText('Pausar');
    await expect(toggleBtn).toHaveClass(/bg-amber-50/);

    // Clicar em Pausar -> vira Ativar em verde + exibe toast
    await toggleBtn.click();
    await expect(toggleBtn).toHaveText('Ativar');
    await expect(toggleBtn).toHaveClass(/bg-emerald-50/);
    await expect(sonicCard.locator('[data-status-text]')).toHaveText('Indisponível');
    await expect(sonicCard.locator('[data-status-dot]')).toHaveClass(/bg-rose-500/);
    await expect(page.locator('#admin-toast-container')).toContainText('esgotado');

    // Reativar -> volta para Pausar em âmbar
    await toggleBtn.click();
    await expect(toggleBtn).toHaveText('Pausar');
    await expect(sonicCard.locator('[data-status-text]')).toHaveText('Disponível');

    // Diminuir estoque até 0 -> muda status para Sob encomenda
    const decBtn = sonicCard.locator('[data-stock-dec]');
    for (const stock of ['2', '1', '0']) {
      const invalidation = page.waitForResponse('**/admin/invalidate-catalog');
      await decBtn.click();
      expect((await invalidation).status()).toBe(204);
      await expect(sonicCard.locator('[data-stock-value]')).toHaveText(stock);
    }
    await expect(sonicCard.locator('[data-status-text]')).toHaveText('Sob encomenda');

    // Aumentar estoque -> volta para Disponível
    await sonicCard.locator('[data-stock-inc]').click();
    await expect(sonicCard.locator('[data-stock-value]')).toHaveText('1');
    await expect(sonicCard.locator('[data-status-text]')).toHaveText('Disponível');

    // Excluir livro usando modal DaisyUI (sem window.confirm)
    await sonicCard.locator('[data-delete-book]').click();
    const confirmModal = page.locator('#admin-confirm-modal');
    await expect(confirmModal).toBeVisible();
    await page.locator('#confirm-modal-ok').click();
    await expect(sonicCard).toHaveCount(0);
    await expect(page.locator('#admin-toast-container')).toContainText('removido do catálogo');

    // Clicar diretamente no card da Barbie abre a página de edição
    const barbieCard = page.locator('[data-admin-book-card]', { hasText: 'Barbie' });
    await barbieCard.locator('a').first().click();
    await page.waitForURL('**/admin/livros/*');
    await expect(page.locator('#title')).toHaveValue(/Barbie/);

    // Editar título e salvar -> redireciona com toast persistente
    await page.locator('#title').fill('Barbie — Edição Especial');
    const editInvalidation = page.waitForResponse('**/admin/invalidate-catalog');
    await page.locator('#book-submit-btn').click();
    expect((await editInvalidation).status()).toBe(204);
    await page.waitForURL('**/admin');
    await expect(page.locator('#admin-toast-container')).toContainText('salvas com sucesso');
    await expect(page.locator('[data-admin-book-card]', { hasText: 'Barbie — Edição Especial' })).toBeVisible();
  });

  test('cria, renomeia inline (sem mudar layout) e exclui categorias em /admin/categorias', async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.goto('/admin/categorias');

    // Adicionar categoria
    await page.locator('#category-name').fill('Unicórnios');
    await page.locator('#category-submit').click();
    await expect(page.locator('#admin-toast-container')).toContainText('adicionada');

    const createdRow = page.locator('[data-category-item]').filter({
      has: page.locator('input[value="Unicórnios"]'),
    });
    await expect(createdRow).toBeVisible();
    const catId = await createdRow.getAttribute('data-category-item');
    const row = page.locator(`[data-category-item="${catId}"]`);

    const heightBefore = await row.evaluate((el) => el.getBoundingClientRect().height);

    // Clicar em Editar ativa o input sem alterar altura da linha
    await row.locator('[data-edit-category]').click();
    const rowInput = row.locator('[data-category-input]');
    await expect(rowInput).toHaveJSProperty('readOnly', false);
    const heightDuringEdit = await row.evaluate((el) => el.getBoundingClientRect().height);
    expect(Math.abs(heightDuringEdit - heightBefore)).toBeLessThan(3);

    // Renomear e salvar com Enter
    await rowInput.fill('Unicórnios Mágicos');
    await rowInput.press('Enter');
    await expect(rowInput).toHaveJSProperty('readOnly', true);
    await expect(rowInput).toHaveValue('Unicórnios Mágicos');
    await expect(page.locator('#admin-toast-container')).toContainText('Unicórnios Mágicos');

    // Excluir categoria via modal DaisyUI
    await row.locator('[data-delete-category]').click();
    await expect(page.locator('#admin-confirm-modal')).toBeVisible();
    await page.locator('#confirm-modal-ok').click();
    await expect(row).toHaveCount(0);
  });

  test('altera preços em massa em /admin/precos com dropdown opaco e prévia ao vivo', async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.goto('/admin/precos');

    // Verifica que o select tem fundo 100% opaco (branco)
    const selectBg = await page
      .locator('#filter-pages')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(selectBg).toBe('rgb(255, 255, 255)');

    // Filtrar por exatamente 8 páginas (Sonic e Princesas)
    await page.locator('#filter-pages').selectOption('exact:8');
    await expect(page.locator('#visible-counter')).toContainText('2 livro(s)');

    // Definir preço fixo 84,90
    await page.locator('#adjust-value').fill('84,90');
    const sonicRow = page.locator('[data-price-row]', { hasText: 'Sonic' });
    await expect(sonicRow.locator('[data-preview-label]')).toContainText('84,90');

    // Aplicar via modal DaisyUI
    await page.locator('#apply-prices-btn').click();
    await expect(page.locator('#admin-confirm-modal')).toBeVisible();
    const invalidation = page.waitForResponse('**/admin/invalidate-catalog');
    await page.locator('#confirm-modal-ok').click();
    expect((await invalidation).status()).toBe(204);
    await expect(page.locator('#admin-toast-container')).toContainText('Preços atualizados');
    await expect(sonicRow.locator('[data-current-label]')).toContainText('84,90');
  });

  test('cria template via modal DaisyUI e gera rascunhos em /admin/lote', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/admin/lote');

    // Checkboxes de Categorias padrão usam o padrão DaisyUI igual ao formulário de livro
    const tplCatCheckbox = page.locator('[data-tpl-category]').first();
    await expect(tplCatCheckbox).toHaveClass(/checkbox-primary/);
    await tplCatCheckbox.check();

    // Salvar novo template com modal prompt DaisyUI
    await page.locator('#tpl-price').fill('88,00');
    await page.locator('#save-template-btn').click();
    const promptModal = page.locator('#admin-prompt-modal');
    await expect(promptModal).toBeVisible();
    await page.locator('#prompt-modal-input').fill('Template Teste 88');
    await page.locator('#prompt-modal-ok').click();
    await expect(page.locator('#template-chips')).toContainText('Template Teste 88');

    // Enviar 2 imagens de capa de uma vez -> cria 2 rascunhos preenchidos
    await page.locator('#bulk-covers-input').setInputFiles([
      {
        name: 'livro-fazendinha.png',
        mimeType: 'image/png',
        buffer: Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
          'base64'
        ),
      },
      {
        name: 'livro-fundo-mar.png',
        mimeType: 'image/png',
        buffer: Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
          'base64'
        ),
      },
    ]);

    await expect(page.locator('#drafts-section')).toBeVisible();
    await expect(page.locator('#drafts-list article')).toHaveCount(2);
    await expect(page.locator('#drafts-list article').first().locator('input[type="text"]').first()).toHaveValue(
      'Livro Fazendinha'
    );

    // Publicar todos em lote -> redireciona para /admin com toast
    await page.locator('#publish-all-btn').click();
    await page.waitForURL('**/admin');
    await expect(page.locator('#admin-toast-container')).toContainText('2 livro(s) publicados com sucesso');
    await expect(page.locator('[data-admin-book-card]', { hasText: 'Livro Fazendinha' })).toBeVisible();
  });

  test('atualiza configurações da loja e realiza logout com toast', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/admin/configuracoes');

    await page.locator('#about_title').fill('Sobre Nós — Atualizado');
    await page.locator('#settings-submit').click();
    await expect(page.locator('#admin-toast-container')).toContainText('Configurações atualizadas');

    // Logout
    await page.locator('#admin-logout-btn').click();
    await page.waitForURL('**/admin/login');
    await expect(page.locator('#admin-toast-container')).toContainText('Você saiu do painel');
  });
});
