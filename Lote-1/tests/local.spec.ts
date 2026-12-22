import { test, expect } from '@playwright/test'
test('partida privada local con recarga, dos apuestas y podio', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => {
    console.log(e.message)
    errors.push(e.message)
  })
  await page.goto('./')
  const hit = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await page.getByText('Un solo dispositivo').click()
  await page.getByPlaceholder('Jugador 1').fill('Nora')
  await page.getByPlaceholder('Jugador 2').fill('Luis')
  await page.locator('select').nth(1).selectOption('other')
  await page.getByLabel('Rondas personalizado').fill('1')
  await page.locator('select').nth(2).selectOption('0')
  await page.getByText('Categorías y filtros', { exact: false }).click()
  await hit('Quitar todas')
  await page.locator('.choices').first().getByText('Cultura general').click()
  await hit('Empezar partida')
  await hit('Ver reto')
  await hit('Abrir apuestas')
  await hit('Soy Nora')
  await page.locator('.choices button').first().click()
  await hit('100')
  await hit('Confirmar apuesta')
  await expect(page.getByText('Pasa el móvil a Luis')).toBeVisible()
  await expect(page.getByText('100', { exact: true })).not.toBeVisible()
  await page.reload()
  await hit('Soy Luis')
  await hit('Pasar sin apostar')
  for (let i = 0; i < 2; i++) {
    if (await page.getByText('Fin de partida').isVisible()) break
    await page.getByRole('button', { name: /^Soy / }).click()
    await page.locator('.gridplay button').first().click()
  }
  await expect(page.getByText('Fin de partida')).toBeVisible()
  await expect(page.getByText('Campeón absoluto')).toBeVisible()
  await hit('Menú principal')
  await hit('Estadísticas')
  await expect(page.getByText('Nora', { exact: false })).toBeVisible()
  expect(errors).toEqual([])
})
test('menú sin desbordamientos y ajustes persistentes', async ({ page }) => {
  await page.goto('./')
  for (const [width, height] of [
    [320, 600],
    [375, 800],
    [768, 1024],
    [1366, 768],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('.mode')).toHaveCount(4)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await page.getByLabel('Configuración').click()
  await page.getByText('Reducir animaciones').click()
  await page.getByLabel('Volver').click()
  await page.reload()
  await expect(page.locator('html')).toHaveClass('reduced')
})
