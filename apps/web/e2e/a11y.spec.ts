import { expect, test } from '@playwright/test'

const ROUTES = [
  ['/', 'Home', 'Survival Dice-Builder'],
  ['/play', 'Play', 'Play - Survival Dice-Builder'],
  ['/config', 'Config', 'Config - Survival Dice-Builder'],
  ['/tiles', 'Tile sheet', 'Tile sheet - Survival Dice-Builder'],
  ['/decisions', 'Decisions', 'Decisions - Survival Dice-Builder'],
  ['/debug', 'Engine console', 'Engine console - Survival Dice-Builder'],
  ['/credits', 'Credits', 'Credits - Survival Dice-Builder'],
] as const

for (const [path, link, title] of ROUTES) {
  test(`${path}: own title, the nav marks it, and Tab never drops focus`, async ({ page }) => {
    await page.goto(path)
    await expect(page).toHaveTitle(title)
    const nav = page.getByRole('navigation', { name: 'Main' })
    await expect(nav.locator('[aria-current="page"]')).toHaveCount(1)
    await expect(nav.getByRole('link', { name: link, exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    )
    // The nav label is the page heading, so a link lands on the page it names.
    if (path !== '/') await expect(page.getByRole('heading', { level: 1 })).toHaveText(link)
    // Up to 10 presses, but never past the last focusable control (focus then leaves the page).
    const focusable = await page
      .locator('a[href], button, input, select, textarea, [tabindex="0"]')
      .count()
    for (let i = 0; i < Math.min(10, focusable); i++) {
      await page.keyboard.press('Tab')
      expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY')
    }
  })
}

test('the first Tab stop skips the nav to the content, and the nav sits outside main', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('main nav')).toHaveCount(0)
  const nav = page.locator('header').getByRole('navigation', { name: 'Main' })
  await expect(nav).toBeVisible()
  // The design aids sit in their own labelled group, apart from the game pages.
  const tools = nav.getByRole('group', { name: 'Design tools' })
  await expect(tools.getByRole('link')).toHaveText(['Tile sheet', 'Decisions', 'Engine console'])
  await expect(tools.getByRole('link', { name: 'Play' })).toHaveCount(0)
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => document.activeElement?.closest('main') !== null)).toBe(true)
})

test('/debug: after an action, focus returns to the action list heading', async ({ page }) => {
  await page.goto('/debug')
  const first = page.getByTestId('actions').getByRole('button').first()
  await first.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: /^Actions you can take/ })).toBeFocused()
  await expect(page.getByRole('status')).toHaveText(/^Action: \d+ new events?\. Round \d+, \w+\.$/)
  await expect(page.getByRole('log')).toHaveCount(0)
})

test('/play: map targets name places, and the map names what stands on each hex', async ({
  page,
}) => {
  await page.goto('/play?seed=3')
  const choice = page.getByRole('button', {
    name: 'Place your figure on Plains, base, the base center',
  })
  await expect(choice).toHaveAccessibleName('Place your figure on Plains, base, the base center')
  await choice.click()
  await expect(
    page.getByTestId('play-map').locator('title', { hasText: 'your figure' }),
  ).toHaveCount(1)
})

test('/play: the start panel says what a run is and what the seed does', async ({ page }) => {
  await page.goto('/play')
  const panel = page.getByTestId('start-panel')
  await expect(panel).toContainText(
    'Keep the base standing for as many rounds as you can. The run ends when the base falls.',
  )
  const runRules = panel.getByTestId('run-rules')
  await runRules.getByText('How a run goes: rounds, milestones and knockouts').click()
  await expect(runRules).toContainText(
    'Each round is Prepare, then Combat, and each phase goes once through your deck.',
  )
  await expect(runRules).toContainText(
    'Along the way the run tracks 8 milestones, such as Survive to round 5 and Defeat an elite. With these rules 3 are out of reach: Fire Arcane Rain (a level 3 Skill, which needs Training III), Buy 3 base upgrades and Reveal 10 tiles. The run summary lists each one, met or not.',
  )
  await expect(runRules).toContainText('A player at 0 health is knocked out')
  await expect(panel.getByRole('textbox', { name: /Seed/ })).toHaveAccessibleDescription(
    'The same seed and the same choices give the same game.',
  )
  const combat = panel.getByRole('combobox', { name: /Combat/ })
  await expect(combat).toHaveAccessibleDescription(
    "Engagements: a card's Engage option starts an engagement where you stand.",
  )
  const rules = panel.getByTestId('combat-rules')
  await rules.getByText('How Combat plays with this choice').click()
  await expect(rules).toContainText(
    "Play a card's Engage option (on Move and Gather) to start an engagement",
  )
  await combat.selectOption('exchange')
  await expect(combat).toHaveAccessibleDescription(
    'Exchanges: the older Combat, kept for playtests.',
  )
  await expect(rules).toContainText('In each exchange you draw a new hand, roll, play cards')
  await expect(panel).not.toContainText('Spec v1')
})

test('/decisions: open readings link to their /config field, which takes focus', async ({
  page,
}) => {
  await page.goto('/decisions')
  await expect(page.getByTestId('readings')).toContainText('rule 11.4, 12.1, 17')
  await expect(page.getByTestId('checks').locator('li')).not.toHaveCount(0)
  await page.getByRole('link', { name: 'Build levels', exact: true }).first().click()
  await expect(page).toHaveURL(/\/config#cfg-rulings-buildLevels$/)
  await expect(page.locator('#cfg-rulings-buildLevels')).toBeFocused()
})
