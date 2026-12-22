import { test, expect } from '@playwright/test'
test('PWA sin red, arranque en frío, práctica, pausa y reanudación', async ({ page, context }) => {
  test.skip(!process.env.BUILD, 'Solo se registra el service worker en dist')
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('Partida rápida')).toBeVisible()
  expect(
    await page.locator('.brand img').evaluate((i: HTMLImageElement) => i.naturalWidth),
  ).toBeGreaterThan(0)
  await page.getByText('Practicar minijuegos').click()
  await page.getByText('¡En verde!').click()
  await page.getByRole('button', { name: 'Practicar', exact: true }).click()
  await page.getByText('Empezar práctica').click()
  await page.locator('.go').click()
  await expect(page.getByText('Volver a intentar')).toBeVisible()
  await page.getByLabel('Volver').click()
  await page.getByLabel('Volver').click()
  await page.getByText('Partida rápida').click()
  await page.getByText('Empezar partida').click()
  await page.getByText('Ver reto').click()
  await page.getByLabel('Menú de partida').click()
  await page.getByText('Guardar y salir').click()
  await page.reload()
  await page.getByText('Continuar partida').click()
  await page.getByText('Reanudar partida').click()
  await expect(page.getByText('Abrir apuestas')).toBeVisible()
  await context.setOffline(false)
})
test('práctica contra la banca, tres en raya', async ({ page }) => {
  await page.goto('./')
  await page.getByText('Practicar minijuegos').click()
  await page.getByText('Tres en raya').click()
  await page.getByRole('button', { name: 'Practicar', exact: true }).click()
  await page.getByText('Empezar práctica').click()
  for (let n = 0; n < 10; n++) {
    await page
      .locator('.board button:enabled')
      .first()
      .or(page.getByText('Volver a intentar'))
      .first()
      .waitFor()
    if (await page.getByText('Volver a intentar').isVisible()) break
    await page.locator('.board button:enabled').first().click()
  }
  await expect(page.getByText('Volver a intentar')).toBeVisible()
})
