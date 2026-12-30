import {
  defaultContent,
  IMPASSABLE,
  revealText,
  siteText,
  type Site,
  type Terrain,
  type TileDef,
} from '@survival/content'
import { GameIcon } from '../icons/GameIcon.tsx'
import { SITE_ICON } from '../icons/gameIcons.ts'
import {
  capitalize,
  HEX_LIST_ORDER,
  HEX_POSITION,
  SITE_LABEL,
  tileHexLabel,
  TileView,
} from './TileView.tsx'
import styles from './TileSheet.module.css'

const TERRAINS: readonly Terrain[] = ['plains', 'forest', 'hills', 'wasteland', 'lake', 'mountain']
const SITES: readonly Site[] = ['base', 'gathering-node', 'spawn-node', 'elite-spawn-node']
const KINDS: readonly (readonly [TileDef['kind'], string])[] = [
  ['base', 'Base tile'],
  ['countryside', 'Countryside tiles'],
  ['core', 'Core tiles'],
]

/** "a, b and c": a list joined with commas and a final "and". */
const andList = (items: readonly string[]) =>
  items.length > 1
    ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
    : (items[0] ?? '')

/** "1 Base tile, 3 Countryside tiles and 5 Core tiles", counted from the content. */
function kindSummary(tiles: readonly TileDef[]): string {
  return andList(
    KINDS.map(([kind, heading]) => {
      const n = tiles.filter((t) => t.kind === kind).length
      return `${n} ${n === 1 ? heading.replace(/s$/, '') : heading.replace(/(tile)$/, '$1s')}`
    }),
  )
}

/**
 * Counts each site printed on a tile, for the caption, named as the site legend names it:
 * "2 gathering nodes and 1 spawn node".
 */
function siteSummary(sites: readonly (Site | null)[]): string {
  return andList(
    SITES.map((s) => [s, sites.filter((x) => x === s).length] as const)
      .filter(([, n]) => n > 0)
      .map(([s, n]) => `${n} ${SITE_LABEL[s]}${n > 1 ? 's' : ''}`),
  )
}

/**
 * The caption under a tile's name: its sites counted, or for the Base tile that every hex is
 * the base (3.6), since it prints the base icon on its center only. A tile whose hexes share one
 * label shows no summary, since its one hex line ("All 7 hexes: Plains, base") already says it.
 */
function tileSummary(tile: TileDef): string {
  return tile.kind === 'base'
    ? `All ${tile.hexes.length} hexes are the base`
    : siteSummary(tile.hexes.map((h) => h.site))
}

/**
 * The one label every hex of a tile shares ("Plains, base" on the Base tile, rule 3.6), or null
 * when its hexes differ. A tile whose 7 hexes read the same lists them in one line, so a screen
 * reader does not hear the same row 7 times.
 */
function sharedHexLabel(tile: TileDef): string | null {
  const labels = new Set(tile.hexes.map((hex) => tileHexLabel(tile, hex)))
  return labels.size === 1 ? ([...labels][0] ?? null) : null
}

/**
 * The tile layouts (spec phase 1) the game on the Play page builds its map from: every tile
 * in `tiles.json`, grouped by kind, with a terrain and site legend. Each legend has a visible
 * heading ("Terrain", "Sites") that names its list, so a sighted reader sees where one ends. The outer
 * section takes no name from the lede, so a screen reader does not read the whole lede as a region
 * name; the page H1 already names the page. The lede links the Play page,
 * as the home page links every page it names. The lede says when a tile
 * joins the map (`revealText`, the step off the edge and its movement cost). Terrain only matters for
 * entering a hex (rule 3.4), so the legend says which terrains block moves and that the rest do not.
 */
export function TileSheet() {
  const { tiles } = defaultContent
  return (
    <section>
      <p id="tiles-intro">
        The game on <a href="/play">the Play page</a> builds its map from these {tiles.length}{' '}
        tiles: {kindSummary(tiles)}. The Base tile starts in the center. The Countryside tiles are
        drawn before the Core tiles. {revealText(defaultContent.config)} Under each tile, its 7
        hexes are listed by position with their terrain and site. When all 7 are the same, one line
        names them.
      </p>
      <h2 id="tiles-terrain">Terrain</h2>
      <ul className={styles.legend} aria-labelledby="tiles-terrain">
        {TERRAINS.map((t) => (
          <li key={t}>
            <span className={`${styles.swatch} ${styles[t] ?? ''}`} aria-hidden="true" />
            {capitalize(t)}
            {IMPASSABLE.includes(t) ? ' (impassable)' : ' (no effect on movement)'}
          </li>
        ))}
      </ul>
      <h2 id="tiles-sites">Sites</h2>
      <ul className={`${styles.legend} ${styles.sites}`} aria-labelledby="tiles-sites">
        {SITES.map((s) => (
          <li key={s} data-site-legend={s}>
            <GameIcon name={SITE_ICON[s]} className={styles.siteIcon} size="1.25rem" />
            {capitalize(SITE_LABEL[s])}: {siteText(s, defaultContent.config, defaultContent)}
          </li>
        ))}
      </ul>
      {KINDS.map(([kind, heading]) => (
        <section key={kind} aria-labelledby={`tiles-${kind}`} data-tile-kind={kind}>
          <h2 id={`tiles-${kind}`}>{heading}</h2>
          <div className={styles.grid}>
            {tiles
              .filter((tile) => tile.kind === kind)
              .map((tile) => ({ tile, shared: sharedHexLabel(tile) }))
              .map(({ tile, shared }) => (
                <figure
                  key={tile.id}
                  className={styles.card}
                  data-tile={tile.id}
                  aria-labelledby={`tile-${tile.id}-name`}
                >
                  <TileView tile={tile} />
                  <figcaption>
                    <h3 id={`tile-${tile.id}-name`} className={styles.name}>
                      {tile.name}
                    </h3>
                    {shared === null ? tileSummary(tile) : null}
                    <ul className={styles.hexList} aria-label={`${tile.name} hexes`}>
                      {shared !== null ? (
                        <li data-hex-row="all">
                          <span className={styles.position}>All {tile.hexes.length} hexes:</span>{' '}
                          {shared}
                        </li>
                      ) : (
                        HEX_LIST_ORDER.map((i) => {
                          const hex = tile.hexes[i]
                          return hex ? (
                            <li key={i} data-hex-row={i}>
                              <span className={styles.position}>{HEX_POSITION[i]}:</span>{' '}
                              {tileHexLabel(tile, hex)}
                            </li>
                          ) : null
                        })
                      )}
                    </ul>
                  </figcaption>
                </figure>
              ))}
          </div>
        </section>
      ))}
    </section>
  )
}
