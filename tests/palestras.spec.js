import { test, expect, devices } from '@playwright/test'

test.describe('Página de Palestras (/palestras)', () => {
  test('nav mobile não quebra em duas linhas', async ({ browser }) => {
    const context = await browser.newContext({ ...devices['iPhone 12'] })
    const page = await context.newPage()
    await page.goto('/palestras')

    const logo = page.getByRole('link', { name: /JF CARNEIRO/i })
    const cta = page.getByRole('link', { name: 'CONTRATAR', exact: true })
    await expect(logo).toBeVisible()
    await expect(cta).toBeVisible()

    const navBox = await page.locator('nav').boundingBox()
    // Nav fixo é h-16 (64px). Se o conteúdo quebrasse em 2 linhas, a nav
    // precisaria crescer em altura pra caber — travar em 64px comprova que
    // logo e botão continuam lado a lado, numa linha só.
    expect(navBox.height).toBeLessThanOrEqual(65)

    await context.close()
  })

  test('envia o formulário de lead e mostra confirmação', async ({ page }) => {
    // Mocka os dois destinos externos do formulário (FormSubmit + webhook do
    // Horus) pra não bater em serviço de verdade durante o teste.
    await page.route('https://formsubmit.co/ajax/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: 'true' }) })
    )
    await page.route('https://159-65-201-242.sslip.io/api/vendas-palestra/leads', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) })
    )

    await page.goto('/palestras')
    await page.getByRole('link', { name: 'Quero Contratar' }).first().click()

    await page.getByPlaceholder('José da Silva').fill('Teste Automatizado')
    await page.getByPlaceholder('jose@empresa.com').fill('teste@example.com')
    await page.getByPlaceholder('Nome da empresa').fill('Empresa Teste')

    await page.getByRole('button', { name: 'Solicitar Proposta' }).click()

    await expect(page.getByText('Solicitação enviada!')).toBeVisible({ timeout: 10000 })
  })
})
