import { expect, test } from '@playwright/test'

test('/debug: clicking the first legal action 30 times plays the engine with no errors', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))

  await page.goto('/debug')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Engine console')
  const log = page.getByTestId('log').locator('li')
  const before = await log.count()

  for (let i = 0; i < 30; i++) {
    const first = page.getByTestId('actions').getByRole('button').first()
    if ((await first.count()) === 0) break
    await first.click()
  }

  expect(await log.count()).toBeGreaterThan(before)
  await expect(page.getByTestId('log')).not.toContainText('[object Object]')
  await expect(page.getByTestId('log')).not.toContainText('[Combat v3]')
  await expect(page.getByTestId('state')).toContainText('Round')
  await expect(page.getByTestId('map').locator('polygon')).not.toHaveCount(0)
  expect(errors).toEqual([])
})

test('/debug: a new seed starts a new run', async ({ page }) => {
  await page.goto('/debug')
  await expect(
    page.getByText('The console always plays 1 player under the standard rules'),
  ).toBeVisible()
  await page.getByLabel('Seed').fill('42')
  await page.getByRole('button', { name: 'New run' }).click()
  await expect(page.getByText('0 actions', { exact: true })).toBeVisible()
  await expect(page.getByTestId('state')).toContainText('1 / Setup')
})

test('/debug: Autoplay plays the bot to the end of a run with no errors', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))

  await page.goto('/debug')
  await page.getByRole('button', { name: 'Autoplay' }).click()
  await expect(page.getByText('The run has ended.')).toBeVisible()
  await expect(page.getByTestId('state')).toContainText('Run over (the base fell)')
  // One status line sums up the Autoplay; the full log is not a live region.
  await expect(page.getByTestId('step-status')).toHaveText(
    /^Autoplay: \d+ actions\. The run ended in round \d+\.$/,
  )
  await expect(page.getByTestId('log')).not.toHaveAttribute('aria-live')
  expect(errors).toEqual([])
})

test('/debug: Copy replay copies the run and says so only until the next action', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/debug')
  await page.getByRole('button', { name: 'Bot step' }).click()
  await page.getByRole('button', { name: 'Copy replay' }).click()
  await expect(page.getByRole('button', { name: 'Replay copied' })).toBeVisible()
  const copied = JSON.parse(await page.evaluate(() => navigator.clipboard.readText())) as {
    version: number
    seed: number
    actions: unknown[]
  }
  expect(copied.version).toBe(4)
  expect(copied.seed).toBe(1)
  expect(copied.actions).toHaveLength(1)

  await page.getByRole('button', { name: 'Bot step' }).click()
  await expect(page.getByRole('button', { name: 'Copy replay' })).toBeVisible()
})

test('/debug: the written rules link says it opens GitHub, as on / and /config', async ({
  page,
}) => {
  await page.goto('/debug')
  const intro = page.getByText(/^Play the rules engine one action at a time\./)
  await expect(intro).toContainText('the section of the written rules (on GitHub) it follows')
  // Pass 36: the standard rules never log a step without a section, so the
  // intro does not explain a [not in the written rules] tag.
  await expect(intro).not.toContainText('not in the written rules')
  await expect(intro.getByRole('link', { name: 'written rules' })).toHaveAttribute(
    'href',
    /\/blob\/main\/spec\/01-spec-v2-rules\.md$/,
  )
})

test('/debug: the intro explains Bot step, Autoplay and Copy replay, and the heading names the actions', async ({
  page,
}) => {
  await page.goto('/debug')
  const intro = page.getByText(/^Play the rules engine one action at a time\./)
  await expect(intro).toContainText('Bot step lets the bot choose the next action.')
  await expect(intro).toContainText('Autoplay lets the bot play up to 5000 actions')
  await expect(intro).toContainText(
    'Copy replay copies the run as a run file, to paste into a bug report: open an issue (on GitHub). Saved as a .json file, it replays through Load a run file on the Play page.',
  )
  await expect(intro.getByRole('link', { name: 'Play' })).toHaveAttribute('href', '/play')
  await expect(intro.getByRole('link', { name: 'open an issue' })).toHaveAttribute(
    'href',
    'https://github.com/no-trbl-2-u/survival-dice-builder/issues',
  )
  await expect(page.getByRole('heading', { name: /^Actions you can take \(\d+\)$/ })).toBeVisible()
  await expect(page.getByText(/Legal actions/)).toHaveCount(0)
})
