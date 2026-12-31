import { expect, test } from '@playwright/test'

test('/config: each field has a label, help with its rules section, and plain options', async ({
  page,
}) => {
  await page.goto('/config')
  const cost = page.getByLabel('Move cost next to an enemy', { exact: true })
  await expect(cost).toHaveAttribute('min', '1')
  await expect(cost).toHaveAccessibleDescription(/A Move pays this much movement .* Rule 6\.9\./)
  const blocked = page.getByLabel('Blocked enemy', { exact: true })
  await expect(blocked.locator('option:checked')).toHaveText(
    'Move toward the next nearest target (default)',
  )
  await expect(page.getByRole('group', { name: 'Designer rulings' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Rules', exact: true })).toHaveCount(1)
  await expect(page.getByRole('group', { name: 'config', exact: true })).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'Milestones' })).toHaveAccessibleDescription(
    'Defeat an elite is always a milestone and has no setting.',
  )
  // Defense stats, upgrade and Shop card prices live in the content, not the config (critique passes 75, 76).
  await expect(page.getByRole('group', { name: 'Base', exact: true })).toHaveAccessibleDescription(
    'Barricade and Tower costs, health, damage and range, the base upgrade prices, the Shop card prices and the currency each enemy gives are fixed in this build and have no field here.',
  )
  // The tile counts come from the Tile sheet alone; no field can only save one value (critique pass 79).
  const tiles = page.getByRole('group', { name: 'Map tiles', exact: true })
  await expect(tiles).toHaveAccessibleDescription(
    'The map starts with the Base tile alone. The tile deck is every Countryside tile, shuffled, on top of every Core tile, shuffled. The tiles and their counts are on the Tile sheet. They are fixed in this build and have no field here.',
  )
  // The help links the Tile sheet it names, as other pages do (critique pass 94).
  await expect(tiles.getByRole('link', { name: 'Tile sheet' })).toHaveAttribute('href', '/tiles')
  await expect(page.getByLabel('Countryside tiles')).toHaveCount(0)
  await expect(page.getByLabel('Core tiles')).toHaveCount(0)
})

test('/config: the written rules link says it opens GitHub, as on the home page (critique pass 33)', async ({
  page,
}) => {
  await page.goto('/config')
  const intro = page.getByText(/^Change most rule values and options for playtests\./)
  await expect(intro).toContainText(
    'Each field names its section of the written rules (on GitHub).',
  )
  await expect(intro.getByRole('link', { name: 'written rules' })).toHaveAttribute(
    'href',
    /\/blob\/main\/spec\/01-spec-v2-rules\.md$/,
  )
})

test('/config: a ruling the engine does not read yet says so', async ({ page }) => {
  await page.goto('/config')
  await expect(page.getByLabel('Heal targets', { exact: true })).toHaveAccessibleDescription(
    /Not used by the engine yet: changing it changes nothing\./,
  )
  await expect(page.getByLabel('Blocked enemy', { exact: true })).not.toHaveAccessibleDescription(
    /Not used by the engine yet/,
  )
  const range = page.getByLabel('Exchange range', { exact: true })
  await expect(range).toHaveAccessibleDescription(
    /does not use this range either\. No longer used by the engine: changing it changes nothing\./,
  )
  await expect(range).not.toHaveAccessibleDescription(/Not used by the engine yet/)
})

test('/config: a field one Combat model ignores is tagged, and says so under the other (phase 37)', async ({
  page,
}) => {
  await page.goto('/config')
  const defeated = page.getByLabel("Defeated enemies' dice", { exact: true })
  await expect(defeated).toHaveAccessibleDescription(/Engagements only\./)
  await expect(defeated).not.toHaveAccessibleDescription(/changes nothing/)
  await page.getByLabel('Combat model', { exact: true }).selectOption('exchange')
  await expect(defeated).toHaveAccessibleDescription(
    /Engagements only\. Combat is set to Exchanges, so changing it changes nothing\./,
  )
})

test('/config: a field shows the rule phrase it sets, with the edited value', async ({ page }) => {
  await page.goto('/config')
  const limit = page.getByLabel('Enemy miniature limit', { exact: true })
  await expect(limit).toHaveAccessibleDescription(
    /With these values: At most 20 enemies stand on the map\./,
  )
  await limit.fill('12')
  await expect(limit).toHaveAccessibleDescription(
    /With these values: At most 12 enemies stand on the map\./,
  )
})

test('/config: the experiment options default off; the rules note links the rule reading', async ({
  page,
}) => {
  await page.goto('/config')
  const reveal = page.getByLabel('Forced reveal every', { exact: true })
  await expect(reveal).toHaveValue('')
  await expect(reveal).toHaveAttribute('placeholder', 'Off')
  await expect(reveal).toHaveAccessibleDescription(
    /^At round end, .* Rule 6\.7 \(rule reading 63\)\./,
  )
  const link = page.getByRole('link', { name: '63', exact: true })
  await expect(link).toHaveAttribute('href', '/decisions#q-63')
  // A decided question is not on /decisions, so the note leaves it out.
  await expect(page.getByLabel('Blocked enemy', { exact: true })).toHaveAccessibleDescription(
    /Rule 9\.7\.(?: |$)/,
  )
})

test('/config: a bad value is named at its field; Save stays in reach', async ({ page }) => {
  await page.goto('/config')
  const health = page.getByLabel('Maximum health', { exact: true })
  await health.fill('0')
  await expect(page.getByRole('status')).toHaveText('Unsaved changes.')
  await page.mouse.wheel(0, 100000)
  const save = page.getByRole('button', { name: 'Save config' })
  await expect(save).toBeInViewport()
  await save.click()
  await expect(health).toHaveAttribute('aria-invalid', 'true')
  await expect(health).toHaveAccessibleDescription(/Enter a number more than 0\./)
  await expect(page.getByRole('alert').getByRole('link', { name: 'Maximum health' })).toBeVisible()
  await expect(page.getByRole('status')).toHaveText('Not saved: 1 field needs a fix.')
})

test('/config: leaving with unsaved edits warns; Reset asks first', async ({ page }) => {
  await page.goto('/config')
  await page.getByLabel('Shop offers', { exact: true }).fill('4')
  let warned = false
  page.once('dialog', (dialog) => {
    warned = dialog.type() === 'beforeunload'
    void dialog.dismiss()
  })
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Tile sheet' })
    .click()
  await expect.poll(() => warned).toBe(true)
  await expect(page).toHaveURL(/\/config$/)

  await page.getByRole('button', { name: 'Reset to the standard rules' }).click()
  // The confirm group is named by the question it shows.
  await expect(
    page.getByRole('group', { name: 'Reset every value to the standard rules?' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Keep my values' }).click()
  await expect(page.getByLabel('Shop offers', { exact: true })).toHaveValue('4')
  await page.getByRole('button', { name: 'Reset to the standard rules' }).click()
  await page.getByRole('button', { name: 'Yes, reset every value' }).click()
  await expect(page.getByLabel('Shop offers', { exact: true })).toHaveValue('3')
  await expect(page.getByRole('status')).toHaveText('Reset to the standard rules.')
})

test('/decisions: a setting shows its config label and a plain value', async ({ page }) => {
  await page.goto('/decisions')
  await expect(page.getByTestId('readings')).toContainText('Forced reveal every: off')
})

test('/config: sliders, toggles, and pick lists; a name can only come from the content', async ({
  page,
}) => {
  await page.goto('/config')
  // No free-text JSON: every list has its own control.
  await expect(page.locator('textarea')).toHaveCount(0)
  // A slider and its number box move together.
  const slider = page.getByLabel('Maximum health slider', { exact: true })
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByLabel('Maximum health', { exact: true })).toHaveValue('16')
  // An optional limit turns on at the low end of its range.
  const limit = page.getByLabel('Forced reveal every: use a limit', { exact: true })
  await expect(limit).not.toBeChecked()
  await limit.check()
  await expect(page.getByLabel('Forced reveal every', { exact: true })).toHaveValue('1')
  // Starter Skills are toggles; a starter deck card is a pick from the card list.
  const skills = page.locator('#cfg-player-starterSkills')
  await skills.getByLabel('Cleave', { exact: true }).check()
  await page.getByLabel('Preset 1: card 1', { exact: true }).selectOption('sprint')
  // A preset names its deck total and its hand apart, so a 10-card deck is not read as the hand.
  const preset = page.getByRole('region', { name: 'Preset 1' })
  await expect(preset.getByText(/^Deck: \d+ cards?$/)).toBeVisible()
  await expect(preset.getByLabel('Cards in hand', { exact: true })).toBeVisible()
  // Every input in a preset is named by its place, never by the raw preset id.
  await expect(preset.getByLabel('Preset 1: card 1 quantity', { exact: true })).toBeVisible()
  // The card remove button never starts like the whole-preset remove button.
  await expect(
    preset.getByRole('button', { name: 'Remove card 1 from preset 1', exact: true }),
  ).toBeVisible()
  await expect(preset.getByRole('button', { name: 'Remove preset 1', exact: true })).toBeVisible()
  await expect(preset.getByLabel('Id')).toHaveAccessibleDescription(
    'Id: a short name for this preset. Saved configs use it to find the preset.',
  )
  // Renaming the preset in use is caught on save, at the field that names it.
  await page.getByRole('region', { name: 'Preset 1' }).getByLabel('Id').fill('mine')
  await page.getByRole('button', { name: 'Save config' }).click()
  await expect(
    page.getByRole('alert').getByRole('link', { name: 'Deck and hand preset' }),
  ).toBeVisible()
  await page.getByLabel('Deck and hand preset', { exact: true }).selectOption('mine')
  await page.getByRole('button', { name: 'Save config' }).click()
  await expect(page.getByRole('status')).toHaveText(
    'Saved. New runs on the Play page use this config.',
  )
  // The saved config starts a run.
  await page.goto('/play')
  await page.getByRole('button', { name: 'Start a run' }).click()
  await expect(page.getByTestId('player-panel')).toContainText('16 / 16')
})

test('/config: Start a run saves the edits first and opens the start panel with them', async ({
  page,
}) => {
  const dialogs: string[] = []
  page.on('dialog', async (d) => {
    dialogs.push(d.type())
    await d.dismiss()
  })
  await page.goto('/config')
  await page.getByLabel('Maximum health', { exact: true }).fill('17')
  await page.getByTestId('config-bar').getByRole('button', { name: 'Start a run' }).click()
  await page.waitForURL(/\/play$/)
  await expect(page.getByTestId('start-panel')).toContainText('Maximum health: 17')
  await page.getByRole('button', { name: 'Start a run' }).click()
  await expect(page.getByTestId('player-panel')).toContainText('17 / 17')
  expect(dialogs).toEqual([])
  await page.goto('/config')
  await expect(page.getByLabel('Maximum health', { exact: true })).toHaveValue('17')
  await page.getByRole('button', { name: 'Reset to the standard rules' }).click()
  await page.getByRole('button', { name: 'Yes, reset every value' }).click()
})

test('/config: Resume saved run shows only with an autosave, and carries on with it', async ({
  page,
}) => {
  await page.goto('/config')
  await expect(page.getByRole('button', { name: /^Resume saved run/ })).toHaveCount(0)
  // Take 1 action so the run autosaves, then come back.
  await page.goto('/play?seed=3')
  await page
    .getByRole('button', { name: 'Place your figure on Plains, base, the base center' })
    .click()
  await page.goto('/config')
  await page.getByRole('button', { name: /^Resume saved run \(round 1\)$/ }).click()
  await page.waitForURL(/\/play\?resume/)
  await expect(page.getByTestId('play-map')).toBeVisible()
  await expect(page.getByTestId('start-panel')).toHaveCount(0)
})

test('/decisions: Try Forced reveal on the Play page plays a proposal, and the start panel resets it (phase 39)', async ({
  page,
}) => {
  await page.goto('/decisions')
  const row = page.locator('[data-question="63"]')
  await expect(row).toContainText('Measured with Engagements Combat')
  await row.getByRole('button', { name: 'Try Forced reveal on the Play page' }).click()
  await expect(page).toHaveURL(/\/play$/)
  const changes = page.getByTestId('config-changes')
  await expect(changes).toContainText('Playing with the proposal: Forced reveal.')
  await expect(page.getByRole('link', { name: 'Forced reveal' })).toHaveAttribute(
    'href',
    '/decisions#q-63',
  )
  await page.getByRole('button', { name: 'Reset to the standard rules' }).click()
  await page.getByRole('button', { name: 'Keep my values' }).click()
  await expect(changes).toContainText('Playing with the proposal: Forced reveal.')
  await page.getByRole('button', { name: 'Reset to the standard rules' }).click()
  await page.getByRole('button', { name: 'Yes, reset every value' }).click()
  await expect(changes).toContainText('Playing with the standard rules.')
  await expect(page.getByTestId('config-proposals')).toHaveCount(0)
})

test('/config: Apply sets a proposal in the draft, and Save marks it (phase 39)', async ({
  page,
}) => {
  await page.goto('/config')
  await page.getByText(/Proposals to try/).click()
  await expect(page.getByTestId('config-proposal-list')).toContainText(
    'Measured with Engagements Combat',
  )
  await expect(page.getByTestId('config-proposal-list')).toContainText(
    'The defender bot stays near the base',
  )
  await page.getByRole('button', { name: 'Apply Spawn range' }).click()
  await expect(page.getByRole('status')).toContainText(
    'Applied the proposal Spawn range. Choose Save config to use it in new runs.',
  )
  await page.getByRole('button', { name: 'Save config' }).click()
  await expect(page.getByTestId('config-proposals')).toHaveText(
    'New runs use the proposal: Spawn range.',
  )
  await expect(page.getByTestId('config-proposal-list')).toContainText('In this config.')
})

test('/config: each settings section is a heading, so a screen reader can jump between them (audit pass 254)', async ({
  page,
}) => {
  await page.goto('/config')
  const form = page.getByRole('group', { name: 'Rules', exact: true })
  for (const name of ['Players', 'Combat', 'Shop', 'Designer rulings']) {
    await expect(form.getByRole('heading', { level: 2, name, exact: true })).toHaveCount(1)
    await expect(page.getByRole('group', { name, exact: true })).toHaveCount(1)
  }
  await expect(form.getByRole('heading', { level: 3, name: 'Enemy die', exact: true })).toHaveCount(
    1,
  )
  // The root group stays plain text under the page's h1.
  await expect(page.getByRole('heading', { name: 'Rules', exact: true })).toHaveCount(0)
  const legends = await form.locator('legend').count()
  const headings = await form.locator('legend > h2, legend > h3').count()
  expect(headings).toBe(legends - 1)
})

test('/config: On this page links every section, and a link lands on it (critique pass 88)', async ({
  page,
}) => {
  await page.goto('/config')
  const nav = page.getByRole('navigation', { name: 'On this page:' })
  const form = page.getByRole('group', { name: 'Rules', exact: true })
  const headings = await form.getByRole('heading', { level: 2 }).allTextContents()
  await expect(nav.getByRole('link')).toHaveText(headings)
  await nav.getByRole('link', { name: 'Shop', exact: true }).click()
  await expect(page).toHaveURL(/\/config#cfg-shop$/)
  await expect(page.getByRole('heading', { level: 2, name: 'Shop', exact: true })).toBeInViewport()
})
