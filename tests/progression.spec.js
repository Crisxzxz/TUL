import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { build } from '../src/model.js'
const edition = build(JSON.parse(readFileSync('src/snapshot.json')).levels)
const acu = edition.find((l) => l.id === 61079355)
const button = (p, name) => p.getByRole('button', { name, exact: true })
const click = (p, name) => button(p, name).click()
const saved = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('tul.progress.v1')))
const close = (p) => click(p, 'Close')
test.beforeEach(async ({ page: p }) => {
  p.on('pageerror', (e) => {
    throw e
  })
  await p.goto('./')
  await expect(p.locator('.card').first()).toBeVisible()
})
test('offline catalog, virtualized views, filters and copy', async ({
  page: p,
  browserName,
  context,
}) => {
  await expect(p.locator('.card').first()).toContainText('The Nightmare')
  const logos = p.locator('.avatar img, .overline img, .categories .face')
  await expect(logos).toHaveCount(7)
  await expect
    .poll(() =>
      logos.evaluateAll((images) => images.every((img) => img.complete && img.naturalWidth > 0)),
    )
    .toBe(true)
  expect(await p.locator('.card').count()).toBeLessThan(45)
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight))
  await expect(p.locator('.card').last()).toContainText('GRIEF')
  await p.evaluate(() => scrollTo(0, 0))
  await click(p, 'Compact view')
  await expect(p.locator('.list .card').first()).toBeVisible()
  await click(p, 'Path view')
  await expect(p.locator('.path .card').first()).toBeVisible()
  await click(p, 'Card view')
  await click(p, 'Bookmark The Nightmare')
  await click(p, 'Filters')
  await p.getByLabel('Bookmarked only').check()
  await click(p, 'Apply filters')
  await expect(p.locator('.card')).toHaveCount(1)
  await click(p, 'Clear filters')
  await p.getByRole('searchbox').fill('61079355')
  await expect(p.locator('.card')).toHaveCount(1)
  await click(p, '#' + acu.rank + ' Acu')
  await expect(p.getByRole('dialog')).toContainText('#' + acu.are)
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await click(p, 'Copy ID')
    expect(await p.evaluate(() => navigator.clipboard.readText())).toBe('61079355')
  }
  await expect(p.getByText('Watch gameplay')).toHaveAttribute(
    'href',
    /^https:\/\/www.youtube.com\/watch\?v=/,
  )
  await click(p, 'Next')
  await expect(p.getByRole('dialog')).toContainText(edition[acu.rank].name)
  await close(p)
  await click(p, 'Clear filters')
  await click(p, 'Filters')
  await p.getByLabel('Extreme Demon category').selectOption('Top 1')
  await click(p, 'Apply filters')
  await expect(p.locator('.card')).toHaveCount(1)
  await expect(p.locator('.card')).toContainText('GRIEF')
})
test('record, reload, sequential unlock, dashboard, badges and backup roundtrip', async ({
  page: p,
}) => {
  await click(p, '#1 The Nightmare')
  await p.getByRole('combobox', { name: 'Status', exact: true }).selectOption('1')
  await p.getByLabel('Best percentage').fill('62')
  await p.getByLabel('Attempts').fill('321')
  await p.getByRole('combobox', { name: 'Status', exact: true }).selectOption('2')
  await p.reload()
  await click(p, '#1 The Nightmare')
  await expect(p.getByLabel('Attempts')).toHaveValue('321')
  await expect(p.getByLabel('Best percentage')).toHaveValue('62')
  await click(p, 'Mark completed')
  await expect(p.getByRole('status')).toContainText('First Blood')
  await p.getByLabel('Completion date').fill('2025-01-18')
  await close(p)
  expect((await saved(p)).progress[13519].date).toBe('2025-01-18')
  await click(p, 'Settings')
  await p.getByRole('switch').first().check()
  await p.getByRole('switch').last().check()
  await close(p)
  await click(p, '#3 Shiver')
  await expect(p.getByRole('dialog')).toContainText('Sequential mode')
  await close(p)
  await click(p, 'Mark as completed · Platinum Adventure')
  await expect(button(p, 'Mark as completed · Shiver')).toBeVisible()
  await click(p, 'Dashboard')
  await expect(p.locator('main')).toContainText('2 / 200')
  await expect(p.locator('main')).toContainText('321')
  await expect(p.locator('.bar')).toHaveCount(2)
  await p.getByLabel('New goal').fill('Finish Shiver')
  await click(p, 'Add goal')
  await p.getByText('Finish Shiver').click()
  await click(p, 'Achievements')
  await expect(p.locator('.unlocked')).toHaveCount(1)
  await click(p, 'Settings')
  const [file] = await Promise.all([p.waitForEvent('download'), click(p, 'Export JSON')])
  const payload = readFileSync(await file.path())
  await close(p)
  await click(p, 'Level List')
  await click(p, 'Undo completion · The Nightmare')
  await click(p, 'Settings')
  await p
    .locator('input[type=file]')
    .setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
  await expect(p.getByRole('status')).toContainText('Invalid')
  await p
    .locator('input[type=file]')
    .setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: payload })
  await click(p, 'Restore backup')
  expect((await saved(p)).progress[13519].best).toBe(100)
  expect((await saved(p)).goals[0].done).toBe(true)
})
test('localization, routes, tree, layout sweep', async ({ page: p }) => {
  await click(p, 'Routes')
  await expect(p.locator('.routeTile')).toHaveCount(7)
  await p.locator('.routeTile').first().click()
  await p.locator('.mini').first().click()
  await expect(p.getByRole('dialog')).toContainText('Wave')
  await close(p)
  await click(p, 'Skill Tree')
  await expect(p.locator('.skill')).toHaveCount(13)
  await p.locator('.skill').nth(7).click()
  await click(p, 'All matching levels')
  await expect(p.locator('.card').first()).toContainText('Stellar Sands')
  await click(p, 'Clear filters')
  await click(p, 'EN')
  await p.reload()
  await expect(p.locator('html')).toHaveAttribute('lang', 'es')
  for (const width of [320, 375, 390, 540, 640, 768, 850, 1024, 1180, 1280, 1600]) {
    await p.setViewportSize({ width, height: 850 })
    await p.waitForTimeout(100)
    const overflow = await p.evaluate(
      () => document.body.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, 'width ' + width).toBeLessThan(2)
  }
  await p.setViewportSize({ width: 360, height: 780 })
  await click(p, '#1 The Nightmare')
  await expect(p.getByRole('dialog')).toContainText('Tu progreso')
  expect(await p.locator('dialog').evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThan(2)
  await click(p, 'Completar')
  await click(p, 'Cerrar')
  for (const name of ['Panel', 'Habilidades', 'Rutas', 'Logros']) {
    await p.locator('nav').getByText(name, { exact: true }).click()
    await p.waitForTimeout(300)
    expect(
      await p.evaluate(() => document.body.scrollWidth - document.documentElement.clientWidth),
      name,
    ).toBeLessThan(2)
  }
})
