import { test, expect } from '@playwright/test'

// Regressão: o popup do livro travava sem jeito de fechar no mobile quando
// o card (capa + texto empilhados) ficava mais alto que a tela — o botão
// "Fechar", que mora no topo do card, saía do viewport sem como rolar até
// ele. Ver commit "popup do livro ficando preso sem scroll no mobile".
test.describe('Popup do livro', () => {
  test('aparece, é fechável e não trava o scroll', async ({ page }) => {
    await page.goto('/')

    const popup = page.getByRole('dialog', { name: 'Livro Performance Consciente' })
    await expect(popup).toBeVisible({ timeout: 6000 })

    // O container do popup precisa permitir rolagem — sem isso, num card
    // mais alto que o viewport, o botão de fechar fica inacessível.
    const overflowY = await page.evaluate(() => {
      const el = document.querySelector('[aria-label="Livro Performance Consciente"]')
      return el ? getComputedStyle(el).overflowY : null
    })
    expect(overflowY).toBe('auto')

    await popup.getByRole('button', { name: 'Fechar' }).click()
    await expect(popup).toBeHidden()

    // Fechado, o scroll do body deve voltar ao normal (não travado em "hidden").
    const bodyOverflow = await page.evaluate(() => document.body.style.overflow)
    expect(bodyOverflow).not.toBe('hidden')
  })
})
