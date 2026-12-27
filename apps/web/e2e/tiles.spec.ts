import { expect, test } from '@playwright/test'

test('/tiles shows the 9 proposed tiles with no console errors', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))

  await page.goto('/tiles')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tile sheet')
  await expect(page.locator('[data-tile]')).toHaveCount(9)
  await expect(page.locator('[data-tile] [data-hex]')).toHaveCount(63)
  await expect(page.locator('[data-tile="broken-village"] [data-site="base"]')).toHaveCount(1)
  // Every hex is also listed as text (touch, keyboard, and screen-reader users).
  // The Base tile's 7 hexes are alike, so they share one row: 8 x 7 + 1.
  await expect(page.locator('[data-hex-row]')).toHaveCount(57)
  // Screen-reader users can jump by heading: one H2 per legend and per kind, one H3 per tile.
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Terrain',
    'Sites',
    'Base tile',
    'Countryside tiles',
    'Core tiles',
  ])
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(9)
  await expect(page.getByRole('heading', { level: 3, name: 'Broken Village' })).toBeVisible()
  // Each tile figure is named by its H3 alone, not the summary and hex list in its caption.
  await expect(page.locator('[data-tile="broken-village"]')).toHaveAccessibleName('Broken Village')
  // Rule 3.6: every hex of the Base tile is the base, not only the printed center, so its
  // list says so in one row rather than reading "Plains, base" 7 times.
  await expect(page.getByRole('list', { name: 'Broken Village hexes' })).toHaveText(
    'All 7 hexes: Plains, base',
  )
  await expect(page.locator('#tiles-intro')).not.toContainText('Hover')
  // The site icons have a legend, each with its icon, name, and what it does.
  await expect(page.getByRole('heading', { level: 2, name: 'Terrain', exact: true })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Terrain', exact: true })).toContainText(
    'Lake (impassable)',
  )
  const sites = page.getByRole('list', { name: 'Sites', exact: true })
  await expect(sites.getByRole('listitem')).toHaveCount(4)
  await expect(sites).toContainText('Elite spawn node: It gets 1 elite at each Combat.')
  await expect(sites.locator('svg[data-icon]')).toHaveCount(4)
  expect(errors).toEqual([])
})

test('/tiles at 375px has no horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/tiles')
  await expect(page.locator('[data-tile]')).toHaveCount(9)
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(1)
})

test('navigation links reach both pages', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main' })
  await nav.getByRole('link', { name: 'Tile sheet' }).click()
  await expect(page).toHaveURL(/\/tiles$/)
  await nav.getByRole('link', { name: 'Home' }).click()
  await expect(page.locator('polygon[data-hex]')).toHaveCount(7)
})
