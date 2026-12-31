import {
  boughtCardsHomeText,
  combatOpenText,
  combatText,
  defaultContent,
  defenseText,
  enemyHealthText,
  enemyMoveText,
  goalText,
  milestoneText,
  moveBlockText,
  miniatureLimitText,
  knockoutText,
  levelText,
  materialsText,
  playersText,
  repairText,
  revealText,
  roundText,
  shopText,
  siegeText,
  spawnText,
  startHomeParts,
  targetText,
  tileSitesText,
  trainingText,
} from '@survival/content'
import { rulesUrl } from '../decisions/Inline.tsx'
import { HexTile } from '../map/HexTile.tsx'
import { TAGLINE } from '../router.tsx'
import styles from './HomePage.module.css'

/** `/` describes the default rules: every rule phrase comes from `ruleText`. */
const config = defaultContent.config
const start = startHomeParts(config, defaultContent)

/** `/`: what the game is, what you start with, how a run goes, and the way in. */
export function HomePage() {
  return (
    <div className={styles.home}>
      <div className={styles.text}>
        <p className={styles.pitch}>
          {TAGLINE}. A co-op survival dice-builder for {playersText(config)} on one screen: each
          round you move, gather materials and build on a hex map, then fight the enemies with your
          cards and dice.
        </p>
        <a className={styles.start} href="/play">
          Start a run
        </a>
        <h2 className={styles.heading}>What you have</h2>
        <ul className={styles.board}>
          <li>
            <strong>Start:</strong> {start.start}
          </li>
          <li>
            <strong>Dice:</strong> {start.dice}
          </li>
          <li>
            <strong>Skills:</strong> {start.skills}
          </li>
          <li>
            <strong>Deck:</strong> {start.deck}
          </li>
        </ul>
        <h2 className={styles.heading}>How a run goes</h2>
        <p>{roundText(config)}</p>
        <ol className={styles.steps}>
          <li>
            <strong>Prepare:</strong> Play the top halves of your cards to move, gather materials,
            build Barricades and Towers, buy base upgrades and heal.
          </li>
          <li>
            <strong>Combat:</strong> {combatOpenText(defaultContent)}{' '}
            {combatText(config, 'engage', defaultContent, { guard: false })}{' '}
            {siegeText(defaultContent)} This is the Combat in the{' '}
            <a href={rulesUrl}>written rules</a> (on GitHub).
          </li>
        </ol>
        {start.prepare || start.combat ? (
          <>
            <p id="home-cards">What your starter cards do:</p>
            <ul className={styles.board} aria-labelledby="home-cards">
              {start.prepare ? (
                <li>
                  <strong>In Prepare:</strong> {start.prepare}
                </li>
              ) : null}
              {start.combat ? (
                <li>
                  <strong>In Combat:</strong> {start.combat}
                </li>
              ) : null}
            </ul>
          </>
        ) : null}
        <p id="home-combat-more">More on Combat:</p>
        <ul className={styles.board} aria-labelledby="home-combat-more">
          <li>
            <strong>Repair:</strong> {repairText()}
          </li>
          <li>
            <strong>Exchanges:</strong> The older Combat, kept for playtests. Choose it instead on
            the <a href="/play">Play start panel</a> (one run) or on the{' '}
            <a href="/config">Config page</a> (every new run).{' '}
            {combatText(config, 'exchange', defaultContent)} When the exchanges end, each enemy next
            to a Barricade, a Tower or the base hits one of them, as in the Combat step.
          </li>
        </ul>
        <p id="home-board">On the board, every round:</p>
        <ul className={styles.board} aria-labelledby="home-board">
          <li>
            <strong>Materials:</strong> {materialsText(config, defaultContent)}
          </li>
          <li>
            <strong>Defenses:</strong> {defenseText(config, defaultContent)}
          </li>
          <li>
            <strong>The map:</strong> {tileSitesText(defaultContent)} {moveBlockText(config)}{' '}
            {revealText(config)}
          </li>
          <li>
            <strong>Enemies:</strong> {spawnText(config)} {miniatureLimitText(config)}{' '}
            {targetText(config)} {enemyMoveText(config)} {enemyHealthText(defaultContent)}
          </li>
        </ul>
        <p>
          {goalText()} {milestoneText(config, defaultContent)}
        </p>
        <p>
          <strong>Knockout:</strong> {knockoutText(config)}
        </p>
        <h2 className={styles.heading}>How you grow</h2>
        <p>
          Building your dice means growing what you roll and what you roll for: more action dice as
          you level, more cards from the Shop and more Skills from the Training Ground. The faces on
          each die stay the same.
        </p>
        <ul className={styles.steps}>
          <li>
            <strong>Levels:</strong> {levelText(config, defaultContent)}
          </li>
          <li>
            <strong>Shop:</strong> {shopText(config, defaultContent)} {boughtCardsHomeText(config)}
          </li>
          <li>
            <strong>Skills:</strong> {trainingText(config, defaultContent)}
          </li>
        </ul>
        <p className={styles.more}>
          Also: the <a href="/tiles">Tile sheet</a> (every map tile, hex by hex), the{' '}
          <a href="/config">Config</a> page (change a rule for your next runs),{' '}
          <a href="/decisions">the Decisions page</a> (open rule readings, open checks and recent
          rulings), the <a href="/debug">Engine console</a> (play the rules engine one action at a
          time) and <a href="/credits">Credits</a> (every asset and its license).
        </p>
      </div>
      <div className={styles.art} aria-hidden="true">
        <HexTile center={{ q: 0, r: 0 }} />
      </div>
    </div>
  )
}
