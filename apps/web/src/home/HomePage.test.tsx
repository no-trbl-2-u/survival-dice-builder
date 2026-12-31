import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defaultContent, goalText, knockoutText, miniatureLimitText } from '@survival/content'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { rulesUrl } from '../decisions/Inline.tsx'
import { headFor, OG_IMAGE } from '../head.ts'
import { TAGLINE } from '../router.tsx'
import { NAV, routes } from '../routes.tsx'
import { HomePage } from './HomePage.tsx'

describe('HomePage', () => {
  it('says how many enemies each spawn node gets at every Combat, as /tiles does, and whom enemies head for (critique pass 49)', () => {
    render(<HomePage />)
    const enemies = screen.getByText(/An elite spawn node gets 1 elite at each Combat\./)
    expect(enemies.textContent).toMatch(/^Enemies: A spawn node gets 1 grunt at each Combat\. /)
    expect(enemies.textContent).toMatch(
      /Enemies head for the nearest Barricade, Tower or base hex and turn to a player only when the player is at least 2 hexes nearer\./,
    )
  })

  it('names the enemy limit past which a new enemy turns the grunt nearest the base into an elite (critique pass 63)', () => {
    const { container } = render(<HomePage />)
    const items = [...container.querySelectorAll('li')].map((li) => li.textContent ?? '')
    const enemies = items.find((text) => text.startsWith('Enemies:')) ?? ''
    expect(enemies).toContain(
      `An elite spawn node gets 1 elite at each Combat. ${miniatureLimitText(defaultContent.config)} Enemies head for`,
    )
    expect(enemies).toMatch(
      /At most 20 enemies stand on the map\. Past that, a new grunt or elite turns the grunt nearest the base into an elite instead\./,
    )
  })

  it("says when enemies move, in which order and how far, and each enemy's health (Spec v2 7.5, critique passes 43, 45)", () => {
    const { container } = render(<HomePage />)
    const items = [...container.querySelectorAll('li')].map((li) => li.textContent ?? '')
    expect(items.find((text) => text.startsWith('Enemies:'))).toMatch(
      /hexes nearer\. At each Combat, before the spawn nodes and elite spawn nodes spawn, each enemy, oldest first, moves up to 2 hexes toward its target and stops next to it\. A grunt has 2 health, an elite 14\.$/,
    )
  })

  it('keeps Prepare to the card halves, naming base upgrades and healing (critique pass 55); defenses, the map and enemies get their own items (critique pass 28)', () => {
    render(<HomePage />)
    const items = screen.getAllByRole('listitem').map((li) => li.textContent ?? '')
    expect(items).toContain(
      'Prepare: Play the top halves of your cards to move, gather materials, build Barricades and Towers, buy base upgrades and heal.',
    )
    expect(items.find((text) => text.startsWith('Defenses: A Barricade costs'))).toMatch(
      /The base starts with \d+ health\. The base upgrades are the Shop and Training tiers\. Each adds \d+ to the base's maximum health and to its health\. Build cards can buy only Shop I and Training I\.$/,
    )
    expect(
      items.find((text) => text.startsWith('The map: The run starts with the Base tile alone')),
    ).toMatch(
      /Each Countryside tile brings 1 or 2 gathering nodes and 1 spawn node. Each Core tile, drawn after them, brings 1 gathering node, 1 spawn node and 1 elite spawn node\. You cannot step onto a Lake or Mountain hex, a hex with an enemy or a hex where another player stands \(on the base too\)\. You can step onto a Barricade or a Tower\. Step off the edge/,
    )
    expect(items.find((text) => text.startsWith('Enemies: A spawn node gets'))).toBeTruthy()
  })

  it('says where materials come from, Shop cards included, before the prices that spend them (critique passes 34, 35)', () => {
    render(<HomePage />)
    const items = screen.getAllByRole('listitem').map((li) => li.textContent ?? '')
    expect(items).toContain(
      "Materials: Play a card's Gather option on a gathering node with no enemy on it to get its materials (2 materials for the starter Gather card). Each node gives its materials once, then it is spent for the rest of the run.",
    )
  })

  it('puts defenses, the map and enemies in their own labelled list, not more round steps (critique pass 29)', () => {
    render(<HomePage />)
    const steps = screen.getAllByRole('list').find((list) => list.tagName === 'OL')
    expect(steps?.querySelectorAll('li')).toHaveLength(2)
    const board = screen.getAllByRole('list', { name: 'On the board, every round:' })[0]
    expect(board?.tagName).toBe('UL')
    const items = [...(board?.querySelectorAll('li') ?? [])].map((li) => li.textContent ?? '')
    expect(items.map((text) => text.split(':')[0])).toEqual([
      'Materials',
      'Defenses',
      'The map',
      'Enemies',
    ])
  })

  it('says what a player starts with and how a round turns over, before how a run goes', () => {
    render(<HomePage />)
    expect(screen.getAllByRole('heading', { name: 'What you have' })[0]).toBeTruthy()
    const items = screen.getAllByRole('listitem').map((li) => li.textContent ?? '')
    expect(items).toContain('Start: You start on a free base hex of your choice, with 15 health.')
    expect(items.find((text) => text.startsWith('Dice: You start with 1 action die.'))).toBeTruthy()
    expect(items.find((text) => text.startsWith('Skills: You start with 4 Skills'))).toBeTruthy()
    const deck = items.find((text) => text.startsWith('Deck:'))
    expect(deck).toMatch(/Your deck holds 10 cards: 4 Move, 4 Gather, 1 Build and 1 Rest\./)
    expect(deck).toMatch(/the top half is for Prepare, the bottom half for Combat\.$/)
    expect(screen.getAllByText(/^Each round is Prepare, then Combat/)[0]?.textContent).toMatch(
      /When 2 or more play, you share one screen/,
    )
  })

  it('splits What you have into items, and gives the per-card Prepare and Combat actions after the round steps (critique pass 96)', () => {
    const { container } = render(<HomePage />)
    const have = container.querySelector('h2')?.nextElementSibling
    expect(have?.tagName).toBe('UL')
    expect(
      [...(have?.querySelectorAll('li') ?? [])].map((li) => li.textContent?.split(':')[0]),
    ).toEqual(['Start', 'Dice', 'Skills', 'Deck'])
    expect(have?.textContent).not.toMatch(/In Prepare|In Combat/)
    const cards = within(container).getByRole('list', { name: 'What your starter cards do:' })
    const items = [...(cards?.querySelectorAll('li') ?? [])].map((li) => li.textContent ?? '')
    expect(items).toEqual([
      'In Prepare: Move gives 2 movement (1 per step), Gather gathers 2 materials on a gathering node with no enemy on it, Build builds a Barricade or Tower (or buys a base upgrade on the Base tile) and Rest heals you 2 health.',
      'In Combat: Move gives 2 movement or starts an engagement, Gather starts an engagement or rerolls 1 die, Build repairs 2 health and Rest heals you 2 health or rerolls all your dice.',
    ])
    const steps = container.querySelector('ol')
    expect(
      steps && cards && steps.compareDocumentPosition(cards) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('says what a Repair option heals, in its own item (critique pass 45, 55)', () => {
    const { container } = render(<HomePage />)
    const items = [...container.querySelectorAll('li')].map((li) => li.textContent ?? '')
    expect(items.find((text) => text.startsWith('Repair:'))).toMatch(
      /^Repair: A card's Repair option gives the base that much health when you stand on the Base tile. Anywhere else it goes to the most damaged defense on or next to your hex\. Nothing heals above full health\.$/,
    )
    expect(items.find((text) => text.startsWith('Combat:'))).not.toMatch(/Repair option/)
  })

  it('explains guard once, in What you have, not again in the Combat step (critique pass 55)', () => {
    const { container } = render(<HomePage />)
    const text = container.textContent ?? ''
    expect(text.match(/guard: points that take enemy damage before your health/g)).toHaveLength(1)
    expect(text).not.toMatch(/Your guard takes the damage first/)
    expect(text).not.toMatch(/Any guard you have left is lost/)
  })

  it('drops the serial comma, as the rest of the site does (critique pass 25)', () => {
    /** A comma before the "and" or "or" that ends a list: "move, gather materials, and build". */
    const SERIAL = /,[^,;:.()]*, (?:and|or)\b/
    expect('move, gather materials, and build').toMatch(SERIAL)
    expect('move, gather materials and build').not.toMatch(SERIAL)
    const { container } = render(<HomePage />)
    const hits = (container.textContent ?? '').match(new RegExp(`[^.;:?]*${SERIAL.source}`, 'g'))
    // "Prepare, then Combat, and each phase": the commas set off "then Combat", not a list.
    expect((hits ?? []).filter((hit) => !hit.endsWith('Prepare, then Combat, and'))).toEqual([])
  })

  it('names both Combat models and where to choose Exchanges, in its own item (critique pass 55)', () => {
    const { container } = render(<HomePage />)
    const items = [...container.querySelectorAll('li')].map((li) => li.textContent ?? '')
    const combat = items.find((text) => text.startsWith('Combat:'))
    expect(combat).toMatch(
      /^Combat: First the enemies move, then the spawn nodes and elite spawn nodes spawn and each Tower shoots\. Play a card's Engage option \(on Move and Gather\) to start an engagement/,
    )
    expect(combat).toMatch(/This is the Combat in the written rules \(on GitHub\)\.$/)
    expect(combat).not.toMatch(/exchange/i)
    expect(items.find((text) => text.startsWith('Exchanges:'))).toBe(
      'Exchanges: The older Combat, kept for playtests. Choose it instead on the Play start panel (one run) or on the Config page (every new run). In each exchange you draw a new hand, roll, play cards and fire Skills. Then each enemy next to you that targets you rolls its enemy dice at you. The exchanges go on until every deck is empty. When the exchanges end, each enemy next to a Barricade, a Tower or the base hits one of them, as in the Combat step.',
    )
  })

  it('links the Play start panel and the Config page where the Exchanges item names them (critique pass 87)', () => {
    const { container } = render(<HomePage />)
    const item = [...container.querySelectorAll('li')].find((li) =>
      (li.textContent ?? '').startsWith('Exchanges:'),
    )
    const links = [...(item?.querySelectorAll('a') ?? [])].map((a) => [
      a.textContent,
      a.getAttribute('href'),
    ])
    expect(links).toEqual([
      ['Play start panel', '/play'],
      ['Config page', '/config'],
    ])
  })

  it('leads the Repair and Exchanges list in as more on Combat, not as more round steps (critique pass 85)', () => {
    const { container } = render(<HomePage />)
    const list = within(container).getByRole('list', { name: 'More on Combat:' })
    const items = [...list.querySelectorAll('li')].map((li) => li.textContent ?? '')
    expect(items.map((text) => text.split(':')[0])).toEqual(['Repair', 'Exchanges'])
  })

  it('says how the base and its defenses take damage when Combat ends', () => {
    const { container } = render(<HomePage />)
    const items = [...container.querySelectorAll('li')].map((li) => li.textContent ?? '')
    const combat = items.find((text) => text.startsWith('Combat:'))
    expect(combat).toMatch(/ When Combat ends, each enemy next to a Barricade/)
    expect(combat).toMatch(/the base\. A grunt deals 1 damage, an elite 3\./)
  })

  it('states the player count and knockout from config', () => {
    render(<HomePage />)
    expect(
      screen.getAllByText(
        /knocked out and comes back at the start of the next round on a free base hex of their choice, with half/,
      )[0],
    ).toBeTruthy()
    expect(screen.getAllByText(/for 1 to 4 players/)[0]).toBeTruthy()
  })

  it('gives the knockout rule its own labelled paragraph, apart from the goal and milestones (critique pass 96)', () => {
    const { container } = render(<HomePage />)
    const paragraphs = [...container.querySelectorAll('p')].map((p) => p.textContent ?? '')
    const knockout = paragraphs.filter((text) => text.includes('is knocked out'))
    expect(knockout).toEqual([`Knockout: ${knockoutText(defaultContent.config)}`])
    const goal = paragraphs.find((text) => text.startsWith(goalText())) ?? ''
    expect(goal).not.toContain('knocked out')
    expect(paragraphs.indexOf(knockout[0] ?? '')).toBe(paragraphs.indexOf(goal) + 1)
  })

  it('says the game is co-op and what a player does each round, without repeating the tagline', () => {
    render(<HomePage />)
    const pitch = screen.getAllByText(
      /A co-op survival dice-builder for 1 to 4 players on one screen: each round you move, gather materials and build on a hex map, then fight the enemies with your cards and dice\./,
    )[0]
    expect(pitch).toBeTruthy()
    expect(pitch?.textContent?.match(/defend/gi)?.length).toBe(1)
  })

  it('says how levels, the Shop and the Skill draft work, with numbers from config', () => {
    render(<HomePage />)
    expect(screen.getAllByText(/Level 2 needs 3 experience/)[0]).toBeTruthy()
    expect(
      screen.getAllByText(/Stand on the Base tile and buy Shop I .* 4 materials/)[0],
    ).toBeTruthy()
    expect(
      screen.getAllByText(
        /Stand on the Base tile and buy Training I \(play a Build card and pay 3 materials\)/,
      )[0],
    ).toBeTruthy()
    expect(
      screen.getAllByText(
        /A card costs 3 currency, which .* Base tile\. A card you buy goes to your discard pile and adds to your deck\./,
      )[0],
    ).toBeTruthy()
    expect(screen.queryByText(/no starter card leaves it/)).toBeNull()
    expect(screen.queryByText(/Level up, buy cards in the Shop, and draft Skills/)).toBeNull()
  })

  it('says what building your dice means under How you grow, as the tagline promises, naming the Training Ground (critique passes 74 and 89)', () => {
    const { container } = render(<HomePage />)
    const grow = [...container.querySelectorAll('p')].find((p) =>
      p.textContent?.startsWith('Building your dice means'),
    )
    expect(grow?.textContent).toBe(
      'Building your dice means growing what you roll and what you roll for: more action dice as you level, more cards from the Shop and more Skills from the Training Ground. The faces on each die stay the same.',
    )
    expect(grow?.previousElementSibling?.textContent).toBe('How you grow')
  })

  it('links the Decisions page from the Also line', () => {
    render(<HomePage />)
    const link = screen.getAllByRole('link', { name: 'the Decisions page' })[0]
    expect(link?.getAttribute('href')).toBe('/decisions')
    expect(
      screen.getAllByText(/open rule readings, open checks and recent rulings/)[0],
    ).toBeTruthy()
    expect(screen.queryByText(/rule readings that wait on the designer/)).toBeNull()
    expect(screen.queryByText(/open rules questions/)).toBeNull()
    expect(screen.queryByText(/wait on you/)).toBeNull()
  })

  it('says what each page on the Also line is for (critique pass 44)', () => {
    const { container } = render(<HomePage />)
    const text = container.textContent ?? ''
    expect(text).toContain('Tile sheet (every map tile, hex by hex)')
    expect(text).toContain('Config page (change a rule for your next runs)')
    expect(text).toContain('Credits (every asset and its license).')
    expect(text).toContain('Engine console (play the rules engine one action at a time)')
  })

  it('names the pages on the Also line by their nav labels and headings', () => {
    render(<HomePage />)
    for (const [path, label] of NAV) {
      if (path === '/tiles' || path === '/config' || path === '/credits' || path === '/debug') {
        const link = screen.getAllByRole('link', { name: label })[0]
        expect(link?.getAttribute('href')).toBe(path)
      }
    }
    expect(screen.queryByRole('link', { name: 'the map tiles' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'the rules config' })).toBeNull()
    expect(screen.queryByText(/proposed tiles/)).toBeNull()
  })

  it('links the written rules it cites, and says the link leaves the site for GitHub', () => {
    render(<HomePage />)
    const link = screen.getAllByRole('link', { name: 'written rules' })[0]
    expect(link?.getAttribute('href')).toBe(rulesUrl)
    expect(link?.nextSibling?.textContent).toMatch(/^ \(on GitHub\)\./)
    expect(rulesUrl).toMatch(/\/blob\/main\/spec\/01-spec-v2-rules\.md$/)
  })

  it('opens with the tagline the home description, the preview image and the og-card say (critique pass 39)', () => {
    render(<HomePage />)
    const pitch = screen.getAllByText(/A co-op survival dice-builder/)[0]
    expect(pitch?.textContent).toMatch(new RegExp(`^${TAGLINE}\\. A co-op`))
    const home = routes.find((r) => r.path === '/')
    expect(home && headFor(home).description).toBe(`${TAGLINE}: a co-op survival dice-builder.`)
    expect(OG_IMAGE.alt).toContain(`"${TAGLINE}."`)
    const ogCard = fs.readFileSync(
      path.join(
        path.dirname(fileURLToPath(import.meta.url)),
        '..',
        '..',
        '..',
        '..',
        'scripts',
        'og-card.mjs',
      ),
      'utf-8',
    )
    expect(ogCard).toContain(`<p>${TAGLINE}.</p>`)
  })
})
