import {
  milestoneIds,
  milestoneOutOfReach,
  nextDraftText,
  trainingClosedText,
  upgradesReachable,
  upgradesReachNote,
} from '@survival/content'
import { openLevel, type Action, type GameState } from '@survival/engine'
import { GameIcon } from '../icons/GameIcon.tsx'
import { cardPriceText } from './CardView.tsx'
import { cardText } from './effectText.ts'
import { MilestoneList } from './MilestoneList.tsx'
import styles from './Play.module.css'
import { seatName, whose } from './PlayerPanel.tsx'
import { ofType } from './targets.ts'
import { materials, upgradeBuyLabel } from './upgradeLabel.ts'

type Props = Readonly<{ state: GameState; legal: readonly Action[]; act: (a: Action) => void }>

/** Who holds the current player's purse: "You have" solo, "Player N has" in co-op. */
const holder = (state: GameState): string =>
  state.players.length === 1 ? 'You have' : `${seatName(state, state.current)} has`

/**
 * The base board: health, the 2 upgrade tracks, Shop and Training Ground (bought, next, cost; Buy while a Build is active
 * on the base, at the price the engine charges after a Mason or Engineer cut; a tier no Build
 * card can buy reads "out of reach", with the reason), and the Shop offers (Buy when the figure
 * is on the base and the price is met). Under the Training Ground's tiers, while it is closed, a line
 * names the upgrade that opens it and its draft rounds; once it is open, the line names the round
 * whose end holds the next Skill draft (rules 10.8, 11.6).
 * When nothing can be bought but a tier is left in reach, it says how buying works, so materials
 * never look stuck. The
 * run's milestones close the panel, folded, with how many are met and how many the config and
 * content put out of reach (rule 1.4).
 */
export function BasePanel({ state, legal, act }: Props) {
  const upgrades = ofType(legal, 'buyUpgrade')
  const buys = ofType(legal, 'buyCard')
  const player = state.players[state.current]
  const reachable = upgradesReachable(state.config, state.content).map((u) => u.id)
  const reachNote = upgradesReachNote(state.config, state.content)
  const leftToBuy = reachable.some((id) => !state.upgrades.includes(id))
  const ids = milestoneIds(state.config.milestones)
  const outOfReach = ids.filter(
    (id) => !state.milestones.includes(id) && milestoneOutOfReach(id, state.config, state.content),
  ).length
  return (
    <section className={styles.panel} aria-labelledby="play-base-heading">
      <h2 id="play-base-heading" className={styles.panelTitle}>
        <GameIcon name="base" />{' '}
        <span key={state.base.health} className={styles.hit}>
          Base — {state.base.health} / {state.base.maxHealth} health
        </span>
      </h2>
      {(['shop', 'training'] as const).map((track) => (
        <div key={track} className={styles.track}>
          <span className={styles.trackName}>{track === 'shop' ? 'Shop' : 'Training Ground'}</span>
          <ol className={styles.tiers}>
            {state.content.upgrades
              .filter((u) => u.track === track)
              .sort((a, b) => a.tier - b.tier)
              .map((u) => {
                const bought = state.upgrades.includes(u.id)
                const buy = upgrades.find((a) => a.upgrade === u.id)
                return (
                  <li key={u.id} className={`${styles.tier} ${bought ? styles.bought : ''}`}>
                    {buy ? (
                      <button type="button" onClick={() => act(buy)}>
                        {upgradeBuyLabel(state, u.id)}
                      </button>
                    ) : (
                      <span>
                        {u.name}:{' '}
                        {bought
                          ? 'bought'
                          : reachable.includes(u.id)
                            ? materials(u.cost)
                            : 'out of reach'}
                      </span>
                    )}
                  </li>
                )
              })}
          </ol>
          {track === 'training' ? (
            openLevel(state, 'training') > 0 ? (
              <p className={`${styles.muted} ${styles.trackNote}`} data-testid="training-next">
                {nextDraftText(
                  state.config,
                  state.round,
                  state.players.every((p) => state.draftedPlayers.includes(p.id)),
                )}
              </p>
            ) : (
              <p className={`${styles.muted} ${styles.trackNote}`} data-testid="training-closed">
                {trainingClosedText(state.config, state.content)}
              </p>
            )
          ) : null}
        </div>
      ))}
      {reachNote ? (
        <p className={styles.muted} data-testid="upgrade-reach">
          Out of reach: {reachNote}.
        </p>
      ) : null}
      {upgrades.length === 0 && leftToBuy && player ? (
        <p className={styles.muted} data-testid="upgrade-hint">
          To buy an upgrade, stand on the Base tile and play a Build card, then pay its materials.
          {holder(state)} {materials(player.materials)}.
        </p>
      ) : null}
      <h3 className={styles.subTitle}>
        Shop offers{' '}
        {player ? (
          <>
            · {state.players.length === 1 ? 'you have' : holder(state)}{' '}
            <GameIcon name="currency" className={styles.currency} /> {player.currency} currency
          </>
        ) : null}
      </h3>
      {state.shopOffers.length === 0 ? (
        <p className={styles.muted}>
          The Shop opens when you buy the Shop I upgrade. Its cards cost currency, which you get for
          defeating enemies, not materials.
        </p>
      ) : (
        <>
          {buys.length === 0 ? (
            <p className={styles.muted}>
              Buy a card while {state.players.length === 1 ? 'your' : whose(state)} figure is on the
              Base tile, with enough currency.
            </p>
          ) : null}
          <ul className={styles.offers}>
            {state.shopOffers.map((id, i) => {
              const def = state.content.cards.find((c) => c.id === id)
              const buy = buys.find((a) => a.card === id)
              return (
                <li key={`${id}-${i}`} className={styles.offer}>
                  <strong>{def?.name ?? id}</strong>
                  <span className={styles.muted}>{def ? cardPriceText(def.cost) : 'Cost ?'}</span>
                  {def ? <span>{cardText(def, state.config)}</span> : null}
                  {buy ? (
                    <button type="button" onClick={() => act(buy)}>
                      Buy {def?.name ?? id}
                    </button>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </>
      )}
      <details className={styles.milestoneProgress} data-testid="milestone-progress">
        <summary>
          Milestones: {state.milestones.length} of {ids.length} met
          {outOfReach > 0 ? ` (${outOfReach} out of reach)` : ''}
        </summary>
        <MilestoneList state={state} />
      </details>
    </section>
  )
}
