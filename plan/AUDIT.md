# Site audit

> Latest findings from `/iterate audit`. Rewritten on each audit
> pass. `[needs-user-call]` rows below are durable.

> Bias: external-critique MED (set via oversight 2026-10-11)

# Site audit — 2026-12-11 (pass 599, cloud tick)

Pass 598 pinned a returning figure in seat 2 handing the round back to seat 1 (fe5c837). No issues wait for triage. Critique pass 75 ran 7 commits ago and less than 24 hours ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 48 ran 9 commits ago and less than 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This pass takes the `dieRerolled` survivor pass 598 left in `api/applyAction.ts`. The top finding: a single `rerollDie` can report the face the die had before the reroll instead of the face it now shows, and every test stays green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). The existing tests count `dieRerolled` events or read their die index, never their face. A new test in `test/engage.test.ts` plays Haul's reroll inside an engagement, sets the die to a face other than the one the next roll gives, and pins the new die face, the run rng moved on by one roll, and the full event. The mutation fails it, and `RULES-COVERAGE.md` cites it on the Combat v3 engagement steps row. Survivors left for later passes: the `dieKept` flag read from the new state, `asFace` on an assignment, the `unassignDie` filter and its event, the `revealStepBlocked` hexes left, and the `moved` cost. The next pass takes one of these or `phases/advance.ts`.

## Top 5 findings (scored)

### [x] [2.7] tests: the face a single reroll reports is unpinned
- category: tests
- impact: 3
- ease: 9
- next: reroll one die off a face other than the next roll, pin the event face, die face and rng
- issue: #656
- fixed: (this commit)

# Site audit — 2026-12-11 (pass 598, cloud tick)

Pass 597 pinned the default Engage option for a card with no Combat list (909d8c4). No issues wait for triage. Critique pass 75 ran 6 commits ago and less than 24 hours ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 48 ran 8 commits ago and less than 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The last 2 `combat/engage.ts` survivors are equivalent: an engagement always has an exchange, so the `ignoreHits ?? 0` fallback is never used, and a defense kind missing from the content (the max of 0) cannot pass the content schema. This fresh pass mutated `api/applyAction.ts`, which no pass had mutated (29 mutations, 10 survivors across every vitest suite). The top finding: when a knocked-out player in seat 2 places the figure last at the round start, the handover to seat 1 (`current: 0`) can be dropped and every test stays green. The returning player would then take the first Prepare turn (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). The other parts of that handover are equivalent: the round start already sets `turnFresh`, and in setup the advance to Prepare sets seat 1 anyway. A new test in `test/knockout.test.ts` knocks out p2 of 2 at a round start and turns p2's discard pile into the deck. p2 waits to place the figure. Once p2 places it, seat 1 is current and draws, p2 has no hand, and every event after `figurePlaced` is p1's. The mutation fails it, and `RULES-COVERAGE.md` cites it on the knockout row. Survivors left for later passes: the `dieRerolled` face read from the new dice, the `dieKept` flag read from the new state, `asFace` on an assignment, the `unassignDie` filter and its event, the `revealStepBlocked` hexes left, and the `moved` cost. The next pass takes one of these or `phases/advance.ts`.

## Top 5 findings (scored)

### [x] [2.7] tests: a returning figure in seat 2 handing the round to seat 1 is unpinned
- category: tests
- impact: 3
- ease: 9
- next: knock out seat 2 at a round start, place the figure, pin seat 1 drawing first
- issue: #655
- fixed: (this commit)

# Site audit — 2026-12-11 (pass 597, cloud tick)

Pass 596 pinned the enemy dice rolling oldest first in an engagement (04cfbe4). No issues wait for triage. Critique pass 75 ran 5 commits ago and less than 24 hours ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 48 ran 7 commits ago and less than 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This pass takes the default Engage survivor pass 592 left in `combat/engage.ts`. The top finding: `combatOptions` gives a card with no Combat list of its own one Engage option, but every card in the default content has its own list, so changing the fallback to an empty list leaves every test green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new test in `test/engage.test.ts` drops the Sprint's Combat list from the content: between engagements the card offers Engage (option 0) and a discard, nothing else, and playing that Engage starts an engagement with the card out of the hand. The mutation fails it, and `RULES-COVERAGE.md` cites it on the Combat v3 engagement steps row. Survivors left for later passes: the unknown-defense max of 0 and the `ignoreHits` fallback. The next pass takes one of these or a fresh module (`phases/advance.ts`, `api/applyAction.ts`).

## Top 5 findings (scored)

### [x] [2.7] tests: the default Engage option for a card with no Combat list is unpinned
- category: tests
- impact: 3
- ease: 9
- next: drop a card's Combat list from the content and pin its Engage and discard choices
- issue: #654
- fixed: (this commit)

# Site audit — 2026-12-11 (pass 596, cloud tick)

Pass 595 pinned the health a base Repair reports giving back (25b7244). No issues wait for triage. Critique pass 75 ran 4 commits ago and less than 24 hours ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 48 ran 6 commits ago and less than 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This pass takes the enemy dice order survivor pass 592 left in `combat/engage.ts`. The top finding: `startEngagement` rolls the enemy dice of the enemies next to the player oldest first, and dropping that sort (state order) leaves every test green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). The order decides which enemy each rng draw goes to, so replays depend on it. A new test in `test/engage.test.ts` lists an elite e12 and grunts e3 and e2 out of age order: the dice come as e2, e3, e12, e12 (number order, not text order, and an elite rolls 2), and reversing the state list gives the same roll. The mutation fails it, and `RULES-COVERAGE.md` cites it on the Combat v3 engagement steps row. Survivors left for later passes: the unknown-defense max of 0, the `ignoreHits` fallback, and the default Engage option for a card with no combat list. The next pass takes one of these or a fresh module (`phases/advance.ts`, `api/applyAction.ts`).

## Top 5 findings (scored)

### [x] [2.7] tests: the enemy dice age order in an engagement is unpinned
- category: tests
- impact: 3
- ease: 9
- next: pin the enemy dice order for enemies listed out of age order
- issue: #653
- fixed: (this commit)

# Site audit — 2026-12-11 (pass 595, cloud tick)

Pass 594 pinned the run rng and kept flags after a "reroll all" in an engagement (5d50462). No issues wait for triage. Critique pass 75 ran 3 commits ago and less than 24 hours ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 48 ran 6 commits ago and less than 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This pass takes the base repair survivor pass 592 left in `combat/engage.ts`. The top finding: the `repaired` event of a Repair on the base can report the card's Repair value instead of the health given back, and every test stays green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). The base tests checked only `base.health`. A new test in `test/spec-v2.test.ts` pins the full event for a Repair 5 at 1 below the maximum (amount 1, health at the maximum) and a Repair 2 at 3 below (amount 2), and that the input state is unchanged. The mutation fails it, and `RULES-COVERAGE.md` cites it on the 7.9, 12.5 row. Survivors left for later passes: the enemy dice not being in age order, the unknown-defense max of 0, the `ignoreHits` fallback, and the default Engage option for a card with no combat list. The next pass takes one of these or a fresh module (`phases/advance.ts`, `api/applyAction.ts`).

## Top 5 findings (scored)

### [x] [2.7] tests: the base Repair event amount is unpinned
- category: tests
- impact: 3
- ease: 9
- next: pin the full `repaired` event for a capped and an uncapped base repair
- issue: #652
- fixed: (this commit)

# Site audit — 2026-12-11 (pass 594, cloud tick)

Pass 593 reworded the /config intro to say most rule values can be changed (8306350). No issues wait for triage. Critique pass 75 ran 2 commits ago and less than 24 hours ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 48 ran 5 commits ago and less than 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This pass takes the `rerollFree` survivor pass 592 left in `combat/engage.ts`. The top finding: after a "reroll all" inside an engagement, keeping the run rng unchanged or dropping each die's kept flag leaves every test green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new test in `test/engage.test.ts` plays Rest's "reroll all" with 1 die on a Skill, 1 kept die and 1 unkept die. The run rng moves on past exactly 2 rolls, the die on the Skill stays as it is, and the 2 rerolled dice keep their kept flags (true, false). All 3 mutations fail it (rng unchanged, kept flags all false, kept flags taken from the reroll), and `RULES-COVERAGE.md` cites it on the Combat v3 engagement steps row. Survivors left for later passes: the enemy dice not being in age order, the base repair `amount` in the event, the unknown-defense max of 0, the `ignoreHits` fallback, and the default Engage option for a card with no combat list. The next pass takes one of these or a fresh module (`phases/advance.ts`, `api/applyAction.ts`).

## Top 5 findings (scored)

### [x] [2.7] tests: "reroll all" in an engagement leaves its rng and kept flags unpinned
- category: tests
- impact: 3
- ease: 9
- next: pin the run rng and each die's kept flag after Rest's "reroll all"
- issue: #651
- fixed: (this commit)

# Site audit — 2026-12-11 (pass 593, cloud tick)

Pass 592 pinned a heal card played inside an engagement (1f9cf15). Critique pass 75 ran at that commit (313fca2) and filed 2 rows. No issues wait for triage. Critique pass 75 ran 1 commit ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 48 ran 4 commits ago and less than 48 hours ago, so its window is shut. The top finding is the pass 75 MED critique row: the /config intro and the route description say any rule value can be changed, but defense stats, Shop prices and the currency per enemy live in the content and have no field (impact 5, ease 9: 4.5, x1.5 for the MED critique bias: 6.75). The intro and the route description now say "Change most rule values and options", and the Base group says which values are fixed in this build. The config e2e pins both. The other Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The next pass returns to the mutation survivors (`rerollFree` rng, `phases/advance.ts`, `api/applyAction.ts`).

## Top 5 findings (scored)

### [x] [6.8] external-critique: /config says any rule value can be changed; defense and Shop prices have no field
- category: external-critique
- impact: 5
- ease: 9
- next: reword the intro and route description, add a Base group note
- issue: #650
- fixed: (this commit)

# Site audit — 2026-12-10 (pass 592, cloud tick)

Pass 591 pinned the Combat v3 card choices between and inside engagements (aac4609). No issues wait for triage. Critique pass 74 ran 10 commits ago and less than 24 hours ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 48 ran 1 commit ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated `combat/engage.ts`, which no pass had mutated (75 mutations, 18 survivors across the engine, bot, content and tools tests). The top finding: inside an engagement, a heal card can heal nothing, lose its `cardPlayed` event, or be tagged 7.7 instead of 7.8, and every test stays green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). Pass 591 pinned that Bandage offers its heal inside an engagement, but not what playing it does. A new test in `test/engage.test.ts` plays Bandage's heal inside an engagement at 10 health: the card goes from the hand to the table (not the discard pile), the player is at 12 at once, the events open with `cardPlayed` and `healed` tagged 7.8, and the engagement goes on. All 4 mutations fail it, and `RULES-COVERAGE.md` cites it on the Combat v3 engagement steps row. Survivors left for later passes: `rerollFree` keeping the run rng unchanged or dropping the kept flags, the enemy dice not being in age order, the base repair `amount` in the event, the unknown-defense max of 0, the `ignoreHits` fallback, and the default Engage option for a card with no combat list. Likely equivalent: the `endCards` step (never reached under engage), the `finishEngagement` throw, the `rerollFree` and siege missing-state guards, and `playOption` on an Engage or reroll outside an engagement (never offered). The next pass takes the `rerollFree` rng survivor or a fresh module (`phases/advance.ts`, `api/applyAction.ts`).

## Top 5 findings (scored)

### [x] [2.7] tests: a heal card played inside an engagement is unpinned
- category: tests
- impact: 3
- ease: 9
- next: play Bandage's heal inside an engagement and pin the table, health and events
- issue: #649
- fixed: (this commit)

# Site audit — 2026-12-10 (pass 591, cloud tick)

Pass 590 pinned `createGame` refusing a fractional player count, an unknown preset and content with no Base tile (dd6c913). No issues wait for triage. Critique pass 74 ran 8 commits ago and less than 24 hours ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 47 ran 19 commits ago and less than 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated `api/legalActions.ts`, which no pass had mutated (32 mutations, 13 survivors across the engine, tools and web tests). 3 survivors are equivalent: under the engage model an engagement never enters the `cards` step, so `engagementCardChoices` only feeds the assign step through its `playOption` filter, and its `endCards` entry and that filter cannot be seen. The top finding: dropping the discard of each card between engagements, or the heal options a card adds inside an engagement, leaves every test green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new test in `test/engage.test.ts` pins the whole list between engagements for a Sprint, Bandage, Forage and Mason hand (Move, Heal, Repair and Engage options, then a discard for each card, never a reroll), and the cards an engagement can add (heal and reroll, never Repair). Both mutations fail it, and `RULES-COVERAGE.md` cites it on the Combat v3 engagement steps row. 8 survivors remain for later passes: the `ended` and empty-core guards, the `prepare` phase check, the `!exchange` fallback, the `maxRolls` bound in the exchange roll step, the "already on a Skill" reroll guard, the engage assign `fired` filter, and the unassign list in the exchange assign step. Most of these sit on the exchange model, which is no longer the default. The next pass takes the `maxRolls` bound or a fresh module (`phases/advance.ts`, `combat/engage.ts`, `api/applyAction.ts`).

## Top 5 findings (scored)

### [x] [2.7] tests: the Combat v3 card choices in `legalActions` are unpinned
- category: tests
- impact: 3
- ease: 9
- next: pin the list between engagements and the cards an engagement can add
- issue: #648
- fixed: (this commit)

# Site audit — 2026-12-10 (pass 590, cloud tick)

Pass 589 pinned each rng float being a 32-bit output over 2^32 (b2ada76). No issues wait for triage. Critique pass 74 ran 7 commits ago and less than 24 hours ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 47 ran 18 commits ago and less than 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated `map/base.ts`, `map/tiles.ts`, `api/serialize.ts` and `api/createGame.ts`, which no pass had mutated (40 mutations, 10 survivors). 7 survivors are equivalent because every tile has 7 hexes (schema rule 3.1). In `nearestBaseHex`, dropping or flipping the "centre first" tie-break changes nothing: the centre is never nearest unless the hex is the centre itself. In `canAttackBase`, dropping the "on a Base tile hex" check changes nothing, because every outer Base tile hex is next to the centre. In `placeTile`, the default round is unused: both callers pass a round. Dropping the `pos` guard and the negative wrap in the lattice index also change nothing, and the `slotCovering` throw cannot be reached. The top finding: `createGame` refuses a player count that is not a whole number, an unknown deck preset and content with no Base tile. Dropping any of these 3 refusals leaves every test green (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). A new test in `test/coop.test.ts` pins players 1.5 and NaN. A new test in `test/api.test.ts` pins the unknown preset and the content without a Base tile. All 3 mutations fail them, and `RULES-COVERAGE.md` cites both tests. The other 30 mutations each fail a test already. The next pass picks a fresh module to mutate (`phases/advance.ts`, `combat/engage.ts`, `api/applyAction.ts` and `api/legalActions.ts` are left).

## Top 5 findings (scored)

### [x] [1.8] tests: `createGame`'s 3 setup refusals are unpinned
- category: tests
- impact: 2
- ease: 9
- next: pin players 1.5 and NaN, an unknown deck preset, and content without a Base tile
- issue: #647
- fixed: (this commit)

# Site audit — 2026-12-10 (pass 589, cloud tick)

Pass 588 pinned a spawn with no free hex on the map changing nothing (fc0c61f). No issues wait for triage. Critique pass 74 ran 6 commits ago and less than 24 hours ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 47 ran 17 commits ago and less than 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated `rng/rng.ts`, which no pass had mutated (21 mutations, 1 survivor). The top finding: `nextFloat` dividing by 2^32 - 1 instead of 2^32 leaves every test green (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). With that change an output of 0xFFFFFFFF gives a float of exactly 1, and `nextInt` could return n, one past its range; the range property test only samples random seeds and never meets that output. A new test in `rng/rng.test.ts` pins the first float for seed 0 exactly and checks, over random seeds, that every float times 2^32 is a whole number from 0 to 2^32 - 1. The mutation fails it. The other 20 mutations (the seed normalising, every mixing constant and shift, the state step, `Math.floor`, each rng hand-off and the Fisher-Yates loop bounds and swap) each fail a test already, mostly the golden replays. The next pass picks a fresh module to mutate.

## Top 5 findings (scored)

### [x] [1.8] tests: `nextFloat` dividing by 2^32 is unpinned
- category: tests
- impact: 2
- ease: 9
- next: pin that each float is k / 2^32 with k at most 2^32 - 1
- issue: #646
- fixed: (this commit)

# Site audit — 2026-12-10 (pass 588, cloud tick)

Pass 587 said on / what building your dice means, under How you grow (c59c03e). No issues wait for triage. Critique pass 74 ran 5 commits ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 47 ran 16 commits ago and less than 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated `map/spawn.ts`, which no pass had mutated (29 mutations, 2 survivors). Dropping the "node is free" shortcut in `spawnHex` is equivalent: the sort puts the node itself first, at distance 0. The top finding: when no hex on the map is free, `spawnEnemy` may change the state (for example use up an enemy id) and every test stays green (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). No test spawned onto a map with no free hex. A new test in `test/enemies.test.ts` fills a 5-hex corridor (the base, the figure, 3 grunts) under the miniature limit: a new grunt or elite is not placed, no event fires and the same state comes back. The mutation fails it. `RULES-COVERAGE.md` cites it on the 9.8 [006] row. The other 27 mutations (each `enemyCanEnter` check, the spill-over sort keys, the grunt-to-elite pick and its hex, health, ids, `capReachedRound`, the level raise, the limit comparison, event rules, `nodeKind`) each fail a test already. The next pass picks a fresh module to mutate.

## Top 5 findings (scored)

### [x] [1.8] tests: a spawn with no free hex on the map is unpinned
- category: tests
- impact: 2
- ease: 9
- next: fill a small map and spawn a grunt and an elite onto it
- issue: #645
- fixed: (this commit)

# Site audit — 2026-12-10 (pass 587, cloud tick)

Pass 586 labelled the /config play button "Start a run", the same as / (8aad07c). No issues wait for triage. Critique pass 74 ran 4 commits ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 47 ran 15 commits ago and less than 48 hours ago, so its window is shut. The MED /decisions rows wait for /oversight. The top finding is the pass 74 LOW tagline row: the tagline says "build your dice", but / says the die faces are fixed and never says what building them means (impact 3, ease 7: 2.1). The tagline stays, since it is the project line in `plan/bearings.md` and on the og-card; / now opens "How you grow" with one line that says building your dice means more action dice as you level, more cards from the Shop and more Skills from Training, and that the faces stay the same. A HomePage test pins the line and its place. Next in line: the remaining Pending critique rows are /decisions items that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.1] external-critique: the tagline says "build your dice" but no page says how
- category: external-critique
- impact: 3
- ease: 7
- next: add one line under How you grow on / that says what building your dice means
- issue: #644
- fixed: (this commit)

# Site audit — 2026-12-10 (pass 586, cloud tick)

Pass 585 added "with no enemy on it" to the Gather line on / and the /config help (e9534bb). No issues wait for triage. Critique pass 74 ran 3 commits ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 47 ran 14 commits ago and less than 48 hours ago, so its window is shut. The MED /decisions rows wait for /oversight. The top finding is the pass 74 LOW row: the way to /play is "Start a run" on /, "Play" in the nav and "Set up a run" in the /config footer (impact 3, ease 8: 2.4). The /config footer button now says "Start a run", the same as /; the nav stays "Play". The /config e2e test clicks the button by its new name. Next in line: the tagline row.

## Top 5 findings (scored)

### [x] [2.4] external-critique: the link to /play has three labels on / and /config
- category: external-critique
- impact: 3
- ease: 8
- next: use "Start a run" on / and /config
- issue: #643
- fixed: (this commit)

### [ ] [2.1] external-critique: the tagline says "build your dice" but no page says how
- category: external-critique
- impact: 3
- ease: 7
- next: reword the tagline to name what grows

# Site audit — 2026-12-10 (pass 585, cloud tick)

Pass 584 made each /config proposal say the exact value its Apply sets (f987a86). No issues wait for triage. Critique pass 74 ran 2 commits ago, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 47 ran 13 commits ago and less than 48 hours ago, so its window is shut. The top finding is a pass 74 LOW row: the home page's Prepare card line ("Gather gathers 2 materials on a gathering node") and the /config "Gather needs a node" help leave out rule 6.9, that an enemy on the hex blocks Gather, while /tiles and the /play card text say it (impact 3, ease 8: 2.4; ties the /play label row, taken first as listed first). `prepareClause` in `packages/content/src/ruleText.ts` now says "on a gathering node with no enemy on it" (or "on a hex with no enemy on it" when Gather needs a node is off), and the /config help says "only on an unspent gathering node with no enemy on it, and spends it". `ruleText.test.ts` and `configMetaText.test.ts` pin both lines. Next in line: the /play call-to-action labels and the tagline rows.

## Top 5 findings (scored)

### [x] [2.4] external-critique: the Gather condition on / and /config leaves out "no enemy on the node"
- category: external-critique
- impact: 3
- ease: 8
- next: add "with no enemy on it" to the / Gather sentence and the /config "Gather needs a node" help
- issue: #642
- fixed: (this commit)

### [ ] [2.4] external-critique: the link to /play has three labels on / and /config
- category: external-critique
- impact: 3
- ease: 8
- next: use "Start a run" on / and /config

### [ ] [2.1] external-critique: the tagline says "build your dice" but no page says how
- category: external-critique
- impact: 3
- ease: 7
- next: reword the tagline to name what grows

# Site audit — 2026-12-10 (pass 584, cloud tick)

Pass 583 pinned a milestone one short of its target not being reached (81ddd5b). No issues wait for triage. Critique pass 74 ran at bab793b, so its window is shut. No build plan phase is pending (35 is blocked), and expand pass 47 ran 12 commits ago and less than 48 hours ago, so its window is shut. Critique pass 74 filed 4 rows that do not wait for /oversight. The top finding is its MED row: none of the 6 proposals on /config says what value its Apply button sets ("for a while", "more enemies", "near"), so a playtester cannot tell what the bot results were run with (impact 6, ease 7: 4.2, times 1.5 for the external-critique MED bias: 6.3). A new `proposalSetsText` in `packages/content/src/proposals.ts` builds the line from the proposal's options: each option's /config label and value ("Apply sets Spawn range to 4."), then the rule line `ruleLineFor` gives with the proposal applied ("... within 4 hexes ..."). /config shows it under each proposal's description. Tests in `proposals.test.ts` and `ProposalList.test.tsx` pin the exact line and that every option value appears. Next in line: the 3 LOW pass 74 rows (tagline, the Gather enemy condition, the /play call-to-action labels).

## Top 5 findings (scored)

### [x] [6.3] external-critique: /config proposals never say what value Apply sets
- category: external-critique
- impact: 6
- ease: 7
- next: generate "Apply sets <label> to <value>" plus the applied rule line from the proposal data
- issue: #641
- fixed: (this commit)

### [ ] [2.4] external-critique: the Gather condition on / and /config leaves out "no enemy on the node"
- category: external-critique
- impact: 3
- ease: 8
- next: add "with no enemy on it" to the / Gather sentence and the /config "Gather needs a node" help

### [ ] [2.4] external-critique: the link to /play has three labels on / and /config
- category: external-critique
- impact: 3
- ease: 8
- next: use "Start a run" on / and /config

### [ ] [2.1] external-critique: the tagline says "build your dice" but no page says how
- category: external-critique
- impact: 3
- ease: 7
- next: reword the tagline to name what grows

# Site audit — 2026-12-10 (pass 583, cloud tick)

Pass 582 pinned `rerollOne` leaving a kept die kept with its new face (a65e1ac). No issues wait for triage. Critique pass 73 ran 11 commits ago and less than 24 hours ago. No build plan phase is pending (35 is blocked), and expand pass 47 ran 10 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated `progression/milestones.ts`, which no pass had mutated (16 mutations, 4 survivors). The top finding: the level, upgrades-bought and tiles-revealed milestones counting at 1 below their target, and `checkMilestones` returning a new state when nothing new is reached, each leave every test green (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). The existing tests only set each value at or above its target. A new test in `test/progression.test.ts` builds a state 1 short of every target: no milestone, and the same state comes back. It then meets each target in turn and checks that only that milestone is reached. All 4 mutations fail it. `RULES-COVERAGE.md` cites it on the 17 row. The other 12 mutations (strict comparisons, the elite count, the Skill check, deduping, event fields) each fail a test already. The next pass picks a fresh module to mutate.

## Top 5 findings (scored)

### [x] [1.8] tests: milestones one short of their target are unpinned
- category: tests
- impact: 2
- ease: 9
- next: build a state 1 short of every target and meet each in turn
- issue: #640
- fixed: (this commit)

# Site audit — 2026-12-09 (pass 582, cloud tick)

Pass 581 pinned the target choices following the Skill at the head of the queue (4ca6a7b). No issues wait for triage. Critique pass 73 ran 10 commits ago and less than 24 hours ago. No build plan phase is pending (35 is blocked), and expand pass 47 ran 9 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. Every pass 577 survivor was pinned, so this fresh pass mutated `dice/dice.ts`, which no pass had mutated (12 mutations, 1 survivor). The top finding: `rerollOne` rebuilding the rerolled die as `{ face, kept: false }` drops a kept die's kept flag, and every test stays green (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). The dice tray and the "Roll again" button read that flag. A new test in `dice/dice.test.ts` rerolls a kept die: its face comes from the roll, it stays kept, the other die is untouched and the rng moves on. The mutation fails it. `RULES-COVERAGE.md` cites it on the 7.8 step 5 row. The other 11 mutations (face order, no Blank, roll count, rng steps, keep toggling) each fail a test already. The next pass picks a fresh module to mutate.

## Top 5 findings (scored)

### [x] [1.8] tests: `rerollOne` keeping a kept die's kept flag is unpinned
- category: tests
- impact: 2
- ease: 9
- next: reroll a kept die and check it stays kept, with its face from the roll
- issue: #639
- fixed: (this commit)

# Site audit — 2026-12-09 (pass 581, cloud tick)

Pass 580 pinned `damageEnemy` leaving the state as it is on 0 damage (9549968). No issues wait for triage. Critique pass 73 ran 9 commits ago and less than 24 hours ago. No build plan phase is pending (35 is blocked), and expand pass 47 ran 8 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is the last survivor from pass 577's mutation of `combat/resolve.ts`: `pendingTargets` for a non-damage Skill. Two mutations leave every test green (impact 2, ease 8: 1.6; below 3.0, but expand's window is shut): a guard, heal or Dodge at the head of the queue offers every enemy as a target, or the target choices follow the last queued Skill instead of the head. A new block in `test/experiments.test.ts` puts 2 grunts next to the player and 1 grunt 4 hexes away. Strike queued ahead of Guard offers the 2 grunts in range. Guard, Mend or Dodge queued ahead of Strike offers no target, and an empty queue offers none. Both mutations fail it. `RULES-COVERAGE.md` cites it on the 7.8 step 7 (range) row. Every pass 577 survivor is now pinned or equivalent; the next pass picks a fresh module to mutate.

## Top 5 findings (scored)

### [x] [1.6] tests: `pendingTargets` for a non-damage Skill is unpinned
- category: tests
- impact: 2
- ease: 8
- next: queue a non-damage Skill at the head and check it offers no targets
- issue: #638
- fixed: (this commit)

# Site audit — 2026-12-09 (pass 580, cloud tick)

Pass 579 pinned the exchange end stopping health at 0 and knocking out at exactly 0 (baf5e10). No issues wait for triage, critique pass 73 ran 8 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 47 ran 7 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is the next survivor from pass 577's mutation of `combat/resolve.ts`: `damageEnemy` skipping 0 damage. Changing its guard from `amount <= 0` to `amount < 0` (a 0-damage hit emits an `enemyDamaged` event for 0) leaves every test green (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). A new test in `test/progression.test.ts` deals 0 damage to a grunt and 2 damage to a missing enemy (both return the same state with no event), then 1 damage (1 `enemyDamaged` event, health 1). The mutation fails it. `RULES-COVERAGE.md` cites it on the 9.1 row. Next in line: `pendingTargets` for a non-damage Skill.

## Top 5 findings (scored)

### [x] [1.8] tests: `damageEnemy` skipping 0 damage is unpinned
- category: tests
- impact: 2
- ease: 9
- next: deal 0 damage to an enemy and check no event is emitted
- issue: #637
- fixed: (this commit)

### [ ] [1.8] tests: `pendingTargets` for a non-damage Skill is unpinned
- category: tests
- impact: 2
- ease: 8
- next: queue a non-damage Skill at the head and check it offers no targets

# Site audit — 2026-12-09 (pass 579, cloud tick)

Pass 578 pinned each Dodge skipping 1 exchange attack, oldest attacker first (4f3b3d8). No issues wait for triage, critique pass 73 ran 7 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 47 ran 6 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is the next survivor from pass 577's mutation of `combat/resolve.ts`: the end of an exchange stopping health at 0 and knocking out at exactly 0. Removing the `Math.max(0, ...)` floor in `enemyAttacks` (the `playerDamaged` event reports a negative health; `knockOut` then hides it in the state), or knocking out at 1 health instead of 0, leaves every test green (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). A new block in `test/experiments.test.ts` puts 1 grunt next to the player, reads the damage its seeded roll deals, then ends the exchange with the player at exactly that health (0, knocked out), 1 below it (0, not -1, knocked out) and 1 above it (1 health, still in). Each mutation fails it. `RULES-COVERAGE.md` cites it on the 9.5 exchange-model row. Next in line: `damageEnemy` skipping 0 damage, then `pendingTargets` for a non-damage Skill.

## Top 5 findings (scored)

### [x] [1.8] tests: `finishExchange`'s 0-health floor and exactly-0 knockout are unpinned
- category: tests
- impact: 2
- ease: 9
- next: end an exchange with the player at exactly, below, and 1 above the incoming damage
- issue: #636
- fixed: (this commit)

### [ ] [1.8] tests: `damageEnemy` skipping 0 damage is unpinned
- category: tests
- impact: 2
- ease: 9
- next: deal 0 damage to an enemy and check no event is emitted

# Site audit — 2026-12-09 (pass 578, cloud tick)

Pass 577 pinned an attack on each enemy skipping an enemy past its range (94e12b1). No issues wait for triage, critique pass 73 ran 7 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 47 ran 5 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is the next survivor from pass 577's mutation of `combat/resolve.ts`: the Dodge count in the exchange model. Making Dodge set `ignoreHits` instead of adding to it, making 1 Dodge skip every attack (no decrement), or making it skip only when 2 are banked each leaves every test green (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). A new block in `test/experiments.test.ts` puts 2 grunts next to the player, both targeting it, and resolves 0, 1 or 2 queued Dodges before the exchange ends: no Dodge, both attack (oldest first); 1 Dodge skips e1 only; 2 Dodges add up to 2 and skip both, with no damage. All 3 mutations fail it. `RULES-COVERAGE.md` cites it on the 9.5 exchange-model row. The no-Dodge case lists e2 first, so it also pins the oldest-first attack order. Next in line: the 0-health floor and the exactly-0 knockout in `finishExchange`, then `damageEnemy` skipping 0 damage and `pendingTargets` for a non-damage Skill.

## Top 5 findings (scored)

### [x] [1.8] tests: the Dodge count in the exchange model is unpinned (2 Dodges skip 2 attacks; 1 Dodge skips only the first)
- category: tests
- impact: 2
- ease: 9
- next: an exchange with 2 adjacent attackers and 1 or 2 Dodges
- issue: #635
- fixed: (this commit)

### [ ] [1.8] tests: `finishExchange`'s 0-health floor and exactly-0 knockout are unpinned
- category: tests
- impact: 2
- ease: 9
- next: end an exchange with the player at exactly, and below, the incoming damage

# Site audit — 2026-12-09 (pass 577, cloud tick)

Pass 576 led each "Decided recently" item on /decisions with its ruling (c63d607). No issues wait for triage, critique pass 73 ran 6 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 47 ran 4 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated `combat/resolve.ts`, which no pass had mutated (29 mutations, 11 survivors). The top finding: an attack on each enemy (Spark Burst, Volley) is unpinned. Making it hit every enemy on the map instead of those within its range, or making `resolveChoices` offer one target choice per enemy for it (so it waits for a pick it does not need), leaves every test green (impact 3, ease 7: 2.1; below 3.0, but expand's window is shut). A new engagement test fires Spark Burst at grunts 1, 2 and 3 hexes away: it resolves the moment its last die goes on, with no target to pick, and hits the 2 in range but not the third; each mutation fails it. `RULES-COVERAGE.md` cites it for 7.8 step 7 (range). Other survivors: `damageEnemy` skipping 0 damage, and the Dodge count (`ignoreHits` adding up, each Dodge skipping 1 attack) in the exchange model; the 0-health floor, the exactly-0 knockout and the oldest-first attack order in `finishExchange`; `pendingTargets` for a non-damage Skill. The bonus-damage guard and the 1-choice check in `fireIfFull` are equivalent (non-damage effects ignore the bonus; a single queued Skill only gives several choices when each names an enemy). Next in line: the Dodge count, then the rest, checked one at a time.

## Top 5 findings (scored)

### [x] [2.1] tests: an attack on each enemy past its range, and its target choices, are unpinned
- category: tests
- impact: 3
- ease: 7
- next: fire Spark Burst at grunts 1, 2 and 3 hexes away in an engagement
- issue: #634
- fixed: (this commit)

### [ ] [1.8] tests: the Dodge count in the exchange model is unpinned (2 Dodges skip 2 attacks; 1 Dodge skips only the first)
- category: tests
- impact: 2
- ease: 9
- next: an exchange with 2 adjacent attackers and 1 or 2 Dodges

# Site audit — 2026-12-09 (pass 576, cloud tick)

Pass 575 grouped "Decided recently" on /decisions by decision date (3d29692). No issues wait for triage, critique pass 73 ran 5 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 47 ran 3 commits ago, so its window is shut. The older Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The last pass 73 row ships (impact 3, ease 5: 1.5; below 3.0, but expand's window is shut): every "Decided recently" item now leads with a one-line ruling ("76. A step next to an enemy costs 1, like any step"), and the question it answered moves to a "Question:" line below. The 15 rulings live in `packages/content/data/rulings.json` (Zod: one per row, no final full stop), each written from the row's Reading cell; `decidedTitle` falls back to the question for a decided row with no ruling, so a new decision never breaks the page. `docs/DECISIONS.md` is regenerated. A content test pins the fallback, the digest line, the schema and that every ruling names a decided row; the page test pins row 76's heading and question line and that no decided heading asks a question. Pass 73's rows are all shipped; the remaining Pending critique rows wait for /oversight.

## Top 5 findings (scored)

### [x] [1.5] external-critique: /decisions "Decided recently" headings ask the question; the ruling is only in the body
- category: external-critique
- impact: 3
- ease: 5
- next: write a one-line ruling per decided row (content pass) and lead each item with it
- issue: #633
- fixed: (this commit)

# Site audit — 2026-12-09 (pass 575, cloud tick)

Pass 574 rewrote the / pitch to say what a player does each round (5bf1a31). No issues wait for triage, critique pass 73 ran 4 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 47 ran 2 commits ago, so its window is shut. The older Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. Two pass 73 rows remain. Ruling-first headings need a one-line ruling written for each of the 15 decided rows, a content pass that must match each decision exactly (ease re-scored 5: 1.5). Grouping by date is mechanical (impact 3, ease 7: 2.1; below 3.0, but expand's window is shut), so it ships: "Decided recently" on /decisions now has one subheading per decision date, newest first ("Decided on 2026-10-11", then "Decided on 2026-10-09"), rows in number order inside each, and the item headings drop the repeated date. `recentDecisionGroups` in `packages/content/src/decisions.ts` builds the groups for the page and for `docs/DECISIONS.md` (regenerated). A content test pins the groups and the digest subheadings; the page test pins the 2 subheadings, number order inside each, and 72, 75, 76, 77 under 2026-10-09. Next in line: the ruling-first headings row, which needs a content pass.

## Top 5 findings (scored)

### [x] [2.1] external-critique: /decisions "Decided recently" sorts by date with no date heading
- category: external-critique
- impact: 3
- ease: 7
- next: group decided items under one subheading per decision date
- issue: #632
- fixed: (this commit)

### [ ] [1.5] external-critique: /decisions "Decided recently" headings ask the question; the ruling is only in the body
- category: external-critique
- impact: 3
- ease: 5
- next: write a one-line ruling per decided row (content pass) and lead each item with it

# Site audit — 2026-12-09 (pass 574, cloud tick)

Pass 573 pinned a Prepare engagement taking no card adds and siege on 0 damage (ef967e7); critique pass 73 (362cb93) filed 3 LOW rows and expand pass 47 (d48c223) filed 1 candidate. No issues wait for triage, critique pass 73 ran 3 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 47 just ran, so its window is shut. The older Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. Of pass 73's 3 rows, the / lede row is the cheapest and reaches every visitor (impact 4, ease 8: 3.2): the pitch under the tagline said "all players defend one base", repeating the tagline, and never said what a player does. It now reads "each round you move, gather materials and build on a hex map, then fight the enemies with your cards and dice", in the words the Prepare and Combat steps below already use. A unit test pins the new pitch and that "defend" appears once in it. Next in line: the 2 /decisions "Decided recently" rows from pass 73 (ruling-first headings, grouping by decision date).

## Top 5 findings (scored)

### [x] [3.2] external-critique: the / lede repeats the tagline and does not say what a player does
- category: external-critique
- impact: 4
- ease: 8
- next: replace "all players defend one base" with the core actions
- issue: #631
- fixed: (this commit)

### [ ] [2.4] external-critique: /decisions "Decided recently" headings ask the question; the ruling is only in the body
- category: external-critique
- impact: 3
- ease: 8
- next: lead each decided item with its ruling

### [ ] [2.1] external-critique: /decisions "Decided recently" sorts by date with no date heading
- category: external-critique
- impact: 3
- ease: 7
- next: group decided items under one subheading per decision date

# Site audit — 2026-12-09 (pass 573, cloud tick)

Pass 572 pinned which defense Repair reaches and how it breaks a tie (f7188f4). No issues wait for triage, critique pass 72 ran 10 commits and just under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 19 commits and under 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is the last 2 survivors from pass 569's mutation of the engagement module: a Prepare engagement takes no card adds (phase 41 decision), but dropping the Prepare guard in `engagementMoves` leaves every test green, because the Prepare test's hand holds no reroll card and its Skills take a die; and `siege` skips an enemy whose record sieges 0, but dropping that skip (a `structureAttacked` event for 0 damage) also survives (impact 3, ease 6: 1.8; below 3.0, but expand's window is shut). Two new spec-v2 tests open a Prepare engagement with only Rest in hand and no Skills (`engagementMoves` false in Prepare, true in Combat for the same state) and siege the base with a grunt whose record sieges 0 (no event, base health unchanged); each mutation fails its test. `RULES-COVERAGE.md` cites them. Pass 569's survivor list is now empty; the next pass mutates a module no pass has mutated.

## Top 5 findings (scored)

### [x] [1.8] tests: a Prepare engagement offering card adds and siege on 0 damage are unpinned
- category: tests
- impact: 3
- ease: 6
- next: open a Prepare engagement with a reroll card in hand and no Skill to fill; siege with a record that sieges 0
- issue: #630
- fixed: (this commit)

# Site audit — 2026-12-08 (pass 572, cloud tick)

Pass 571 pinned Repair never going past a base or defense maximum (08d43c5). No issues wait for triage, critique pass 72 ran 9 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 18 commits and under 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is the next survivor from pass 569's mutation of the engagement module: Repair (12.5, 7.7) picks the most damaged defense on or next to the player's hex, ties by id, but dropping the own-hex check, dropping the id tie-break, or letting Repair reach any hex leaves every test green (impact 3, ease 8: 2.4; below 3.0, but expand's window is shut). A new spec-v2 test repairs a damaged barricade on the player's own hex, a tie between 2 adjacent barricades listed d2 first (d1 gains), and a more damaged barricade 2 hexes away (no change, no event); all 3 mutations fail it. `RULES-COVERAGE.md` cites it. Next in line: a Prepare engagement offering card adds, siege on 0 damage.

## Top 5 findings (scored)

### [x] [2.4] tests: Repair's own-hex reach, id tie-break and range are unpinned
- category: tests
- impact: 3
- ease: 8
- next: repair a defense on the player's own hex, a tie of 2 adjacent defenses, and skip one 2 hexes away
- issue: #629
- fixed: (this commit)

### [ ] [1.8] tests: a Prepare engagement offering card adds and siege on 0 damage are unpinned
- category: tests
- impact: 3
- ease: 6
- next: pin each against a mutation of the engagement module

# Site audit — 2026-12-08 (pass 571, cloud tick)

Pass 570 pinned "reroll all" leaving a die already on a Skill as it is (b9b9865). No issues wait for triage, critique pass 72 ran 8 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 17 commits and under 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is the next survivor from pass 569's mutation of the engagement module: Repair (12.5, 7.7) must never go past a maximum, but dropping the full-base guard in `repair`, the `Math.min` on a defense, or the damaged-defense filter leaves every test green (impact 3, ease 7: 2.1; below 3.0, but expand's window is shut). A new spec-v2 test repairs a full base with no defenses (no change, no event), a barricade one under its maximum next to a full one (only the damaged one gains, by 1, with one `repaired` event) and a full barricade alone (no change, no event); all 3 mutations fail it. `RULES-COVERAGE.md` cites it. Next in line: Repair choosing a defense on the player's own hex, a Prepare engagement offering card adds, siege on 0 damage.

## Top 5 findings (scored)

### [x] [2.1] tests: Repair on a full base or past a defense's maximum is unpinned
- category: tests
- impact: 3
- ease: 7
- next: repair a full base and a defense at its maximum and expect no gain past it
- issue: #628
- fixed: (this commit)

### [ ] [1.8] tests: a Prepare engagement offering card adds and siege on 0 damage are unpinned
- category: tests
- impact: 3
- ease: 6
- next: pin each against a mutation of the engagement module

# Site audit — 2026-12-08 (pass 570, cloud tick)

Pass 569 pinned an engagement knocking a player out at exactly 0 health (02acb37). No issues wait for triage, critique pass 72 ran 7 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 16 commits and under 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is the next survivor from pass 569's mutation of the engagement module: "reroll all" (`rerollFree`, 7.8) must leave a die already on a Skill as it is, but marking every die unkept, or emitting a reroll event for a used die, leaves every test green (impact 3, ease 8: 2.4; below 3.0, but expand's window is shut). A new engage test puts a Shield die on Guard, plays Rest's "reroll all" option with 2 more dice, and expects the placed die unchanged and `dieRerolled` events for dice 1 and 2 only; both mutations fail it. `RULES-COVERAGE.md` cites it. Next in line: Repair on a full base or past a defense's maximum, a Prepare engagement offering card adds, siege on 0 damage.

## Top 5 findings (scored)

### [x] [2.4] tests: "reroll all" in an engagement rerolling dice already on a Skill is unpinned
- category: tests
- impact: 3
- ease: 8
- next: put a die on a Skill, play a "reroll all" card, and expect that die unchanged and no event for it
- issue: #627
- fixed: (this commit)

### [ ] [2.1] tests: Repair on a full base or past a defense's maximum is unpinned
- category: tests
- impact: 3
- ease: 7
- next: repair a full base and a defense at its maximum and expect no gain past it

# Site audit — 2026-12-08 (pass 569, cloud tick)

Pass 568 pinned a second numbered reroll in one engagement (ebbdbcc). No issues wait for triage, critique pass 72 ran 6 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 15 commits and under 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The 2 card effects survivors left from pass 564 are equivalent today (an extra die's `kept` flag is never read after the cards step; every player rolls at least 1 die), so this fresh pass mutated the engagement module, which no pass had mutated (25 mutations, 13 survivors). The top finding is the knockout at the end of an engagement (14.2, the default Combat model): `finishEngagement` knocks out a player at 0 health, but changing `<= 0` to `< 0` leaves every test green, because the knockout tests in `test/api.test.ts` run on the exchange model; dropping the 0 floor on health after an enemy die also survives (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). Two new engage tests end an engagement with 3 Hits on a player with exactly 3 Hits of health (knocked out, `playerKnockedOut` 14.2) and on a player with 1 health (every damage event reads 0); both mutations fail them. `RULES-COVERAGE.md` cites them. Other survivors: "reroll all" in an engagement rerolling dice already on a Skill (and its events), Repair on a full base or past a defense's maximum, Repair choosing a full defense or a defense on the player's own hex, a Prepare engagement offering card adds, siege on 0 damage, and a card with no combat list offering no Engage. Next in line: pin "reroll all" leaving the dice already on a Skill as they are.

## Top 5 findings (scored)

### [x] [2.7] tests: an engagement knocking a player out at exactly 0 health is unpinned
- category: tests
- impact: 3
- ease: 9
- next: end an engagement with 3 Hits on a player with exactly 3 Hits of health and expect a knockout
- issue: #626
- fixed: (this commit)

### [ ] [2.4] tests: "reroll all" in an engagement rerolling dice already on a Skill is unpinned
- category: tests
- impact: 3
- ease: 8
- next: put a die on a Skill, play a "reroll all" card, and expect that die unchanged and no event for it

# Site audit — 2026-12-08 (pass 568, cloud tick)

Pass 567 dropped "the sim" and gave /decisions the bot descriptions (c44629f). No issues wait for triage, critique pass 72 ran 4 commits ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 13 commits and under 48 hours ago, so its window is shut. The top finding is the pass 72 row on long headings: readings 64, 68, 70 and 73 put a whole reading, a row link and stacked tags ("engagements (siege)", "core loop") in the heading (impact 3, ease 7: 2.1, times 1.5 for the external-critique bias: 3.2). In `OPEN-QUESTIONS.md` each of the 4 rows now asks a short question (13 words or fewer) and its reading opens with the context it used to carry; `readingRuleText` in `packages/content/src/decisions.ts` keeps only the written-rules sections when a row has any, so heading tags read "rule 16" and "rule 7.11, 7.12". `docs/DECISIONS.md` is regenerated. Two decisions tests pin the tags and the 20-word cap. Next in line: the Pending critique rows all wait for /oversight (`[needs-user-call]` items), so the next tick likely audits fresh or hands to expand when its window opens.

## Top 5 findings (scored)

### [x] [3.2] external-critique: readings 64, 68, 70 and 73 have 40-50 word headings
- category: external-critique
- impact: 3
- ease: 7
- next: cut each heading to a short question; move tags into the body
- issue: #624
- fixed: 536537f

# Site audit — 2026-12-08 (pass 568, cloud tick)

Pass 567 asked readings 64, 68, 70 and 73 as short questions (536537f). No issues wait for triage, critique pass 72 ran 5 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 14 commits and under 48 hours ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass picks up a survivor from pass 564's mutation of the card effects module. The top finding is the numbered reroll (7.8 step 5, OPEN-QUESTIONS row 23): `applyBottomEffect` clears `rerolled` when a "reroll N" card opens the reroll step, so each card picks its own different dice, but dropping that reset leaves every test green, because no test plays 2 reroll cards in one engagement (impact 1, ease 9: 0.9; below 3.0, but expand's window is shut). A new engage test plays 2 Haul "reroll 2" options with 1 die; after the first rerolls die 0, the second must offer die 0 again; the mutation fails it. Next in line: pin a numbered reroll with no dice keeping its step, or an extra die joining the pool unkept.

## Top 5 findings (scored)

### [x] [0.9] tests: a second numbered reroll in one engagement is unpinned
- category: tests
- impact: 1
- ease: 9
- next: play 2 "reroll 2" cards with 1 die and expect the second to offer the die the first rerolled
- issue: #625
- fixed: (this commit)

# Site audit — 2026-12-08 (pass 567, cloud tick)

Pass 566 named the standard rules and the proposal in every bot result line (39cdb55). No issues wait for triage, critique pass 72 ran 3 commits ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 12 commits and under 48 hours ago, so its window is shut. The top finding is the pass 72 row on "the sim": the stopped-runs note on /config and /decisions blamed "the sim", which no page explains, and /decisions named "Default bot" and "Defender bot" without saying what either plays like (impact 3, ease 8: 2.4, times 1.5 for the external-critique bias: 3.6). `measuredText` in `packages/content/src/proposals.ts` now says "the round a run was stopped", a proposals test bans "the sim", and /decisions shows the same one-line bot descriptions (`BOTS_TEXT`) /config uses, pinned by a DecisionsPage test. Next in line: the long headings of readings 64, 70 and 73.

## Top 5 findings (scored)

### [x] [3.6] external-critique: "the sim" on /decisions and /config
- category: external-critique
- impact: 3
- ease: 8
- next: say what stopped the run without "the sim"; give /decisions the one-line bot descriptions
- issue: #623
- fixed: (this commit)

### [ ] [3.2] external-critique: readings 64, 70 and 73 have 40-50 word headings
- category: external-critique
- impact: 3
- ease: 7
- next: cut each heading to a short question; move tags into the body

# Site audit — 2026-12-08 (pass 566, cloud tick)

Pass 565 said "stronger versions of each Skill" in readings 9 and 46 (742e8b0). No issues wait for triage, critique pass 72 ran 1 commit ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 11 commits and under 48 hours ago, so its window is shut. The top finding is the pass 72 row on bot results: "26, now 1" never says which number is the standard rules and which the proposal, and the median and stopped-runs lines use two shapes (impact 3, ease 8: 2.4, times 1.5 for the external-critique bias: 3.6). `measuredText` in `packages/content/src/proposals.ts` now writes every result line as "label: standard rules N, with the proposal M" ("10 with or without the proposal" when unchanged), on /config and /decisions alike; a proposals test bans ", now ". Next in line: "the sim" on /decisions and /config, and the long headings of readings 64, 70 and 73.

## Top 5 findings (scored)

### [x] [3.6] external-critique: bot results use "X, now Y" without naming the proposal
- category: external-critique
- impact: 3
- ease: 8
- next: name both numbers in one pattern in `packages/content/src/proposals.ts`
- issue: #622
- fixed: (this commit)

### [ ] [3.6] external-critique: "the sim" on /decisions and /config
- category: external-critique
- impact: 3
- ease: 8
- next: say "the bot" and give /decisions the one-line bot descriptions

### [ ] [3.2] external-critique: readings 64, 70 and 73 have 40-50 word headings
- category: external-critique
- impact: 3
- ease: 7
- next: cut each heading to a short question; move tags into the body

# Site audit — 2026-12-08 (pass 565, cloud tick)

Pass 564 pinned a Build card's level reaching the build decision (e0f1a8b), and critique pass 72 (0ae7704) filed 4 LOW rows. No issues wait for triage, critique pass 72 ran 0 commits ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 10 commits and under 48 hours ago, so its window is shut. Unlike the older Pending critique rows, the 4 pass 72 rows edit `OPEN-QUESTIONS.md` readings and the bot report copy, not `[needs-user-call]` items, so the loop can ship them. The top finding is reading 9 calling a stronger Skill both a "tier" and a "level 3 version", with reading 46 pointing back to "tiers" (impact 3, ease 10: 3.0). Levels belong to players and Build cards on the site, so readings 9 and 46 (and the still-to-design list) now say "stronger versions of each Skill"; `docs/DECISIONS.md` is regenerated. Spec v2 keeps its own wording. Next in line: the bot results' "X, now Y" shape (reading 64, 68), "the sim" on /decisions and /config, and the long headings of readings 64, 70 and 73.

## Top 5 findings (scored)

### [x] [3.0] external-critique: reading 9 calls a stronger Skill both a tier and a level
- category: external-critique
- impact: 3
- ease: 10
- next: say "stronger versions of each Skill" in readings 9 and 46
- issue: #621
- fixed: (this commit)

### [ ] [2.4] external-critique: bot results use "X, now Y" without naming the proposal
- category: external-critique
- impact: 3
- ease: 8
- next: name both numbers ("Standard rules: 26. With the proposal: 1.") in `packages/content/src/proposals.ts`

### [ ] [2.4] external-critique: "the sim" on /decisions and /config
- category: external-critique
- impact: 3
- ease: 8
- next: say "the bot" and give /decisions the one-line bot descriptions

### [ ] [2.1] external-critique: readings 64, 70 and 73 have 40-50 word headings
- category: external-critique
- impact: 3
- ease: 7
- next: cut each heading to a short question; move tags into the body

# Site audit — 2026-12-08 (pass 564, cloud tick)

Pass 563 pinned a Tower shooting an enemy exactly 2 hexes away (2aaeddd). No issues wait for triage, critique pass 71 ran 11 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 8 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated the card effects module (19 mutations, 4 survivors). The top finding is the Build level (Spec v2 11.4): `applyTopEffect` copies a Build card's level into the build decision, but writing level 1 instead leaves all 1200 tests green, because the Build II tests set the decision directly and every content Build card is Build I today (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new progression test plays a Build II top half on the base with Shop I bought and expects the decision to carry level 2 and offer Shop II; the mutation fails it. The other survivors are unpinned but smaller: a numbered reroll on an exchange with no dice keeping its step, a second numbered reroll in one exchange clearing the list of dice the first rerolled, and an extra die joining the pool unkept. Next in line: pin the `rerolled` reset for a second numbered reroll card in one exchange.

## Top 5 findings (scored)

### [x] [2.7] tests: a Build card's level reaching the build decision is unpinned
- category: tests
- impact: 3
- ease: 9
- next: play a Build II top half on the base with Shop I bought and expect Shop II offered
- issue: #620
- fixed: (this commit)

# Site audit — 2026-12-07 (pass 563, cloud tick)

Pass 562 pinned `emptySlots` offering a slot next to 2 tiles once (8acd729). No issues wait for triage, critique pass 71 ran 10 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 7 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated the knockout and structures modules (24 mutations). The top finding is the Tower range boundary (12.3, Table 7): a Tower shoots an enemy within 2 hexes, but changing `towerTargets`' `<= attack.range` to `<` leaves every test green, because the Tower tests put the nearest enemy 1 or 3 hexes away, never exactly 2 (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new enemies test puts 1 grunt exactly 2 hexes from a Tower and expects the Tower to shoot it; the mutation fails it. The other survivors are equivalent today: `knockOut`'s already-knocked-out guard sits behind callers that only knock out a player at 0 health who is still on the map, the builder seat fallback in `towerAttacks` needs a Tower whose builder left the game, and `damageBase` clearing `active` at the run's end runs in the siege, when no player is active. One mutation (a Tower with no target staying in `towerQueue`) loops forever and was stopped; the queue pop it removes is what ends that loop. Next in line: a fresh audit pass.

## Top 5 findings (scored)

### [x] [2.7] tests: a Tower shooting an enemy exactly at its range is unpinned
- category: tests
- impact: 3
- ease: 9
- next: put 1 grunt exactly 2 hexes from a Tower and expect the Tower to shoot it
- issue: #619
- fixed: (this commit)

# Site audit — 2026-12-07 (pass 562, cloud tick)

Pass 561 pinned `seedRng` turning any seed into a uint32 state (0ecce89). No issues wait for triage, critique pass 71 ran 9 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 6 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated the canFire, draft, spawn and tiles modules (34 mutations). The top finding is `emptySlots` (10.1): it says duplicates are removed, but dropping its `seen` check leaves every test green, because the only test with 2 placed tiles checks for more than 6 slots (impact 1, ease 9: 0.9; below 3.0, but expand's window is shut). The forced reveal takes the first nearest slot, so a run is not affected today. A new tiles test places the Base tile and the tile in slot 0 and expects 8 distinct slots; the mutation fails it. The other survivors are equivalent or not set by the rules: `draftDue`'s in-progress guard sits behind callers that check the draft, `stack.slice(fresh.length)` equals slicing by the reveal count, `replaceSkill`'s `lastIndexOf` only differs with 2 copies of a Skill, the oldest-grunt tie-break repeats the enemy list order (grunts stay in id order and `sort` is stable), `latticeIndex`'s negative fix-up is only compared with 0, a placed tile always has 7 hexes, and `adjacent` is never asked about 2 things on 1 hex. The pool-only draft's level label (`openLevel` fallback) and `edgeHexes`' key order are unpinned but only label or order output. Next in line: a fresh audit pass.

## Top 5 findings (scored)

### [x] [0.9] tests: `emptySlots` offering a shared slot once is unpinned
- category: tests
- impact: 1
- ease: 9
- next: place the Base tile and the tile in slot 0 and expect 8 distinct slots
- issue: #618
- fixed: (this commit)

# Site audit — 2026-12-07 (pass 561, cloud tick)

Pass 560 pinned `openLevel` taking the highest tier when the content lists it first (b34615b). No issues wait for triage, critique pass 71 ran 8 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 5 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated the pathing, enemy movement, hex, levels, upgrades, serialize, state helpers and rng modules (36 mutations). The top finding is `seedRng`: it says it turns any integer seed into a uint32 state, but removing its `>>> 0` leaves every test green, because the rng tests only compare two calls with the same seed or check the range of a draw (impact 1, ease 9: 0.9; below 3.0, but expand's window is shut). A run is not affected today, since the first draw in `createGame` normalises the state anyway. A new rng test expects `seedRng(-1)` to be 4294967295 and `seedRng(2 ** 32 + 5)` to be 5; the mutation fails it. The other survivor is equivalent: `pathNextTo` stopping on a hex 0 away from the goal never happens, because every goal (a player, the base, a defense) is a hex enemies cannot enter. Next in line: a fresh audit pass.

## Top 5 findings (scored)

### [x] [0.9] tests: `seedRng`'s uint32 normalisation is unpinned
- category: tests
- impact: 1
- ease: 9
- next: expect `seedRng(-1)` to be 4294967295 and `seedRng(2 ** 32 + 5)` to be 5
- issue: #617
- fixed: (this commit)

# Site audit — 2026-12-07 (pass 560, cloud tick)

Pass 559 reworded readings 9 and 46 (1e5f5df). No issues wait for triage, critique pass 71 ran 7 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 4 commits ago, so its window is shut. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated the milestones, Skill assignment and supplies modules (17 mutations). The top finding is `openLevel` (11.4, Table 6): it takes the highest bought tier's level, but taking the last matching tier's level instead leaves every test green, because the "in any order" test only reorders the bought list and the content lists tiers lowest first (impact 1, ease 9: 0.9; below 3.0, but expand's window is shut). A new supplies test lists the tiers highest first in the content, buys Shop I and Shop III, and expects level 3; the mutation fails it. The other survivor: dropping `legalPlacements`' Blank check is equivalent, since no Skill slot has a Blank face. Next in line: a fresh audit pass.

## Top 5 findings (scored)

### [x] [0.9] tests: `openLevel`'s highest-tier max is unpinned against content order
- category: tests
- impact: 1
- ease: 9
- next: list the tiers highest first in the content and expect the highest bought tier's level
- issue: #616
- fixed: (this commit)

# Site audit — 2026-12-07 (pass 559, cloud tick)

Pass 558 said "players" in reading 68 (deff0e3). No issues wait for triage, critique pass 71 ran 6 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 3 commits ago, so its window is shut. The top finding is pass 558's next in line: reading 9 names "Fireball III", which no public page introduces, and gives its bot report in engine terms; reading 46 answers with a fragment, "Must (11.9)" (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). Reading 9 now says "for example a level 3 version of a Skill" and "bot runs give the same results with 4, 6 or 8 slots; runs end before the slots fill"; reading 46 opens "The game makes the kept Skill replace one (rule 11.9)." `docs/DECISIONS.md` is regenerated. Next in line: none for /iterate; the 3 Pending critique rows left wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] external-critique: readings 9 and 46 use an unintroduced Skill name, bot jargon and a verbless answer
- category: external-critique
- impact: 3
- ease: 9
- next: reword readings 9 and 46 as critique pass 71 suggests
- issue: #615
- fixed: (this commit)

# Site audit — 2026-12-07 (pass 558, cloud tick)

Pass 557 cited 7.8 step 5 in row 75's rule column (7557f7b). No issues wait for triage, critique pass 71 ran 5 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 46 ran 1 commit ago, so its window is shut. The top finding is pass 557's next in line: reading 68 says "seats" and "seat scaling" where /config names the option "Spawns scale with players" and counts players (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). Reading 68 now says "players" throughout and names the proposal "Spawns scale with players"; the config key `spawn.perSeat` is unchanged, and `docs/DECISIONS.md` is regenerated. Next in line: readings 9 and 46 (a Skill name no page introduces, bot jargon, a verbless answer; LOW).

## Top 5 findings (scored)

### [x] [2.7] external-critique: reading 68 says "seats" where /config says "players"
- category: external-critique
- impact: 3
- ease: 9
- next: write "players" and the /config name "Spawns scale with players" in reading 68
- issue: #614
- fixed: (this commit)

### [ ] [2.7] external-critique: readings 9 and 46 use an unintroduced Skill name, bot jargon and a verbless answer
- category: external-critique
- impact: 3
- ease: 9
- next: reword readings 9 and 46 as critique pass 71 suggests

# Site audit — 2026-12-07 (pass 557, cloud tick)

Expand pass 46 ran at 438c6c7 (279b273). No issues wait for triage, critique pass 71 ran 4 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand's window is shut. Both MED rows from critique pass 71 shipped. The top finding is critique pass 71's row 75 step number: the rule column cites "7.8 step 6" while the reading cites "7.8 step 5"; in Spec v2, 7.8 step 5 is where a Skill fires again (step 6 is card Reroll and Heal), so the column carried a Spec v1 step (impact 3, ease 9: 2.7). The rule column now reads "18.1, 7.8 step 5"; the 2026-10-09 designer change log keeps its dated wording, and `docs/DECISIONS.md` is regenerated. Next in line: reading 68's "seats" against the /config name "Spawns scale with players" (LOW).

## Top 5 findings (scored)

### [x] [2.7] external-critique: row 75 cites 7.8 step 6 for a Skill firing again
- category: external-critique
- impact: 3
- ease: 9
- next: cite Spec v2 7.8 step 5 in row 75's rule column
- issue: #613
- fixed: (this commit)

### [ ] [2.7] external-critique: reading 68 says "seats" where /config says "players"
- category: external-critique
- impact: 3
- ease: 9
- next: write "players" and the /config name "Spawns scale with players" in reading 68

# Site audit — 2026-12-07 (pass 556, cloud tick)

Pass 555 pinned `raiseLevel` never taking the level down (1313132). No issues wait for triage, critique pass 71 ran at the last commit, no build plan phase is pending (35 is blocked), and expand pass 45 ran 17 commits and under 48 hours ago. Critique pass 71 filed 2 MED rows that edit `OPEN-QUESTIONS.md` readings, not `[needs-user-call]` items, so they are actionable. The top finding is row 73's "rule 7.11": the question names the Spec v1 rule (an enemy next to a player does not attack a structure) by the number that Spec v2 gives the siege step, which row 7 cites on the same page (impact 6, ease 9: 5.4, x1.5 bias: 8.1). The question now names "the Spec v1 rule (old 7.11)" and the answer cites Spec v2 rule 7.11 for the siege; `docs/DECISIONS.md` is regenerated. Next in line: readings 64 and 70 count "0 to 13" spawn nodes without splitting spawn nodes and elite spawn nodes (MED).

## Top 5 findings (scored)

### [x] [8.1] external-critique: row 73 uses rule 7.11 for the old Spec v1 rule
- category: external-critique
- impact: 6
- ease: 9
- next: name the Spec v1 rule in row 73's question; cite Spec v2 7.11 for the siege
- issue: #611
- fixed: (this commit)

### [ ] [7.4] external-critique: readings 64 and 70 count "0 to 13" spawn nodes
- category: external-critique
- impact: 5
- ease: 9
- next: split the count into 8 spawn nodes and 5 elite spawn nodes

# Site audit — 2026-12-06 (pass 555, cloud tick)

Pass 554 pinned turning a deck that still holds cards (fdc3930). No issues wait for triage, critique pass 70 ran 10 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 16 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is pass 554's next in line: `raiseLevel` (8.3) says "never down", but removing its no-change return lets a defeat whose experience points below the current level drop the level, with every test green (impact 1, ease 9: 0.9; below 3.0, but expand's window is shut). A new progression test defeats a grunt at level 3 with 0 experience and expects the level to stay 3, the dice to stay at 1 and no `levelReached` event; the mutation fails it. Next in line: a fresh audit pass.

## Top 5 findings (scored)

### [x] [0.9] tests: `raiseLevel`'s "never down" is unpinned
- category: tests
- impact: 1
- ease: 9
- next: defeat a grunt at level 3 with 0 experience and expect level 3
- issue: #610
- fixed: (this commit)

# Site audit — 2026-12-06 (pass 554, cloud tick)

Pass 553 pinned un-keeping a kept die (eddb94e). No issues wait for triage, critique pass 70 ran 9 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 15 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated the deck and experience modules (15 mutations). The top finding is `rotateDeck` (7.1, 10.6): it turns the discard pile together with any cards still in the deck, but dropping the deck cards from the pile leaves every test green, because no test turns a deck that still holds cards (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). A new deck test turns a deck of 2 and a pile of 3, with and without a shuffle, and expects all 5 cards in the deck; the mutation fails it. The other survivors: the deck order under the turned pile and the hand order after a draw are not set by the rules, so they are not findings; the `maxLevel` fallback is equivalent; `levelForEliteSpawn`'s `row 17` rule tag is unpinned (event label only). Next in line: `raiseLevel` says "never down", and removing its no-change return lets a lower target drop the level with every test green (impact 1, ease 9: 0.9).

## Top 5 findings (scored)

### [x] [1.8] tests: turning a deck that still holds cards is unpinned
- category: tests
- impact: 2
- ease: 9
- next: turn a deck of 2 and a pile of 3 and expect 5 cards
- issue: #609
- fixed: (this commit)

### [ ] [0.9] tests: `raiseLevel`'s "never down" is unpinned
- category: tests
- impact: 1
- ease: 9
- next: call raiseLevel with a level below the current one and expect no change

# Site audit — 2026-12-06 (pass 553, cloud tick)

Pass 552 pinned the defense build cost floor at 0 (803684a). No issues wait for triage, critique pass 70 ran 8 commits ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 14 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated the gather, base and dice modules. Gather is tight (7 mutations killed). The top finding is `toggleKeep` (7.8 step 3): no test un-keeps a kept die, and replacing `kept: !d.kept` with `kept: true` leaves all 1193 vitest tests green (impact 3, ease 9: 2.7). A new dice test keeps a die, toggles it again and expects the dice it started with; the mutation fails it. The other survivors are equivalent: `nearestBaseHex`'s centre tie-break never decides (an outer Base hex is always nearer than the centre to a hex off the tile), `canAttackBase`'s same-hex check is covered by the centre's neighbours, and `rerollUnkept` only builds a new die for an unkept one. `rerollOne` keeps a kept die kept, and no test says whether it should; the rule does not say, so it is not a finding. Next in line: a fresh audit pass.

## Top 5 findings (scored)

### [x] [2.7] tests: un-keeping a kept die is unpinned
- category: tests
- impact: 3
- ease: 9
- next: keep a die, toggle it again, expect it unkept
- issue: #608
- fixed: (this commit)

# Site audit — 2026-12-06 (pass 552, cloud tick)

Pass 551 pinned the `calendarDay` event's dice faces (3026bfb). No issues wait for triage, critique pass 70 ran 7 commits ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 13 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. This fresh pass mutated the explore, move, defenses and shop modules. The top finding is the defense build cost floor: `buildCost` stops a cost at 0 when a Build card's reduction is above the price, but dropping the `Math.max(0, ...)` leaves every test green (the matching floor in `legalUpgrades` has a test). Today's content never reaches the floor (Barricade 2 less 2), but a negative cost would give the player materials (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). A new Build test gives a reduction of 3 and 0 materials and expects a Barricade to be offered, built for 0, with a `defenseBuilt` cost of 0; the mutation fails it. Other survivors were not findings: the forced reveal slot tie-break is redundant because `sort` is stable, and `legalBuys`'s pending return, draft and setup guards sit behind earlier returns in `legalActions`. Next in line: a fresh audit pass.

## Top 5 findings (scored)

### [x] [1.8] tests: the defense build cost floor at 0 is unpinned
- category: tests
- impact: 2
- ease: 9
- next: build a Barricade with a cost reduction of 3 and expect a cost of 0
- issue: #607
- fixed: (this commit)

# Site audit — 2026-12-06 (pass 551, cloud tick)

Pass 550 pinned the Respite repair cap at the base maximum (106f57c). No issues wait for triage, critique pass 70 ran 6 commits ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 12 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is the `calendarDay` event's `faces`: `spawnAtNodes` puts the day's dice faces on the event, but no test reads them off it (impact 1, ease 9: 0.9; below 3.0, but expand's window is shut). A new calendar test spawns on a threat dice day with a milestone Boon and expects the event's faces to be `['boon']`, then on a Sundial Dawn and expects `[]`; emitting `[]` always, or a non-empty fallback, fails it. Next in line: a fresh audit pass.

## Top 5 findings (scored)

### [x] [0.9] tests: the `calendarDay` event's `faces` is unpinned
- category: tests
- impact: 1
- ease: 9
- next: expect the faces on a calendarDay event
- issue: #606
- fixed: (this commit)

# Site audit — 2026-12-06 (pass 550, cloud tick)

Pass 549 said which setting value the game uses and which a reading proposes (257e22d). No issues wait for triage, critique pass 70 ran 5 commits ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 11 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` items or the locked URL contract and wait for /oversight. The top finding is the Respite repair cap: `applyBoons` stops a Respite's base repair at the base maximum, but dropping the cap leaves every test green, because no test applies a Respite to a base near its maximum (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). A new boons test applies a Respite to a base at 19 of 20 and expects 20 and a `baseRepaired` event of 1, then a second Respite on the full base and expects no repair event; the mutation fails it. Next in line: the `calendarDay` event's `faces` (0.9).

## Top 5 findings (scored)

### [x] [1.8] tests: the Respite repair cap at the base maximum is unpinned
- category: tests
- impact: 2
- ease: 9
- next: apply a Respite to a base 1 below its maximum and expect the maximum
- issue: #605
- fixed: (this commit)

### [ ] [0.9] tests: the `calendarDay` event's `faces` is unpinned
- category: tests
- impact: 1
- ease: 9
- next: expect the faces on a calendarDay event

# Site audit — 2026-12-06 (pass 549, cloud tick)

Pass 548 asked reading 65's question under Spec v1 in the past tense (fc8fca7). No issues wait for triage, critique pass 70 ran 4 commits ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 10 commits and under 48 hours ago. The top finding is pass 70's last LOW row: reading 4's setting note "(This row names 8; the game uses 10.)" does not say which number is the proposal. Impact 3, ease 9: 2.7. Every setting note on /decisions now reads "(The game uses 10. This reading proposes 8.)"; a DecisionsPage test pins it. Next in line: the Respite repair cap (1.8), then the `calendarDay` event's faces (0.9).

## Top 5 findings (scored)

### [x] [2.7] external-critique: reading 4's setting note does not say which number is the proposal
- category: external-critique
- impact: 3
- ease: 9
- next: "The game uses 10. This reading proposes 8."
- issue: #604
- fixed: (this commit)

### [ ] [1.8] tests: the Respite repair cap at the base maximum is unpinned
- category: tests
- impact: 2
- ease: 9
- next: apply a Respite to a base 1 below its maximum and expect the maximum

### [ ] [0.9] tests: the `calendarDay` event's `faces` is unpinned
- category: tests
- impact: 1
- ease: 9
- next: expect the faces on a calendarDay event

# Site audit — 2026-12-06 (pass 548, cloud tick)

Pass 547 said in place why reading 63's run never ends (81e034b). No issues wait for triage, critique pass 70 ran 3 commits ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 9 commits and under 48 hours ago. The top finding is pass 70's LOW row: decided reading 65 asks its question with Spec v1 numbers in the present tense (hand 3, a grunt deals 8 per round). Impact 3, ease 9: 2.7. The question now says "Under Spec v1, exchange count was coupled to deck size" in the past tense and ends "The Spec v1 question: should each enemy attack only once per Combat?"; a DecisionsPage test pins it. Next in line: pass 70's last LOW row (reading 4's setting note), 2.7, then the Respite repair cap (1.8).

## Top 5 findings (scored)

### [x] [2.7] external-critique: decided reading 65 asks its question with Spec v1 numbers
- category: external-critique
- impact: 3
- ease: 9
- next: put the question in the past tense under Spec v1
- issue: #603
- fixed: (this commit)

### [ ] [2.7] external-critique: reading 4's setting note does not say which number is the proposal
- category: external-critique
- impact: 3
- ease: 9
- next: "The game uses 10. This reading proposes 8."

### [ ] [1.8] tests: the Respite repair cap at the base maximum is unpinned
- category: tests
- impact: 2
- ease: 9
- next: apply a Respite to a base 1 below its maximum and expect the maximum

### [ ] [0.9] tests: the `calendarDay` event's `faces` is unpinned
- category: tests
- impact: 1
- ease: 9
- next: expect the faces on a calendarDay event

# Site audit — 2026-12-06 (pass 547, cloud tick)

Pass 546 named the third out-of-reach milestone in reading 78 (fa12b32). No issues wait for triage, critique pass 70 ran 2 commits ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 9 commits and under 48 hours ago. The top finding is pass 70's LOW row: reading 63 on /decisions cites row 62, which the page does not list and which is superseded. Impact 3, ease 9: 2.7. Reading 63 now says "So a run where nobody steps off the Base tile meets no enemies and never ends." in place of "(row 62)", and a DecisionsPage test pins it. Next in line: pass 70's other LOW rows (reading 65's Spec v1 numbers, reading 4's setting note), 2.7 each, then the Respite repair cap (1.8).

## Top 5 findings (scored)

### [x] [2.7] external-critique: reading 63 cites row 62, which /decisions does not show
- category: external-critique
- impact: 3
- ease: 9
- next: say the reason in place of "(row 62)"
- issue: #602
- fixed: (this commit)

### [ ] [2.7] external-critique: decided reading 65 asks its question with Spec v1 numbers
- category: external-critique
- impact: 3
- ease: 9
- next: put the question in the past tense under Spec v1

### [ ] [2.7] external-critique: reading 4's setting note does not say which number is the proposal
- category: external-critique
- impact: 3
- ease: 9
- next: "The game uses 10. This reading proposes 8."

### [ ] [1.8] tests: the Respite repair cap at the base maximum is unpinned
- category: tests
- impact: 2
- ease: 9
- next: apply a Respite to a base 1 below its maximum and expect the maximum

### [ ] [0.9] tests: the `calendarDay` event's `faces` is unpinned
- category: tests
- impact: 1
- ease: 9
- next: expect the faces on a calendarDay event

# Site audit — 2026-12-06 (pass 546, cloud tick)

Pass 545 pinned the Sundial lap and Notoriety rung round offsets (1077884). Critique pass 70 then ran (85dfb01) and filed 4 rows. No issues wait for triage, critique pass 70 ran 1 commit ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 7 commits and under 48 hours ago. The top finding is pass 70's MED row: reading 78 on /decisions names 2 out-of-reach milestones while / and /config say 3, and it does not say the third, "Reveal 10 tiles", is reading 4. Impact 5, ease 9: 4.5, times 1.5 for the external-critique MED bias: 6.8. Reading 78 now ends "The third out-of-reach milestone, "Reveal 10 tiles", is row 4.", which links to reading 4 on /decisions. Next in line: pass 70's LOW rows (reading 63's hidden row 62 reference, reading 65's Spec v1 numbers, reading 4's setting note), 2.7 each, then the Respite repair cap (1.8).

## Top 5 findings (scored)

### [x] [6.8] external-critique: reading 78 counts 2 out-of-reach milestones; / and /config count 3
- category: external-critique
- impact: 5
- ease: 9
- next: name "Reveal 10 tiles" and row 4 in reading 78
- issue: #601
- fixed: (this commit)

### [ ] [2.7] external-critique: reading 63 cites row 62, which /decisions does not show
- category: external-critique
- impact: 3
- ease: 9
- next: say the reason in place of "(row 62)"

### [ ] [2.7] external-critique: decided reading 65 asks its question with Spec v1 numbers
- category: external-critique
- impact: 3
- ease: 9
- next: put the question in the past tense under Spec v1

### [ ] [2.7] external-critique: reading 4's setting note does not say which number is the proposal
- category: external-critique
- impact: 3
- ease: 9
- next: "The game uses 10. This reading proposes 8."

### [ ] [1.8] tests: the Respite repair cap at the base maximum is unpinned
- category: tests
- impact: 2
- ease: 9
- next: apply a Respite to a base 1 below its maximum and expect the maximum

# Site audit — 2026-12-06 (pass 545, cloud tick)

Pass 544 pinned the threat dice no-Raid elite gate and 2-Boon Harvest (420234e). No issues wait for triage, critique pass 69 ran 11 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 5 commits ago with no new candidates, so handing to /expand would repeat it. The Pending critique rows edit `[needs-user-call]` items and wait for /oversight. Pass 544's next in line: `sundialDay` and `notorietyRung` can both count from `round` instead of `round - 1` with every test green, because no test checks a round on a lap or rung boundary. A Sundial lap would then add its enemy on the lap's last day (round 8), not the next lap's first day (round 9), and a Notoriety rung, with its Respite and extra enemies, would come on round 3, not 4. Impact 2, ease 9: 1.8. A Sundial test now expects the days at rounds 8, 9, 10, 16, 17 and 18 (grunts and elites 1, 0, 2, 2, 0, 3), and a Notoriety test expects rungs 0, 0, 1, 1, 2 at rounds 1, 3, 4, 6 and 7. Each mutation fails its test. Next in line: the Respite repair can lift the base above its maximum (impact 2, ease 9: 1.8), and the `calendarDay` event's `faces` is unpinned (0.9).

## Top 5 findings (scored)

### [x] [1.8] tests: the Sundial lap and Notoriety rung round offsets are unpinned
- category: tests
- impact: 2
- ease: 9
- next: expect the rounds on each side of a Sundial lap and a Notoriety rung boundary (`eraEvery`, `rungEvery`)
- issue: #600
- fixed: (this commit)

### [ ] [1.8] tests: the Respite repair cap at the base maximum is unpinned
- category: tests
- impact: 2
- ease: 9
- next: apply a Respite to a base 1 below its maximum and expect the maximum

### [ ] [0.9] tests: the `calendarDay` event's `faces` is unpinned
- category: tests
- impact: 1
- ease: 9
- next: expect the threat dice faces on the calendarDay event from spawnAtNodes

# Site audit — 2026-12-05 (pass 544, cloud tick)

Pass 543 pinned the threat dice elite node count and extra elite node (2b8b413). No issues wait for triage, critique pass 69 ran 10 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 4 commits ago, so handing to /expand would repeat it. The Pending critique rows edit `[needs-user-call]` items and wait for /oversight. A mutation probe of `enemies/calendar.ts` (16 mutants) left 7 survivors across the engine, bot and sim suites. The worst: `threatDiceDay` can give each elite spawn node 1 elite on a day with no Raid, and can drop the Harvest from a 2-Boon roll, with every test green, because the no-Raid test map has no elite spawn node and no test rolls 2 Boons. A calm day would then put elites on the board, against the written threat dice rule, and a double Boon would never refresh the gathering nodes. Impact 3, ease 9: 2.7. The no-Raid test now uses Ash Waste (a spawn node and an elite spawn node) and expects no enemy, and a new test rolls Boon and Calm (Respite only), then 2 Boons (Respite and Harvest, spent nodes cleared). Each mutation fails its test. Next in line: the Sundial lap and the Notoriety rung both survive counting from `round` instead of `round - 1` (an era or rung a round early), and the Respite repair can lift the base above its maximum (impact 2, ease 9: 1.8 each). `notorietyDay`'s `Math.max` guards look equivalent (the rung never falls), and the `calendarDay` event's `faces` is unpinned (0.9).

## Top 5 findings (scored)

### [x] [2.7] tests: the threat dice no-Raid elite gate and 2-Boon Harvest are unpinned
- category: tests
- impact: 3
- ease: 9
- next: roll a calm day with an elite spawn node active and expect no enemy; roll 2 Boons and expect Respite and Harvest
- issue: #599
- fixed: (this commit)

### [ ] [1.8] tests: the Sundial lap and Notoriety rung round offsets are unpinned
- category: tests
- impact: 2
- ease: 9
- next: expect the rounds on each side of a Sundial lap and a Notoriety rung boundary (`eraEvery`, `rungEvery`)

### [ ] [1.8] tests: the Respite repair cap at the base maximum is unpinned
- category: tests
- impact: 2
- ease: 9
- next: apply a Respite to a base 1 below its maximum and expect the maximum

### [ ] [0.9] tests: the `calendarDay` event's `faces` is unpinned
- category: tests
- impact: 1
- ease: 9
- next: expect the threat dice faces on the calendarDay event from spawnAtNodes

# Site audit — 2026-12-05 (pass 543, cloud tick)

Pass 542 pinned the row 70 spawn range Base tile hex anchor (94d5041). No issues wait for triage, critique pass 69 ran 9 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 2 commits ago, so handing to /expand would repeat it. The one Pending critique row edits a `[needs-user-call]` item and waits for /oversight. Pass 542's next in line: under the threat dice calendar, `threatDiceDay` can give elite nodes `raids` elites (2 Raids would put 2 elites on each elite node, not 1), and `spawnAtNodes` can send a day's extra elites to the node nearest the base among all nodes, a waiting one included, with every test green. Impact 3, ease 8: 2.4. Two calendar tests now roll the threat dice from a found seed: 2 Raids with Ash Waste active expect 2 grunts and 1 elite, and an Elite face with Ash Waste waiting (`newTileDelay` 1) beside the base expects the one elite on Stony Fields, 2 tiles out. Each mutation fails its test. Next in line: the `calendarDay` event's `faces` is unpinned (impact 1, ease 9: 0.9).

## Top 5 findings (scored)

### [x] [2.4] tests: an elite node's count under the threat dice calendar is unpinned
- category: tests
- impact: 3
- ease: 8
- next: roll a 2-raid threat dice day with a grunt and an elite node active; expect 2 grunts and 1 elite, and the extra elites at the nearest active node
- issue: #598
- fixed: (this commit)

### [ ] [0.9] tests: the `calendarDay` event's `faces` is unpinned
- category: tests
- impact: 1
- ease: 9
- next: expect the threat dice faces on the calendarDay event from spawnAtNodes

# Site audit — 2026-12-05 (pass 542, cloud tick)

Pass 541 pinned the `freeFigurePlaces` clamp on an over-full Base tile hex (3acd03a). No issues wait for triage, critique pass 69 ran 8 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 1 commit ago, so handing to /expand would repeat it. The one Pending critique row edits a `[needs-user-call]` item and waits for /oversight. A mutation probe of `enemies/movement.ts` (13 mutants) left 1 survivor, `chooseRoute` staying at distance `< 1` instead of `<= 1`, and it is equivalent: `pathNextTo` already returns an empty path at distance 1. A mutation probe of `enemies/spawning.ts` (17 mutants) left 4 survivors across the engine and bot suites. The worst one: `nodeInRange` (row 70, `spawn.nodeRange`) can drop the Base tile hexes from its anchors with every test green, because the row 70 test names a Base tile hex as an anchor but checks only a figure and a Tower. With the option on and every figure away or knocked out, a node next to the base would then stop spawning. Impact 3, ease 9: 2.7. A new row 70 test knocks out the only player, clears the defenses, and expects the node to spawn at a range equal to its distance from the nearest Base tile hex, and not at 1 less; the mutation fails it. Next in line: under the threat dice calendar an elite node can spawn `day.grunts` elites instead of `day.elites` (2 raids give each elite node 2 elites, not 1), and the extra elites can go to the node nearest the base among all nodes, not the active ones (impact 3, ease 8: 2.4). The `calendarDay` event's `faces` is unpinned too (impact 1, ease 9: 0.9).

## Top 5 findings (scored)

### [x] [2.7] tests: the row 70 spawn range Base tile hex anchor is unpinned
- category: tests
- impact: 3
- ease: 9
- next: add a row 70 test with no figure or defense, a node exactly `nodeRange` from the nearest Base tile hex
- issue: #597
- fixed: (this commit)

### [ ] [2.4] tests: an elite node's count under the threat dice calendar is unpinned
- category: tests
- impact: 3
- ease: 8
- next: roll a 2-raid threat dice day with a grunt and an elite node active; expect 2 grunts and 1 elite, and the extra elites at the nearest active node

# Site audit — 2026-12-05 (pass 541, cloud tick)

Pass 540 pinned the 7.12 Barricade-before-Tower order in a siege (1d6ae69), and expand pass 45 ran right after it (f11d9da). No issues wait for triage, critique pass 69 ran 7 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 45 ran 0 commits ago, so handing to /expand would repeat it. The one Pending critique row edits a `[needs-user-call]` item and waits for /oversight. The pass 538 `freeFigurePlaces` clamp is next in line: `freeFigurePlaces` (3.8, 4.6) can drop its `Math.max(0, ...)` with every test green, because no knockout test puts more figures on a Base tile hex than `rulings.figuresPerHex`. A hex over the limit (a 2-figure hex after the designer lowers the limit, or a figure put there under an older save) would then take free places from the other hexes, and a knocked-out player would wait a round with a free hex open. Impact 2, ease 8: 1.6. A new knockout test puts p1 and p2 on the base centre (limit 1) and an enemy on 5 of the 6 outer Base tile hexes, then expects the knocked-out p3 to return to the one free place; the mutation fails it. Next in line: a base knockout leaves `active` set (`damageBase` can drop `active: null`) and a missing Tower in `towerShoots` keeps its queue entry; neither path is reachable in play today (impact 1, ease 8: 0.8).

## Top 5 findings (scored)

### [x] [1.6] tests: `freeFigurePlaces` over-full hex clamp is unpinned
- category: tests
- impact: 2
- ease: 8
- next: return a knocked-out player while one Base hex holds more figures than the limit; expect the free count to ignore the excess
- issue: #596
- fixed: (this commit)

# Site audit — 2026-12-05 (pass 540, cloud tick)

Pass 539 pinned the player health tie-break in enemy targeting (a4d2f6c). No issues wait for triage, critique pass 69 ran 5 commits ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 19 commits and under 48 hours ago, so handing to /expand would repeat it. The one Pending critique row edits a `[needs-user-call]` item and waits for /oversight. A mutation probe of `enemies/structures.ts` (13 mutants) left 4 survivors across the full vitest suite. The worse one: `adjacentStructures` can treat every defense as a Tower with every test green, because the only 7.12 test puts a Barricade next to the base, never next to a Tower. An enemy next to both would then attack whichever has the lower id, so a Tower with a lower id would be hit before the Barricade, against the written 7.12 order. The id tie-break between 2 structures of the same kind is unpinned too. Impact 4, ease 8: 3.2. A new 7.12 test puts a Tower `a1` and a Barricade `b1` next to an enemy and expects `b1` attacked. It then puts 2 Barricades next to the enemy, the higher id listed first, and expects the lower id attacked. Both mutations fail it. Next in line: the pass 538 `freeFigurePlaces` clamp (1.6). After that, a base knockout leaves `active` set (`damageBase` can drop `active: null`) and a missing Tower in `towerShoots` keeps its queue entry; neither path is reachable in play today (impact 1, ease 8: 0.8).

## Top 5 findings (scored)

### [x] [3.2] tests: the 7.12 Barricade-before-Tower order is unpinned
- category: tests
- impact: 4
- ease: 8
- next: add a 7.12 test with a Barricade and a lower-id Tower next to one enemy, and 2 Barricades in reverse id order
- issue: #595
- fixed: (this commit)

### [ ] [1.6] tests: `freeFigurePlaces` over-full hex clamp is unpinned
- category: tests
- impact: 2
- ease: 8
- next: return a knocked-out player while one Base hex holds more figures than the limit; expect the free count to ignore the excess

# Site audit — 2026-12-05 (pass 539, cloud tick)

Pass 538 pinned a knockout's in-play cards on the discard pile (08ed72c). No issues wait for triage, critique pass 69 ran 4 commits ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 18 commits and under 48 hours ago, so handing to /expand would repeat it. The one Pending critique row edits a `[needs-user-call]` item and waits for /oversight. The `freeFigurePlaces` clamp row from pass 538 scores 1.6. A mutation probe of `enemies/targets.ts` (8 mutants) left 1 survivor across the full vitest suite: `allTargets` can give every player target a health of 0 with every test green, because the row 15 lowest-health tie-break is tested only between two Towers. An enemy equally near two players would then pick by id, not the weaker player. Impact 3, ease 9: 2.7. A new 9.3 row 15 test puts two players 2 hexes from the enemy and expects the one with less health first, either way round, and id order at equal health; the mutation fails it. Next in line: the pass 538 `freeFigurePlaces` clamp (1.6).

## Top 5 findings (scored)

### [x] [2.7] tests: the player health tie-break in enemy targeting is unpinned
- category: tests
- impact: 3
- ease: 9
- next: add a 9.3 row 15 test with two players at equal distance and different health
- issue: #594
- fixed: (this commit)

### [ ] [1.6] tests: `freeFigurePlaces` over-full hex clamp is unpinned
- category: tests
- impact: 2
- ease: 8
- next: return a knocked-out player while one Base hex holds more figures than the limit; expect the free count to ignore the excess

# Site audit — 2026-12-05 (pass 538, cloud tick)

Pass 537 pinned the exchange +1 die rng and a bottom-half heal (8d20e4c). No issues wait for triage, critique pass 69 ran 3 commits ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 17 commits and under 48 hours ago, so handing to /expand would repeat it. The one Pending critique row edits a `[needs-user-call]` item and waits for /oversight. A mutation probe of `combat/knockout.ts` (9 mutants) left 2 survivors across the full vitest suite. The worse one: `knockOut` (14.2) can drop `player.inPlay` from the new discard pile with every test green, because the 14.2 test knocks out a player whose in-play pile is empty. A knockout in Combat with cards in play would then lose those cards from the player's deck for good. Impact 3, ease 9: 2.7. The test now spreads the 10 cards over in play, hand, deck and discard and expects the discard pile to hold all 10, in play first; the mutation fails it. Next in line: `freeFigurePlaces` can drop its `Math.max(0, ...)`, so a hex holding more figures than `rulings.figuresPerHex` would take free places from other hexes (impact 2, ease 8: 1.6).

## Top 5 findings (scored)

### [x] [2.7] tests: a knockout's in-play cards are unpinned
- category: tests
- impact: 3
- ease: 9
- next: spread the cards over every pile in the 14.2 knockout test and expect all 10 on the discard pile
- issue: #593
- fixed: (this commit)

### [ ] [1.6] tests: `freeFigurePlaces` over-full hex clamp is unpinned
- category: tests
- impact: 2
- ease: 8
- next: return a knocked-out player while one Base hex holds more figures than the limit; expect the free count to ignore the excess

# Site audit — 2026-12-05 (pass 537, cloud tick)

Pass 536 rendered the /config root-level fields before the first section (0a159ff). No issues wait for triage, critique pass 69 ran 2 commits ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 16 commits and under 48 hours ago, so handing to /expand would repeat it. The one Pending critique row edits a `[needs-user-call]` item and waits for /oversight. Pass 486 named two `applyBottomEffect` survivors as next in line, and neither was pinned: under the exchange playtest option (OPEN-QUESTIONS row 72), Scout's +1 die can drop the rng advance, and a bottom-half heal (Bandage, Field Medic, Sanctuary) can log any rule id, with every engine test green, because the Scout test checks only the dice count and no test plays a heal card's bottom half. A stale rng would make the next roll repeat the +1 die's faces. Impact 3, ease 9: 2.7. Two api.test.ts tests now expect the `extraDice` event (7.8) with the added faces and a moved rng, and a heal of 1 to max health logged as `healed` (7.8); both mutations fail them. The older `damageDefense` 0-damage row (pass 445) is already pinned in enemies.test.ts.

## Top 5 findings (scored)

### [x] [2.7] tests: the exchange +1 die rng and bottom-half heal are unpinned
- category: tests
- impact: 3
- ease: 9
- next: pin the extraDice event and rng advance, and a bottom-half heal's rule id and cap, in api.test.ts
- issue: #592
- fixed: (this commit)

# Site audit — 2026-12-05 (pass 536, cloud tick)

Critique pass 69 ran at 6ff71a4 and filed 1 row (low). No issues wait for triage, critique pass 69 ran 1 commit ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 14 commits and under 48 hours ago, so handing to /expand would repeat it. The pass 69 row is the one actionable Pending critique row: on /config the root-level "Enemy miniature limit" field renders after the Experience section and before Forced reveal, so in the heading outline it reads as an Experience setting. Impact 3, ease 9: 2.7. The /config form now renders a group's own fields before its nested groups (`fieldOrder`), so the limit sits first, under the plain "Rules" legend and before the Players h2. A ConfigPage test pins the limit before the first section and fails if any field follows a nested group at any depth.

## Top 5 findings (scored)

### [x] [2.7] critique pass 69: /config Enemy miniature limit reads as an Experience setting
- category: external-critique
- impact: 3
- ease: 9
- next: render root-level fields before the first group in the /config form
- issue: #591
- fixed: (this commit)

# Site audit — 2026-12-04 (pass 535, cloud tick)

Pass 534 opened the /tiles spawn node legend lines on "It gets" (6eaa3bc). No issues wait for triage, critique pass 68 ran 10 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 13 commits and under 48 hours ago, so handing to /expand would repeat it. Every Pending critique row edits a `[needs-user-call]` item or the locked URL contract and waits for /oversight. A read of the live /credits page found its lede, and the page description, opening on a fragment with no main verb ("Every asset in the game, with its license."), while the other page ledes and descriptions are full sentences. Impact 2, ease 9: 1.8. Both now read "This page lists every asset in the game and its license.", a CreditsPage test pins the lede, and the e2e static pin follows.

## Top 5 findings (scored)

### [x] [1.8] audit: /credits lede opens on a fragment with no main verb
- category: voice
- impact: 2
- ease: 9
- next: open the lede and the route description on "This page lists ..."
- issue: #590
- fixed: (this commit)

# Site audit — 2026-12-04 (pass 534, cloud tick)

Pass 533 opened the /config count helps on a full "this many" sentence (de0e9a2). No issues wait for triage, critique pass 68 ran 9 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 12 commits and under 48 hours ago, so handing to /expand would repeat it. Every Pending critique row edits a `[needs-user-call]` item or the locked URL contract and waits for /oversight. A read of the live /, /tiles and /credits pages found the /tiles site legend giving the two spawn sites as fragments with no subject ("Spawn node: Gets 1 grunt at each Combat."), while the Base line opens on "The players defend it." and the Gathering node line is a full sentence. Impact 2, ease 9: 1.8. `siteText` now opens both on "It gets ...", and the ruleText, TileView and e2e /tiles pins follow.

## Top 5 findings (scored)

### [x] [1.8] audit: /tiles spawn node legend lines open on a fragment with no subject
- category: voice
- impact: 2
- ease: 9
- next: open each spawn site line on "It gets ..." in `siteText`
- issue: #589
- fixed: (this commit)

# Site audit — 2026-12-04 (pass 533, cloud tick)

Pass 532 said on the /config move cost line that the default cost of 1 is in movement (e8f9607). No issues wait for triage, critique pass 68 ran 8 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 11 commits and under 48 hours ago, so handing to /expand would repeat it. Every Pending critique row edits a `[needs-user-call]` item or the locked URL contract and waits for /oversight. A read of the live /config page found fifteen number-field helps that open on a fragment with no main verb ("Action dice each player has at level 1.", "Experience needed to reach level 2.", "Countryside tiles in the game."), the shape pass 530 fixed for five unit-noun helps, while their siblings say "this many" / "this much" in a full sentence. Impact 2, ease 9: 1.8. Each now opens on a full sentence ("Each player has this many action dice at level 1.", "Level 2 takes this much experience.", "The game has this many Countryside tiles."), and a configMetaText test fails if any of the fifteen loses its "this many" / "this much" opening sentence. Checked and left: the "The most ..." / "The smallest ..." helps read as definitions, not fragments.

## Top 5 findings (scored)

### [x] [1.8] audit: fifteen /config count helps open on a fragment with no main verb
- category: voice
- impact: 2
- ease: 9
- next: open each help on a "this many" / "this much" sentence; pin with configMetaText
- issue: #588
- fixed: (this commit)

# Site audit — 2026-12-04 (pass 532, cloud tick)

Pass 531 labelled the /config Knockout return health "Health on return (2 = half)" (ce02179). No issues wait for triage, critique pass 68 ran 7 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 10 commits and under 48 hours ago, so handing to /expand would repeat it. Every Pending critique row edits a `[needs-user-call]` item or the locked URL contract and waits for /oversight. A read of the live / , /tiles and /config pages found the /config "Move cost next to an enemy" line, at the default of 1, saying "a step onto a hex next to an enemy costs 1, the same as each step": no unit, while the same line at 2 says "costs 2 movement instead of 1" and the /play move banner (pass 524) says "costs 2 movement". Checked and left: the retired Exchange range field is the designer's Combat model call (candidate on file). Impact 2, ease 9: 1.8. `moveCostText` now says "costs 1 movement, the same as each step.", and the ruleText test pins it.

## Top 5 findings (scored)

### [x] [1.8] audit: /config move cost line gives the default cost of 1 with no unit
- category: voice
- impact: 2
- ease: 9
- next: add "movement" after the 1 in `moveCostText`
- issue: #587
- fixed: (this commit)

# Site audit — 2026-12-04 (pass 531, cloud tick)

Pass 530 opened the /config unit helps on a full sentence (66fde0e). No issues wait for triage, critique pass 68 ran 6 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 9 commits and under 48 hours ago. The one actionable pass 68 row left is the Knockout label: "Health on return: 1 part in" is an unfinished phrase that only reads after the help. Impact 3, ease 7: 2.1. The label now reads "Health on return (2 = half)", and the configMetaText test pins it. The other Pending critique rows edit `[needs-user-call]` items and wait for /oversight.

## Top 5 findings (scored)

### [x] [2.1] external-critique: /config Knockout label "Health on return: 1 part in" is unfinished
- category: external-critique
- impact: 3
- ease: 7
- next: relabel so the divisor reads in words
- issue: #586
- fixed: (this commit)

# Site audit — 2026-12-04 (pass 530, cloud tick)

Pass 529 wrote the /tiles Base legend upgrade prices as one full sentence each (ef25f22). No issues wait for triage, critique pass 68 ran 5 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 8 commits and under 48 hours ago. Two pass 68 LOW rows stay actionable; the verbless /config helps score higher. The row names three helps; a scan found two more of the same shape (Hit damage, Special damage). Impact 3, ease 8: 2.4. All five now open on a full sentence with "this much" / "this many", the same voice the other /config helps use, the e2e /config pin follows, and a configMetaText test fails on any help that opens on a bare unit noun.

## Top 5 findings (scored)

### [x] [2.4] external-critique: /config helps open on a unit noun with no main verb
- category: external-critique
- impact: 3
- ease: 8
- next: open each help with a full sentence; update configMetaText and e2e config pins
- issue: #585
- fixed: (this commit)

### [ ] [2.1] external-critique: /config Knockout label "Health on return: 1 part in" is unfinished
- category: external-critique
- impact: 3
- ease: 7
- next: relabel so the divisor reads in words

# Site audit — 2026-12-04 (pass 529, cloud tick)

Pass 528 added the Gather off a node sentence to the /config Gather needs a node help (40147a4). No issues wait for triage, critique pass 68 ran 4 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 10 commits and under 48 hours ago. Of the three actionable pass 68 LOW rows, the Base price line is the cheapest: `siteText` wrote the first upgrade as "Shop I costs 4 materials" and every later one as "Training I 3", with no verb and no unit, on both / and the /tiles legend. Impact 3, ease 9: 2.7. Each upgrade is now its own sentence ("Shop I costs 4 materials. Training I costs 3 materials."), and the ruleText and TileView tests pin it.

## Top 5 findings (scored)

### [x] [2.7] external-critique: /tiles Base legend price line drops the verb and unit for Training I
- category: external-critique
- impact: 3
- ease: 9
- next: write each upgrade price as its own sentence in `siteText`
- issue: #584
- fixed: (this commit)

### [ ] [2.4] external-critique: /config helps open on a unit noun with no main verb
- category: external-critique
- impact: 3
- ease: 8
- next: open each help with a full sentence; update configMetaText and e2e config pins

### [ ] [2.1] external-critique: /config Knockout label "Health on return: 1 part in" is unfinished
- category: external-critique
- impact: 3
- ease: 7
- next: relabel so the divisor reads in words

# Site audit — 2026-12-04 (pass 528, cloud tick)

Pass 527 said on /decisions row 30 that Repair is a Build card option, on the Base tile (333be3b). No issues wait for triage, critique pass 68 ran 3 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 6 commits and under 48 hours ago. Of the four actionable pass 68 LOW rows, the Gather one is a contradiction, not only voice: the /config "Gather needs a node" help says that while ticked Gather gives materials only on an unspent node, yet "Gather off a node" works only while that box is ticked and then gives materials off a node. The engine (`gather`) gives `gather.offNodeAmount` on a spent node or off a node whenever the full amount is not allowed. Impact 4, ease 8: 3.2. The help now reads "When ticked (default), Gather gives the card's materials only on an unspent gathering node, and spends it. If Gather off a node is above 0, Gather also gives that many materials on a spent node or off a node.", and a configMetaText test pins both sentences.

## Top 5 findings (scored)

### [x] [3.2] external-critique: /config Gather needs a node help contradicts Gather off a node
- category: external-critique
- impact: 4
- ease: 8
- next: add the Gather off a node sentence to the rulings.gatherNeedsNode help
- issue: #583
- fixed: (this commit)

# Site audit — 2026-12-04 (pass 527, cloud tick)

Pass 526 said on /decisions row 76 that a cost of 1 is the written rule and 2 the older one (858bf6a). No issues wait for triage, critique pass 68 ran 2 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 5 commits and under 48 hours ago. Five pass 68 rows are LOW; the row 30 one is a factual error, not only voice: decided reading 30 on /decisions says "Repair is its own card", while Spec v2 Table 2 puts Repair on the Combat half of the Build card and the starter deck has no Repair card. Its heading says "On the base hex", where /tiles says all 7 hexes are the base and the other rows say the Base tile. Row 30 is a decided reading, not a `[needs-user-call]` item, and the decision is unchanged: only the wording moves. Impact 4, ease 9: 3.6. The question now opens "On the Base tile", the answer reads "Repair is a card option (the Combat half of a Build card): on the Base tile it gives the base health (12.5).", docs/DECISIONS.md is regenerated, and a DecisionsPage test pins the row.

## Top 5 findings (scored)

### [x] [3.6] external-critique: /decisions row 30 says Repair is its own card
- category: external-critique
- impact: 4
- ease: 9
- next: rewrite the row 30 question and answer in OPEN-QUESTIONS.md and regenerate docs/DECISIONS.md
- issue: #582
- fixed: (this commit)

# Site audit — 2026-12-04 (pass 526, cloud tick)

Critique pass 68 ran at e322090 and filed 6 rows (1 medium, 5 low). No issues wait for triage, critique pass 68 ran 0 commits ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 4 commits and under 48 hours ago. The MED row says decided reading 76 on /decisions calls the surcharge of 2 "written", while Spec v2 6.9 ("No surcharge") and the /config help say 1 is the written rule and 2 the older one; the answer also repeats the "(designer 2026-10-09)" tag that the status column carries. Row 76 is a decided reading, not a `[needs-user-call]` item, and the decision is unchanged: only the wording moves. Impact 6, ease 9: 5.4, times 1.5 for the external-critique MED bias: 8.1. The answer now reads "1, like any step, as in the written rules (6.9). The older cost of 2 stays an option on the Config page."; the OPEN-QUESTIONS note under it says the same, docs/DECISIONS.md is regenerated, and a DecisionsPage test pins the row.

## Top 5 findings (scored)

### [x] [8.1] external-critique: /decisions row 76 calls the surcharge of 2 written
- category: external-critique
- impact: 6
- ease: 9
- next: rewrite the row 76 answer in OPEN-QUESTIONS.md and regenerate docs/DECISIONS.md
- issue: #581
- fixed: (this commit)

# Site audit — 2026-12-04 (pass 525, cloud tick)

Pass 524 said on the /play move banner that the next-to-enemy cost is in movement (5acb8fa). No issues wait for triage, critique pass 67 ran 11 commits and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 44 ran 2 commits ago, so handing to /expand would repeat it. The /decisions rows still wait for /oversight. A read of the card face copy found the Mason and Engineer Build effect printed as "Build I, cost -1" and "Build I, cost -2": no unit, on the same face as "Cost 3 currency", so the cut reads like a currency discount on the card. The engine takes it off the material cost, and the /debug state line already says "each costs 1 material less". Impact 3, ease 8: 2.4. `topText` now prints "Build I, costs 1 material less" (plural for 2, "each" when the card builds more than once), read from `costReduction`; CardView tests pin both cards and the multi-build case.

## Top 5 findings (scored)

### [x] [2.4] audit: Mason and Engineer card faces print the material cut as "cost -1"
- category: voice
- impact: 3
- ease: 8
- next: write the cut in topText as "costs N material(s) less"
- issue: #580
- fixed: (this commit)

# Site audit — 2026-12-03 (pass 524, cloud tick)

Pass 523 handed to /expand, which filed no new candidate (511bb22). No issues wait for triage, critique pass 67 ran 10 commits ago (under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 44 ran 1 commit ago. The /decisions rows still wait for /oversight. A read of the /play banner copy found the Move line, when a hex next to an enemy costs more than the movement left, saying "A hex next to an enemy costs 2, more than you have left": the number has no unit, while the same line says "movement left" and the / and /config rule text (`moveCostText`) says "costs 2 movement". Impact 2, ease 9: 1.8. The banner now says "costs 2 movement, more than you have left", still read from `combat.moveCostNextToEnemy`; the nextStep test pins it.

## Top 5 findings (scored)

### [x] [1.8] audit: /play move banner gives the next-to-enemy cost with no unit
- category: voice
- impact: 2
- ease: 9
- next: add "movement" after the cost in the nextStep Move line
- issue: #579
- fixed: (this commit)

# Site audit — 2026-12-03 (pass 523, cloud tick)

Pass 522 showed the / Materials sentence on the /config Gather fields (492d063). No issues wait for triage (#223 waits for the user), critique pass 67 ran 9 commits ago (under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 43 ran 14 commits and under 48 hours ago. Every pass 67 row has shipped; the eight Pending critique rows are all on /decisions and edit `[needs-user-call]` items, which only /oversight may change. A fresh read of the live /, /tiles, /credits and /decisions pages found no contradiction, undefined term or missing amount; the four "(no effect on movement)" terrain entries on /tiles are accurate and below 1.0. No actionable iterate work, so the tick handed to /expand (iterate failure mode 6, bold posture): expand pass 44 filed no new candidate and re-evidenced 3.

## Top 5 findings (scored)

No finding at or above 1.0.

# Site audit — 2026-12-03 (pass 522, cloud tick)

Pass 521 named on the /tiles Base legend what Shop I and Training I cost in materials (1136315). No issues wait for triage, critique pass 67 ran 8 commits ago (under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 43 ran 13 commits and under 48 hours ago, so handing to /expand would repeat it. Every Pending critique row edits a `[needs-user-call]` item and waits for /oversight. A read of the live /config page found the "Gather off a node" and "Gather needs a node" fields ending on card shorthand: "With these values: Gather 2 on an unspent gathering node with no enemy on it (the node is spent).", where / and the /tiles Gathering node entry say the rule as a sentence. The 2 is written into `ruleLineFor` (`gatherText(2, config)`), not read from the starter Gather card, against standing rule 7. Checked and left: the retired Exchange range field is the designer's Combat model call (candidate on file). Impact 3, ease 8: 2.4. Both fields now show the / Materials sentence (`materialsText`), which reads the amount from the starter deck; a ruleText test pins both paths, the off-node amount and a changed card amount.

## Top 5 findings (scored)

### [x] [2.4] audit: /config Gather fields show card shorthand with a hardcoded 2
- category: voice
- impact: 3
- ease: 8
- next: return materialsText for gather.offNodeAmount and rulings.gatherNeedsNode in ruleLineFor
- issue: #578
- fixed: (this commit)

# Site audit — 2026-12-03 (pass 521, cloud tick)

Pass 520 wrote the /tiles site legend as short sentences, with the node's amount (e0d455f). No issues wait for triage, critique pass 67 ran 7 commits ago (under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 43 ran 12 commits and under 48 hours ago, so handing to /expand would repeat it. Every Pending critique row edits a `[needs-user-call]` item and waits for /oversight. A fresh read of the live /tiles page found the Base legend saying "play a Build card to buy upgrades" with no cost, while / says Shop I needs 4 materials and Training I 3 (`upgrades.json`). A player reading the legend alone thinks the Build card is the whole price. Impact 3, ease 7: 2.1. `siteText` now reads "play a Build card to buy an upgrade with materials: Shop I costs 4 materials, Training I 3.", from the upgrade records; the ruleText and TileView tests pin it.

## Top 5 findings (scored)

### [x] [2.1] audit: /tiles Base legend leaves out what an upgrade costs in materials
- category: external-critique
- impact: 3
- ease: 7
- next: name each first upgrade's material cost in siteText, from the upgrade records
- issue: #577
- fixed: (this commit)

# Site audit — 2026-12-03 (pass 520, cloud tick)

Pass 519 said on /credits that the icons drawn for this game are owned by the project (5f14932). No issues wait for triage, critique pass 67 ran 6 commits ago, no build plan phase is pending (35 is blocked), and expand pass 43 ran 11 commits ago, so handing to /expand would repeat it. The /decisions rows still wait for /oversight. The last pass 67 row: the /tiles Base legend entry is three clauses joined by semicolons in a bracket, and the Gathering node entry gives no amount while / says the same rule with one. Impact 3, ease 6: 1.8. `siteText` now writes each entry as short sentences, rendered after the site name and a colon; the Gathering node entry is the / Materials sentence (`materialsText`) with the starter amount. ruleText and TileSheet tests and the /tiles e2e pin the wording.

## Top 5 findings (scored)

### [x] [1.8] external-critique: /tiles Base and Gathering node legend entries are long bracketed clauses
- category: external-critique
- impact: 3
- ease: 6
- next: write each legend entry as short sentences in siteText; reuse the / gather sentence
- issue: #576
- fixed: (this commit)

# Site audit — 2026-12-03 (pass 519, cloud tick)

Pass 518 said on the / multiplayer line what one Combat turn is (9598c01). No issues wait for triage, critique pass 67 ran 5 commits ago, no build plan phase is pending (35 is blocked), and expand pass 43 ran 10 commits ago, so handing to /expand would repeat it. The /decisions rows still wait for /oversight. Of the pass 67 rows, the /credits Icons intro says the icons drawn for this game are not CC BY 3.0 but not what they are under, while the lede promises every asset's license. ASSETS.md records them as Project-owned, attribution none required. Impact 3, ease 7: 2.0. The intro now reads "the icons drawn for this game are owned by the project and need no credit"; the CreditsPage test pins the sentence.

## Top 5 findings (scored)

### [x] [2.0] external-critique: /credits promises every asset's license; the drawn icons give none
- category: external-critique
- impact: 3
- ease: 7
- next: say what the icons drawn for this game are under on /credits
- issue: #575
- fixed: (this commit)

### [ ] [1.8] external-critique: /tiles Base and Gathering node legend entries are long bracketed clauses
- category: external-critique
- impact: 3
- ease: 6
- next: write each legend entry as short sentences in siteText; reuse the / gather sentence

# Site audit — 2026-12-03 (pass 518, cloud tick)

Pass 517 wrote the /config table-led rule notes as "Rules: Table 4." (e4d22f9). No issues wait for triage, critique pass 67 ran 4 commits ago, no build plan phase is pending (35 is blocked), and expand pass 43 ran 9 commits ago, so handing to /expand would repeat it. The /decisions rows still wait for /oversight. Of the pass 67 rows, the / multiplayer line names the Prepare turn (one hand at a time) but says only "in Combat you take turns too". The engine (16.4) gives a Combat turn as one hand under the default Engage model and one exchange under Exchanges. Impact 3, ease 7: 2.1. `roundText` now says "in Prepare and in Combat you take turns one hand at a time", and names one exchange under Exchanges; ruleText tests pin all three wordings.

## Top 5 findings (scored)

### [x] [2.1] external-critique: the / multiplayer line names no Combat turn unit
- category: external-critique
- impact: 3
- ease: 7
- next: say in roundText what one Combat turn is, from the engine's rule
- issue: #574
- fixed: (this commit)

### [ ] [2.0] external-critique: /credits promises every asset's license; the drawn icons give none
- category: external-critique
- impact: 3
- ease: 7
- next: say what the icons drawn for this game are under on /credits

### [ ] [1.8] external-critique: /tiles Base and Gathering node legend entries are long bracketed clauses
- category: external-critique
- impact: 3
- ease: 6
- next: write each legend entry as short sentences in siteText; reuse the / gather sentence

# Site audit — 2026-12-03 (pass 517, cloud tick)

Pass 516 named the Gather needs a node field in the /config Gather off a node help (1323335). No issues wait for triage, critique pass 67 ran 3 commits ago, no build plan phase is pending (35 is blocked), and expand pass 43 ran 8 commits ago, so handing to /expand would repeat it. The /decisions rows still wait for /oversight. Of the pass 67 rows, the /config rules note for a field that cites only a table reads "Rule Table 4.", as if a rule were named Table 4, and the Shop offers note reads "Rules Table 6, 11.5.". Impact 3, ease 8: 2.4. `configRuleNote` now writes a note that opens on a table as "Rules: Table 4." and "Rules: Table 6, section 11.5."; a ruleText test pins the three table-led fields.

## Top 5 findings (scored)

### [x] [2.4] external-critique: /config table-only rule notes read "Rule Table 4."
- category: external-critique
- impact: 3
- ease: 8
- next: write "Rules: Table 4." in configRuleNote; update the test
- issue: #573
- fixed: (this commit)

### [ ] [2.1] external-critique: the / multiplayer line names no Combat turn unit
- category: external-critique
- impact: 3
- ease: 7
- next: say in roundText what one Combat turn is, from the engine's rule

### [ ] [2.0] external-critique: /credits promises every asset's license; the drawn icons give none
- category: external-critique
- impact: 3
- ease: 7
- next: say what the icons drawn for this game are under on /credits

# Site audit — 2026-12-03 (pass 516, cloud tick)

Pass 515 added "on a gathering node" to the Gather clause on the / Prepare card line (de9b3ad). No issues wait for triage, critique pass 67 ran 2 commits ago, no build plan phase is pending (35 is blocked), and expand pass 43 ran 8 commits ago, so handing to /expand would repeat it. The /decisions rows still wait for /oversight. Of the pass 67 rows, the /config Gather off a node help reads as broken grammar: "Used only while Gather needs a node is ticked." runs a field name into the sentence, where the Smallest deck help writes "the Bought cards field". Impact 3, ease 9: 2.7. The help now reads "Used only while the Gather needs a node field is ticked." and the config meta text test pins it.

## Top 5 findings (scored)

### [x] [2.7] external-critique: the /config Gather off a node help runs a field name into the sentence
- category: external-critique
- impact: 3
- ease: 9
- next: write "the Gather needs a node field" in config.meta.json; pin it
- issue: #572
- fixed: (this commit)

### [ ] [2.4] external-critique: /config table-only rule notes read "Rule Table 4."
- category: external-critique
- impact: 3
- ease: 8
- next: write "Rules: Table 4." in configRuleNote; update the test

### [ ] [2.1] external-critique: the / multiplayer line names no Combat turn unit
- category: external-critique
- impact: 3
- ease: 7
- next: say in roundText what one Combat turn is, from the engine's rule

# Site audit — 2026-12-03 (pass 515, cloud tick)

Pass 514 built the playtest teach Skills line from trainingText (77d0dbe), and critique pass 67 filed 6 low findings (545f66b). No issues wait for triage, critique pass 67 ran 1 commit ago, no build plan phase is pending (35 is blocked), and expand pass 43 ran 6 commits ago, so handing to /expand would repeat it. Of the pass 67 rows, the one on the Prepare card line matters most to a new player: the first Gather rule on / says "Gather gathers 2 materials" with no condition, but under the defaults (`rulings.gatherNeedsNode` on, `gather.offNodeAmount` 0) a Gather off a node gives nothing. Impact 4, ease 9: 3.6. `prepareClause` in startText now adds "on a gathering node" while the ruling is on; a ruleText test pins both readings.

## Top 5 findings (scored)

### [x] [3.6] external-critique: the / Prepare card line gives Gather with no node condition
- category: external-critique
- impact: 4
- ease: 9
- next: add "on a gathering node" to the Gather clause in startText under gatherNeedsNode; pin it
- issue: #571
- fixed: (this commit)

### [ ] [2.7] external-critique: the /config Gather off a node help runs a field name into the sentence
- category: external-critique
- impact: 3
- ease: 9
- next: write "the Gather needs a node field" in config.meta.json; pin it

### [ ] [2.4] external-critique: /config table-only rule notes read "Rule Table 4."
- category: external-critique
- impact: 3
- ease: 8
- next: write "Rules: Table 4." in configRuleNote; update the test

# Site audit — 2026-12-03 (pass 514, cloud tick)

Pass 513 said on the reveal line that an empty tile deck stops steps off the edge (7a0c263). No issues wait for triage, critique pass 66 ran at f0b36f2 (10 commits and just under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 43 ran 4 commits ago, so handing to /expand would repeat it. The eight Pending critique rows are all on /decisions and wait for /oversight. A read of the playtest teach list (`docs/playtests/PROTOCOL.md`, built by `playtestKit.ts`) found its last line hand-written: "Every 2 rounds, once the Training Ground is open, each player drafts a Skill." No teach line says how the Training Ground opens, and the timing is not read through ruleText, which gives the end of rounds 2, 4, 6 (10.8). `trainingText` already says both on / and the Play start panel. Impact 3, ease 9: 2.7. The teach line is now `trainingText`; the kit is regenerated and a playtestKit test pins it.

## Top 5 findings (scored)

### [x] [2.7] comprehension: the playtest teach never says how the Training Ground opens
- category: content-gaps
- impact: 3
- ease: 9
- next: build the teach Skills line from trainingText; regenerate the kit; pin it
- issue: #570
- fixed: (this commit)

# Site audit — 2026-12-02 (pass 513, cloud tick)

Pass 512 marked the spent gathering nodes on the /debug map and State list (6b8edc3). No issues wait for triage, critique pass 66 ran at f0b36f2 (9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 43 ran 3 commits ago, so handing to /expand would repeat it. The eight Pending critique rows are all on /decisions and wait for /oversight. Checked and dropped: `rulings.buildLevels: "any"` outlives decided rows 30 and 49, but open row 78 keeps it as a playtest option, so standing rule 9 does not prune it yet. A read of the live /tiles page against Spec v2 found that rule 10.3 is said nowhere a player reads: once the tile deck is empty, a step off the map reveals no tile, and `legalMoves` stops offering steps off the edge, but the reveal line on /, /tiles, the /config Reveal cost field and the playtest PROTOCOL.md says only how to step off. Impact 3, ease 9: 2.7. `revealText` now ends "When the tile deck is empty, you cannot step off the edge."; the kit is regenerated and a ruleText test pins it.

## Top 5 findings (scored)

### [x] [2.7] comprehension: the reveal line does not say an empty tile deck stops steps off the edge
- category: content-gaps
- impact: 3
- ease: 9
- next: end revealText with the 10.3 empty-deck sentence; regenerate the kit; pin it
- issue: #569
- fixed: (this commit)

# Site audit — 2026-12-02 (pass 512, cloud tick)

Pass 511 dropped the unread Spec v1 `CONTENT_VERSION` constant (2ffb38b). No issues wait for triage, critique pass 66 ran at f0b36f2 (8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 43 ran 2 commits ago, so handing to /expand would repeat it. The eight Pending critique rows are all on /decisions and wait for /oversight. A read of the /debug console, which the audit has visited least, found that its map draws a spent gathering node as "g", the same as a node that can still be gathered, and the State list gives only a count of spent nodes, not where; the MapView docstring says every mark is also in the state text. `gather` spends a node for the rest of the run, and /play already names it "(spent)". Impact 2, ease 9: 1.8. The /debug map now draws a spent gathering node as "x" (named in the map label), and the Tiles row ends "(at (q,r), ...)". The MapView and StateView tests pin it.

## Top 5 findings (scored)

### [x] [1.8] tests: /debug map and state do not show which gathering nodes are spent
- category: tests
- impact: 2
- ease: 9
- next: mark a spent node "x" on the debug map and list the spent hexes in the State Tiles row; pin it
- issue: #568
- fixed: (this commit)

# Site audit — 2026-12-02 (pass 511, cloud tick)

Pass 510 found no actionable iterate work and handed to /expand, which filed pass 43 (fed9110). No issues wait for triage, critique pass 66 ran at f0b36f2 (7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 43 ran 1 commit ago, so handing to /expand again would repeat it. The eight Pending critique rows are all on /decisions and wait for /oversight. A fresh read of the live /tiles and /credits pages found no contradiction or undefined term. The carried finding ships: `CONTENT_VERSION` in `packages/content/src/index.ts` still read `'spec-v1-issue-006-draft'` and nothing imported it; the content README called it the public API and said the package had no tests. The constant is gone and the README names the real exports and the colocated tests.

## Top 5 findings (scored)

### [x] [0.9] refactor: CONTENT_VERSION still names Spec v1 and nothing reads it
- category: tests
- impact: 1
- ease: 9
- next: drop the constant and its README line
- fixed: 2ffb38b

# Site audit — 2026-12-02 (pass 510, cloud tick)

Pass 509 said on the / Shop and Training items that the Build card is played and the materials paid (200ea6a). No issues wait for triage, critique pass 66 ran at f0b36f2 (6 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 42 ran 15 commits and under 48 hours ago. Every pass 65 and 66 row has shipped; the eight Pending critique rows left are all on /decisions and edit `[needs-user-call]` items, which only /oversight may change. A fresh probe rendered the home page with the default content and read every line against the rest of the page: no contradiction, undefined term or missing amount was found. The one other finding is `CONTENT_VERSION` in `packages/content/src/index.ts`, still `'spec-v1-issue-006-draft'` and read by nothing but the content README (impact 1, ease 9: 0.9). No actionable iterate work, so the tick handed to /expand (iterate failure mode 6, bold posture): expand pass 43 filed no new candidate and re-evidenced 4, raising "What a player reads before round 1" from 3.5 to 4.0.

## Top 5 findings (scored)

### [x] [0.9] refactor: CONTENT_VERSION still names Spec v1 and nothing reads it
- category: tests
- impact: 1
- ease: 9
- next: drop the constant and its README line, or set it from the content version, when nothing else is due
- fixed: pass 511

# Site audit — 2026-12-02 (pass 509, cloud tick)

Pass 508 said on the / Exchanges item that the exchanges go on until every deck is empty (8abf482). No issues wait for triage, critique pass 66 ran at f0b36f2 (5 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 42 ran 14 commits and under 48 hours ago. The /decisions Pending rows wait for /oversight. The last pass 66 row on / tops the audit: the Shop and Training brackets "(a Build card and 4 materials)" read as one price list, as if the card were paid away like the materials, while rule 11.2 and the /tiles Base legend say the card is played. In the engine a Build card is played from the hand and its top half buys the upgrade on the Base tile (`applyTopEffect`, 11.2). Impact 3, ease 9: 2.7. shopText and trainingText now read "(play a Build card and pay 4 materials)" and "(play a Build card and pay 3 materials)", on / and on the Play start panel. The ruleText and HomePage tests pin it.

## Top 5 findings (scored)

### [x] [2.7] external-critique: / upgrade brackets read as a price list that spends the Build card
- category: external-critique
- impact: 3
- ease: 9
- next: write "play a Build card and pay N materials" in shopText and trainingText; pin it
- issue: #567
- fixed: (this commit)

# Site audit — 2026-12-02 (pass 508, cloud tick)

Pass 507 ended the / Shop item at the deck, leaving the starter-card point to /config (211dd53). No issues wait for triage, critique pass 66 ran at f0b36f2 (4 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 42 ran 13 commits and under 48 hours ago. The /decisions Pending rows wait for /oversight. Of the two pass 66 LOW rows left on /, the Exchanges item tops the audit: it says "When the exchanges end" without saying what ends them, while the Combat item gives its end. In the engine, each exchange draws a new hand (`draw`, 7.8) and `combatStep` runs exchanges in seat order while a player has cards in the deck (`hasTurns`), with no reshuffle, then the siege. Impact 4, ease 9: 3.6. The exchange `combatText` now reads "In each exchange you draw a new hand, roll, play cards and fire Skills. ... The exchanges go on until every deck is empty.", on / and on the Play start panel. The ruleText, HomePage and a11y e2e tests pin it.

## Top 5 findings (scored)

### [x] [3.6] external-critique: / Exchanges item does not say what ends the exchanges
- category: external-critique
- impact: 4
- ease: 9
- next: give the exchange combatText the engine's end condition (every deck empty); pin it
- issue: #566
- fixed: (this commit)

# Site audit — 2026-12-02 (pass 507, cloud tick)

Pass 506 said on the / Skills line that a replaced Skill goes to the bottom of its supply (fe26e0f). No issues wait for triage, critique pass 66 ran at f0b36f2 (3 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 42 ran 12 commits and under 48 hours ago. The /decisions Pending rows wait for /oversight. Of the three pass 66 LOW rows left on /, the Shop item tops the audit: it ends "no starter card leaves it", denying a removal / never raises (it happens only under the /config "Replace a starter card" option). Impact 3, ease 9: 2.7, the cheapest and oldest-filed of the three at equal severity. A new `boughtCardsHomeText` ends the / line at "A card you buy goes to your discard pile and adds to your deck." in the default add mode and gives `boughtCardsText` in other modes; /config keeps the starter-card point beside Bought cards and Smallest deck. The ruleText and HomePage tests pin it.

## Top 5 findings (scored)

### [x] [2.7] external-critique: / Shop item says "no starter card leaves it" before / ever says one could
- category: external-critique
- impact: 3
- ease: 9
- next: give / a bought-card line that ends at the deck; keep the starter point on /config; pin it
- issue: #565
- fixed: (this commit)

# Site audit — 2026-12-02 (pass 506, cloud tick)

Pass 505 said on the / map item that a reveal step stays put when the new tile puts Lake or Mountain under it (a99a499). No issues wait for triage, critique pass 66 ran at f0b36f2 (2 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 42 ran 11 commits and under 48 hours ago. The /decisions Pending rows wait for /oversight. Of the four pass 66 LOW rows on /, the Skills line wording tops the audit: / says a replaced Skill "goes back to the supply", while /config Draft Skill slots and the /play replace dialog say "to the bottom of its supply", and "Back to the supply (older rule)" is the label of a non-default /config option for a different field. Impact 4, ease 9: 3.6. trainingText (draftKeptText) now reads "the replaced Skill goes to the bottom of its supply, not to your pool", matching the engine event text. The ruleText test pins it.

## Top 5 findings (scored)

### [x] [3.6] external-critique: / Skills line says a replaced Skill "goes back to the supply"; /config and /play say "to the bottom of its supply"
- category: external-critique
- impact: 4
- ease: 9
- next: reword draftKeptText to "goes to the bottom of its supply"; pin it
- issue: #564
- fixed: (this commit)

# Site audit — 2026-12-02 (pass 505, cloud tick)

Pass 504 said on the / map item which hexes a player cannot step onto (f0b36f2). Critique pass 66 then ran at f0b36f2 (f2bed69) and filed a MED row against that change. No issues wait for triage, critique ran 1 commit and under 24 hours ago, no build plan phase is pending (35 is blocked), and expand pass 42 ran under 48 hours ago. The MED row, boosted by the external-critique MED bias, tops the audit: the / map item says "You cannot step onto a Lake or Mountain hex" and then "If the hex you step onto is Lake or Mountain, ... you stay where you were", so it forbids a step and then describes taking it. Impact 6, ease 9: 5.4, x1.5 bias = 8.1. revealText now puts the reveal case down to the new tile: "If the new tile puts Lake or Mountain under that step, the tile is still placed and the movement spent, but you stay where you were." The line also feeds /tiles and the playtest PROTOCOL.md (regenerated). The ruleText test pins it.

## Top 5 findings (scored)

### [x] [8.1] external-critique: / map item forbids a Lake or Mountain step, then describes taking it
- category: external-critique
- impact: 6
- ease: 9
- next: reword revealText as the new tile's doing; regenerate the kit; pin it
- issue: #563
- fixed: (this commit)

# Site audit — 2026-12-02 (pass 504, cloud tick)

Pass 503 gave the card price and where a bought card goes on the / Shop item (9f710e5). No issues wait for triage, critique pass 65 ran at a387a17 (10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 42 ran 8 commits and under 48 hours ago. The Pending critique row waits for /oversight. A fresh read of the live / page found Move giving "2 movement (1 per step)" with no line saying which hexes a player cannot step onto; the map item names Lake and Mountain only for a reveal step. `legalMoves` refuses Lake and Mountain (3.4), a hex with an enemy (6.9) and a hex where another player stands, on the base too (3.8), and allows a Barricade or Tower hex (3.4). Impact 4, ease 9: 3.6. A new `moveBlockText`, built from `rulings.figuresPerHex`, now follows the tile sites on the / map item: "You cannot step onto a Lake or Mountain hex, a hex with an enemy or a hex where another player stands (on the base too); you can step onto a Barricade or a Tower." The ruleText and HomePage tests pin it.

## Top 5 findings (scored)

### [x] [3.6] comprehension: / never says which hexes a player cannot step onto
- category: comprehension
- impact: 4
- ease: 9
- next: add a moveBlockText from config to the / map item; pin it
- issue: #562
- fixed: (this commit)

# Site audit — 2026-12-02 (pass 503, cloud tick)

Pass 502 said on the / map item that revealed tiles bring the gathering and spawn nodes (80a9a95). No issues wait for triage, critique pass 65 ran at a387a17 (9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 42 ran 7 commits and under 48 hours ago. The Pending critique row waits for /oversight. A fresh read of the live / page found the Shop item saying "Pay for cards with currency" without the price or where a bought card goes, while every defense and upgrade line gives its cost. Shop I opens level 1 cards, which all cost 3 (cards.json), and `buyCard` puts the card in the discard pile. Impact 4, ease 8: 3.2. A new `cardPriceText`, counted from the card records of each Shop tier the run can buy, makes the line read "A card costs 3 currency, which you get..." ("(5 once Shop II opens, 8 once Shop III opens)" under Build levels "any"; the old wording when a level's cards do not share one cost). The / Shop item also adds the existing `boughtCardsText`. The ruleText and HomePage tests pin it; the /config Shop offers rule line picks up the price too.

## Top 5 findings (scored)

### [x] [3.2] comprehension: / Shop item never says what a card costs or where it goes
- category: comprehension
- impact: 4
- ease: 8
- next: give the price from the card records and add the bought-cards line; pin it
- issue: #561
- fixed: (this commit)

# Site audit — 2026-12-01 (pass 502, cloud tick)

Pass 501 said on the / Exchanges item where to choose Exchanges (2480a89). No issues wait for triage, critique pass 65 ran at a387a17 (8 commits ago, same day), no build plan phase is pending (35 is blocked), and expand pass 42 ran 6 commits ago. The Pending critique row waits for /oversight. A fresh read of the live / page found the Materials and Enemies items talking about gathering nodes and spawn nodes, and the map item about revealing tiles, but no line saying where the nodes are: the run starts with the Base tile alone, which has none, and each revealed tile brings them (Table 1). Impact 4, ease 8: 3.2. The map item now opens with `tileSitesText`, counted from the tile set: "The run starts with the Base tile alone, which has no gathering node or spawn node. Each Countryside tile brings 1 or 2 gathering nodes and 1 spawn node; each Core tile, drawn after them, brings 1 gathering node, 1 spawn node and 1 elite spawn node." The ruleText and HomePage tests pin it.

## Top 5 findings (scored)

### [x] [3.2] comprehension: / never says the gathering and spawn nodes come with revealed tiles
- category: comprehension
- impact: 4
- ease: 8
- next: open the / map item with a line counted from the tile set; pin it
- issue: #560
- fixed: (this commit)

# Site audit — 2026-12-01 (pass 501, cloud tick)

Pass 500 named the field and quoted the option in the /config Smallest deck help (c10ad0b). No issues wait for triage, critique pass 65 ran at a387a17 (7 commits ago, same day), no build plan phase is pending (35 is blocked), and expand pass 42 ran 5 commits ago. The Pending critique rows all wait for /oversight. A fresh read of the live / page found the Exchanges item saying "Before a run, you can choose Exchanges instead" without saying where: the choice is the Combat field on the Play start panel (one run) or the Combat model on the Config page (every new run), as /decisions already says. Impact 4, ease 9: 3.6. The item now reads "The older Combat, kept for playtests. Choose it instead on the Play start panel (one run) or on the Config page (every new run).", pinned in the HomePage test.

## Top 5 findings (scored)

### [x] [3.6] voice: / Exchanges item does not say where to choose Exchanges
- category: voice
- impact: 4
- ease: 9
- next: name the Play start panel and the Config page, matching /decisions; pin it
- issue: #559
- fixed: (this commit)

# Site audit — 2026-12-01 (pass 500, cloud tick)

Pass 499 said on the / deck line when the next 5 cards come (a55209b). No issues wait for triage, critique pass 65 ran at a387a17 (6 commits ago, same day), no build plan phase is pending (35 is blocked), and expand pass 42 ran 4 commits ago. The remaining Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. Top of the actionable queue is the pass 65 LOW row: the /config Smallest deck help says "Used only while Bought cards is Replace a starter card.", which runs a field name and an option name into the sentence. Impact 3, ease 10: 3.0. The help now reads "Used only while the Bought cards field is set to "Replace a starter card".", matching the quoted-name style of the Event Calendar help. The configMetaText test pins it.

## Top 5 findings (scored)

### [x] [3.0] external-critique: /config Smallest deck help runs a field and option name into the sentence
- category: external-critique
- impact: 3
- ease: 10
- next: name the field and quote the option in config.meta.json; pin it
- issue: #558
- fixed: (this commit)

# Site audit — 2026-12-01 (pass 499, cloud tick)

Pass 498 glossed Fire Arcane Rain on the / milestone line (08c7b9f). No issues wait for triage, critique pass 65 ran at a387a17 (5 commits ago, same day), no build plan phase is pending (35 is blocked), and expand pass 42 ran 3 commits ago. The remaining Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. Top of the actionable queue is the pass 65 LOW row: / gives the hand size ("You draw 5 at a time") but not when the next 5 come. Impact 4, ease 9: 3.6. The deck line now adds "and the next 5 when your hand is empty", rule 6.4 and the engine's draw step (Prepare and Combat both draw when the hand is empty). The ruleText test pins it.

## Top 5 findings (scored)

### [x] [3.6] external-critique: / gives the hand size but not when the next hand is drawn
- category: external-critique
- impact: 4
- ease: 9
- next: say on the deck line that the next 5 come when the hand is empty; pin it
- issue: #557
- fixed: (this commit)

# Site audit — 2026-12-01 (pass 498, cloud tick)

Pass 497 restated reading 67 for the default rules (b7ae7e4). No issues wait for triage (#223 waits for the user), critique pass 65 ran at a387a17 (4 commits ago, same day), no build plan phase is pending (35 is blocked), and expand pass 42 ran 2 commits ago. The remaining Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. Top of the actionable queue is the pass 65 LOW row: the milestone line on / names "Fire Arcane Rain" as out of reach, but the page never says what Arcane Rain is. Impact 4, ease 9: 3.6. `milestoneText` now glosses a Fire milestone with its Skill's level and the Training upgrade that opens it: "Fire Arcane Rain (a level 3 Skill, which needs Training III)". The ruleText, StartPanel and a11y e2e tests pin it.

## Top 5 findings (scored)

### [x] [3.6] external-critique: / milestone line names Fire Arcane Rain without saying what it is
- category: external-critique
- impact: 4
- ease: 9
- next: gloss the Fire milestone with its Skill level and the Training upgrade it needs; pin it
- issue: #556
- fixed: (this commit)

# Site audit — 2026-12-01 (pass 497, cloud tick)

Pass 496 said where a replaced drafted Skill goes on the / Skills line (35da320). No issues wait for triage, critique pass 65 ran at a387a17 (3 commits ago, same day), no build plan phase is pending (35 is blocked), and expand pass 42 just ran (2b9699f). The top Pending critique row (pass 65, MED, comprehension, bias x1.5) says reading 67 on /decisions blames the 10-card minimum, which the default Bought cards ("Add to the deck") never uses, and compares the 20 materials per run with all 6 upgrades (33) where row 78 says only Shop I (4) and Training I (3) can be bought. Impact 5, ease 9, bias 1.5: 6.8. Row 67 now compares the 20 materials with the 2 upgrades a run can buy (7), points to row 78 for the other 4, and says that under the default no starter card leaves the deck. A decisions test pins the wording; docs/DECISIONS.md regenerated.

## Top 5 findings (scored)

### [x] [6.8] external-critique: /decisions row 67 blames the 10-card minimum and 6 upgrades the default rules do not use
- category: external-critique
- impact: 5
- ease: 9
- next: reword row 67 for the default rules; pin with a decisions test
- issue: #555
- fixed: (this commit)

# Site audit — 2026-12-01 (pass 496, cloud tick)

Pass 495 said where a kept Skill goes on the / Skills line (a387a17). No issues wait for triage, critique pass 65 ran at a387a17 (1 commit ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 17 commits and under 48 hours ago. The top Pending critique row (pass 65, MED, comprehension, bias x1.5) says the / Skills line tells a visitor a kept Skill can replace a drafted Skill but not where the replaced Skill goes, while the next sentence sends unkept Skills to the pool. `replaceSkill` sends it to the bottom of its level's supply in both unpicked modes. Impact 6, ease 9, bias 1.5: 8.1. `draftKeptText` now says "the replaced Skill goes back to the supply, not to your pool" (the "not to your pool" clause only when unpicked Skills go to the pool), pinned for both modes in the ruleText test.

## Top 5 findings (scored)

### [x] [8.1] external-critique: / Skills line does not say where a replaced drafted Skill goes
- category: external-critique
- impact: 6
- ease: 9
- next: say the replaced Skill goes back to the supply, not the pool; pin both unpicked modes
- issue: #554
- fixed: (this commit)

# Site audit — 2026-12-01 (pass 495, cloud tick)

Pass 494 split the /tiles Base legend's Shop clause from the Build card clause (0d14d4a). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 64 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 15 commits and under 48 hours ago. The Pending critique rows all wait for /oversight. A fresh read of the live / page found the Skills line saying a draft lets you "look at 2 new Skills plus your pool and keep 1" without saying where the kept Skill goes: `keepSkill` puts it in one of 6 draft slots (`player.draftSlots`) beside the 4 starter Skills, and once all 6 are full `replaceSkill` swaps out a drafted Skill the player picks (rule 11.9). Impact 4, ease 9: 3.6. `trainingText` now adds "The Skill you keep goes in one of your 6 draft slots, beside your 4 starter Skills. With all 6 full, it replaces one of your drafted Skills, your choice; a starter Skill is never replaced." from config, with the skip ruling, 1 slot and 0 slots pinned in the ruleText test. The same line shows as the /config Skill draft rule.

## Top 5 findings (scored)

### [x] [3.6] comprehension: / Skills line does not say where a kept Skill goes or the 6-slot limit
- category: comprehension
- impact: 4
- ease: 9
- next: say the kept Skill fills a draft slot beside the starter Skills and what a full board does; pin config variants
- issue: #553
- fixed: (this commit)

# Site audit — 2026-12-01 (pass 494, cloud tick)

Pass 493 named the Config and Play pages in /decisions rows 59 and 66 (7ff28ee). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 64 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 14 commits and under 48 hours ago. The Pending critique rows all wait for /oversight. A fresh read of the live /tiles page found the Base legend saying "play a Build card to buy upgrades, and buy cards once Shop I is bought": the "and" hangs the card purchase on the Build card clause, while rule 6.8 says buying uses no card and `buyCard` spends currency only. Impact 4, ease 9: 3.6. `siteText` now says "once Shop I is bought, buy cards there with currency, without playing a card"; the ruleText and TileView tests pin it.

## Top 5 findings (scored)

### [x] [3.6] voice: /tiles Base legend reads as if buying cards needs a Build card
- category: voice
- impact: 4
- ease: 9
- next: split the Shop clause from the Build card clause and say no card is played; pin it
- issue: #552
- fixed: (this commit)

# Site audit — 2026-12-01 (pass 493, cloud tick)

Pass 492 named the out-of-reach milestones on / and the /play start panel (3b7f31c). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 64 ran 7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 13 commits and under 48 hours ago. The Pending critique rows all wait for /oversight (the MED rows edit `[needs-user-call]` items). A fresh read of the live /decisions page found two readings that name a page by its URL path: row 59 said "on /config" and row 66 said "/play names the node", while every other row, row 67 included, says "the Config page". Impact 4, ease 9: 3.6. Both now name the page; a decisions test fails when any row's question or reading names a route path, and `docs/DECISIONS.md` is regenerated.

## Top 5 findings (scored)

### [x] [3.6] voice: /decisions rows 59 and 66 name pages by URL path
- category: voice
- impact: 4
- ease: 9
- next: name the Config and Play pages in rows 59 and 66; pin every row against route paths
- issue: #551
- fixed: (this commit)

# Site audit — 2026-11-30 (pass 492, cloud tick)

Pass 491 made the /config Smallest deck help say when and from where a starter card is returned (e59937b). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 64 ran 6 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 12 commits and under 48 hours ago. The Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. Top of the actionable queue is the pass 64 LOW row: the milestone line on / and the /play start panel says "3 are out of reach with these rules" but not which 3. Impact 4, ease 9: 3.6. `milestoneText` now names them in a sentence after the examples, from the same `milestoneOutOfReach` check and `milestoneLabel` names /config and /play use: "With these rules 3 are out of reach: Fire Arcane Rain, Buy 3 base upgrades and Reveal 10 tiles." The ruleText, StartPanel and a11y e2e tests pin it. The pass 64 rows are drained; the remaining Pending rows wait for /oversight.

## Top 5 findings (scored)

### [x] [3.6] external-critique: the milestone line says 3 are out of reach but not which
- category: external-critique
- impact: 4
- ease: 9
- next: name the out-of-reach milestones after the examples; pin it in ruleText, StartPanel and a11y tests
- issue: #550
- fixed: (this commit)

# Site audit — 2026-11-30 (pass 491, cloud tick)

Pass 490 made the Forced reveal about line say the map keeps growing (402e8bc). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 64 ran 5 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 11 commits and under 48 hours ago. The Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. Top of the actionable queue is the pass 64 LOW row: the /config Smallest deck help says "a starter card is returned" but not when or from where. The engine returns one only after a Shop buy while Bought cards is "Replace a starter card" (`buyCard` sets `pendingReturn`; `returnableStarters` picks from the deck or discard pile). The critique's suggested wording made it sound like a free Shop action, which it is not. Impact 4, ease 9: 3.6. The help now says it is used only under Replace a starter card, and that after each Shop buy the player returns a starter card from their deck or discard pile while they have more cards than this; a configMetaText test pins it. Next in line: the pass 64 LOW row on out-of-reach milestones.

## Top 5 findings (scored)

### [x] [3.6] external-critique: Smallest deck help does not say when or where a starter card is returned
- category: external-critique
- impact: 4
- ease: 9
- next: say the help applies under Replace a starter card, after each Shop buy, from the deck or discard pile; pin it
- issue: #549
- fixed: (this commit)

# Site audit — 2026-11-30 (pass 490, cloud tick)

Pass 489 made Spawn range name its base anchor as any hex of the Base tile (c869702). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 64 ran 4 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 9 commits and under 48 hours ago. The Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. Top of the actionable queue is the pass 64 LOW row: on /config the Forced reveal about line says "so a run cannot stall" while the measured line under it counts runs the sim stopped with the base standing. Impact 4, ease 9: 3.6. The about line now says "so the map keeps growing when nobody explores"; a proposals test keeps "stall" and "stop" out of every about line. Next in line: the pass 64 LOW rows (Smallest deck return, out-of-reach milestones).

## Top 5 findings (scored)

### [x] [3.6] external-critique: Forced reveal proposal says a run cannot stall
- category: external-critique
- impact: 4
- ease: 9
- next: reword the about line to its effect; pin that about lines do not say stall or stop
- issue: #548
- fixed: (this commit)

# Site audit — 2026-11-30 (pass 489, cloud tick)

Pass 488 made a proposal median say "reaches round" when most runs were stopped (2ee236b). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 64 ran 3 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 8 commits and under 48 hours ago. The Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. Top of the actionable queue is the pass 64 LOW row: on /config the Spawn range proposal says "the Base tile" while the field help and the ruleText clause say "the base", and the engine counts from every Base tile hex (`nodeInRange` spreads `baseHexes`). Impact 4, ease 9: 3.6. All three now say "any hex of the Base tile"; the ruleText test pins the clause. Next in line: the pass 64 LOW rows (Forced reveal "cannot stall", Smallest deck return, out-of-reach milestones).

## Top 5 findings (scored)

### [x] [3.6] external-critique: Spawn range names its base anchor two ways on /config
- category: external-critique
- impact: 4
- ease: 9
- next: say "any hex of the Base tile" in the proposal, the field help and the ruleText clause
- issue: #547
- fixed: (this commit)

# Site audit — 2026-11-30 (pass 488, cloud tick)

Pass 487 made the two Gather helps on /config name each other (e72d362). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 64 ran 2 commits ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 8 commits and under 48 hours ago. Top of the queue is the pass 64 MED row: a proposal's measured line says "the median run ends in round 23" when 157 of 200 runs were stopped by the sim with the base standing. The sim stops a run by action count (`MAX_ACTIONS` per seat in `tools/sim/src/run.ts`), not at a round, so there is no stop round to name. Impact 6, ease 8: 4.8, times 1.5 for the external-critique MED bias: 7.2. When more than half of either batch was stopped, the line now says "reaches round" and that the median is where the sim stopped a run, not where the base fell; a proposals test pins both forms. Next in line: the pass 64 LOW rows (Spawn range "Base tile" wording, Forced reveal "cannot stall", Smallest deck return, out-of-reach milestones).

## Top 5 findings (scored)

### [x] [7.2] external-critique: proposals give a median end round when most runs were stopped
- category: external-critique
- impact: 6
- ease: 8
- next: say "reaches round" and name the stop when over half the runs stopped; pin it in proposals.test.ts
- issue: #546
- fixed: (this commit)

# Site audit — 2026-11-30 (pass 487, cloud tick)

Pass 486 pinned that guard from two cards in one exchange adds up (990287d). Critique pass 64 (7293cba) filed 6 rows. No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 64 ran 1 commit ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 7 commits and under 48 hours ago. Top of the queue is the pass 64 MED row: on /config the "Gather off a node" help never says it only counts while "Gather needs a node" is ticked, and the "Gather needs a node" help never says that unticking it makes the other field do nothing (engine: `gained = allowed ? amount : offNode`). Impact 6, ease 9: 5.4, times 1.5 for the external-critique MED bias: 8.1. Both helps now name each other, and a content test pins it. Next in line: the pass 64 MED row on proposals giving a "median run ends in round N" when most runs were stopped by the sim.

## Top 5 findings (scored)

### [x] [8.1] external-critique: the two Gather helps on /config do not name each other
- category: external-critique
- impact: 6
- ease: 9
- next: say in each help when Gather off a node has no effect; pin it in configMetaText.test.ts
- issue: #545
- fixed: (this commit)

### [ ] [8.1] external-critique: proposals give a median end round when most runs were stopped
- category: external-critique
- impact: 6
- ease: 6
- next: name the sim's stop round in the Proposals intro; say "most runs did not end by round N" when over half stopped

# Site audit — 2026-11-30 (pass 486, cloud tick)

Pass 485 pinned that "reroll N" rerolls at most the dice in the engagement (5aa7912). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 63 ran 10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 5 commits ago. The Pending critique rows edit `[needs-user-call]` /decisions items or the locked URL contract and wait for /oversight. The heal rule id, guard sum and extra-die rng in `applyBottomEffect` do not belong to the rule 9 prune: exchanges stay a playtest option (OPEN-QUESTIONS row 72), and `playCard` reaches every bottom half under it. A mutation probe kills the damage sum and leaves 3 survivors. Replacing the guard sum with the card's amount leaves all engine tests green, because no test plays two guard cards in one exchange, so a second guard card could replace the first instead of adding to it (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new test plays Guard (2) then Mason (3) in one exchange and expects guard 5; the mutation fails it. Next in line: the extra-die rng (Scout's die must advance the run's rng) and the heal event's rule id.

## Top 5 findings (scored)

### [x] [2.7] tests: no test stacks guard from two cards in one exchange
- category: tests
- impact: 3
- ease: 9
- next: play Guard and Mason in one exchange and expect guard 5
- issue: #544
- fixed: (this commit)

# Site audit — 2026-11-30 (pass 485, cloud tick)

Pass 484 played Mason and Blink to pin the decision each card opens (9f6964f). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 63 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 3 commits ago. The Pending critique rows edit `[needs-user-call]` /decisions items or the locked URL contract and wait for /oversight. Of the `applyBottomEffect` survivors, only the numbered reroll branch is reached under the default engagement model (`playOption` calls it for a "reroll N" card option; damage, guard, heal and extra-die bottom halves belong to the older exchange model). There, dropping the cap that limits "reroll N" to the dice in the exchange leaves all 462 engine, bot and sim tests green: with 1 die, Haul's "reroll 2" would leave a reroll owed after the only die is rerolled, holding the engagement in the reroll step until the player ends it (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new engagement test plays Haul's reroll 2 with 1 die and expects 1 reroll, then the engagement back in the assign step; the mutation fails it. The empty-dice step guard is equivalent while an engagement always rolls at least 1 die. Next in line: the heal rule id and guard sum in `applyBottomEffect`, which only the older exchange model reaches, checked for whether they belong to the rule 9 prune.

## Top 5 findings (scored)

### [x] [2.7] tests: no test caps "reroll N" at the dice in the engagement
- category: tests
- impact: 3
- ease: 9
- next: play Haul's reroll 2 with 1 die and expect 1 reroll, then the assign step
- issue: #543
- fixed: (this commit)

# Site audit — 2026-11-30 (pass 484, cloud tick)

Pass 483 said why the two /config do-nothing notes differ (52fd193). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 63 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 2 commits ago. The Pending critique rows edit `[needs-user-call]` /decisions items or the locked URL contract and wait for /oversight. A mutation probe of `combat/cardEffects.ts` (17 mutations) kills 8. The 3 survivors tied to cards that are in the game sit in `applyTopEffect`, which copies a card's top half into the open decision: dropping Blink's `ignoreEnemyCost`, Mason's `costReduction`, or the Build `level` leaves all engine and bot tests green, because every Move and Build test sets `state.active` by hand (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). The Mason test now plays the card from the hand and expects the Build it opens (cost reduction 1, level 1) before it builds, and a new test plays Blink and expects a Move of 5 that ignores the enemy surcharge. The `ignoreEnemyCost` and `costReduction` mutations and `level: 2` now fail. `level: 1` is equivalent while no card has a Build level above 1. Next in line: the bottom-half survivors in `applyBottomEffect` (the empty-dice reroll step, the reroll count cap, the `rerolled` reset, the guard sum, the extra-die rng and the heal rule id), each checked for whether the default engagement model reaches it.

## Top 5 findings (scored)

### [x] [2.7] tests: no test plays the card that opens a Move or Build
- category: tests
- impact: 3
- ease: 9
- next: play Mason and Blink from the hand and pin the decision each opens
- issue: #542
- fixed: (this commit)

# Site audit — 2026-11-30 (pass 483, cloud tick)

Pass 482 named each /config proposal by the field it sets (56c8621). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 63 ran 7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 1 commit ago. The pass 61 LOW row on the /config do-nothing notes is the top finding (impact 4, ease 9: 3.6): the Skills kept help said only that changing it changes nothing, while / says the draft keeps 1, and the two do-nothing notes were worded two ways ("Not used by the engine yet" and "Not used by the engine") with no visible reason. The retired note (Exchange range, a rule no Combat model reads) now reads "No longer used by the engine: changing it changes nothing.", beside "Not used by the engine yet: changing it changes nothing." for rulings the engine may play later, so the two wordings say why they differ. The Skills kept help adds "Under every setting, the engine keeps the Skill the player picks and no other." The rule is unchanged. A configMeta test pins the help and the e2e test pins the retired note. Next in line: the remaining Pending critique rows edit `[needs-user-call]` /decisions items or the locked URL contract and wait for /oversight.

## Top 5 findings (scored)

### [x] [3.6] external-critique: /config do-nothing notes worded two ways; Skills kept does not say what is kept
- category: external-critique
- impact: 4
- ease: 9
- next: word the retired note "No longer used"; say the engine keeps only the picked Skill in the Skills kept help
- issue: #541
- fixed: (this commit)

# Site audit — 2026-11-30 (pass 482, cloud tick)

Pass 481 named the open checks and recent rulings in the / Decisions gloss (fb7a0da), and expand pass 41 ran after it (1f827e9). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 63 ran 6 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 41 ran 0 commits ago. The pass 62 LOW row on /config proposal names is the top finding (impact 4, ease 9: 3.6): two proposals were named differently from the field they set ("Player scaling" sets "Spawns scale with players", "New tiles wait a round" sets "New tile waits"). Both proposals now carry their field's label, and a proposals test pins that every proposal name is the start of its field's label. Next in line: the pass 61 LOW row on the two wordings of the /config "changes nothing" notes.

## Top 5 findings (scored)

### [x] [3.6] external-critique: /config proposal names differ from the fields they set
- category: external-critique
- impact: 4
- ease: 9
- next: name each proposal by its field label; pin it in proposals.test.ts
- issue: #540
- fixed: (this commit)

# Site audit — 2026-11-29 (pass 481, cloud tick)

Pass 480 named the shared level in the elite level-up option (5b803e2). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 63 ran 4 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 14 commits and under 48 hours ago. The pass 63 LOW row on the / "Also:" gloss of the Decisions page is the top finding (impact 4, ease 9: 3.6): the gloss "rule readings that wait on the designer" covered only the open half of /decisions, which also lists open checks and a "Decided recently" section. The gloss now reads "open rule readings, open checks and recent rulings", in the page's own words (rule readings, checks, Decided recently). The HomePage test pins the new gloss and that the old one is gone. Next in line: the pass 62 LOW row on /config proposal names that differ from their field labels.

## Top 5 findings (scored)

### [x] [3.6] external-critique: / Also line glosses /decisions as only the open readings
- category: external-critique
- impact: 4
- ease: 9
- next: name the open readings, open checks and recent rulings in the gloss
- issue: #539
- fixed: (this commit)

# Site audit — 2026-11-29 (pass 480, cloud tick)

Pass 479 named the enemy limit on the / Enemies line (2332215). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 63 ran 3 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 13 commits and under 48 hours ago. The pass 63 LOW row on the elite level-up option is the top finding (impact 4, ease 9: 3.6): the /config label "1 level for each elite that spawns" read as a fragment, and neither its help nor the Levels line on / said whose level rises. The engine keeps one shared level (`state.level`, 8.1). The label now reads "Level up when an elite spawns", the help says "the shared level (all players have the same level) rises by 1", and `levelText` (the Levels line on / and the /config experience live lines) opens "The players share one level." The rule is unchanged. The `levelText` tests pin the new sentence in both shapes. Next in line: the pass 63 LOW row on the / "Also:" gloss of the Decisions page.

## Top 5 findings (scored)

### [x] [3.6] external-critique: /config elite level-up label does not say the level is shared
- category: external-critique
- impact: 4
- ease: 9
- next: rename the label, name the shared level in the help and the Levels line
- issue: #538
- fixed: (this commit)

# Site audit — 2026-11-29 (pass 479, cloud tick)

Pass 478 gated only upgrades in the /config Build levels help (9ba9abf). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 63 ran 2 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 12 commits and under 48 hours ago. The pass 63 MED row is the top finding (impact 6, ease 9: 5.4, x1.5 bias: 8.1): the Enemies line on / said elites come from elite spawn nodes but never named the enemy limit past which a new enemy turns the grunt nearest the base into an elite. The line now reads the limit from config through the same `miniatureLimitText` the /play enemy count uses: "At most 20 enemies stand on the map. Past that, a new grunt or elite turns the grunt nearest the base into an elite instead." The rule is unchanged. A test pins the sentence between the spawn and target sentences. Next in line: the pass 63 LOW row on the elite level-up label on /config.

## Top 5 findings (scored)

### [x] [8.1] external-critique: / never names the enemy limit that makes elites
- category: external-critique
- impact: 6
- ease: 9
- next: add the config-driven enemy limit sentence to the Enemies line on /
- issue: #537
- fixed: (this commit)

# Site audit — 2026-11-29 (pass 478, cloud tick)

Pass 477 named the defenses in /decisions rows 56, 69 and 73 (46dd7c1); critique pass 63 then filed 5 rows (94d1424). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 63 ran 1 commit ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 11 commits and under 48 hours ago. The first pass 63 MED row is the top finding (impact 6, ease 8: 4.8, x1.5 bias: 7.2): the /config Build levels help said a Build card "builds defenses only up to its Build level", but every defense is level 1, and it leaned on "the numeral after Build" while / calls the starter card just "Build". The help now gates upgrades only and says "the numeral after Build on the card in play, not the card level; the starter Build card is Build I". The derived rule line reads the defense levels from content: "Defenses have no tiers: any Build card builds a Barricade or Tower." (a higher-level defense would name the Build it needs). The ruling is unchanged. Tests pin the help (no "defenses" while no defense has a tier) and both rule-line shapes. Next in line: the pass 63 MED row on elites and the enemy limit.

## Top 5 findings (scored)

### [x] [7.2] external-critique: /config Build levels help gates defenses that have no levels
- category: external-critique
- impact: 6
- ease: 8
- next: gate upgrades only in the help, name the starter card as Build I, read defense levels into the rule line
- issue: #536
- fixed: (this commit)

# Site audit — 2026-11-29 (pass 477, cloud tick)

Pass 476 gave the /decisions row 59 reason in plain words (43e2847). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 62 ran 5 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 9 commits and under 48 hours ago. The first pass 62 LOW row is the top finding (impact 4, ease 9: 3.6): /decisions rows 56, 69 and 73 still said "structure" where other pages say "a Barricade, a Tower or the base", and row 56 gave a "ranks at distance + 2" formula with a bare "(row 15)". Row 56 now asks about "a Barricade, a Tower or the base" and reads "2 or more hexes nearer than the nearest Barricade, Tower or base: exactly 2 hexes nearer is enough, since a player comes first when targets tie (row 15)"; row 69 opens "Enemies head for a Barricade, a Tower or the base first"; row 73 asks about "the ruling on damage to a Barricade, a Tower or the base (row 7), and rule 7.11". The rulings are unchanged. A test pins that the three rows say no "structure" and row 56 no "distance + 2". Next in line: the pass 62 LOW row on /config proposal names.

## Top 5 findings (scored)

### [x] [3.6] external-critique: /decisions rows 56, 69 and 73 still say "structure"
- category: external-critique
- impact: 4
- ease: 9
- next: name the defenses in rows 56, 69 and 73 and drop the row 56 ranking formula
- issue: #535
- fixed: (this commit)

# Site audit — 2026-11-29 (pass 476, cloud tick)

Pass 475 cut the config key and repo path from /decisions rows 73 and 74 (529c7e6). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 62 ran 4 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 8 commits and under 48 hours ago. The first pass 62 LOW row is the top finding (impact 4, ease 9: 3.6): /decisions row 59 leaned on "the core loop v2 walkthrough", a design document no page links or explains, in both its question and its reason. The question now says "the newer core loop has Gather take N on a gathering node", and the reading gives its reason in plain words: "so that gathering nodes stay scarce"; the decided ruling is unchanged. A test pins that row 59 names no walkthrough. Next in line: the pass 62 LOW row on rows 56, 69 and 73 ("structure" and the row 56 ranking formula).

## Top 5 findings (scored)

### [x] [3.6] external-critique: /decisions row 59 cites an internal walkthrough as its reason
- category: external-critique
- impact: 4
- ease: 9
- next: give the row 59 reason in plain words and drop the walkthrough name
- issue: #534
- fixed: (this commit)

# Site audit — 2026-11-29 (pass 475, cloud tick)

Pass 474 gave /decisions row 49 only its Spec v2 reading, in tiers (b34e0b1). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 62 ran 3 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 7 commits and under 48 hours ago. The first pass 62 LOW row is the top finding (impact 4, ease 9: 3.6): /decisions row 73 ended with a config key that no longer exists and an unexplained "7.11 check", and row 74 cited a repo report path, a bot batch result and an "enemy attack phase" no page names. Row 73 now ends "Both rules apply to exchanges only.", and row 74 keeps only the engagement rule and "Spec v2: both options are removed (rows 65 and 69)."; the decided rulings are unchanged. A test pins that neither row prints a config key, repo path or attack phase. Next in line: the pass 62 LOW row on row 59 (the core loop v2 walkthrough).

## Top 5 findings (scored)

### [x] [3.6] external-critique: /decisions rows 73 and 74 print a config key and a repo file path
- category: external-critique
- impact: 4
- ease: 9
- next: cut the key, the file path and the attack-phase clause from rows 73 and 74
- issue: #533
- fixed: (this commit)

# Site audit — 2026-11-29 (pass 474, cloud tick)

Pass 473 cut the old proposals from the /decisions row 65 and 69 readings (bde4ccd). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 62 ran 2 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 6 commits and under 48 hours ago. The second pass 62 MED row is the top finding (impact 6, ease 8, MED bias 1.5: 7.2): /decisions row 49 opened with the pre-Spec-v2 answer, then a designer note on "level 1 or 2 structures", and mixed "tier I", "level I" and "level 1" without saying what Architect is. The Reading cell now holds only its Spec v2 note: a Build has a tier, Build I buys tier I upgrades only, Architect is a Shop card that builds 2 times with Build I, and Repair is its own action; the decided ruling is unchanged. A test pins that the row opens with the current rule and says "tier" only. Next in line: the pass 62 LOW rows (rows 73 and 74 config key and file path).

## Top 5 findings (scored)

### [x] [7.2] external-critique: /decisions row 49 opens with the pre-Spec-v2 answer and mixes tier and level
- category: external-critique
- impact: 6
- ease: 8
- next: give row 49 only its Spec v2 reading, in tiers, and say what Architect is
- issue: #532
- fixed: (this commit)

# Site audit — 2026-11-29 (pass 473, cloud tick)

Pass 472 named the defenses in the /decisions row 7 and 73 siege readings (538c199), and critique pass 62 filed 6 findings (b27e82a). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 62 ran 1 commit ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 5 commits and under 48 hours ago. The first pass 62 MED row is the top finding (impact 6, ease 8, MED bias 1.5: 7.2): /decisions rows 65 and 69 still gave the old proposal, a bot report and a recommendation for options Spec v2 removed, in bot words no page explains. Each Reading cell now holds only its Spec v2 note ("the option is removed", then what an engagement does), each question ends by asking what the option would have done, and row 65 drops its phase 20 and 21 batch results; the decided rulings are unchanged. A test pins that neither row's reading carries a proposal, bot report or recommendation. Next in line: the second pass 62 MED row (row 49 tier and level wording).

## Top 5 findings (scored)

### [x] [7.2] external-critique: /decisions rows 65 and 69 still read as open proposals
- category: external-critique
- impact: 6
- ease: 8
- next: cut the proposal, bot report and recommendation from the row 65 and 69 readings
- issue: #531
- fixed: (this commit)

# Site audit — 2026-11-27 (pass 472, cloud tick)

Pass 471 placed the forced tile in the free tile space in /decisions row 63 (16a48ee). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 61 ran 5 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 4 commits ago. The first pass 61 LOW row is the top finding (impact 4, ease 9: 3.6): /decisions rows 7 and 73 still say "structure", a word no player page defines, and row 73 gives the siege damage as "(1; an elite 3)" with no subject for the 1. Row 7 now says each enemy "next to a Barricade, a Tower or the base hits one of them", and row 73 says every such enemy "deals its siege damage (a grunt 1, an elite 3)"; the decided rulings are unchanged. Next in line: the last pass 61 LOW row (the Skills kept note wording).

## Top 5 findings (scored)

### [x] [3.6] external-critique: /decisions rows 7 and 73 say "structure" and "(1; an elite 3)"
- category: external-critique
- impact: 4
- ease: 9
- next: name the defenses in the row 7 and 73 readings and give the grunt damage a subject
- issue: #529
- fixed: (this commit)

# Site audit — 2026-11-27 (pass 471, cloud tick)

Pass 470 made the / Exchanges note end "hits one of them, as in the Combat step." (bd3cc76). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 61 ran 4 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 40 ran 3 commits ago. The first pass 61 LOW row is the top finding (impact 4, ease 9: 3.6): /decisions row 63 still places the forced tile "in the open slot nearest the base (ties: slot order)", while /config says "free tile space" and no page defines slot order. The reading now says the top tile "is placed next to the map, in the free tile space nearest the base (ties: the space beside the tile placed first, then a fixed order around that tile)", which is the `emptySlots` order `forcedReveal` breaks ties by. Next in line: the 2 other pass 61 LOW rows (rows 7 and 73 "structure", the Skills kept note wording).

## Top 5 findings (scored)

### [x] [3.6] external-critique: /decisions row 63 says "open slot" and "slot order"; /config says "free tile space"
- category: external-critique
- impact: 4
- ease: 9
- next: reword the row 63 reading to the /config words and name the tie rule `forcedReveal` uses
- issue: #528
- fixed: (this commit)

# Site audit — 2026-11-27 (pass 470, cloud tick)

Pass 469 dropped "(I, II, III)" from the Skills revealed help (40d9801); expand pass 40 then filed 1 candidate (7a16548). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 61 ran 3 commits ago), no build plan phase is pending (35 is blocked), and expand pass 40 just ran. The first pass 61 LOW row is the top finding (impact 4, ease 9: 3.6): the / Exchanges note ends "each enemy next to a Barricade, a Tower or the base hits it", where "it" reads as the last one named or all three, while the Combat step it points to says the enemy hits one of them. The note now ends "hits one of them, as in the Combat step." Next in line: the 3 other pass 61 LOW rows (/decisions row 63 "slot", rows 7 and 73 "structure", the Skills kept note wording).

## Top 5 findings (scored)

### [x] [3.6] external-critique: the / Exchanges note says each enemy next to a defense "hits it"
- category: external-critique
- impact: 4
- ease: 9
- next: end the note "hits one of them, as in the Combat step." and update `HomePage.test.tsx`
- issue: #527
- fixed: (this commit)

# Site audit — 2026-11-27 (pass 469, cloud tick)

Pass 468 pinned that keeping 1 of 2 revealed Skill copies leaves the other (968ac44); critique pass 61 then filed 5 rows (2a9a1b5). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 61 ran this morning at 968ac44), no build plan phase is pending (35 is blocked), and expand pass 39 ran 19 commits and under 48 hours ago. The pass 61 MED row is the top finding (impact 6, ease 8: 4.8; with the external-critique MED bias, 7.2): the /config Skills revealed help names Training I, II and III as upgrades that open Skill supplies, while Build cards can buy only Shop I and Training I. The help now drops "(I, II, III)"; the Skills revealed live line and `baseText` (the / Defenses line and the /config Base fields' line) end with the `upgradesReachNote` sentence, which drops out when every upgrade is in reach. Next in line: the 4 pass 61 LOW rows (the Exchanges note "hits it", /decisions row 63 "slot", rows 7 and 73 "structure", the Skills kept note wording).

## Top 5 findings (scored)

### [x] [7.2] external-critique: the Skills revealed help names Training I, II and III; Build cards buy only Training I
- category: external-critique
- impact: 6
- ease: 8
- next: drop "(I, II, III)" from the help; end the Skills revealed and base lines with `upgradesReachNote`
- issue: #526
- fixed: (this commit)

# Site audit — 2026-11-27 (pass 468, cloud tick)

Pass 467 pinned that a replaced Skill returns to its own level supply (0fc97b5). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 60 ran 11 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 17 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. Of the `draft.ts` survivors, 3 are equivalent: the `draftDue` open-draft guard (its only caller, `roundEndStep`, returns before it when a draft is open), the `startDraft` no-drafter return (`startDraft` runs only after `draftDue` finds a drafter), and the pool-only `drawnFrom` fallback (`draft.level` feeds `toBottom` only with `draft.unpicked: "supply"`, where the pool is always empty). The `keepSkill` index filter is real: with 2 revealed copies of one Skill, filtering the options by id rather than by index drops both copies, which loses a Skill from the game (11.7), and all 345 engine tests stay green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new progression test reveals 2 copies of `cleave`, keeps 1 and expects the other in the pool, and with `draft.unpicked: "supply"` at the bottom of supply 1; the mutation fails it. Next in line: `replaceSkill` swapping the last copy, checked for equivalence.

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins that keeping 1 of 2 revealed Skill copies leaves the other
- category: tests
- impact: 3
- ease: 9
- next: reveal `cleave` twice, keep 1; expect the other in the pool, or at the bottom of supply 1 with `unpicked: "supply"`
- issue: #525
- fixed: (this commit)

# Site audit — 2026-11-27 (pass 467, cloud tick)

Pass 466 pinned that `buyCard` counts each purchase (b7a669b). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 60 ran 10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 16 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. The last 4 `legalBuys` guards are equivalent: `legalBuys` is called only from `legalActions`, which returns before it when the run has ended, a starter return is pending or a draft is open, and during setup `advance` always makes an unplaced player current, so `onBase` is false. That ends the shop probe. A probe of `progression/milestones.ts` (8 mutations) kills 7; the survivor (dropping the no-fresh early return) is equivalent. A probe of `progression/draft.ts` (18 mutations) kills 12. Of the survivors, the one tied to a rule is in `replaceSkill`: 11.9 puts the replaced Skill at the bottom of its own supply, but sending it to the draft's level keeps all 344 engine tests green, because the only replace test drafts from level 1 and replaces a level 1 Skill (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new progression test opens the Training Ground to level 2, replaces the level 1 `dodge` and expects it at the bottom of supply 1, not in supply 2; the mutation fails it. Next in line: the other `draft.ts` survivors, checked for equivalence one at a time (the `draftDue` open-draft guard, the `startDraft` no-drafter return, the pool-only `drawnFrom` fallback, `keepSkill` dropping by index rather than by id, and `replaceSkill` swapping the last copy).

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins that a replaced Skill returns to its own level supply
- category: tests
- impact: 3
- ease: 9
- next: Training Ground at level 2, full slots, keep a level 2 Skill, replace the level 1 `dodge`; expect it at the bottom of supply 1, not in supply 2
- issue: #524
- fixed: (this commit)

# Site audit — 2026-11-27 (pass 466, cloud tick)

Pass 465 pinned that `legalBuys` offers a repeated card once (eb706b1). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 60 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 15 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. Of the remaining shop survivors, the 2 `refillOffers` guards are equivalent: with the Shop closed `drawLevel(cards, 0)` returns null, and `drawLevel` only returns a level with cards left, so the empty-card break never fires. The `cardsBought` count is real: only the 5.4 conservation property reads it, its random walks do not reach a buy, and changing the increment to 0 leaves all 343 engine tests green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new progression test buys 2 cards and expects the count to rise by 1, then by 2; the mutation fails it. Next in line: the setup, ended, pendingReturn and draft guards in `legalBuys` (likely equivalent through `legalActions`), checked one at a time.

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins that `buyCard` counts each purchase
- category: tests
- impact: 3
- ease: 9
- next: buy 2 cards; expect `progress.cardsBought` to rise by 1, then by 2
- issue: #523
- fixed: (this commit)

# Site audit — 2026-11-26 (pass 465, cloud tick)

Pass 464 pinned which cards `returnableStarters` counts and offers (d98eb71). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 60 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 14 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. Of the `legalBuys` survivors, the `shopTiming` "prepare-only" guard is left alone: that option lost rows 11, 43 and 52 and its prune waits in the rule 9 backlog candidate. The dedupe guard is real: supplies hold 2 copies of each card, so the Shop can show one card twice, and dropping `new Set` leaves all 342 engine tests green though the TSDoc says "Each offer once" (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new progression test offers a card twice beside a third and expects one buy action for each; the mutation fails it. Next in line: the `refillOffers` closed-Shop return and empty-card break, the setup, ended, pendingReturn and draft guards in `legalBuys` (likely equivalent through `legalActions`) and the `cardsBought` count.

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins that `legalBuys` offers a repeated card once
- category: tests
- impact: 3
- ease: 9
- next: offers [a, a, b]; expect one buyCard action for a and one for b
- issue: #522
- fixed: (this commit)

# Site audit — 2026-11-26 (pass 464, cloud tick)

Pass 463 said a reveal step onto Lake or Mountain places the tile and stays put (6463791). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 60 ran 7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 13 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. A mutation probe of `progression/shop.ts` (25 mutations) kills 12 in the engine suite and 2 more in the engine, bot and sim suites. Of the survivors, 3 sit in `returnableStarters`, which decides what replace-starter mode (18.1) lets a player return and when the minimum deck stops it: dropping the hand count, dropping the table count, and widening the starter filter to level 1 all stay green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new progression test gives the player min - 2 starters and 1 bought card in the discard pile, 1 card in hand and 1 on the table, expects only the starters, and expects nothing once the table card is gone; all 3 mutations fail it. Next in line: the other shop survivors (the `refillOffers` closed-Shop return and empty-card break, the setup, ended, pendingReturn, draft and dedupe guards in `legalBuys`, the `cardsBought` count), checked for equivalence one at a time.

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins which cards `returnableStarters` counts and offers
- category: tests
- impact: 3
- ease: 9
- next: min - 2 starters and 1 bought card discarded, 1 in hand, 1 on the table; expect only the starters, then nothing without the table card
- issue: #521
- fixed: (this commit)

# Site audit — 2026-11-26 (pass 463, cloud tick)

Pass 462 placed the forced tile in the free tile space nearest the base (56d238e). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 60 ran 6 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 12 commits and under 48 hours ago. The last pass 60 LOW row leads the queue: the /tiles reveal line gives the step cost but not what happens when the hex under the step is Lake or Mountain, which the legend marks impassable (impact 3, ease 10: 3.0). The engine places the tile, pays the step and keeps the figure in place (row 61, `moveTo`), so `revealText` now ends "If the hex you step onto is Lake or Mountain, the tile is still placed and the step still paid, but you stay where you were." The line reaches /tiles, / and the regenerated playtest protocol. Next in line: only the pass 20, 21, 25 and 46 rows that edit `[needs-user-call]` items and wait for /oversight.

## Top 5 findings (scored)

### [x] [3.0] external-critique: /tiles reveal line does not say what a step onto Lake or Mountain does
- category: external-critique
- impact: 3
- ease: 10
- next: end `revealText` with the row 61 outcome
- issue: #520
- fixed: (this commit)

# Site audit — 2026-11-26 (pass 462, cloud tick)

Pass 461 ended the Exchanges note with the siege step (5f73b9a). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 60 ran 5 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 11 commits and under 48 hours ago. The 2 remaining pass 60 LOW rows lead the queue; the cheapest is the Forced reveal "open slot" (impact 3, ease 10: 3.0): the proposal on /decisions, its /config help and `forcedRevealText` place the tile "in the open slot nearest the base", a term no page defines. All three now say the top tile "is placed next to the map, in the free tile space nearest the base". Next in line: the Lake or Mountain reveal row.

## Top 5 findings (scored)

### [x] [3.0] external-critique: /config Forced reveal says "open slot", which no page defines
- category: external-critique
- impact: 3
- ease: 10
- next: say "next to the map, in the free tile space nearest the base" in the proposal, the help and `forcedRevealText`
- issue: #519
- fixed: (this commit)

# Site audit — 2026-11-26 (pass 461, cloud tick)

Pass 460 opened the Combat step with the board order (38461f2). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 60 ran 4 commits ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 10 commits and under 48 hours ago. The 3 remaining pass 60 LOW rows lead the queue; the cheapest is the Exchanges note (impact 3, ease 10: 3.0): the item on / ends "The base and its defenses take damage the same way." without saying which way. Both Combat models end with the same siege step (`advance` runs `siege` after the last exchange), so the note now ends "When the exchanges end, each enemy next to a Barricade, a Tower or the base hits it, as in the Combat step." Next in line: the 2 other pass 60 LOW rows (the Forced reveal "open slot" and the Lake or Mountain reveal).

## Top 5 findings (scored)

### [x] [3.0] external-critique: / Exchanges note ends with "the same way" instead of naming the siege
- category: external-critique
- impact: 3
- ease: 10
- next: end the Exchanges item with the siege step
- issue: #518
- fixed: (this commit)

# Site audit — 2026-11-26 (pass 460, cloud tick)

Pass 459 said the Tower's builder picks between equally near enemies (fcbeb11). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 60 ran 3 commits ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 9 commits and under 48 hours ago. The 4 remaining pass 60 LOW rows lead the queue; the cheapest is the Combat step order (impact 3, ease 10: 3.0): the numbered Combat step on / opens with the player's Engage option, though `startCombat` first moves the enemies, spawns at the nodes and fires each Tower, and that order sits only in the board list further down. A new `combatOpenText` opens the step with "First the enemies move, then the spawn nodes spawn and each Tower shoots.", naming each defense that attacks from defenses.json. Next in line: the 3 other pass 60 LOW rows.

## Top 5 findings (scored)

### [x] [3.0] external-critique: / Combat step opens with Engage; the board order comes first
- category: external-critique
- impact: 3
- ease: 10
- next: open the Combat step with `combatOpenText`
- issue: #517
- fixed: (this commit)

# Site audit — 2026-11-26 (pass 459, cloud tick)

Pass 458 named the Shop and Training tiers as the base upgrades (ab32669). No issues wait for triage, the critique gate is closed (pass 60 ran 2 commits ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 8 commits and under 48 hours ago. The 5 pass 60 LOW rows lead the queue; the cheapest is the Tower line (impact 3, ease 10: 3.0): / says a Tower hits "the nearest enemy", but on a tie the engine pauses for the builder's choice (12.3, decided row 35) and /play shows a banner no page explains. `defenseText` now adds "(when 2 are equally near, the player who built it chooses)" to each attacking defense's clause. Next in line: the 4 other pass 60 LOW rows.

## Top 5 findings (scored)

### [x] [3.0] external-critique: / Tower line omits the builder's choice between equally near enemies
- category: external-critique
- impact: 3
- ease: 10
- next: add the tie clause to the attack effect in `defenseText`
- issue: #516
- fixed: (this commit)

# Site audit — 2026-11-26 (pass 458, cloud tick)

Pass 457 pinned that `firedUses` returns full uses in use order (ae79ca3), and critique pass 60 filed 6 rows (a6a547a). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 60 ran 1 commit ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 7 commits ago. The pass 60 MED row tops the queue (impact 6, ease 9: 5.4, times 1.5 for the external-critique MED bias, capped: 8.1): the home page says "buy base upgrades" and "each base upgrade adds 5", but never says Shop I and Training I are those upgrades, so their base health gain reads as a third purchase. `baseText` now takes the upgrades content and names each track's tier-1 name without its numeral: "The base upgrades are the Shop and Training tiers; each adds 5 to the base's maximum health and to its health." With no upgrades it keeps the plain sentence. The line feeds the Defenses item on / and the /config Base fields' line. Next in line: the 5 pass 60 LOW rows.

## Top 5 findings (scored)

### [x] [8.1] external-critique: / never ties "base upgrade" to Shop I and Training I
- category: external-critique
- impact: 6
- ease: 9
- next: name the Shop and Training tiers as the base upgrades in `baseText`
- issue: #515
- fixed: (this commit)

# Site audit — 2026-11-26 (pass 457, cloud tick)

Pass 456 pinned the discard order `clearPlayed` leaves (dfaa275). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 59 ran 10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 5 commits ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. A mutation probe of `skills/assign.ts` kills 7 of 9 mutations (the used-die filter, the same-face dedupe, the taken-slot filter, the Star fit, `asFace`, the full-use check in `firedUses` and the `openUses` loop). One survivor is equivalent: dropping the Blank check in `legalPlacements` changes nothing, because no Skill slot face can be Blank (`SkillFaceSchema` is Sword, Wand, Bow, Shield). The other is real: dropping the `.sort()` in `firedUses` leaves all 1137 unit tests green, though its TSDoc says full uses fire in use order and `unassignDie` can leave a use 1 die ahead of a use 0 die in the list (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new assign test lists the use 1 die first and expects use 0, then use 1; the mutation fails it. Next in line: the /decisions rows wait for /oversight; critique pass 60 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins that `firedUses` returns full uses in use order
- category: tests
- impact: 3
- ease: 9
- next: list a use 1 Strike die before a use 0 one; expect firedUses to return use 0, then use 1
- issue: #514
- fixed: (this commit)

# Site audit — 2026-11-26 (pass 456, cloud tick)

Pass 455 pinned that reveal steps stay out of `stepsOutOfReach` (cd96b8a). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 59 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 4 commits ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. Mutation probes of 5 more engine modules find them tight: `progression/levels.ts` (7 of 7 killed; dropping the level cap hangs the suite on a config with no level cost), `skills/canFire.ts` (2 of 2), `progression/supplies.ts` (5 of 5), `progression/milestones.ts` (8 of 9; the survivor drops the no-news early return, which returns an equal state) and `enemies/pathing.ts` (4 of 5; the survivor lets a step land on the goal, which the search can never reach before a hex next to it). In `deck/deck.ts` one survivor is real: dropping `.reverse()` in `clearPlayed` leaves all 1136 unit tests green, though Explore turns the discard pile into the deck without a shuffle (10.6), so the order after an engagement decides the next draws (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new deck test plays c1 then c2 and expects the discard pile c2, c1, c100 with c3 still in hand; the mutation fails it. Next in line: the /decisions rows wait for /oversight; critique pass 60 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins the discard order `clearPlayed` leaves
- category: tests
- impact: 3
- ease: 9
- next: play c1 then c2 with c3 in hand and c100 discarded; expect discard c2, c1, c100 and hand c3
- issue: #513
- fixed: (this commit)

# Site audit — 2026-11-25 (pass 455, cloud tick)

Pass 454 named the heal Skills in reading 12 (bb122a7). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 59 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 3 commits ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. A mutation probe of `movement/move.ts` kills 9 of 11 mutations (the reveal cost boundary, the empty tile deck, the figures-per-hex limit, the enemy hex, the move cost boundary, the Blink bypass, both placed-player filters and the surcharge). One survivor is equivalent: dropping `p.id !== playerId` in `blockedByFigure` changes nothing, because the moving player never stands on a neighbour hex and a knocked-out player being put back on the Base tile is not counted among the placed figures. The other is real: dropping `!m.reveal` in `stepsOutOfReach` leaves all 1135 unit tests green, and the /play banner would then blame an enemy surcharge for a step off the map edge (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new world test sets the reveal cost to 2, leaves the figure on the map edge with 1 movement and no enemies, and expects no step named out of reach; the mutation fails it. Next in line: the /decisions rows wait for /oversight; critique pass 60 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins that reveal steps are left out of `stepsOutOfReach`
- category: tests
- impact: 3
- ease: 9
- next: reveal cost 2, figure on the map edge with 1 movement, no enemies; expect no step named out of reach
- issue: #512
- fixed: (this commit)

# Site audit — 2026-11-25 (pass 454, cloud tick)

Pass 453 led row 72 with the written Combat rule (7893f0b). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 59 ran 7 commits ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 2 commits ago. The open MED rows from passes 20 and 21 edit `[needs-user-call]` items and wait for /oversight. The top row is pass 59's reading 12 on /decisions: the heading listed Renewal and Purify with no word that they are Skills, and the reading said "within N hexes" with no N (impact 4, ease 9: 3.6). The row 12 question in OPEN-QUESTIONS.md now names "the Mend, Renewal and Purify Skills and the Rest card", and the reading says "within a set number of hexes" (the distance is not assigned yet); docs/DECISIONS.md is regenerated and a decisions test pins the new shape. Next in line: only the pass 20, 21, 25 and 46 rows that edit `[needs-user-call]` items and wait for /oversight.

## Top 5 findings (scored)

### [x] [3.6] external-critique: /decisions reading 12 names unintroduced Skills and an undefined N
- category: external-critique
- impact: 4
- ease: 9
- next: name the Skills and the Rest card in the row 12 question; say "within a set number of hexes"
- issue: #511
- fixed: (this commit)

# Site audit — 2026-11-25 (pass 453, cloud tick)

Pass 452 led row 55 with the written knockout rule (e085814). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 59 ran 6 commits ago), no build plan phase is pending (35 is blocked), and expand pass 39 ran 1 commit ago. The open MED rows from passes 20 and 21 edit `[needs-user-call]` items and wait for /oversight. The top row is pass 59's row 72 on /decisions: a decided row now in the written rules opened with "Playtest build:", pointed at the repo path docs/design/combat-v3.md, and named an "enemy attack phase" no page names (impact 4, ease 9: 3.6). Row 72 in OPEN-QUESTIONS.md now opens with the written rule (Combat is engagements, 7.7-7.13) and keeps the engagement summary without the playtest label, the path or the attack phase; docs/DECISIONS.md is regenerated and a decisions test pins the new shape. Next in line: pass 59's reading 12 rows on /decisions.

## Top 5 findings (scored)

### [x] [3.6] external-critique: /decisions row 72 leads with "Playtest build:" and a repo path
- category: external-critique
- impact: 4
- ease: 9
- next: lead row 72 with the written-rules sentence; drop "Playtest build", the docs path and "no enemy attack phase"
- issue: #510
- fixed: (this commit)

# Site audit — 2026-11-25 (pass 452, cloud tick)

Pass 451 fixed the /tiles terrain legend (84a6bee). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 59 ran 4 commits ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 19 commits and under 48 hours ago. The open MED rows from passes 20 and 21 edit `[needs-user-call]` items and wait for /oversight. The top row is pass 59's row 55 on /decisions: it opened with the older materials-only knockout loss and the heading said "the next round start" (impact 4, ease 9: 3.6). Row 55 in OPEN-QUESTIONS.md now opens with the written rule (materials and currency lost at the knockout, 14.2; half maximum health, rounded up, at the start of the next round, 14.4), following rows 30 and 50; docs/DECISIONS.md is regenerated and a decisions test pins the new shape. Next in line: pass 59's row 72 and reading 12 rows on /decisions.

## Top 5 findings (scored)

### [x] [3.6] external-critique: /decisions row 55 opens with the materials-only knockout loss
- category: external-critique
- impact: 4
- ease: 9
- next: lead row 55 in OPEN-QUESTIONS.md with the current rule; regenerate docs/DECISIONS.md
- issue: #509
- fixed: (this commit)

### [ ] [3.6] external-critique: /decisions row 72 leads with "Playtest build:" and a repo path
- category: external-critique
- impact: 4
- ease: 9
- next: lead row 72 with the written-rules sentence; drop "Playtest build", the docs path and "no enemy attack phase"

# Site audit — 2026-11-25 (pass 451, cloud tick)

Pass 450 rewrote the reading 66 question (e6dc71a). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 59 ran 3 commits ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 17 commits and under 48 hours ago. The open MED rows from passes 20 and 21 edit `[needs-user-call]` items and wait for /oversight. Of pass 59's LOW rows, the /tiles legend is the cheapest: the four terrain lines say "no effect on moves" while the lede, home and /config say "movement" (impact 4, ease 9: 3.6). The legend now says "(no effect on movement)" and the TileView test pins it. Next in line: pass 59's row 55, row 72 and reading 12 rows on /decisions.

## Top 5 findings (scored)

### [x] [3.6] external-critique: /tiles legend says "no effect on moves"
- category: external-critique
- impact: 4
- ease: 9
- next: change the four legend lines to "(no effect on movement)"
- issue: #508
- fixed: (this commit)

### [ ] [3.6] external-critique: /decisions row 55 opens with the materials-only knockout loss
- category: external-critique
- impact: 4
- ease: 9
- next: lead row 55 in OPEN-QUESTIONS.md with the current rule; regenerate docs/DECISIONS.md

# Site audit — 2026-11-25 (pass 450, cloud tick)

Pass 449 stated each /decisions proposal once (9a502e1). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 59 ran 2 commits ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 17 commits and under 48 hours ago. The top row is pass 59's MED: the reading 66 question on /decisions says players do not move in Combat and that the explorer is pinned for every exchange, which is the Exchanges Combat; Combat is Engagements by default and Move works there (impact 6, ease 9: 5.4, x1.5 for the external-critique MED bias: 8.1). The question in OPEN-QUESTIONS.md now says only that a tile revealed in Prepare spawns at that round's Combat and the explorer starts Combat next to the new spawns; docs/DECISIONS.md is regenerated. Next in line: pass 59's LOW rows (row 55, row 72, reading 12, the /tiles legend).

## Top 5 findings (scored)

### [x] [8.1] external-critique: /decisions reading 66 says players do not move in Combat
- category: external-critique
- impact: 6
- ease: 9
- next: rewrite the reading 66 question in OPEN-QUESTIONS.md for Engagements Combat; regenerate docs/DECISIONS.md
- issue: #507
- fixed: (this commit)

### [ ] [3.6] external-critique: /tiles legend says "no effect on moves"
- category: external-critique
- impact: 4
- ease: 9
- next: change the four legend lines to "(no effect on movement)"

# Site audit — 2026-11-25 (pass 449, cloud tick)

Critique pass 59 (63ebef5) filed 6 rows. No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 59 ran 1 commit ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 16 commits and under 48 hours ago. The top row is pass 59's MED: every reading with a proposal block on /decisions states its proposal twice, once in the reading's "Proposed:" line and again as "Proposal: <label>. <about>" in the block (impact 6, ease 9: 5.4, x1.5 for the external-critique MED bias: 8.1). All 6 proposal rows (63, 64, 66, 67, 68, 70) carry a "Proposed:" line, so the block drops its lead-in and keeps the measured effect, the recommendation and the Try button; the `about` text stays on /config. A DecisionsPage test now fails when a proposal row lacks "Proposed:" or its block restates the proposal. Next in line: pass 59's reading 66 heading (MED).

## Top 5 findings (scored)

### [x] [8.1] external-critique: /decisions states each proposal twice, as "Proposed:" and "Proposal:"
- category: external-critique
- impact: 6
- ease: 9
- next: drop the "Proposal: <label>. <about>" paragraph from ProposalTry
- issue: #506
- fixed: (this commit)

### [ ] [8.1] external-critique: /decisions reading 66 says players do not move in Combat
- category: external-critique
- impact: 6
- ease: 9
- next: rewrite the reading 66 heading in OPEN-QUESTIONS.md for Engagements Combat; regenerate docs/DECISIONS.md

# Site audit — 2026-11-25 (pass 448, cloud tick)

Pass 447 pinned that a defense hit for 0 damage is unchanged (7d18190). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 ran 11 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 14 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. A mutation probe of `progression/upgrades.ts` kills 8 of 9 mutations (the materials boundary, the cost floor, the tier step, the Build-level reach, both health adds, the track list and the Shop refill). The survivor is the `baseHealth` field of the `upgradeBought` event: reporting the health from before the upgrade leaves all 1133 unit tests green, and the /play game log prints that number (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new progression test buys Shop I on a base at 12 of 20 and expects the event to say 17; the mutation fails it. Next in line: the /decisions rows wait for /oversight; critique pass 59 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: the `upgradeBought` event's base health is unpinned
- category: tests
- impact: 3
- ease: 9
- next: buy Shop I on a base at 12 of 20; expect the event to say base health 17
- issue: #505
- fixed: (this commit)

# Site audit — 2026-11-25 (pass 447, cloud tick)

Pass 446 pinned that an enemy on a live node blocks Gather (596f5b8). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 ran 10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 13 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. Mutation probes of `progression/milestones.ts` (7 mutations), `progression/levels.ts` (4), `progression/supplies.ts` (4) and `skills/canFire.ts` (2) find no survivors. A probe of `damageDefense` in `build/defenses.ts` kills 3 of 4 mutations; the survivor is the 0-damage guard: deleting `amount <= 0` leaves all 1132 unit tests green (impact 2, ease 9: 1.8; below 3.0, but expand's window is shut). A new enemies test hits a Barricade for 0 damage and expects the same state and no events; the mutation fails it. Next in line: the /decisions rows wait for /oversight; critique pass 59 once its gate opens.

## Top 5 findings (scored)

### [x] [1.8] tests: `damageDefense` with 0 damage is unpinned
- category: tests
- impact: 2
- ease: 9
- next: hit a Barricade for 0 damage; expect the same state and no events
- issue: #504
- fixed: (this commit)

# Site audit — 2026-11-24 (pass 446, cloud tick)

Pass 445 made the 12.1 Build-level test offer a defense (5ad24ae). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 12 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. A mutation probe of `gather/gather.ts` finds that Spec v2 6.9 ("you cannot gather on a hex that has an enemy") is unpinned on a live node: the only 6.9 Gather test is the row 67 experiment, which stands the player off any node, so deleting `!blocked &&` from `allowed`, or making the event's `spent` read `onNode`, leaves every engine and /play test green (impact 4, ease 9: 3.6). A new world test puts a grunt on the live node at (1,2) and expects 0 materials, no spent node, and a `gathered` event with amount 0 and spent false; both mutations fail it. The other 3 gather mutations were already killed. Next in line: pass 445's runner-up (`damageDefense` with 0 damage, 1.8); the /decisions rows wait for /oversight; critique pass 59 once its gate opens.

## Top 5 findings (scored)

### [x] [3.6] tests: nothing pins that an enemy on a live node blocks Gather (6.9)
- category: tests
- impact: 4
- ease: 9
- next: put a grunt on the live node at (1,2); expect 0 materials, no spent node, `spent: false`
- issue: #503
- fixed: (this commit)

### [ ] [1.8] tests: `damageDefense` with 0 damage is unpinned
- category: tests
- impact: 2
- ease: 9
- next: expect no event and the same state for 0 damage (engage.ts skips 0 damage before the call, so the branch is defensive)

# Site audit — 2026-11-24 (pass 445, cloud tick)

Pass 444 pinned that a knockout removes guard (44de584). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 11 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. A mutation probe of `build/defenses.ts` finds that the Spec v2 12.1 test "a defense above the Build level is not offered" cannot fail: its player stands on (1,0), a base hex, where a Build offers base upgrades and no defenses (row 30), so the build list is empty and "no Tower" holds trivially. Deleting the `buildReaches` check from `legalBuilds` leaves every unit test green (impact 4, ease 9: 3.6). The test now stands the player at (1,1) and expects exactly the Barricade when the Tower is made level 2; the mutation fails it. The same probe finds 3 more survivors: `buildCost`'s floor at 0 (no default reduction exceeds a cost) and the health floor in `damageDefense` (the removal event always says 0) change nothing a player sees; the 0-damage early return in `damageDefense` is unpinned (1.8). Next in line: the /decisions rows wait for /oversight; critique pass 59 once its gate opens.

## Top 5 findings (scored)

### [x] [3.6] tests: the 12.1 Build-level test offers no defense, so it cannot fail
- category: tests
- impact: 4
- ease: 9
- next: stand the player at (1,1); expect exactly the Barricade with a level 2 Tower
- issue: #502
- fixed: (this commit)

### [ ] [1.8] tests: `damageDefense` with 0 damage is unpinned
- category: tests
- impact: 2
- ease: 9
- next: expect no event and the same state for 0 damage

# Site audit — 2026-11-24 (pass 444, cloud tick)

Pass 443 pinned that a knocked-out player waits when no Base tile place is left (72dcb2b). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 ran 7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 9 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. The top finding is pass 443's runner-up: `knockOut` (14.2) sets guard to 0, but the 14.2 test's player starts with 0 guard, so deleting `guard: 0` leaves all unit tests green (impact 3, ease 8: 2.4; below 3.0, but expand's window is shut). The test now gives p1 3 guard before the knockout and still expects 0; the mutation fails it. Next in line: the /decisions rows wait for /oversight; critique pass 59 once its gate opens.

## Top 5 findings (scored)

### [x] [2.4] tests: nothing pins that a knockout removes guard
- category: tests
- impact: 3
- ease: 8
- next: give p1 guard before the 14.2 knockout test; expect guard 0
- issue: #501
- fixed: 44de584

# Site audit — 2026-11-24 (pass 443, cloud tick)

Pass 442 pinned that the forced reveal picks the nearest open slot (d36ce49). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 ran 6 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 9 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. A mutation probe of `combat/knockout.ts` finds that `returnKnockedOut` (4.6, row 55), which takes one free Base tile place for each returning player so that, with fewer places than knocked-out players, the first in seat order returns and the rest wait, has no test with more knocked-out players than places: changing `free -= 1` to `free -= 0` leaves all 1130 unit tests green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new test knocks out both players with only the base centre free and expects p1 back with 8 health and a `returnDelayed` event for p2; the mutation fails it. The same probe finds that knockOut's `guard: 0` is unpinned (the 14.2 test's player starts with 0 guard). Next in line: pin the guard loss on knockout; the /decisions rows wait for /oversight; critique pass 59 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins that a knocked-out player waits when no place is left
- category: tests
- impact: 3
- ease: 9
- next: knock out both players with only the base centre free; expect p1 back, p2 `returnDelayed`
- issue: #500
- fixed: (this commit)

### [x] [2.4] tests: nothing pins that a knockout removes guard
- category: tests
- impact: 3
- ease: 8
- next: give p1 guard before the 14.2 knockout test; dropping `guard: 0` leaves all 1130 tests green
- fixed: pass 444

# Site audit — 2026-11-24 (pass 442, cloud tick)

Pass 441 made the /config Knockout help say "the start of the next round" (7caa64d). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 ran 5 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 8 commits and under 48 hours ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. A mutation probe of `explore/explore.ts` finds that `forcedReveal` (row 63, the clock option on /config), which puts the forced tile in the open slot nearest the base with ties to slot order, has no test of the "nearest" part: the existing test starts from the Base tile alone, where all 6 open slots are 3 hexes away, so sorting by slot order only leaves all 333 engine tests green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new row 63 test fills the 6 slots around the Base tile, so the first open slot in slot order, (4,2), is 6 hexes away, and expects the forced tile at (1,4), the first of the open slots 5 hexes away. The slot-order-only mutation and a reversed tie-break both fail it. Next in line: the /decisions rows wait for /oversight; critique pass 59 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins that the forced reveal picks the nearest open slot
- category: tests
- impact: 3
- ease: 9
- next: fill the Base tile's ring in a row 63 test and expect the tile at (1,4)
- issue: #499
- fixed: (this commit)

# Site audit — 2026-11-24 (pass 441, cloud tick)

Pass 440 said on /config which upgrade opens each Skill supply level (bede975). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 ran 4 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 7 commits and under 48 hours ago. The top finding is pass 58's last LOW row: the /config Knockout help says a knocked-out player "comes back at the next round start", while the rule line in the same section, which / shares, says "the start of the next round" (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). The help now reads "comes back at the start of the next round with half their maximum health, rounded up". The configMetaText Knockout test pins the new phrase and rejects the old one. Next in line: the /decisions rows wait for /oversight; critique pass 59 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] external-critique: /config Knockout help says "the next round start"
- category: external-critique
- impact: 3
- ease: 9
- next: match the rule line, "the start of the next round"
- issue: #498
- fixed: (this commit)

# Site audit — 2026-11-24 (pass 440, cloud tick)

Pass 439 made the Tower line on / say how much currency a kill gives (6eda85c). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 ran 3 commits ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 6 commits and under 48 hours ago. The top finding is pass 58's LOW row: the /config "Skills revealed" help says "the highest open level Skill supply" without saying what opens a level (impact 4, ease 8: 3.2). The help now adds "Each Training upgrade (I, II, III) opens the Skill supply of its level.", which matches the `opensLevel` of the three Training upgrades. The configMetaText test pins both phrases. Next in line: the Knockout help wording on /config; the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [3.2] external-critique: /config "Skills revealed" help stacks Skill level, open level and supply
- category: external-critique
- impact: 4
- ease: 8
- next: add "Each Training upgrade (I, II, III) opens the Skill supply of its level."
- issue: #497
- fixed: (this commit)

### [ ] [2.7] external-critique: /config Knockout help says "the next round start"
- category: external-critique
- impact: 3
- ease: 9
- next: match the rule line, "the start of the next round"

# Site audit — 2026-11-24 (pass 439, cloud tick)

Pass 438 made / say how many milestones are out of reach (62a5d04). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 ran 1 commit ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 5 commits and under 48 hours ago. The top finding is pass 58's LOW row: the Tower line on / says "the player who built it gets the currency" before any line says what currency is or how much an enemy gives (impact 4, ease 8: 3.2). `defenseText` now reads the enemy records and says "gets that enemy's currency (a grunt 1, an elite 4)", through a `currencyGains` helper that the Shop line shares, so the two lines cannot drift. The ruleText test pins the default line and a changed-currency elite. Next in line: the 2 LOW pass 58 rows on /config; the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [3.2] external-critique: / says "the currency" before saying what currency is
- category: external-critique
- impact: 4
- ease: 8
- next: name the per-enemy currency in the Tower line
- issue: #496
- fixed: (this commit)

### [ ] [3.2] external-critique: /config "Skills revealed" help stacks Skill level, open level and supply
- category: external-critique
- impact: 4
- ease: 8
- next: add "Each Training Ground level opens the Skill supply of that level."

### [ ] [2.7] external-critique: /config Knockout help says "the next round start"
- category: external-critique
- impact: 3
- ease: 9
- next: match the rule line, "the start of the next round"

# Site audit — 2026-11-24 (pass 438, cloud tick)

Critique pass 58 filed 4 findings (289cac7). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 58 just ran), no build plan phase is pending (35 is blocked), and expand pass 38 ran 5 commits ago. The top finding is pass 58's MED row: / and the /play start panel say the run tracks 8 milestones, while /config marks 3 of them out of reach under the default rules (impact 6, ease 7: 4.2, times 1.5 for the external-critique MED bias: 6.3). `milestoneText` now counts the milestones `milestoneOutOfReach` rules out, the same check /config and /play use, and adds "(3 are out of reach with these rules)", dropped when every milestone is in reach. The 3 LOW pass 58 rows on / and /config are next in line; the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [6.3] external-critique: / counts 8 milestones but not that 3 are out of reach
- category: external-critique
- impact: 6
- ease: 7
- next: count out-of-reach milestones in milestoneText
- issue: #495
- fixed: (this commit)

### [ ] [3.2] external-critique: / says "the currency" before saying what currency is
- category: external-critique
- impact: 4
- ease: 8
- next: name the per-enemy currency in the Tower line

### [ ] [3.2] external-critique: /config "Skills revealed" help stacks Skill level, open level and supply
- category: external-critique
- impact: 4
- ease: 8
- next: add "Each Training Ground level opens the Skill supply of that level."

### [ ] [2.7] external-critique: /config Knockout help says "the next round start"
- category: external-critique
- impact: 3
- ease: 9
- next: match the rule line, "the start of the next round"

# Site audit — 2026-11-24 (pass 437, cloud tick)

Pass 436 pinned that a 2-level jump gives a die for each level (b1b7d1c). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 57 ran 11 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 38 ran 1 commit ago. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. A mutation probe of `gather/gather.ts` finds that the `spent` flag on the `gathered` event, which makes the /play log add "the node is spent", has no test off a node: reporting `spent: allowed` instead of `allowed && onNode` leaves all 1128 tests green. With `rulings.gatherNeedsNode` off (row 59), a Gather off any node would then log a spent node that does not exist (impact 3, ease 9: 2.7; below 3.0, but expand just ran). The row 59 test in `world.test.ts` now also expects the `gathered` event to carry `amount: 3, spent: false`, and the mutation fails it. Next in line: the /decisions rows wait for /oversight; critique pass 58 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: nothing pins that an off-node Gather says no node was spent
- category: tests
- impact: 3
- ease: 9
- next: expect spent: false on the row 59 gathered event in world.test.ts
- issue: #494
- fixed: (this commit)

# Site audit — 2026-11-23 (pass 436, cloud tick)

Pass 435 pinned that the game log keeps the last 200 events (e1a6091); expand pass 38 then filed 0 candidates (06e125e). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 57 ran 10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 38 just ran. The Pending critique rows edit `[needs-user-call]` /decisions items, which only /oversight may change. A mutation probe of `progression/experience.ts` finds that `raiseLevel`, which gives every player 1 action die for each level a gain reaches (8.3, 8.4), has no test of a gain that passes 2 levels: raising only 1 level per gain leaves all 332 engine tests green, golden replays included. The default numbers never cross 2 levels in one defeat, but the row 17 elite bonus on /config can (impact 3, ease 9: 2.7; below 3.0, but expand just ran). A new progression test sets the elite bonus to 3, defeats an elite at 2 experience, and expects 9 experience, level 3, levelReached for 2 and 3, and 3 dice. Both the 1-level mutation and a 1-die-in-total mutation fail it. (A probe of `canAttackBase` found its "on an outer base hex" clause redundant, since every outer base hex touches the centre; no test was added.) Next in line: the /decisions rows wait for /oversight; critique pass 58 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: no test pins that a 2-level jump gives a die per level
- category: tests
- impact: 3
- ease: 9
- next: add a 2-level elite-bonus test to progression.test.ts
- issue: #493
- fixed: (this commit)

# Site audit — 2026-11-23 (pass 435, cloud tick)

Pass 434 pinned that enemies move oldest first by id number (a6a6e9e). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 57 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 ran 19 commits and under 48 hours ago. The Pending critique row edits a `[needs-user-call]` /decisions item, which only /oversight may change. A probe of the engine finds that `withLog` in `state/helpers.ts`, which every engine step uses to append its events to the game log and keep the last `LOG_LIMIT` (200), has no direct test: dropping the trim leaves every engine test green except the golden replay hashes, and keeping the first 200 instead of the last is pinned by nothing direct (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). A new colocated `helpers.test.ts` adds 3 events to a log of 199 and expects 200 events, the 2 oldest dropped, in order, with the input log unchanged, and expects the same state back when there are no events. Both mutations fail the test. Next in line: the /decisions row waits for /oversight; critique pass 58 and expand pass 38 once their gates open.

## Top 5 findings (scored)

### [x] [2.7] tests: no test pins that the game log keeps the last 200 events
- category: tests
- impact: 3
- ease: 9
- next: add src/state/helpers.test.ts pinning withLog's trim to LOG_LIMIT
- issue: #492
- fixed: (this commit)

# Site audit — 2026-11-23 (pass 434, cloud tick)

Pass 433 said on / what the Engine console is for (1eb6190). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 57 ran 7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 ran 18 commits and under 48 hours ago. The Pending critique row edits a `[needs-user-call]` /decisions item, which only /oversight may change. A probe of the engine finds that `byAge` in `enemies/movement.ts`, which sets the order enemies move and Towers attack in (oldest first, by id number, row 34), has no direct test: sorting the ids as text, so e10 comes before e9, or not sorting at all, leaves every enemy test green, and only the golden replay hashes catch it (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `enemies.test.ts` now lists e10 before e9 on opposite sides of the base and expects e9 to move first. Both mutations fail the test. Next in line: the /decisions row waits for /oversight; critique pass 58 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: no test pins that enemies move oldest first by id number
- category: tests
- impact: 3
- ease: 9
- next: add an e9-before-e10 move order test to enemies.test.ts
- issue: #491
- fixed: (this commit)

# Site audit — 2026-11-23 (pass 433, cloud tick)

Pass 432 said players, not seats, in the /config spawn-scaling option (058b2c0). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 57 ran 6 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 37 ran 17 commits and under 48 hours ago. The top shippable Pending critique row is the last pass 57 LOW on / (impact 4, ease 9: 3.6): the nav lists the Engine console under Design tools, but the Also line on / describes every other page and not that one. The Also line now adds "the Engine console (play the rules engine one action at a time)", the words the console's own intro opens with. The pass 57 rows are drained; the remaining Pending rows edit `[needs-user-call]` items and wait for /oversight.

## Top 5 findings (scored)

### [x] [3.6] external-critique: the Also line on / never says what the Engine console is for
- category: external-critique
- impact: 4
- ease: 9
- next: add the Engine console to the Also line in HomePage.tsx
- issue: #490
- fixed: (this commit)

# Site audit — 2026-11-23 (pass 432, cloud tick)

Pass 431 said Shop I is bought, not built, in the /tiles Base legend (36424ac). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 57 ran 5 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 37 ran 16 commits and under 48 hours ago. The top shippable Pending critique row is the pass 57 LOW on /config (impact 4, ease 9: 3.6): the spawn-scaling option counts "seats", while / and the /play start panel count players. The option's label and help in config.meta.json, the spawn rule line in ruleText.ts, and the proposal's label and measured line now say players. Next in line: the last pass 57 LOW row (the Engine console on /).

## Top 5 findings (scored)

### [x] [3.6] external-critique: the /config spawn-scaling option says "seats", not players
- category: external-critique
- impact: 4
- ease: 9
- next: say players in spawn.perSeat's label and help, spawnSiteText and the seat-scaling proposal
- issue: #489
- fixed: (this commit)

# Site audit — 2026-11-23 (pass 431, cloud tick)

Pass 430 said on / that each base upgrade adds to the base's health (005ab4c). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 57 ran 4 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 37 ran 15 commits and under 48 hours ago. The top shippable Pending critique row is the pass 57 LOW on /tiles (impact 4, ease 9: 3.6): the Base legend says "buy cards once Shop I is built", but "built" is the verb for Barricades and Towers, and every other page says upgrades are bought. `siteText` in ruleText.ts now says "once Shop I is bought". Next in line: the other pass 57 LOW rows ("seats" on /config, the Engine console on /).

## Top 5 findings (scored)

### [x] [3.6] external-critique: the /tiles Base legend says Shop I is "built"
- category: external-critique
- impact: 4
- ease: 9
- next: say "bought" in siteText in ruleText.ts
- issue: #488
- fixed: (this commit)

# Site audit — 2026-11-23 (pass 430, cloud tick)

Pass 429 dropped "for free" from the Skill draft line on / and /play (bf83524). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 57 ran 3 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 37 ran 14 commits and under 48 hours ago. The top shippable Pending critique row is the pass 57 LOW on / (impact 4, ease 9: 3.6): the Defenses line gives the base's starting health but never says each base upgrade adds 5 to its maximum health and to its health, which /config says through `baseText`. `defenseText` in ruleText.ts now ends with `baseText`, so / and /config state the base's health in the same words. Next in line: the other pass 57 LOW rows (Shop I "built", "seats", the Engine console on /).

## Top 5 findings (scored)

### [x] [3.6] external-critique: / never says a base upgrade adds to the base's health
- category: external-critique
- impact: 4
- ease: 9
- next: end defenseText with baseText in ruleText.ts
- issue: #487
- fixed: (this commit)

# Site audit — 2026-11-23 (pass 429, cloud tick)

Pass 428 said what a milestone is on / and the /play start panel (32b39e9). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 57 ran 2 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 37 ran 13 commits and under 48 hours ago. The top shippable Pending critique row is the first pass 57 LOW (impact 4, ease 9: 3.6): the Skill draft line on / and /play says "keep 1 for free", which suggests a Skill can be bought; none can. Rule 11.7 says the kept Skill is free, and "keep 1" already says that, so `draftWhenText` in ruleText.ts now ends "and keep 1". Next in line: the other pass 57 LOW rows (base upgrade health on /, Shop I "built", "seats", the Engine console on /).

## Top 5 findings (scored)

### [x] [3.6] external-critique: the Skill draft says "keep 1 for free", but no Skill has a price
- category: external-critique
- impact: 4
- ease: 9
- next: drop "for free" from draftWhenText in ruleText.ts
- issue: #486
- fixed: (this commit)

# Site audit — 2026-11-23 (pass 428, cloud tick)

Pass 427 pinned the Tower-before-Barricade target tie-break (e6c7c76); critique pass 57 then filed 6 rows (5e30218). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 57 ran this morning), no build plan phase is pending (35 is blocked), and expand pass 37 ran 12 commits and under 48 hours ago. The top row is pass 57's MED: / and the /play start panel never say what a milestone is, though the Base panel counts them, the run summary lists them and /config uses them as a calendar trigger (impact 6, ease 8: 4.8, x1.5 MED bias: 7.2). A new `milestoneText` in ruleText.ts follows goalText on both pages with the count and 2 labels from config.milestones and says the run summary lists each one. Next in line: the pass 57 LOW rows (Skill draft "for free", base upgrade health on /, Shop I "built", "seats", the Engine console on /).

## Top 5 findings (scored)

### [x] [7.2] external-critique: no page says what a milestone is
- category: external-critique
- impact: 6
- ease: 8
- next: add milestoneText after goalText on / and the /play start panel
- issue: #485
- fixed: (this commit)

# Site audit — 2026-11-22 (pass 427, cloud tick)

Pass 426 pinned rankTargets' lowest-health and id tie-breaks (a8c8b52). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 56 ran 11 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 ran today (10 commits ago). The Pending critique row edits a `[needs-user-call]` /decisions item, which only /oversight may change. A probe of the engine finds that the row 15 target test is titled "player, then Tower, then Barricade, then base" but places no Barricade, so neither the Tower-before-Barricade step nor `defenseKind` in `enemies/targets.ts`, which tells a Barricade from a Tower by `blocksEnemies`, has a test: swapping the two kinds left all 329 engine tests green (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `enemies.test.ts` now adds a Barricade 2 hexes away beside the Tower, with lower health and an earlier id, and expects it after the Tower. Swapping the kinds fails the test. Next in line: the /decisions row waits for /oversight; critique pass 57 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: the Tower-before-Barricade target tie-break has no test
- category: tests
- impact: 3
- ease: 9
- next: add a Barricade at the Tower's distance to the row 15 test in enemies.test.ts
- issue: #484
- fixed: (this commit)

# Site audit — 2026-11-22 (pass 426, cloud tick)

Pass 425 pinned nodeNearestBase's map-order tie-break and no-Base-tile fallback (d107233). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 56 ran 10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 ran today (9 commits ago). The six Pending critique rows all edit `[needs-user-call]` /decisions items, which only /oversight may change. A probe of the engine finds that `rankTargets` in `enemies/targets.ts`, which orders every enemy's targets, breaks ties of distance and kind by lowest health and then id, and no test pins either step (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `enemies.test.ts` now pins both with two Towers 2 hexes from the enemy: the weaker comes first, and at equal health "t-a" comes before "t-b" though "t-b" was built first. Dropping either sort step fails the test. Next in line: the /decisions rows wait for /oversight; critique pass 57 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: rankTargets health and id tie-breaks have no test
- category: tests
- impact: 3
- ease: 9
- next: pin the lowest-health and id tie-breaks in enemies.test.ts
- issue: #483
- fixed: (this commit)

# Site audit — 2026-11-22 (pass 425, cloud tick)

Pass 424 pinned nearestBaseHex's hex-key tie-break and empty-map fallback (adc90e3). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 56 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 ran today (8 commits ago). The six Pending critique rows all edit `[needs-user-call]` /decisions items, which only /oversight may change. A probe of the engine finds that `nodeNearestBase` in `enemies/calendar.ts`, which picks the spawn node where a calendar day's extra elites come, breaks distance ties by map order and returns the first node when the map has no Base tile, and no test pins either (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `calendar.test.ts` now pins the nearest node, the map-order tie-break both ways, the empty list and the no-Base-tile fallback. Reversing the nodes before the sort fails both tests. Next in line: the /decisions rows wait for /oversight; critique pass 57 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: nodeNearestBase tie-break and fallback have no test
- category: tests
- impact: 3
- ease: 9
- next: pin the map-order tie-break and the no-Base-tile fallback in calendar.test.ts
- issue: #482
- fixed: (this commit)

# Site audit — 2026-11-22 (pass 424, cloud tick)

Pass 423 named the "Gather needs a node" option in /decisions row 59 (8ef7cf9). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 56 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 ran today. The six Pending critique rows all edit `[needs-user-call]` /decisions items, which only /oversight may change. A probe of the engine finds that `nearestBaseHex` in `map/base.ts`, which places the base on every enemy's target list, breaks distance ties by hex key and falls back to the base centre when the map has no Base tile, and no test pins either (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `enemies.test.ts` now pins both: from (1,1) the nearest Base tile hex is (0,1), not (1,0), and an empty map gives (0,0). Dropping the hex-key tie-break fails the test. Next in line: the /decisions rows wait for /oversight; critique pass 57 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: nearestBaseHex tie-break and fallback have no test
- category: tests
- impact: 3
- ease: 9
- next: pin the hex-key tie-break and the empty-map fallback in enemies.test.ts
- issue: #481
- fixed: (this commit)

# Site audit — 2026-11-22 (pass 423, cloud tick)

Pass 422 said grunt, not enemy, in the /config Sundial and Notoriety lines (21fd1c7). No issues wait for triage, the critique gate is closed (pass 56 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 ran today. The Pending MED rows all edit `[needs-user-call]` items, which wait for /oversight. The top shippable Pending critique row is the pass 56 LOW on row 59 (impact 4, ease 8: 3.2): the decided reading said "The flag restores that reading of Haul" without naming the option. It now says: Unticking "Gather needs a node" on /config (ticked by default) restores that reading. `DecisionsPage.test.tsx` reads the label from config meta and fails when row 59 says "the flag". The remaining Pending critique rows all wait for /oversight.

## Top 5 findings (scored)

### [x] [3.2] external-critique: /decisions row 59 says "The flag" and never names the /config option
- category: external-critique
- impact: 4
- ease: 8
- next: name the option by its /config label and its default in OPEN-QUESTIONS.md row 59
- issue: #480
- fixed: (this commit)

# Site audit — 2026-11-22 (pass 422, cloud tick)

Pass 421 asked what ends a Base-tile run in /decisions row 63 and named the /config group "Forced reveal" (af4ed1b). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 56 ran 7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 ran today. The Pending MED rows all edit `[needs-user-call]` items, which wait for /oversight. The top shippable Pending critique row is the pass 56 LOW on "enemy" (impact 4, ease 8: 3.2): the Sundial line and its lap help said "enemies or elites", as if elites were not enemies, and the Notoriety line said a spawn node spawns "1 enemy" where / and /tiles say 1 grunt. Both now say grunt. `ruleText.test.ts` fails when either line says "enemies or elites" or "spawns 1 enemy". Next in line: the pass 56 LOW on row 59 "the flag".

## Top 5 findings (scored)

### [x] [3.2] external-critique: /config Sundial and Notoriety help say "enemy" where the site says grunt
- category: external-critique
- impact: 4
- ease: 8
- next: write "grunts or elites" in the Sundial line and "spawns 1 grunt" in the Notoriety line
- issue: #479
- fixed: (this commit)

### [ ] [3.2] external-critique: /decisions row 59 says "The flag" and never names the /config option
- category: external-critique
- impact: 4
- ease: 8
- next: name the option by its /config label and its default in OPEN-QUESTIONS.md row 59

# Site audit — 2026-11-22 (pass 421, cloud tick)

Pass 420 dropped the AUDIT date, repo paths and ruling number from /decisions reading 79 (664f5df). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 56 ran 6 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 ran today. The top Pending critique row is the pass 56 LOW on undefined clock words (impact 4, ease 8: 3.2): row 63 asked what replaces "the wave track as the clock" and /config headed its forced reveal field "Clock (experiment)". Row 63 now asks "What makes a run end if nobody steps off the Base tile?" and the /config group is "Forced reveal (experiment)". `DecisionsPage.test.tsx` fails when an open reading says "wave track" or "clock", and `configMetaText.test.ts` fails when any /config label says "clock". Next in line: the pass 56 LOW rows (Sundial/Notoriety "enemy", row 59 "the flag").

## Top 5 findings (scored)

### [x] [3.2] external-critique: /config "Clock (experiment)" and row 63 "wave track as the clock" use undefined words
- category: external-critique
- impact: 4
- ease: 8
- next: reword row 63 and rename the /config group "Forced reveal (experiment)"
- issue: #478
- fixed: (this commit)

### [ ] [3.2] external-critique: /config Sundial and Notoriety help say "enemy" where the site says grunt
- category: external-critique
- impact: 4
- ease: 8
- next: write "grunts or elites" in the Sundial line and "spawns 1 grunt" in the Notoriety line

# Site audit — 2026-11-22 (pass 420, cloud tick)

Pass 419 dropped the duplicate recommendation from the /decisions proposal readings (1f8fc9a). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 56 ran 5 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 ran today. The top Pending critique row is the pass 56 LOW on reading 79 (impact 4, ease 8: 3.2): its heading cited an AUDIT date and its body two docs/ paths and "ruling 9". `OPEN-QUESTIONS.md` row 79 now drops "(AUDIT 2026-10-11)", both paths and "against ruling 9", and says "A bot sweep compares the 3." `DecisionsPage.test.tsx` now fails when any open reading names an AUDIT date, a docs/ path or a ruling number. Next in line: the pass 56 LOW rows ("Clock (experiment)", Sundial/Notoriety "enemy", row 59 "the flag").

## Top 5 findings (scored)

### [x] [3.2] external-critique: /decisions reading 79 names repo files and a ruling number
- category: external-critique
- impact: 4
- ease: 8
- next: drop the AUDIT date, docs/ paths and "ruling 9" from OPEN-QUESTIONS.md row 79
- issue: #477
- fixed: (this commit)

### [ ] [3.2] external-critique: /config "Clock (experiment)" and row 63 "wave track as the clock" use undefined words
- category: external-critique
- impact: 4
- ease: 8
- next: reword row 63 and rename the /config group "Forced reveal (experiment)"

# Site audit — 2026-11-22 (pass 419, cloud tick)

Pass 418 stated the Spec v2 answer in decided rows 30 and 50 (28a8283). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 56 ran 4 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 37 just ran. The top Pending critique row is the pass 56 MED (biased 1.5x): readings 63 and 64 give their own recommendation and then the measured proposal's (impact 5, ease 8: 4.0, biased 6.0). Rows 66, 68 and 70 had the same duplicate, so all five readings with a proposal drop their own "Recommendation: ..." sentence, as row 67 did; the proposal block's recommendation is the only one left. `DecisionsPage.test.tsx` now fails when any reading with a proposal carries its own recommendation. Next in line: the pass 56 LOW rows (reading 79 repo paths, "Clock (experiment)", Sundial/Notoriety "enemy", row 59 "the flag").

## Top 5 findings (scored)

### [x] [6.0] external-critique: /decisions readings 63 and 64 state their proposal twice
- category: external-critique
- impact: 5
- ease: 8
- next: drop each proposal reading's own Recommendation sentence
- issue: #476
- fixed: (this commit)

### [ ] [3.2] external-critique: /decisions reading 79 names repo files and a ruling number
- category: external-critique
- impact: 4
- ease: 8
- next: drop the AUDIT date, docs/ paths and "ruling 9" from OPEN-QUESTIONS.md row 79

# Site audit — 2026-11-22 (pass 418, cloud tick)

Pass 417 pinned the defender bot's engage-anyway fallback (7240dd7). Critique pass 56 (38a3aca) and expand pass 37 (0c18ddb) ran this window. No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 56 ran 1 commit ago), no build plan phase is pending (35 is blocked), and expand's window is shut. Pass 56 filed two MED rows on open /decisions rows that live in `OPEN-QUESTIONS.md`, not in `[needs-user-call]` AUDIT items, so the loop may edit them. The top one (MED, biased 1.5x): decided rows 30 and 50 kept a 2026-10-04 designer note and never said what Spec v2 decided; row 50 still said "revisit". Row 30 now states the Spec v2 answer (on the base Build buys a base upgrade, other hexes take a defense, Repair is its own card; 6.7, 12.1, 12.2, 12.5), and row 50 states the lower-level fallback and the draft pool (11.6, 11.8) with the skip only when both are empty, matching `startDraft`. Next in line: the row 63/64 duplicate-proposal row.

## Top 5 findings (scored)

### [x] [7.2] external-critique: /decisions decided rows 30 and 50 never say what was decided
- category: external-critique
- impact: 6
- ease: 8
- next: state the Spec v2 ruling in OPEN-QUESTIONS.md rows 30 and 50
- issue: #475
- fixed: (this commit)


# Site audit — 2026-11-21 (pass 417, cloud tick)

Pass 416 pinned the bot's ofType action filter (3525d7d). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 55 ran 11 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 19 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` /decisions items, which only /oversight may change. A probe of the defender bot finds that the last fallback in `betweenEngagements`, which engages anyway when no enemy is in Skill range and no threat is there to move toward (a heal or guard Skill still works) and keeps its Move cards, has no test: no case in `defender.test.ts` has an empty map (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `defender.test.ts` now pins it: with no enemy it engages with the Gather card over the Move card, and with only a Move card it engages with that card's engage option. Dropping the engage fallback (to discard) or the Move-last order each fails the test. Next in line: the /decisions rows wait for /oversight; critique pass 56 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: the defender bot's engage-anyway fallback has no test
- category: tests
- impact: 3
- ease: 9
- next: pin the empty-map engage in defender.test.ts
- issue: #474
- fixed: (this commit)

# Site audit — 2026-11-21 (pass 416, cloud tick)

Pass 415 pinned the bot's siteAt, enemyOn and spent hex readers (1379868). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 55 ran 10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 18 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` /decisions items, which only /oversight may change. A probe of the bot package finds that `ofType` in `actions.ts`, which every `botChoice` branch uses to pick its buy, build, draft and target actions, has no direct test (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `actions.test.ts` now pins it: one type kept in `legalActions` order, an empty list for an absent type, and the input left unchanged. Next in line: the /decisions rows wait for /oversight; critique pass 56 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: the bot's ofType helper has no test
- category: tests
- impact: 3
- ease: 9
- next: pin ofType in actions.test.ts
- issue: #473
- fixed: (this commit)

# Site audit — 2026-11-21 (pass 415, cloud tick)

Pass 414 pinned the default bot's goal Build-level cap (dcc7e02). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 55 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 17 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` /decisions items, which only /oversight may change. A probe of the bot goal helpers finds that the hex readers `siteAt`, `enemyOn` and `spent`, which keep the policy out of enemy hexes and Gathering only on an unused node, have no direct test (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `goals.test.ts` now pins each: the base site, null for a bare hex and an off-map hex, an enemy on the hex versus the same q on another r, and a spent node versus an unused one. Matching `enemyOn` or `spent` on q alone fails the test. Next in line: the /decisions rows wait for /oversight; critique pass 56 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: the bot's siteAt, enemyOn and spent have no test
- category: tests
- impact: 3
- ease: 9
- next: pin each hex reader in goals.test.ts
- issue: #472
- fixed: (this commit)

# Site audit — 2026-11-21 (pass 414, cloud tick)

Pass 413 pinned the defender bot's goal fallbacks (eb1b3b9). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 55 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 16 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` /decisions items, which only /oversight may change. A probe of the default bot's `goal` finds that its Build-level cap on upgrades (11.4) has no test: the 3-material threshold, the level 1 Build reaching no tier 2 once both tier 1s are bought, and `rulings.buildLevels: "any"` putting Training II in reach (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `goals.test.ts` now pins all three. Dropping the Build level from the check fails the test. Next in line: the /decisions rows wait for /oversight; critique pass 56 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: the default bot's goal Build-level cap has no test
- category: tests
- impact: 3
- ease: 9
- next: pin the threshold, the level 1 cap and buildLevels "any" in goals.test.ts
- issue: #471
- fixed: (this commit)

# Site audit — 2026-11-21 (pass 413, cloud tick)

Pass 412 quoted the field labels in the /config Event Calendar help (fc43719). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 55 ran 7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 15 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` /decisions items, which only /oversight may change. A probe of the bot goal helpers finds that `defenderGoal`, reached through `goal(state, 'defender')`, is tested only for the guard post and the Combat threat: its upgrade-first order, the base when no post is revealed, the materials fallback with no threat or too few materials for a defense, and the base in Combat with no threat have no test (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `defender.test.ts` now pins each fallback. Letting the post fall through to materials, sending Combat with no threat to the map edge, or dropping the upgrade check each fails the test. Next in line: the /decisions rows wait for /oversight; critique pass 56 once its gate opens.

## Top 5 findings (scored)

### [x] [2.7] tests: the defender bot's goal fallbacks have no test
- category: tests
- impact: 3
- ease: 9
- next: pin each defenderGoal fallback in defender.test.ts
- issue: #470
- fixed: (this commit)

# Site audit — 2026-11-21 (pass 412, cloud tick)

Pass 411 said "playing with the standard rules" in the /config bad-save messages (2f4345a). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 55 ran 6 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 13 commits and under 48 hours ago. The /decisions rows edit `[needs-user-call]` items and wait for /oversight. The top actionable Pending critique row is the last pass 55 LOW: the /config Event Calendar help says "as Add a threat die every sets" (impact 4, ease 8: 3.2). Both pointers now read (set in "Add a threat die every") and (set in "Notoriety climbs every"). That empties the actionable critique queue; next in line is critique pass 56 once its gate opens, or expand.

## Top 5 findings (scored)

### [x] [3.2] external-critique: /config Event Calendar help quotes field labels unmarked
- category: external-critique
- impact: 4
- ease: 8
- next: quote the field labels in the calendar.system help
- issue: #469
- fixed: (this commit)

# Site audit — 2026-11-21 (pass 411, cloud tick)

Pass 410 said the Skill draft comes "at the end of rounds 2, 4, 6" (b98f8b6). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 55 ran 5 commits ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 12 commits and under 48 hours ago. The /decisions MED rows edit `[needs-user-call]` items and wait for /oversight. The top actionable Pending critique rows are the two pass 55 LOW /config rows (impact 4, ease 8: 3.2 each); the bad-save messages are the cheaper fix. Both now say "playing with the standard rules". Next in line: the Event Calendar help on /config.

## Top 5 findings (scored)

### [x] [3.2] external-critique: /config bad-save messages say "using the defaults"
- category: external-critique
- impact: 4
- ease: 8
- next: say "playing with the standard rules" in configStore.ts
- issue: #468
- fixed: (this commit)

### [ ] [3.2] external-critique: /config Event Calendar help quotes field labels unmarked
- category: external-critique
- impact: 4
- ease: 8
- next: mark the field labels in the Event Calendar help

# Site audit — 2026-11-21 (pass 410, cloud tick)

Pass 409 named base upgrades and healing in the / Prepare step (193ba52). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 55 ran 4 commits ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 11 commits and under 48 hours ago. The /decisions MED rows edit `[needs-user-call]` items and wait for /oversight. The top actionable Pending critique row is the pass 55 LOW: / says the Skill draft is "in rounds 2, 4, 6" while /play says it comes at the end of the round (impact 4, ease 9: 3.6). draftWhenText now says "at the end of rounds 2, 4, 6 and so on". Next in line: the /config rows from pass 55.

## Top 5 findings (scored)

### [x] [3.6] external-critique: the Skill draft is "in rounds 2, 4, 6" on / but "at the end of round 2" on /play
- category: external-critique
- impact: 4
- ease: 9
- next: say "at the end of rounds 2, 4, 6" in draftWhenText
- issue: #467
- fixed: (this commit)

### [ ] [3.2] external-critique: /config Event Calendar help quotes field labels unmarked
- category: external-critique
- impact: 4
- ease: 8
- next: mark the field labels in the Event Calendar help

### [ ] [3.2] external-critique: /config bad-save messages say "using the defaults"
- category: external-critique
- impact: 4
- ease: 8
- next: say "playing with the standard rules" in configStore.ts

# Site audit — 2026-11-21 (pass 409, cloud tick)

Pass 408 split the / Combat step (bee5504). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 55 ran 3 commits ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 10 commits and under 48 hours ago. The /decisions MED rows edit `[needs-user-call]` items and wait for /oversight. The top actionable Pending critique row is the pass 55 LOW: the Prepare step on / lists move, gather and build, but the starter-card line says Build can buy a base upgrade and Rest heals in Prepare (impact 4, ease 9: 3.6). The Prepare step now names base upgrades and healing. Next in line: the draft timing wording and the /config rows from pass 55.

## Top 5 findings (scored)

### [x] [3.6] external-critique: the / Prepare step leaves out Rest and base buying
- category: external-critique
- impact: 4
- ease: 9
- next: name base upgrades and healing in the Prepare step
- issue: #466
- fixed: (this commit)

### [ ] [3.6] external-critique: the Skill draft is "in rounds 2, 4, 6" on / but "at the end of round 2" on /play
- category: external-critique
- impact: 4
- ease: 9
- next: say "at the end of rounds 2, 4, 6" in draftWhenText

### [ ] [3.2] external-critique: /config Event Calendar help quotes field labels unmarked
- category: external-critique
- impact: 4
- ease: 8
- next: mark the field labels in the Event Calendar help

# Site audit — 2026-11-21 (pass 408, cloud tick)

Pass 407 pinned the bot's edgeHex pick (afad010); critique pass 55 then filed 6 rows and one shipped (fe9a48b). No issues wait for triage (#223 waits for the user), the critique gate is closed (pass 55 ran 2 commits ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 9 commits and under 48 hours ago. The top Pending critique row is the pass 55 MED: the Combat step on / is one list item of about 20 sentences holding the engagement rules, the Exchanges note, the siege and Repair, and it explains guard a second time (impact 6, ease 8: 4.8, x1.5 for the MED bias: 7.2). The Combat item now keeps the engagement rules and the siege; Repair and Exchanges get their own items; combatText and enemyHitText take `guard: false` on / so guard is explained once. Next in line: the pass 55 LOW rows (Prepare step, draft timing, /config wording).

## Top 5 findings (scored)

### [x] [7.2] external-critique: the / Combat step is one long item and explains guard twice
- category: external-critique
- impact: 6
- ease: 8
- next: split the Combat item on /, move Repair and Exchanges to their own items, drop the second guard explanation
- issue: #465
- fixed: (this commit)

### [ ] [3.6] external-critique: the / Prepare step leaves out Rest and base buying
- category: external-critique
- impact: 4
- ease: 9
- next: name base upgrades and healing in the Prepare step

### [ ] [3.6] external-critique: the Skill draft is "in rounds 2, 4, 6" on / but "at the end of round 2" on /play
- category: external-critique
- impact: 4
- ease: 9
- next: say "at the end of rounds 2, 4, 6" in draftWhenText

# Site audit — 2026-11-20 (pass 407, cloud tick)

Pass 406 pinned the defender's guardPost pick (fe13d96). No issues wait for triage, the critique gate is closed (pass 54 ran 11 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 7 commits ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A probe of the bot goal helpers finds that `edgeHex`, the off-map hex the default and defender bots walk to when no gathering node is left, is tested only for the empty-deck null case and for not-null: its nearest-to-figure order, hex-key tie-break and off-map filter have no test (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `goals.test.ts` now pins them. From the base centre all 12 ring 2 hexes tie and the lowest key, -1,-1, wins. From 1,0 the 3 off-map hexes 1 away beat it, and 1,1 wins on key. With a tile on 1,1, the pick moves to 2,-1. Reversing the tie-break, dropping the distance order or dropping the off-map filter each fails the test. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: the bot's edgeHex pick has no order or tie-break test
- category: tests
- impact: 3
- ease: 9
- next: pin edgeHex's order, tie-break and off-map filter in goals.test.ts
- issue: #463
- fixed: (this commit)

# Site audit — 2026-11-20 (pass 406, cloud tick)

Pass 405 pinned the defender's threat pick (1c7b2f7). No issues wait for triage, the critique gate is closed (pass 54 ran 11 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 6 commits ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A probe of the bot goal helpers finds that `guardPost`, the hex the defender walks to before it builds a defense, is tested only for the round 1 null case and through one goal pick with a single candidate: its ring filter, nearest-to-enemy order, enemy filter and hex-key tie-break have no test (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `defender.test.ts` now pins them on a map with 3 hexes 2 from the base and one 3 off. Toward 4,-1 the lower hex key wins a tie, the 3-off hex is no post though it is nearer, toward 3,0 the nearer post beats the lower key, and a post with an enemy on it is skipped. Reversing the tie-break, dropping the enemy filter or widening the ring each fails the test. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: the defender's guardPost pick has no tie-break or enemy-filter test
- category: tests
- impact: 3
- ease: 9
- next: pin guardPost's ring, order, enemy filter and tie-break in defender.test.ts
- issue: #462
- fixed: (this commit)

# Site audit — 2026-11-20 (pass 405, cloud tick)

Pass 404 pinned the bot's homeNode order (a85a993). No issues wait for triage, the critique gate is closed (pass 54 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 5 commits ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A probe of the bot goal helpers finds that `threat`, the enemy the defender comes home for, is tested only with one enemy 3 hexes off and one 6 hexes off: its range edge, its health tie-break and its id tie-break have no test (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `defender.test.ts` now pins them: an enemy 4 hexes off is a threat and one 5 off is not, a nearer enemy beats a weaker one, and at equal distance the weaker wins, then the lower id, each in both input orders. Reversing either tie-break fails the test. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: the defender's threat pick has no tie-break or range-edge test
- category: tests
- impact: 3
- ease: 9
- next: pin threat's range edge and tie-breaks in defender.test.ts
- issue: #461
- fixed: (this commit)

# Site audit — 2026-11-20 (pass 404, cloud tick)

Pass 403 pinned the defender's repair of a nearby defense (dff2bb1). No issues wait for triage, the critique gate is closed (pass 54 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 4 commits ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A probe of the bot goal helpers finds that `homeNode`, the gathering node the default and defender bots head for, is tested only for the null case: its enemy filter, nearest-to-base order and hex-key tie-break have no test (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `goals.test.ts` now pins them on a map with gathering nodes 2, 2 and 3 hexes from the base. The lower hex key wins the tie, a node with an enemy on it is skipped, and so is a spent one. Dropping the enemy filter fails the test, and so does reversing the tie-break. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: the bot's homeNode choice among gathering nodes has no test
- category: tests
- impact: 3
- ease: 9
- next: pin homeNode's order, tie-break and enemy filter in goals.test.ts
- issue: #460
- fixed: (this commit)

# Site audit — 2026-11-20 (pass 403, cloud tick)

Pass 402 lower-cased the /credits elite mid-label (7fd4970). No issues wait for triage, the critique gate is closed (pass 54 ran 7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 3 commits ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. Every public engine and content helper has a test, direct or through `ruleLineFor`. A probe of the bot finds a gap in the defender's `repairable` check, which runs before it heals or engages. The check has two branches, the base from its tile and a damaged defense within 1 hex, and only the base branch has a test (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `defender.test.ts` now pins these cases: off the base tile, a damaged Tower 1 hex away gets repaired. The same Tower 2 hexes away does not, and neither does one at full health. A damaged base is not repaired from off its tile. Changing the range to 2 fails the test, and so does dropping the base-tile check. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: the defender's repair of a nearby defense has no test
- category: tests
- impact: 3
- ease: 9
- next: pin repairable's defense branch in defender.test.ts
- issue: #459
- fixed: (this commit)

# Site audit — 2026-11-20 (pass 402, cloud tick)

No issues wait for triage, the critique gate is closed (pass 54 ran 6 commits ago), no build plan phase is pending (35 is blocked), and expand pass 36 ran 2 commits ago. The top row is the pass 54 LOW: the /credits ogre line reads "Elite and Elite spawn node" while / writes "elite spawn node" (external-critique LOW, impact 3, ease 8: 2.4; listed at 3.2 since pass 398 and the last open row that does not wait for /oversight; the older MED rows edit `[needs-user-call]` items, which /oversight owns). The ASSETS.md label now reads "Elite and elite spawn node", and `CreditsPage.test.tsx` pins the new line. Next in line: every remaining Pending critique row edits a `[needs-user-call]` item and waits for /oversight.

## Top 5 findings (scored)

### [x] [3.2] external-critique: /credits "Elite spawn node" capitalised mid-label
- category: external-critique
- impact: 3
- ease: 8
- next: change the ASSETS.md label and its credits test
- issue: #458
- fixed: (this commit)

# Site audit — 2026-11-20 (pass 401, cloud tick)

No issues wait for triage, the critique gate is closed (pass 54 ran 5 commits ago), no build plan phase is pending (35 is blocked), and expand pass 36 just ran. The top row is the pass 54 LOW: the /config Copies rule line says "a supply of 2 copies of each level 1 to 3 card" while the help says "supplies", one per level (external-critique LOW, impact 3, ease 8: 2.4; listed at 3.2 since pass 400 and the top open row with the /credits row, which it ties and precedes; the older MED rows edit `[needs-user-call]` items, which /oversight owns). `suppliesText` now reads "from 3 supplies, one for each level from 1 to 3, with 2 copies of each card (28 cards in all)", and the same for Skills, the supply count read from the content levels. `ruleText.test.ts` pins it. Next in line: the pass 54 LOW /credits "Elite spawn node" row.

## Top 5 findings (scored)

### [x] [3.2] external-critique: /config Copies rule line reads as one supply
- category: external-critique
- impact: 3
- ease: 8
- next: reword suppliesText to name one supply per level
- issue: #457
- fixed: (this commit)

### [ ] [3.2] external-critique: /credits "Elite spawn node" capitalised mid-label
- category: external-critique
- impact: 3
- ease: 8
- next: change the ASSETS.md label and its credits test

# Site audit — 2026-11-20 (pass 400, cloud tick)

No issues wait for triage, the critique gate is closed (pass 54 ran 3 commits ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 19 commits and under 48 hours ago. The top row is the pass 54 LOW: the /config Enemy target order help ranks Tower above Barricade without saying it is a moving tie-break, while the Combat help and / say an enemy hits a Barricade first (external-critique LOW, impact 3, ease 9: 2.7; listed at 3.6 since pass 398 and the top open row; the older MED rows edit `[needs-user-call]` items, which /oversight owns). The help now adds "This order is for moving only: when Combat ends, an enemy hits a Barricade first, then a Tower, then the base." `configMetaText.test.ts` pins it. Next in line: the 2 pass 54 LOW rows (Copies line, /credits "Elite spawn node").

## Top 5 findings (scored)

### [x] [3.6] external-critique: /config Enemy target order help does not say it is for moving only
- category: external-critique
- impact: 3
- ease: 9
- next: extend the help text in config.meta.json
- issue: #456
- fixed: (this commit)

### [ ] [3.2] external-critique: /config Copies rule line reads as one supply
- category: external-critique
- impact: 3
- ease: 8
- next: reword suppliesText to name one supply per level

### [ ] [3.2] external-critique: /credits "Elite spawn node" capitalised mid-label
- category: external-critique
- impact: 3
- ease: 8
- next: change the ASSETS.md label and its credits test

# Site audit — 2026-11-20 (pass 399, cloud tick)

No issues wait for triage, the critique gate is closed (pass 54 ran 2 commits ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 18 commits and under 48 hours ago. The top row is the pass 54 LOW: the /tiles Base legend names upgrades and the Shop but not the Skill draft that Training I opens (external-critique LOW, impact 3, ease 9; listed at 3.6 since pass 398 and the top open row; the older MED rows edit `[needs-user-call]` items, which /oversight owns). `siteText('base')` now ends with "; Training I opens the Training Ground's Skill draft", the upgrade name read from content. The wording does not say "stand on the Base tile" for the draft, since the draft runs at the end of a draft round. `ruleText.test.ts` and `TileView.test.tsx` pin the new legend. Next in line: the 3 pass 54 LOW rows (target order help, Copies line, /credits "Elite spawn node").

## Top 5 findings (scored)

### [x] [3.6] external-critique: /tiles Base legend leaves out the Training Ground
- category: external-critique
- impact: 3
- ease: 9
- next: append the Skill draft to the Base legend in ruleText
- issue: #455
- fixed: (this commit)

### [ ] [3.6] external-critique: /config Enemy target order help does not say it is for moving only
- category: external-critique
- impact: 3
- ease: 9
- next: extend the help text in config.meta.json

### [ ] [3.2] external-critique: /config Copies rule line reads as one supply
- category: external-critique
- impact: 3
- ease: 8
- next: reword suppliesText to name one supply per level

### [ ] [3.2] external-critique: /credits "Elite spawn node" capitalised mid-label
- category: external-critique
- impact: 3
- ease: 8
- next: change the ASSETS.md label and its credits test

# Site audit — 2026-11-20 (pass 398, cloud tick)

Critique pass 54 (c251252) filed 5 rows. No issues wait for triage, the critique gate is closed (pass 54 ran 1 commit ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 17 commits and under 48 hours ago. The top row is the pass 54 MED: / lists the starter deck (4 Move, 4 Gather, 1 Build, 1 Rest) but no public page says what a Move card gives or what Rest does (external-critique MED, impact 6, ease 8: 4.8, x1.5 bias: 7.2). `startText` now ends with one Prepare sentence built from each preset card's top half ("Move gives 2 movement (1 per step), ... Rest heals you 2 health"), each card named once. The /config deck rule line reads the same function. `ruleText.test.ts` pins the default sentence and a test deck covering a level 2 Build twice, Engage, Move and a 1-material Gather, with a repeated card listed once. Next in line: the 4 pass 54 LOW rows (Base legend's Training Ground, target order help, Copies line, /credits "Elite spawn node").

## Top 5 findings (scored)

### [x] [7.2] external-critique: / never says what each starter card does in Prepare
- category: external-critique
- impact: 6
- ease: 8
- next: add a Prepare sentence to startText from the preset cards' top halves
- issue: #454
- fixed: (this commit)

### [ ] [3.6] external-critique: /tiles Base legend leaves out the Training Ground
- category: external-critique
- impact: 3
- ease: 9
- next: append the Skill draft to the Base legend in ruleText

### [ ] [3.6] external-critique: /config Enemy target order help does not say it is for moving only
- category: external-critique
- impact: 3
- ease: 9
- next: extend the help text in config.meta.json

### [ ] [3.2] external-critique: /config Copies rule line reads as one supply
- category: external-critique
- impact: 3
- ease: 8
- next: reword suppliesText to name one supply per level

### [ ] [3.2] external-critique: /credits "Elite spawn node" capitalised mid-label
- category: external-critique
- impact: 2
- ease: 10
- next: fix the ASSETS.md label and the credits test

# Site audit — 2026-11-19 (pass 397, cloud tick)

Pass 396 pinned onBase (8e6edb5). No issues wait for triage, the critique gate is closed (pass 53 ran 11 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 15 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. Every public engine function now has a direct test except `hexKey`, and a probe of the hex module finds the TSDoc on `AXIAL_DIRECTIONS` wrong: it said "clockwise order starting east", and `TileDefSchema` said "east, then counter-clockwise". Drawn flat-top, offset (1,0) is south-east and the ring runs south-east, north-east, north, north-west, south-west, south (counter-clockwise), as /tiles' `HEX_POSITION` already says. Tile authors read these comments to order `hexes[1..6]` (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). Both comments now name the real order. `hex.test.ts` pins `hexKey`'s "q,r" form with signs, the ring shape of `AXIAL_DIRECTIONS` (each offset next to the one after it, offset i+3 opposite offset i) and that `hexNeighbors` and `tileHexes` leave the input unchanged. Swapping two directions fails the ring test. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: AXIAL_DIRECTIONS doc names the wrong ring order; hexKey untested
- category: tests
- impact: 3
- ease: 9
- next: correct the hex.ts and tiles.ts comments; pin hexKey and the ring in hex.test.ts
- issue: #453
- fixed: (this commit)

# Site audit — 2026-11-19 (pass 396, cloud tick)

Pass 395 pinned enemiesInRange (cc2112b). No issues wait for triage, the critique gate is closed (pass 53 ran 10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 14 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A probe of the engine's public exports finds `onBase` with no direct test: the /play next-step hint and the Build action in `legalActions` read it, yet tests reach it only through whole-turn flows (the `onBase` in `spec-v2.test.ts` is a local helper of the same name) (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `progression.test.ts` now pins: all 7 Base tile hexes count; a hex off the tile does not; a knocked-out figure on the base hex is not on the base; a player still to place a figure is not; it reads the current player, not the first seat; and it leaves the state unchanged. Dropping the knocked-out check fails 1 of the new tests. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: onBase has no direct test
- category: tests
- impact: 3
- ease: 9
- next: pin the Base tile hexes, knocked-out and unplaced players, and the current-player origin in progression.test.ts
- issue: #452
- fixed: (this commit)

# Site audit — 2026-11-19 (pass 395, cloud tick)

Pass 394 pinned legalUpgrades prices (541be0e). No issues wait for triage, the critique gate is closed (pass 53 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 13 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A probe of the engine's public exports finds `enemiesInRange` with no direct test: the /play Skill board marks which Skills have a target with it, the next-step hint and the bot read it too, yet tests reach it only through whole-turn flows (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `engage.test.ts` now pins: an enemy at exactly the range is in and 1 hex further is out; range 0 reaches only the figure's hex; no enemies gives an empty list; the list keeps state order, not distance order; it measures from the current player, not the first seat; and it leaves the state unchanged. Changing `<=` to `<` fails 4 of the new tests. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: enemiesInRange has no direct test
- category: tests
- impact: 3
- ease: 9
- next: pin the range limit, range 0, order and the current-player origin in engage.test.ts
- issue: #451
- fixed: (this commit)

# Site audit — 2026-11-19 (pass 394, cloud tick)

Pass 393 made `sameAction` ignore key order (586cf3f). No issues wait for triage, the critique gate is closed (pass 53 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 12 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A probe of the engine's public exports finds `legalUpgrades` with no direct test: the /play Base panel prices its Buy buttons with it, yet tests reach it only through `legalActions` and `applyAction`, so the costs it returns and its "never below 0" clamp on a Mason or Engineer cut were unpinned (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `progression.test.ts` now pins: the list prices (Shop I 4, Training I 3), both prices after a 1-material cut, a tier dropped when the player cannot pay the cut price, and a cut larger than the price giving cost 0, with the buy leaving materials at 0 and the `upgradeBought` event at cost 0. Removing the clamp fails the test. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: legalUpgrades prices and the cost clamp at 0 have no direct test
- category: tests
- impact: 3
- ease: 9
- next: pin prices, affordability and the clamp in progression.test.ts
- issue: #450
- fixed: (this commit)

# Site audit — 2026-11-19 (pass 393, cloud tick)

Pass 392 pinned serialize key order (906a70d). No issues wait for triage, the critique gate is closed (pass 53 ran 7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 11 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A probe of the engine's public exports finds `sameAction` untested and depending on key order: it compared `JSON.stringify` text, so `{ type: 'moveTo', q: 1, r: -1 }` and the same choice with its keys in another order (as an action read back from `serialize` output comes) compared as different. No call site trips it today; the /play Hand and Dice tray write keys in the order `legalActions` does (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `sameAction` now compares the actions after the key sort `serialize` uses (`sortKeys`, now exported from `api/serialize.ts`). `api.test.ts` pins: reordered and sorted keys match; a different type or value does not; a Skill use with no `enemy` does not match one aimed at an enemy; and every legal action read back from serialize text, keys sorted, matches the one listed. Two of these tests fail on the old code. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: sameAction depends on key order and has no direct test
- category: tests
- impact: 3
- ease: 9
- next: compare with sorted keys; pin in api.test.ts
- issue: #449
- fixed: (this commit)

# Site audit — 2026-11-19 (pass 392, cloud tick)

Pass 391 put the Training line under the Training Ground track (ae1e86e). No issues wait for triage, the critique gate is closed (pass 53 ran 6 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 10 commits and under 48 hours ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A probe of engine exports finds `serialize`'s promise untested: the same state always gives the same text because keys are sorted, and saves, bug reports and every golden hash rely on it, yet no test writes a state with its keys in another order; `deserialize` was pinned only on wrong versions (impact 3, ease 9: 2.7; below 3.0, but expand's window is shut). `api.test.ts` now pins: a state rebuilt with every object's keys reversed serializes to the same text; top-level keys come out sorted while arrays keep their written order; and `deserialize` rejects a version 4 object with no players array or a non-array one, `null`, an array, a string, and throws a SyntaxError on text that is not JSON. Next in line: the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] tests: serialize key-order promise and deserialize rejections untested
- category: tests
- impact: 3
- ease: 9
- next: pin key-order independence and each deserialize rejection in api.test.ts
- issue: #448
- fixed: (this commit)

# Site audit — 2026-11-19 (pass 391, cloud tick)

Pass 390 said what the pool is on the Training line (d9c4098). No issues wait for triage, the critique gate is closed (pass 53 ran 5 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 9 commits and under 48 hours ago. The last pass 53 row on /play leads (impact 4, ease 9: 3.6, since every run opens on this panel; the /decisions MED rows still wait for /oversight): the Training line rendered after both upgrade tracks, among the out-of-reach and how-to-buy notes, apart from the Training Ground track it explains. `BasePanel` now renders the closed and open Training lines inside the Training Ground track, after its tier list; the new `.trackNote` class takes the full flex row so the line wraps below the tiers. `BasePanel.test.tsx` pins both lines inside the Training Ground track, right after its tiers, and outside the Shop track. Next in line: the pass 53 rows are drained; the /decisions rows wait for /oversight.

## Top 5 findings (scored)

### [x] [3.6] external-critique: /play Training line sits apart from the Training Ground track (pass 53 LOW)
- category: external-critique
- impact: 4
- ease: 9
- next: render the Training line under the Training Ground tiers
- issue: #447
- fixed: (this commit)

# Site audit — 2026-11-19 (pass 390, cloud tick)

Pass 389 named the next Skill draft on the Base panel (974be3d). No issues wait for triage, the critique gate is closed (pass 53 ran 4 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 8 commits and under 48 hours ago. Two pass 53 LOW rows on /play remained, both on the Base panel's Training line; the pool row leads (impact 4, ease 9: 3.6) because the line told a new player to look at "your pool" and nothing on /play said what that is. `trainingClosedText` (`packages/content/src/ruleText.ts`) now ends with `draftPoolText`, as the home page's Training text does: "The Skills you do not keep go to your pool. Later drafts offer them again.", or "go back to the supply" when `draft.unpicked` is supply. `ruleText.test.ts` pins both endings; `BasePanel.test.tsx` pins the full panel line. The /decisions MED rows still edit `[needs-user-call]` items and wait for /oversight. Next in line: the last pass 53 row (sit the Training line under its track).

## Top 5 findings (scored)

### [x] [3.6] external-critique: /play Base panel Training line says "your pool" without saying what it is (pass 53 LOW)
- category: external-critique
- impact: 4
- ease: 9
- next: append draftPoolText to trainingClosedText
- issue: #445
- fixed: (this commit)

# Site audit — 2026-11-19 (pass 389, cloud tick)

Pass 388 addressed the seat in the co-op banner (5e748eb). No issues wait for triage, the critique gate is closed (pass 53 ran 3 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 7 commits and under 48 hours ago. Three pass 53 LOW rows on /play remain, all on the Base panel's Training line. The draft-timing row leads (impact 4, ease 8: 3.2): once Training I was bought, the panel dropped the draft-round line, and nothing on /play said when the next Skill draft was until the Reward dialog opened. The panel now shows "Next Skill draft: at the end of round N." while the Training Ground is open, from the new content helper `nextDraftText` (`packages/content/src/ruleText.ts`): the draft runs at the end of every round divisible by `draft.everyNRounds`, so it names the next such round, says "at the end of this round" in a draft round, and moves on by `everyNRounds` once every player has drafted. `ruleText.test.ts` pins the rounds at every 1, 2 and 3 rounds, before and after the draft; `BasePanel.test.tsx` pins the line in rounds 1 and 2 and after the round's draft. Next in line: the two other pass 53 Training rows (name the pool; sit the line under its track).

## Top 5 findings (scored)

### [x] [3.2] external-critique: /play says nothing about the next Skill draft once Training I is bought (pass 53 LOW)
- category: external-critique
- impact: 4
- ease: 8
- next: "Next Skill draft" line from draft.everyNRounds
- issue: #444
- fixed: (this commit)

# Site audit — 2026-11-19 (pass 388, cloud tick)

Pass 387 gave the banner and Base panel one Buy label (c28c3aa). No issues wait for triage, the critique gate is closed (pass 53 ran 2 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 6 commits and under 48 hours ago. Four pass 53 LOW rows on /play remain; the co-op banner row leads (impact 4, ease 8: 3.2) because it shows on every co-op turn: the banner read "Prepare: Player 2: Play a card from your hand", two labels with colons in a row. `nextStep` now names the seat as an address with a lower-case verb, "Prepare: Player 2, play a card from your hand"; solo runs keep the capitalised step. `nextStep.test.ts` pins the address form, a single colon in the full banner line, the solo capital, and the Player 2 Prepare line in a played 2-player run. Next in line: the three pass 53 Training Ground rows on /play.

## Top 5 findings (scored)

### [x] [3.2] external-critique: /play co-op banner reads "Prepare: Player 2: Play a card", two colons (pass 53 LOW)
- category: external-critique
- impact: 4
- ease: 8
- next: address form "Player 2, play ..."
- issue: #443
- fixed: (this commit)

# Site audit — 2026-11-19 (pass 387, cloud tick)

Critique pass 53 ran at eb1fc60 (fbe139b) and filed 5 rows on /play. No issues wait for triage (#223 is `triage:needs-user`), the critique gate is closed (pass 53 ran 1 commit ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 5 commits and under 48 hours ago. The pass 53 MED row leads (impact 5, ease 8: 4.0, x1.5 for the external-critique MED bias: 6.0): during a Build on the Base tile, the banner button read "Buy upgrade Training I" with no price, and the Base panel read "Buy Training I (3 materials)" for the same action. Both buttons now come from one helper, `apps/web/src/play/upgradeLabel.ts` `upgradeBuyLabel`. It reads "Buy Training I (3 materials)" at the price the engine's `legalUpgrades` charges the active Build after a Mason or Engineer cut. `upgradeLabel.test.ts` pins the list price, the Engineer price with "1 material" singular, the list price when no Build is active, and the banner label (`describeAction`) matching the panel's. BasePanel.test.tsx still pins the panel buttons. Next in line: the four pass 53 LOW rows on /play.

## Top 5 findings (scored)

### [x] [6.0] external-critique: /play banner and Base panel label the same upgrade buy differently, only one with a price (pass 53 MED)
- category: external-critique
- impact: 5
- ease: 8
- next: one shared Buy label with the engine price
- issue: #442
- fixed: (this commit)

# Site audit — 2026-11-18 (pass 386, cloud tick)

Pass 385 pinned the `pnpm sim` CLI (5a47031). No issues wait for triage, the critique gate is closed (pass 52 ran 10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 3 commits ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A probe of engine exports finds the supply helpers in `packages/engine/src/progression/supplies.ts` with no direct test: `openLevel` is on the engine's public API (the /play Base panel calls it) yet only the web panel test reaches it, and `drawLevel`'s null case and `buildSupplies`' per-level copies and seed behaviour are reached only through whole-game tests (impact 3, ease 8: 2.4; below 3.0, but expand's window is shut). `supplies.test.ts` pins: a closed track reads 0, each track reads only its own tiers, the highest bought tier wins in any order and the level comes from the content; the draw takes the highest open level with cards, falls back past empty or missing levels (row 41), never draws above the open level and is null when every open level is empty; each level holds copiesPerCard / copiesPerSkill of every Level N card and Skill, doubling the copies doubles the stacks, the same seed builds the same stacks, and a different seed shuffles the same cards.

## Top 5 findings (scored)

### [x] [2.4] tests: engine supply helpers (openLevel, drawLevel, buildSupplies) have no direct test
- category: tests
- impact: 3
- ease: 8
- next: colocated vitest file
- issue: #441
- fixed: (this commit)

# Site audit — 2026-11-18 (pass 385, cloud tick)

Pass 384 pinned pulse (566a369). No issues wait for triage, the critique gate is closed (pass 52 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 35 ran 2 commits ago. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. A fresh probe finds one untested module the script sweep missed: `tools/sim/src/cli.ts`, the `pnpm sim` entry (impact 3, ease 7: 2.1; below 3.0, but expand's window is shut). Its report builders are pinned in their own tests; `tools/sim/src/cli.test.ts` runs the real CLI in a child process with 1-2 run batches and `INIT_CWD` set to a temp folder: the batch summary and target band line; `--out` as CSV (a row per run) and JSON, relative to where `pnpm sim` was run; a partial `--config` file; `--help`; `--seats 5` and an unknown policy stopping with their messages; compare naming each side and `--b-policy` setting side B only, `--configs` writing `--out` and needing 2 or more; sweep playing a row per value and seat count and needing a `--set` and seats of 1-4; timing with no files printing the usage and exiting 1; playtests on an empty folder; odds on the default proposal writing `--json`; decisions and rules printing their markdown and `--out` writing it. `kit` stays untested here: it rewrites the committed playtest kit.

## Top 5 findings (scored)

### [x] [2.1] tests: tools/sim/src/cli.ts, the pnpm sim entry, has no test
- category: tests
- impact: 3
- ease: 7
- next: vitest file running the CLI in a child process
- issue: #440
- fixed: (this commit)

# Site audit — 2026-11-18 (pass 384, cloud tick)

Pass 383 handed to expand, and expand pass 35 shipped (eecc0e1). No issues wait for triage, the critique gate is closed (pass 52 ran 8 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand's window shut again at pass 35. The six Pending critique rows all edit `[needs-user-call]` items, which only /oversight may change. So this pass takes the last untested script pass 383 listed: `pulse.mjs`, the offline instrument panel /oversight reads (impact 2, ease 8: 1.6; below 3.0, but expand's window is shut). Its parsers are pinned in pulse-lib.test.mjs; `scripts/__tests__/pulse.test.mjs` pins the wiring by copying both scripts into temp git repos with dated commits: every row from the plan files and git with exit 0 (pending and blocked build plan rows, open rows of the latest audit pass only, needs-user-call rows, critique pending count, a Last pass header aged by its commit's time, pending candidates without the promoted ones and the oldest proposed date); a header naming an unknown commit falling back to its date and "never" printing no age; the weighted cloud budget (a phase commit 3, a churn commit 1, a commit with no Cloud-Run trailer 0), the "ticks skip until" time when the ceiling is met and the default ceiling of 12 with no workflow; and outside git with no plan files, every row "unreadable" and still exit 0. Every script under `scripts/` now has a test.

## Top 5 findings (scored)

### [x] [1.6] tests: scripts/pulse.mjs has no test
- category: tests
- impact: 2
- ease: 8
- next: node:test file in scripts/__tests__
- fixed: (this commit)

# Site audit — 2026-11-18 (pass 383, cloud tick)

Pass 382 shipped the /play Base panel "Training Ground" row (33b9641). No issues wait for triage, the critique gate is closed (pass 52 ran 7 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 19 commits and under 48 hours ago. Every pass 51 and 52 row has shipped. The six Pending critique rows left are all on /decisions and edit `[needs-user-call]` items, which only /oversight may change. A fresh probe finds no other finding at or above 3.0: every web module but the page shells (covered by e2e) has a colocated test, and only `scripts/pulse.mjs` has no test (impact 2, ease 8: 1.6). No actionable iterate work, so the tick handed to /expand (iterate failure mode 6, bold posture): expand pass 35 filed 1 candidate and re-evidenced 2.

## Top 5 findings (scored)

### [ ] [1.6] tests: scripts/pulse.mjs has no test
- category: tests
- impact: 2
- ease: 8
- next: node:test file in scripts/__tests__, when nothing else is due

# Site audit — 2026-11-18 (pass 382, cloud tick)

Pass 381 shipped the /play Prepare banner row (16bd799). No issues wait for triage, the critique gate is closed (pass 52 ran 6 commits ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 18 commits and under 48 hours ago. The four pending /decisions MED rows edit `[needs-user-call]` items, which only /oversight may change, so the /play Base panel "Training" row leads (impact 4, ease 6: 2.4, raised to 3.0 as the last cheap LOW in line). The Base panel now labels the track "Training Ground", like the home page and /config, and until a Training tier is bought shows `trainingClosedText` from config: "The Training Ground opens when you buy the Training I upgrade. Then, in rounds 2, 4, 6 and so on, you look at 2 new Skills plus your pool and keep 1 for free." The panel asks the engine's `openLevel` (now exported) whether the track is open. ruleText.test.ts and BasePanel.test.tsx pin the line and the label. Next in line: only the four /decisions rows, which wait for /oversight.

## Top 5 findings (scored)

### [x] [3.0] external-critique: /play Base panel says "Training", not "Training Ground", and never says what Training I opens (pass 52 LOW)
- category: external-critique
- impact: 4
- ease: 6
- next: label the track "Training Ground" and add a config-built line for Training I
- issue: #439
- fixed: (this commit)

# Site audit — 2026-11-18 (pass 381, cloud tick)

Pass 380 shipped the /config "structure" row (cf8efd5). No issues wait for triage, the critique gate is closed (pass 52 ran 5 commits ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 16 commits and under 48 hours ago. The four pending /decisions MED rows edit `[needs-user-call]` items, which only /oversight may change, so the /play "buy at the base" banner row leads (impact 3, ease 9: 2.7, raised to 3.0 as the oldest cheap LOW in line). The Prepare banner now reads "Play a card from your hand, or buy on the Base tile" when a buy is legal, matching the Base panel's "Buy a card while your figure is on the Base tile". nextStep.test.ts pins both forms of the line. Next in line: the /play Base panel "Training" row (LOW).

## Top 5 findings (scored)

### [x] [3.0] external-critique: /play Prepare banner says "buy at the base", the Base panel says "the Base tile" (pass 52 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: change the nextStep banner suffix to ", or buy on the Base tile"
- issue: #438
- fixed: (this commit)

### [ ] [2.4] external-critique: /play Base panel says "Training", not "Training Ground", and never says what Training I opens (pass 52 LOW)
- category: external-critique
- impact: 4
- ease: 6
- next: label the track "Training Ground" and add a config-built line for Training I

# Site audit — 2026-11-18 (pass 380, cloud tick)

Pass 379 shipped the Engage range row (1a9cc83). No issues wait for triage, the critique gate is closed (pass 52 ran 4 commits ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 16 commits and under 48 hours ago. The four pending /decisions MED rows edit `[needs-user-call]` items, which only /oversight may change, so the /config "structure" row leads (impact 3, ease 9: 2.7, raised to 3.0 as the oldest cheap LOW in line). The Combat model help now says "enemies hit Barricades, Towers and the base in the siege step", and the Player pull distance help says "turns from the nearest Barricade, Tower or base hex to the player", matching the home page. configMetaText.test.ts pins both and fails if any /config label or help says "structure". Next in line: the /play "buy at the base" banner row (LOW).

## Top 5 findings (scored)

### [x] [3.0] external-critique: /config help texts still say "structure" (pass 52 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: swap "structure" for the named defenses in the two /config help texts
- issue: #437
- fixed: (this commit)

### [ ] [2.7] external-critique: /play Prepare banner says "buy at the base", the Base panel says "the Base tile" (pass 52 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: change the nextStep banner suffix to ", or buy on the Base tile"

### [ ] [2.4] external-critique: /play Base panel says "Training", not "Training Ground", and never says what Training I opens (pass 52 LOW)
- category: external-critique
- impact: 4
- ease: 6
- next: label the track "Training Ground" and add a config-built line for Training I

# Site audit — 2026-11-18 (pass 379, cloud tick)

Pass 378 shipped the action die faces row (3b2fa56). No issues wait for triage, the critique gate is closed (pass 52 ran 3 commits ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 15 commits and under 48 hours ago. With the external-critique MED bias, the Engage range row leads (impact 6, ease 7: 4.2, x1.5 = 6.3): the engagement definition read "one fight with the enemies next to you", as if an enemy had to be adjacent, while the engine lets you Engage anywhere, only adjacent enemies roll, and Shot reaches 2 hexes. `combatText` (engage model) now reads "to start an engagement, even with no enemy near: roll your dice from where you stand, and each enemy next to you rolls its enemy dice (a grunt rolls 1, an elite 2). A Skill can hit any enemy within its range, not only the enemies next to you." It reads on /, the /play start panel Combat hint, the /config Combat model help and the playtest kit (`docs/playtests/PROTOCOL.md` regenerated with `pnpm sim -- kit`). ruleText.test.ts and the a11y e2e pin the new wording. Next in line: the /config "structure" row (LOW).

## Top 5 findings (scored)

### [x] [6.3] external-critique: / engagement definition hides that Engage works with no enemy near and Shot reaches 2 hexes (pass 52 MED)
- category: external-critique
- impact: 6
- ease: 7
- next: reword the engagement definition in combatText
- issue: #436
- fixed: (this commit)

### [ ] [3.0] external-critique: /config help texts still say "structure" (pass 52 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: swap "structure" for the named defenses in the two /config help texts

# Site audit — 2026-11-18 (pass 378, cloud tick)

Pass 377 shipped the rolls row (aa7f6ec). No issues wait for triage, the critique gate is closed (pass 52 ran 2 commits ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 15 commits and under 48 hours ago. With the external-critique MED bias, the action die faces row leads (impact 6, ease 8: 4.8, x1.5 = 7.2): the home "What you have" item named Sword, Bow, Wand and Shield only inside the Skill list, and no page before a run named Star or Blank. `startText` now adds a sentence built from `FaceSchema.options` after the Skill list: "An action die has 6 faces: Sword, Wand, Bow, Shield, Star (fits any Skill slot) and Blank (no effect)." It reads on / and wherever the /config start help uses startText. ruleText.test.ts pins the sentence. Next in line: the Engage range row (MED).

## Top 5 findings (scored)

### [x] [7.2] external-critique: / never names the action die faces; Star and Blank are never introduced (pass 52 MED)
- category: external-critique
- impact: 6
- ease: 8
- next: one content-built sentence in the home "What you have" list
- issue: #435
- fixed: (this commit)

### [ ] [6.3] external-critique: / engagement definition hides that Engage works with no enemy near and Shot reaches 2 hexes (pass 52 MED)
- category: external-critique
- impact: 6
- ease: 7
- next: reword the engagement definition in combatText

# Site audit — 2026-11-18 (pass 377, cloud tick)

Critique pass 52 (e0f3528) filed 6 rows: 3 MED and 3 LOW that do not wait for /oversight. No issues wait for triage, the critique gate is closed (pass 52 just ran), no build plan phase is pending (35 is blocked), and expand pass 34 ran 14 commits and under 48 hours ago. With the external-critique MED bias, the rolls row leads (impact 6, ease 8: 4.8, x1.5 = 7.2): the home Combat item and the /play start panel Combat hint stopped at "roll your dice" and never said you may keep dice and roll the rest. `combatText` (engage model) now places `rollsText(config)` after the roll sentence, so /, the /play start panel, the /config Combat model help and the playtest kit all read "In an engagement you roll all your dice, then keep the dice you want and roll the others again, up to 3 rolls in all. The enemy dice roll only once, and a card's Reroll does not count as a roll." The exchange text is unchanged. ruleText.test.ts pins the order; `docs/playtests/PROTOCOL.md` is regenerated with `pnpm sim -- kit`. Next in line: the action die faces row and the Engage range row (both MED).

## Top 5 findings (scored)

### [x] [7.2] external-critique: / and /play Combat text never says you may keep dice and roll the rest (pass 52 MED)
- category: external-critique
- impact: 6
- ease: 8
- next: rollsText(config) inside combatText's engage line
- issue: #434
- fixed: (this commit)

### [ ] [7.2] external-critique: / never names the action die faces; Star and Blank are never introduced (pass 52 MED)
- category: external-critique
- impact: 6
- ease: 8
- next: one content-built sentence in the home "What you have" list

### [ ] [6.3] external-critique: / engagement definition hides that Engage works with no enemy near and Shot reaches 2 hexes (pass 52 MED)
- category: external-critique
- impact: 6
- ease: 7
- next: reword the engagement definition in combatText

# Site audit — 2026-11-18 (pass 376, cloud tick)

Pass 375 pinned og-card (7965d95). No issues wait for triage, the critique gate is closed (pass 51 ran 10 commits and just under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 11 commits and about 24 hours ago. Every Pending row left in CRITIQUE.md edits a `[needs-user-call]` item, so it waits for /oversight. This pass takes the next untested script pass 375 listed: `touch-icon.mjs`, which renders the four committed home-screen icons in `apps/web/public` (impact 3, ease 8: 2.4; below 3.0, but expand's window is still shut). Like og-card it reads from the current directory and loads `@playwright/test` from `apps/web`, so `scripts/__tests__/touch-icon.test.mjs` builds temp repos with a fixture token, a stand-in favicon and a stub browser that logs each call and writes the page it was given: apple-touch-icon.png at 180, icon-192.png, icon-512.png and icon-maskable-512.png, each an opaque PNG on its own page that is closed, then the browser closed; the favicon embedded as a data URL and centred on the light background (no dark token); the die at 80% of the edge and 60% on the maskable icon; `PW_CHROMIUM` as the executable path; a missing light color-bg or favicon stopping before the browser starts; and the browser closing when the second screenshot fails, with only the first icon written. No test starts Chromium. Next in line: pulse, unless a window opens first.

## Top 5 findings (scored)

### [x] [2.4] tests: touch-icon, the home-screen icon renderer, has no test
- category: tests
- impact: 3
- ease: 8
- next: node:test file running the script in temp repos with a stub @playwright/test
- issue: #433
- fixed: (this commit)

# Site audit — 2026-11-17 (pass 375, cloud tick)

Pass 374 pinned new-skill (e457b29). No issues wait for triage, the critique gate is closed (pass 51 ran 9 commits and about 18 hours ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 10 commits and about 19 hours ago. Every Pending row left in CRITIQUE.md edits a `[needs-user-call]` item, so it waits for /oversight. This pass takes the next untested script pass 374 listed: `og-card.mjs`, which renders the committed link-preview image `apps/web/public/og-card.png` (impact 3, ease 7: 2.1; below 3.0, but expand's window is still shut). The script loads `@playwright/test` through `createRequire` from the current directory's `apps/web`, so `scripts/__tests__/og-card.test.mjs` builds temp repos with fixture tokens, stand-in font bytes and a stub `@playwright/test` whose browser logs each call and writes the page it was given: a 1200x630 page, a PNG at `apps/web/public/og-card.png` and the browser closed; the title, tagline and five light tokens (no dark one); a six-point pointy-top hex and three pips; both fonts embedded as base64 woff2 and no external resource; `PW_CHROMIUM` as the executable path; a missing light token or font file stopping before the browser starts; and the browser closing when the screenshot fails. No test starts Chromium. Next in line: touch-icon and pulse, unless a window opens first.

## Top 5 findings (scored)

### [x] [2.1] tests: og-card, the link-preview renderer, has no test
- category: tests
- impact: 3
- ease: 7
- next: node:test file running the script in temp repos with a stub @playwright/test
- issue: #432
- fixed: (this commit)

# Site audit — 2026-11-17 (pass 374, cloud tick)

Pass 373 pinned one-pagers (c0d18bd). No issues wait for triage, the critique gate is closed (pass 51 ran 8 commits and about 16 hours ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 9 commits and about 17 hours ago. Every Pending row left in CRITIQUE.md edits a `[needs-user-call]` item, so it waits for /oversight. This pass takes the next untested script pass 365 listed: `new-skill.mjs`, which writes `skills/<name>.md` and `.claude/commands/<name>.md` (impact 3, ease 8: 2.4; below 3.0, but expand's window is still shut). The script writes next to its own folder, not the current directory, so `scripts/__tests__/new-skill.test.mjs` copies it into a temp repo and runs the copy: the two files with the verb, the purpose and the seven sections; an unquoted purpose joined from the words after the name; `--template` sending both to `templates/` wherever the flag sits; usage on a missing name or purpose; lower-kebab-case names only; and the refusal to overwrite either file, writing neither. Next in line: og-card, touch-icon and pulse, unless a window opens first.

## Top 5 findings (scored)

### [x] [2.4] tests: new-skill, the skill scaffolder, has no test
- category: tests
- impact: 3
- ease: 8
- next: node:test file running a copy of the script in temp repos
- issue: #431
- fixed: (this commit)

# Site audit — 2026-11-17 (pass 373, cloud tick)

Pass 372 named the elite spawn node on the /credits Ogre line (730db51). No issues wait for triage, the critique gate is closed (pass 51 ran 7 commits and about 15 hours ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 8 commits and about 16 hours ago. Every Pending row left in CRITIQUE.md edits a `[needs-user-call]` item, so it waits for /oversight. This pass returns to the untested scripts pass 365 listed: `one-pagers.mjs`, which checks the 15 one-page design sheets for banned words, page count, a labelled vector diagram per sheet, page furniture and external resources (impact 3, ease 7: 2.1; below 3.0, but expand's window is still shut). `scripts/__tests__/one-pagers.test.mjs` builds temp repos of sheets and runs the script on each: `check` on 15 clean sheets (no build, no merged PDF), a missing page with non-matching file names ignored, a banned word in visible text but not in comments, styles or SVG, the padded "app " and "bot " against "apple" and "bottle", unlabelled, small and commented-out diagrams and one only in the defs block; `lint` on a clean landscape sheet (word count, not rendered yet), missing furniture, and banned words with an external stylesheet and no diagram; `text` writing every page; an unknown command (exit 2); and `merge` stopping before pypdf when a page is unrendered. No test reaches Chromium, pypdf or poppler. Next in line: the remaining untested scripts (og-card, touch-icon, new-skill, pulse), unless a window opens first.

## Top 5 findings (scored)

### [x] [2.1] tests: one-pagers, the design sheet checker, has no test
- category: tests
- impact: 3
- ease: 7
- next: node:test file running check, lint, text and merge in temp repos
- issue: #430
- fixed: (this commit)

# Site audit — 2026-11-17 (pass 372, cloud tick)

Pass 371 named Exchanges in the /play Combat hint (10642a5). No issues wait for triage, the critique gate is closed (pass 51 ran 6 commits ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 7 commits ago. The elite spawn node credit is the last pass 51 row that does not wait for /oversight (impact 3, ease 9: 2.7). The ASSETS.md row for `elite.svg` is now named "Elite and Elite spawn node", so /credits reads "Elite and Elite spawn node: Ogre icon by Delapouite", matching the /tiles legend and /play map that draw the node with that icon. A distinct node icon stays an art-direction call for /oversight. CreditsPage.test.tsx pins the new line. The remaining Pending critique rows all edit `[needs-user-call]` items and wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] external-critique: /credits elite spawn node shares the Elite ogre icon but is not named (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "Elite and Elite spawn node" as the ASSETS.md asset name
- issue: #429
- fixed: (this commit)

# Site audit — 2026-11-17 (pass 371, cloud tick)

Pass 370 named the Enemies targets on / (bfba728). No issues wait for triage, the critique gate is closed (pass 51 ran 5 commits ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 6 commits ago. The 2 LOW pass 51 rows that do not wait for /oversight score alike (impact 3, ease 9: 2.7); the /play Exchanges row is first in the queue. The /play start panel's Exchanges hint now opens with its name like the Engagements one: "Exchanges: the older Combat, kept for playtests." The /config help says "the older Combat", not "the earlier Combat", so /, /play and /config use one wording. StartPanel.test.tsx and configMetaText.test.ts pin the new sentences. Next in line: the elite spawn node credit.

## Top 5 findings (scored)

### [x] [2.7] external-critique: /play Exchanges hint has no name lead (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "Exchanges: the older Combat..." in StartPanel, "older" in config.meta.json
- issue: #428
- fixed: (this commit)

### [ ] [2.7] external-critique: /credits elite spawn node shares the Elite ogre icon but is not named (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "Elite and Elite spawn node: Ogre icon..." in the credits line

# Site audit — 2026-11-17 (pass 370, cloud tick)

Pass 369 put the / Skills line in the second person (be084fc). No issues wait for triage, the critique gate is closed (pass 51 ran 4 commits ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 5 commits ago. The 3 LOW pass 51 rows that do not wait for /oversight score alike (impact 3, ease 9: 2.7); the Enemies row is first in the queue. `targetText` now names the targets instead of "the nearest structure", a word no page defines: "Enemies head for the nearest Barricade, Tower or base hex and turn to a player only when the player is at least 2 hexes nearer." (no comma before "and", as the home page serial comma test asks), and with a pull distance of 0 "the nearest Barricade, Tower, base hex or player". The playtest protocol is regenerated with `pnpm sim kit`; ruleText.test.ts and HomePage.test.tsx pin the new sentences. Next in line: the /play Exchanges lead and the elite spawn node credit.

## Top 5 findings (scored)

### [x] [2.7] external-critique: / Enemies line says "the nearest structure" (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: name Barricade, Tower or base hex in targetText
- issue: #427
- fixed: (this commit)

### [ ] [2.7] external-critique: /play Exchanges hint has no name lead (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "Exchanges (older rule): the older Combat..." in StartPanel and config.meta.json

### [ ] [2.7] external-critique: /credits elite spawn node shares the Elite ogre icon but is not named (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "Elite and Elite spawn node: Ogre icon..." in the credits line

# Site audit — 2026-11-17 (pass 369, cloud tick)

Pass 368 capitalised the / Prepare step (d33e247). No issues wait for triage, the critique gate is closed (pass 51 ran 3 commits ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 4 commits ago. The 4 LOW pass 51 rows that do not wait for /oversight score alike (impact 3, ease 9-10: 2.7-3.0); the Skills line is first in the queue and cheapest. `trainingText` now speaks to the reader like `draftPoolText` after it: "you look at 2 new Skills plus your pool and keep 1 for free. The Skills you do not keep go to your pool." The /config help in config.meta.json, which describes each player, stays as it is; ruleText.test.ts pins the new sentences. Next in line: the Enemies "structure" word, the /play Exchanges lead and the elite spawn node credit.

## Top 5 findings (scored)

### [x] [3.0] external-critique: / Skills line switches from "each player" to "you" (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 10
- next: second person in trainingText
- issue: #426
- fixed: (this commit)

### [ ] [2.7] external-critique: / Enemies line says "the nearest structure" (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: name Barricade, Tower or base hex in targetText

### [ ] [2.7] external-critique: /play Exchanges hint has no name lead (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "Exchanges (older rule): the older Combat..." in StartPanel and config.meta.json

# Site audit — 2026-11-17 (pass 368, cloud tick)

Pass 367 gave the run file one name (11dbc55). No issues wait for triage, the critique gate is closed (pass 51 ran 2 commits ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 3 commits ago. The 5 LOW pass 51 rows score alike (impact 3, ease 10: 3.0); the Prepare row is first in the queue and cheapest. The Prepare step on / now opens "Play the top halves of your cards", capitalised after its label like Combat, Materials, The map, Shop and Skills; HomePage.test.tsx pins the new sentence. Next in line: the Skills line person switch, the Enemies "structure" word, the /play Exchanges lead and the elite spawn node credit.

## Top 5 findings (scored)

### [x] [3.0] external-critique: / Prepare step starts lower case after its label (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 10
- next: capitalise "Play" in HomePage.tsx
- issue: #425
- fixed: (this commit)

### [ ] [3.0] external-critique: / Skills line switches from "each player" to "you" (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 10
- next: second person in trainingText

### [ ] [3.0] external-critique: / Enemies line says "the nearest structure" (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: name Barricade, Tower or base hex in targetText

# Site audit — 2026-11-17 (pass 367, cloud tick)

Pass 366 pinned notify (b8f04d0); expand pass 34 and critique pass 51 followed. No issues wait for triage, the critique gate is closed (pass 51 ran 1 commit ago), no build plan phase is pending (35 is blocked), and expand pass 34 ran 2 commits ago. Critique pass 51 filed a MED row that does not wait for /oversight: /play calls the run file three things ("Save run (file)" in the footer, "Download run (JSON)" on the summary, "Load a run file" on the start panel), never says where a run file comes from, and a wrong file gets a version number or a raw parse message (impact 6, ease 7: 4.2, x1.5 for the external-critique MED bias: 6.3). The footer and summary buttons now both read "Save run file", the start panel says "Use Save run file during a run, or on its summary, to make one.", and a wrong version, broken JSON or an illegal action all give "This file is not a run file from this game." (`NOT_A_RUN_FILE`, pinned in exportRun.test.ts; the earlier-version and config messages stay). The playtest protocol and runs README use the new name, and the e2e clicks the one on the summary. The gate also caught a flake from pass 365: the GitHub Actions "cancelled" case in deploy-check.test.mjs stubbed the first repo's HEAD but ran in a second repo, so it passed only when both were committed in the same second and otherwise polled until timeout; it now stubs the second repo's own HEAD. Next in line: the 5 LOW pass 51 voice and comprehension rows.

## Top 5 findings (scored)

### [x] [6.3] external-critique: /play gives the run file three names and no hint on how to make one
- category: external-critique
- impact: 6
- ease: 7
- next: one button name, a start panel hint, one plain load error
- issue: #424
- fixed: (this commit)

### [ ] [3.0] external-critique: / Prepare step starts lower case after its label (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 10
- next: capitalise "Play" in HomePage.tsx

### [ ] [3.0] external-critique: / Skills line switches from "each player" to "you" (pass 51 LOW)
- category: external-critique
- impact: 3
- ease: 10
- next: second person in trainingText

# Site audit — 2026-11-16 (pass 366, cloud tick)

Pass 365 pinned deploy-check (c5fe205). No issues wait for triage, the critique gate is closed (pass 50 ran 10 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 33 ran 19 commits and about 37 hours ago (its window opens at 20 commits or 48 hours). Every Pending row left in CRITIQUE.md edits a `[needs-user-call]` item, so it waits for /oversight. This pass takes the next untested script: `notify.mjs`, the pager standing rule 8 calls before any skill stops, whose one promise is to exit 0 whatever happens (impact 3, ease 9: 2.7; below 3.0, but expand's window is still shut). `scripts/__tests__/notify.test.mjs` spawns the script in an empty temp folder outside git (so load-env finds no .env) with the channel vars scrubbed and a fetch stub preloaded: no channel (prints the line, no request), the default title, ntfy (encoded topic URL, POST, Title and Priority headers, plain body), an unknown priority and a valueless flag falling back to default, the webhook JSON payload with an ISO timestamp, both channels with one answering (sent), and both failing, one by status and one by network error (stderr note, still exit 0). Next in line: the remaining untested scripts (og-card, one-pagers, touch-icon, new-skill, pulse), unless expand's window opens first.

## Top 5 findings (scored)

### [x] [2.7] tests: notify, the rule 8 pager, has no test
- category: tests
- impact: 3
- ease: 9
- next: node:test file spawning the script with a stubbed fetch
- issue: #423
- fixed: (this commit)

# Site audit — 2026-11-16 (pass 365, cloud tick)

Pass 364 pinned check-design (ccdf0b2). No issues wait for triage, the critique gate is closed (pass 50 ran 9 commits and under 24 hours ago), no build plan phase is pending (35 is blocked), and expand pass 33 ran 18 commits and about 32 hours ago (its window opens at 20 commits or 48 hours). Every Pending row left in CRITIQUE.md edits a `[needs-user-call]` item, so it waits for /oversight. This pass takes the next untested build script: `deploy-check.mjs`, the deploy gate every shipping skill runs after a push (impact 3, ease 7: 2.1; below 3.0, but expand's window is still shut). `scripts/__tests__/deploy-check.test.mjs` builds a 2-commit temp git repo, preloads a `fetch` stub with `node --import`, and runs the script there, scrubbing the runner's own tokens: provider none (exit 0, no request), an unknown provider (exit 3), Cloudflare Pages with no token or no account (exit 3, no request), the HEAD deploy succeeding with the CLOUDFLARE_* spellings (exit 0, URL, request path and Bearer header) and failing beside an older green one (exit 1, stage, admin URL), GitHub Actions matching only the named workflow (success 0, cancelled 1), and Netlify with a rejected token (exit 3) and a ready deploy listing the commit since the last one. Every stubbed answer is terminal on the first poll, so no test waits on the 5 s interval. Next in line: the remaining untested scripts (notify, og-card, one-pagers, touch-icon, new-skill, pulse), unless expand's window opens first.

## Top 5 findings (scored)

### [x] [2.1] tests: deploy-check, the post-push deploy gate, has no test
- category: tests
- impact: 3
- ease: 7
- next: node:test file running the script in a temp git repo with a stubbed fetch
- issue: #422
- fixed: (this commit)

# Site audit — 2026-11-16 (pass 364, cloud tick)

Pass 363 pinned check-assets (c9ae397). No issues wait for triage, the critique gate is closed (pass 50 ran 8 commits and about 16 hours ago), no build plan phase is pending (35 is blocked), and expand pass 33 ran 17 commits and about 31 hours ago (its window opens at 20 commits or 48 hours). Every Pending row left in CRITIQUE.md edits a `[needs-user-call]` item, so it waits for /oversight. This pass takes the module pass 363 named next: `check-design.mjs`, which runs in the lint leg and alone checks token contrast in both themes, tokens.css against design/tokens.json, terrain colour distance and the assets design SVGs reference (impact 3, ease 8: 2.4; below 3.0, but expand's window is still shut). `scripts/__tests__/check-design.test.mjs` builds temp repos and runs the script on each: a consistent set (a `#` reference ignored), no tokens.json (skipped), a pair under its contrast minimum, a check naming an unknown token, 2 terrains under delta E 20, tokens.css with a missing and a different value (case ignored), no tokens.css, and a design SVG with an external, a missing and an unregistered reference. Next in line: the remaining untested build scripts, unless expand's window opens first.

## Top 5 findings (scored)

### [x] [2.4] tests: check-design, the token contrast and sync gate in lint, has no test
- category: tests
- impact: 3
- ease: 8
- next: node:test file running the script against temp design/tokens.json and tokens.css
- issue: #421
- fixed: (this commit)

# Site audit — 2026-11-16 (pass 363, cloud tick)

Pass 362 linked the issue tracker from /debug (d807a9f). No issues wait for triage, the critique gate is closed (pass 50 ran 6 commits ago, under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 33 ran 16 commits and about 30 hours ago (its window opens at 20 commits or 48 hours). Every Pending row left in CRITIQUE.md edits a `[needs-user-call]` item, so it waits for /oversight. A fresh sweep for untested modules finds every web source file covered (TileSheet by TileView.test.tsx, PlayPage by e2e), but of the scripts that gate the build only load-env, loop-issue and pulse-lib have tests. `check-assets.mjs` runs in the lint leg and alone keeps ASSETS.md honest, NC/ND licences included (impact 3, ease 9: 2.7; below 3.0, but expand's window is still shut). `scripts/__tests__/check-assets.test.mjs` builds temp repos and runs the script on each: a consistent register (README exempt, Project-owned with no URL, a candidate row with no file), an unregistered file, an "in use" row with no file, a missing license URL, NC, ND and "non-commercial" licences against a rejected one, and a missing ASSETS.md. Next in line: the same pin for `check-design.mjs`, unless expand's window opens first.

## Top 5 findings (scored)

### [x] [2.7] tests: check-assets, the ASSETS.md gate in lint, has no test
- category: tests
- impact: 3
- ease: 9
- next: node:test file running the script against temp repos
- issue: #420
- fixed: (this commit)

### [ ] [2.4] tests: check-design, the token contrast and sync gate in lint, has no test
- category: tests
- impact: 3
- ease: 8
- next: node:test file running the script against temp design/tokens.json and tokens.css

# Site audit — 2026-11-16 (pass 362, cloud tick)

Pass 361 opened the / "What you have" line with "You start with" (18d2dfa). No issues wait for triage, the critique gate is closed (pass 50 ran 6 commits ago, under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 33 ran 15 commits and under 48 hours ago. The last pass 50 row that does not wait on /oversight is the /debug bug-report link (impact 3, ease 7: 2.1; below 3.0, but expand ran 15 commits ago, so handing to it would repeat that pass). The issues URL moves from CreditsPage to `issuesUrl` beside `rulesUrl` in `decisions/Inline.tsx`, and the /debug intro now ends "...to paste into a bug report: open an issue (on GitHub)." with the link. A DebugPage unit test and the /debug e2e intro check follow. The Pending rows left in CRITIQUE.md all edit `[needs-user-call]` items, so they wait for /oversight; the next tick with nothing else due hands to /expand once its window opens.

## Top 5 findings (scored)

### [x] [2.1] external-critique: /debug says to paste a replay into a bug report but not where
- category: external-critique
- impact: 3
- ease: 7
- next: link the issues URL /credits uses from the Engine console intro
- issue: #419
- fixed: (this commit)

# Site audit — 2026-11-16 (pass 361, cloud tick)

Pass 360 capitalised Countryside and Core on /config (89d3094). No issues wait for triage, the critique gate is closed (pass 50 ran 5 commits ago, under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 33 ran 14 commits and under 48 hours ago. The two LOW pass 50 rows that do not wait on /oversight are next; the / "What you have" person shift leads (impact 3, ease 8: 2.4; below 3.0, but expand ran 14 commits ago, so handing to it would repeat that pass). startText now opens "You start with ...", matching "Your deck holds ..." and the "your dice" in the same sentence. The ruleText and HomePage tests follow. Next in line: the /debug bug-report link.

## Top 5 findings (scored)

### [x] [2.4] external-critique: / "What you have" opening moves from "each player" to "your"
- category: external-critique
- impact: 3
- ease: 8
- next: "You start with ..." in startText
- issue: #418
- fixed: (this commit)

### [ ] [2.1] external-critique: /debug says to paste a replay into a bug report but not where
- category: external-critique
- impact: 3
- ease: 7
- next: link the issues URL /credits uses from the Engine console intro

# Site audit — 2026-11-16 (pass 360, cloud tick)

Pass 359 renamed the Notoriety elite field (8cacbd2). No issues wait for triage, the critique gate is closed (pass 50 ran 4 commits ago, under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 33 ran 13 commits and under 48 hours ago. The three LOW pass 50 rows that do not wait on /oversight are next; the /config Map tiles line leads (impact 3, ease 9: 2.7; below 3.0, but expand ran 13 commits ago, so handing to it would repeat that pass). The field labels and /tiles headings say Countryside and Core, so tileDeckText now does too, and since `saveConfig` refuses any count `configReferenceProblems` flags, the line ends "These numbers must match the tile set on the Tile sheet, or the config cannot be saved." The ruleText test follows. Next in line: the / "What you have" person shift, then the /debug bug-report link.

## Top 5 findings (scored)

### [x] [2.7] external-critique: /config Map tiles line writes countryside and core in lower case
- category: external-critique
- impact: 3
- ease: 9
- next: capitalise in tileDeckText; say what a mismatch does
- issue: #417
- fixed: (this commit)

### [ ] [2.4] external-critique: / "What you have" opening moves from "each player" to "your"
- category: external-critique
- impact: 3
- ease: 8
- next: "You start with ..." in startText

# Site audit — 2026-11-16 (pass 359, cloud tick)

Pass 358 defined an engagement on / (20a66fd). No issues wait for triage, the critique gate is closed (pass 50 ran 2 commits ago, under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 33 ran 12 commits and under 48 hours ago. The four LOW pass 50 rows are next; the /config "Elite every rungs" label leads (impact 3, ease 10: 3.0). `notorietyDay` brings 1 elite each time the rung count crosses a multiple of `eliteEveryRungs`, so the field is now "Rungs per nearest-base elite", matching its neighbour "Rungs per extra enemy", and the help reads "Each time Notoriety climbs this many rungs, 1 elite comes at the spawn node nearest the base." (the suggested "After this many rungs" would read as a one-off). Next in line: the Map tiles line casing, the / "What you have" person shift, and the /debug bug-report link.

## Top 5 findings (scored)

### [x] [3.0] external-critique: /config "Elite every rungs" label drops its number word
- category: external-critique
- impact: 3
- ease: 10
- next: relabel in `config.meta.json`
- issue: #416
- fixed: (this commit)

### [ ] [2.7] external-critique: /config Map tiles line writes countryside and core in lower case
- category: external-critique
- impact: 3
- ease: 9
- next: capitalise in tileDeckText; say what a mismatch does

# Site audit — 2026-11-16 (pass 358, cloud tick)

Pass 357 matched the Figures per hex line to the Knockout line (f012754). No issues wait for triage, the critique gate is closed (pass 50 ran 2 commits ago), no build plan phase is pending (35 is blocked), and expand pass 33 ran 11 commits and under 48 hours ago. Under the external-critique MED bias the / Combat step's missing definition of an engagement leads (impact 6, ease 7: 4.2, x1.5 = 6.3). Spec v2 7.8 makes each Engage option one engagement with the enemies next to you, and `engagementMoves` ends it when no die can go on a Skill, so combatText now opens "Play a card's Engage option (on Move and Gather) to start an engagement, one fight with the enemies next to you: roll your dice...", and enemyHitText says "no dice are left to place". The ruleText, HomePage, engageLabels and a11y e2e checks follow. Next in line: the four LOW pass 50 rows, led by the /config "Elite every rungs" label.

## Top 5 findings (scored)

### [x] [6.3] external-critique: / never says what an engagement is
- category: external-critique
- impact: 6
- ease: 7
- next: open the Combat step with a defining sentence; "no dice are left to place"
- issue: #415
- fixed: (this commit)

### [ ] [3.0] external-critique: /config "Elite every rungs" label drops its number word
- category: external-critique
- impact: 3
- ease: 10
- next: relabel in `config.meta.json`

# Site audit — 2026-11-16 (pass 357, cloud tick)

Pass 356 pinned the bot goal helpers (1eaf2d7); critique pass 50 then filed 6 rows (3085d8a). No issues wait for triage, the critique gate is closed (pass 50 just ran), no build plan phase is pending (35 is blocked), and expand pass 33 ran 10 commits and under 48 hours ago. Pass 50's rows are the first in a while that do not wait on /oversight. Under the external-critique MED bias the two MED rows lead: the /config Figures per hex line says a player with no free base hex stays out "until the next round start" while the Knockout line says "1 more round" (impact 5, ease 9: 4.5, x1.5 = 6.8), and the / Combat step never defines an engagement (impact 6, ease 7: 4.2, x1.5 = 6.3). `returnKnockedOut` keeps such a player out until the round start after the next one, so "1 more round" is right; figuresPerHexText now ends with the Knockout line's words, and its two ruleText tests follow. Next in line: the "engagement" definition on /, then the four LOW pass 50 rows.

## Top 5 findings (scored)

### [x] [6.8] external-critique: the Figures per hex and Knockout lines give two accounts of a full base
- category: external-critique
- impact: 5
- ease: 9
- next: end figuresPerHexText with "stays out 1 more round."
- issue: #414
- fixed: (this commit)

### [ ] [6.3] external-critique: / never says what an engagement is
- category: external-critique
- impact: 6
- ease: 7
- next: open the Combat step with a defining sentence; "no dice are left to place"

### [ ] [3.0] external-critique: /config "Elite every rungs" label drops its number word
- category: external-critique
- impact: 3
- ease: 10
- next: relabel in `config.meta.json`

# Site audit — 2026-11-15 (pass 356, cloud tick)

Pass 355 pinned /debug's seed checks and Copy replay (fcd7999). No issues wait for triage. The critique gate is closed (pass 49 ran 10 commits ago, under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 33 ran 8 commits ago. Every Pending critique row edits a `[needs-user-call]` /decisions item, which waits on /oversight. The web modules no test names are covered elsewhere (TileSheet by `TileView.test.tsx`, PlayPage and the shell by e2e), so this audit looked at the bot: `packages/bot/src/goals.ts`, which decides where the autoplay bot heads, had no test of its own. `goal`, `guardPost` and `threat` are reached through the policy and defender tests, but `cheapestUpgrade`'s Build level gate and its `buildLevels: "any"` branch, `buildLevel` with no Build card, `cheapestDefense` with no defenses, `edgeHex` with an empty tile deck, `onBaseTile`, `me`, the turtle goal and `atGoal` had no check. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 8 commits ago, so handing to it would repeat that pass. A new `goals.test.ts` pins those helpers. Next in line: the pending critique rows wait on /oversight; the critique window opens at 00:49 UTC on 2026-11-16 or 2 commits from now.

## Top 5 findings (scored)

### [x] [2.4] tests: the bot goal helpers in goals.ts have no test of their own
- category: tests
- impact: 3
- ease: 8
- next: add `packages/bot/src/goals.test.ts`
- issue: #413
- fixed: (this commit)

# Site audit — 2026-11-15 (pass 355, cloud tick)

Pass 354 pinned useClient (6724dfa). No issues wait for triage. The critique gate is closed (pass 49 ran 9 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 33 ran 7 commits ago. Every Pending critique row edits a `[needs-user-call]` /decisions item, which waits on /oversight. A fresh audit for web modules no test names found `DebugPage.tsx`, `TileSheet.tsx`, `PlayPage.tsx`, `App.tsx` and `main.tsx`. TileSheet is covered by `TileView.test.tsx`, PlayPage and the shell by e2e. /debug's e2e covers the action loop, a new seed, Autoplay and a successful copy, but not the Seed field's blank and invalid states or the "Copy failed" path. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 7 commits ago, so handing to it would repeat that pass. A new `DebugPage.test.tsx` pins the quiet hint for a blank seed, the alert and aria-invalid for text, New run disabled for both, a new run resetting the count to 0 and clearing the status, "1 action" after one step, and both Copy replay outcomes (the JSON copied, and "Copy failed" until the next step). Next in line: the pending critique rows wait on /oversight; the next tick critiques or expands when a window opens.

## Top 5 findings (scored)

### [x] [2.4] tests: /debug's seed checks and Copy failed have no test
- category: tests
- impact: 3
- ease: 8
- next: add `apps/web/src/debug/DebugPage.test.tsx`
- issue: #412
- fixed: (this commit)

# Site audit — 2026-11-15 (pass 354, cloud tick)

Pass 353 pinned GameIcon (0045bf6). No issues wait for triage. The critique gate is closed (pass 49 ran 8 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 33 ran 6 commits ago. Every Pending critique row edits a `[needs-user-call]` /decisions item, which waits on /oversight. This pass takes the module pass 353 named next: `useClient.ts`, which decides when /config, /decisions and the not-found page read this browser's storage, had no test. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 6 commits ago, so handing to it would repeat that pass. A new `useClient.test.tsx` pins false on the build render, true on a page rendered fresh, and false then true across hydration with no recoverable error. Next in line: the pending critique rows wait on /oversight; the next tick critiques or expands when a window opens.

## Top 5 findings (scored)

### [x] [2.4] tests: useClient's build, hydration and fresh-render values have no test
- category: tests
- impact: 3
- ease: 8
- next: add `apps/web/src/useClient.test.tsx`
- issue: #411
- fixed: (this commit)

# Site audit — 2026-11-15 (pass 353, cloud tick)

Pass 352 reworded the /credits link intros (415870a). No issues wait for triage. The critique gate is closed (pass 49 ran 7 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 33 ran 5 commits ago. Every Pending critique row edits a `[needs-user-call]` /decisions item, which waits on /oversight. A fresh audit for web modules no test names found `icons/GameIcon.tsx`, the inline icon on /play, /tiles and the panels, and `useClient.ts`. GameIcon is the larger one: its decorative contract (hidden from screen readers, out of the tab order) and its empty fallback for a missing icon had no check. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 5 commits ago, so handing to it would repeat that pass. A new `GameIcon.test.tsx` pins the 512 viewBox, the 1.1em default size, the size and class props, the icon's shapes, aria-hidden and focusable, and the empty drawing for an unknown name. Next in line: `useClient.ts` (false on the build render, true after); the pending critique rows wait on /oversight.

## Top 5 findings (scored)

### [x] [2.4] tests: GameIcon's decorative attributes and missing-icon fallback have no check
- category: tests
- impact: 3
- ease: 8
- next: add `apps/web/src/icons/GameIcon.test.tsx`
- fixed: (this commit)

# Site audit — 2026-11-15 (pass 352, cloud tick)

Pass 351 gave the /debug Build line a unit (53b44f1). No issues wait for triage. The critique gate is closed (pass 49 ran 6 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 33 ran 4 commits ago. This pass takes the last LOW pass-49 row: the /credits icon and texture intros said "Each name links to its source", but each line names the asset, the work and the artist, and only the work title links. Scored 2.4 (external-critique LOW: impact 3, ease 8); below 3.0, but expand ran 4 commits ago, so handing to it would repeat that pass. Fix: both intros now read "Each title links to its source."; `CreditsPage.test.tsx` pins the new wording. Next in line: the remaining Pending rows edit `[needs-user-call]` /decisions items, which wait on /oversight; with the pass-49 rows drained, the next tick should find the critique or expand window opening, or hand to expand.

## Top 5 findings (scored)

### [x] [2.4] /credits: "Each name links to its source", but only the work title links
- category: external-critique
- impact: 3
- ease: 8
- next: write "Each title links to its source." in `CreditsPage.tsx`
- issue: #410
- fixed: (this commit)

# Site audit — 2026-11-15 (pass 351, cloud tick)

Pass 350 gave the Enemies line on / its spawn counts (fb417a3). No issues wait for triage. The critique gate is closed (pass 49 ran 5 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 33 ran 3 commits ago. This pass takes a pass-49 LOW row: the /debug State panel's In progress row printed "Build: 2 left, cost -0", with no unit and a cost cut of 0, while /play says "2 builds left". Scored 2.4 (external-critique LOW: impact 3, ease 8); below 3.0, but expand ran 3 commits ago, so handing to it would repeat that pass. Fix: the row reads "Build: 2 builds left" ("1 build left" for one) and adds ", each costs N materials less" only when the card cuts the cost; `StateView.test.tsx` pins both. Next in line: the /credits link line, the last LOW pass-49 row; the other Pending rows edit `[needs-user-call]` /decisions items, which wait on /oversight.

## Top 5 findings (scored)

### [x] [2.4] /debug: the In progress row prints "Build: 2 left, cost -0"
- category: external-critique
- impact: 3
- ease: 8
- next: give the Build line a unit and drop a cost cut of 0 in `StateView.tsx`
- issue: #409
- fixed: (this commit)

# Site audit — 2026-11-15 (pass 350, cloud tick)

Pass 349 said "on the Base tile" in the Shop timing setting (3151eae). No issues wait for triage. The critique gate is closed (pass 49 ran 4 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 33 ran 2 commits ago. This pass takes a pass-49 LOW row: the Enemies line on / said "Each new tile's spawn nodes get enemies at each Combat" with no count and no elite spawn nodes, while the /tiles legend gives 1 grunt and 1 elite. Scored 2.4 (external-critique LOW: impact 3, ease 8); below 3.0, but expand ran 2 commits ago, so handing to it would repeat that pass. Fix: `spawnText` now builds "A spawn node gets 1 grunt at each Combat; an elite spawn node gets 1 elite at each Combat." from the same helper the /tiles legend uses, so the seat scaling, ramp, new tile delay and range options show on / and on every spawn option on /config. The playtest protocol is regenerated. Next in line: the 2 remaining LOW pass-49 rows (the /debug Build line, the /credits link line).

## Top 5 findings (scored)

### [x] [2.4] /: the Enemies line gives no spawn counts and no elite spawn nodes, /tiles gives both
- category: external-critique
- impact: 3
- ease: 8
- next: build `spawnText` from the /tiles legend's spawn helper
- issue: #408
- fixed: (this commit)

# Site audit — 2026-11-15 (pass 349, cloud tick)

Pass 348 said guard is lost when the engagement ends (0432013), and expand pass 33 filed 1 candidate (a1d2f91). No issues wait for triage. The critique gate is closed (pass 49 ran 3 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 33 ran 1 commit ago. This pass takes a pass-49 LOW row: the /config Shop timing help and its default option said "on the base", while / says "on the Base tile"; "the base" is also the structure enemies attack. Scored 2.4 (external-critique LOW: impact 3, ease 8); below 3.0, but expand ran 1 commit ago, so handing to it would repeat that pass. Fix: `config.meta.json` now reads "When a player on the Base tile may buy cards." and "At any time on the Base tile (default)". Next in line: the 3 remaining LOW pass-49 rows (spawn counts on /, the /debug Build line, the /credits link line).

## Top 5 findings (scored)

### [x] [2.4] /config: the Shop timing setting says "on the base", / says "on the Base tile"
- category: external-critique
- impact: 3
- ease: 8
- next: write "on the Base tile" in the Shop timing help and default option in `config.meta.json`
- issue: #407
- fixed: (this commit)

# Site audit — 2026-11-15 (pass 348, cloud tick)

Pass 347 pinned the 3D dice tray's WebGL fallback (ba1eb40); critique pass 49 then filed 5 findings (dbaa0cf). No issues wait for triage. The critique gate is closed (pass 49 ran at the last commit), no build plan phase is pending (35 is blocked), and expand pass 32 ran 19 commits ago, about 45 hours, under its 20-commit / 48-hour window. The top finding is pass 49's MED row: the start line on / explained guard by repeating the Guard Skill's name, and no page said guard is lost when the engagement ends (the engine sets it to 0 at the end of each engagement, and after the enemy attack in Exchanges). Scored 7.2 (external-critique MED: impact 6, ease 8, times 1.5 for the MED bias). The start line now says the Guard Skill gives you guard, points that take enemy damage before your health and are lost when the engagement ends (Exchanges: at the end of each exchange, after the enemy attack). The Engage Combat line on / and /config adds "Any guard you have left is lost when the engagement ends." The /play engagement prompt keeps its old text: the longer line made the 1280x800 engagement screen scroll. The playtest protocol is regenerated. Next in line: the 4 LOW pass 49 rows.

## Top 5 findings (scored)

### [x] [7.2] / and /config: guard is explained by its own name and nothing says it is lost when the engagement ends
- category: external-critique
- impact: 6
- ease: 8
- next: rewrite the guard sentence in `startText` and add the guard-lost line to `combatText`
- issue: #406
- fixed: (this commit)

# Site audit — 2026-11-15 (pass 347, cloud tick)

Pass 346 pinned the /play log lines (b9f71db). No issues wait for triage. The critique gate is closed (pass 48 ran 10 commits ago, under 24 hours), no build plan phase is pending (35 is blocked), and expand pass 32 ran 17 commits ago, under its 20-commit / 48-hour window. Every Pending critique row edits a `[needs-user-call]` /decisions item, which only /oversight edits. A fresh audit for modules no test imports found that the web app's components are all covered except the page shells (covered by e2e) and `dice3d/Dice3D.tsx`, the optional 3D dice tray on /play. Its only check was one e2e line that accepts either the canvas or the no-WebGL note. Engine modules with no direct test (`supplies.ts`) are pinned through `createGame` and the draft tests in RULES-COVERAGE. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 17 commits ago, so handing to it would repeat that pass. A new `Dice3D.test.tsx` pins the no-WebGL note with no canvas, the single WebGL check across rerenders, and the one canvas hidden from screen readers when WebGL is there. Next in line: the pending critique rows wait on /oversight; the next tick critiques when its gate opens.

## Top 5 findings (scored)

### [x] [2.4] /play: the 3D dice tray's WebGL fallback and canvas are untested
- category: tests
- impact: 3
- ease: 8
- next: colocated `Dice3D.test.tsx`
- issue: #405
- fixed: (this commit)

# Site audit — 2026-11-14 (pass 346, cloud tick)

Pass 345 pinned the /play run reducer (bd4f0e9). No issues wait for triage. The critique gate is closed (pass 48 ran 9 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 32 ran 16 commits ago, under its 20-commit / 48-hour window. Every Pending critique row edits a `[needs-user-call]` /decisions item, which only /oversight edits. A fresh audit of web modules without a colocated test found `play/describeEvent.ts`, which writes every /play log line: the topic log tests pin most event types, but 18 lines (new run, phase, round, run end, base damage and repair, deferred effect and step, tile placed and revealed, start hex, action dice, ignored hit, return, shop offer, draft pool, supply, Skill replaced) were pinned by no test. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 16 commits ago, so handing to it would repeat that pass. A new `describeEvent.test.ts` pins those lines, with solo and co-op verb agreement where the line names a player. Next in line: the pending critique rows wait on /oversight; the next tick critiques when its gate opens.

## Top 5 findings (scored)

### [x] [2.4] /play: 18 log lines in describeEvent have no test
- category: tests
- impact: 3
- ease: 8
- next: colocated `describeEvent.test.ts`
- issue: #404
- fixed: (this commit)

# Site audit — 2026-11-14 (pass 345, cloud tick)

Pass 344 pinned the action label's coordinate suffix and ids option (7f5f933). No issues wait for triage. The critique gate is closed (pass 48 ran 8 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 32 ran 15 commits ago, under its 20-commit / 48-hour window. Every Pending critique row edits a `[needs-user-call]` /decisions item, which only /oversight edits. A fresh audit of web modules without a colocated test found `play/run.ts`, the /play reducer behind every start, action, load and undo: other tests reach it in passing, but undo's state, the `replace` message, the kept events, the player count, replay equality and the base curve growing once per round were unpinned. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 15 commits ago, so handing to it would repeat that pass. A new `run.test.ts` pins newRun, step (engine state and events, input unchanged, one base health per round), replay, undo and every reduceRun message. Next in line: the pending critique rows wait on /oversight; the next tick critiques when its gate opens.

## Top 5 findings (scored)

### [x] [2.4] /play: the run reducer (start, act, replay, undo) has no colocated test
- category: tests
- impact: 3
- ease: 8
- next: colocated `run.test.ts`
- issue: #403
- fixed: (this commit)

# Site audit — 2026-11-14 (pass 344, cloud tick)

Pass 343 built the noscript line from the tagline and the config player count (423bf3b). No issues wait for triage. The critique gate is closed (pass 48 ran 7 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 32 ran 14 commits ago, under its 20-commit / 48-hour window. Every Pending critique row edits a `[needs-user-call]` /decisions item, which only /oversight edits. A fresh audit of web modules without a colocated test found `debug/ActionLabel.tsx`, the label on every /debug action button and on the /play banner buttons: the banner test reaches it only through Stop moving, so the map coordinate suffix in its quiet `coords` span (placements, moves, builds, negative numbers) and the `ids` option /debug passes were unpinned. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 14 commits ago, so handing to it would repeat that pass. A new `ActionLabel.test.tsx` pins the suffix for all three hex actions, no span for an action with no hex, and that engine ids show only when asked. Next in line: the pending critique rows wait on /oversight; the next tick critiques when its gate opens.

## Top 5 findings (scored)

### [x] [2.4] /debug and /play: the action label's coordinate suffix and ids option are untested
- category: tests
- impact: 3
- ease: 8
- next: colocated `ActionLabel.test.tsx`
- issue: #402
- fixed: (this commit)

# Site audit — 2026-11-14 (pass 343, cloud tick)

Pass 342 added "up to", the order and the stop to the /config Enemy move help (aec31ad). No issues wait for triage. The critique gate is closed (pass 48 ran 6 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 32 ran 13 commits ago, under its 20-commit / 48-hour window. This pass takes the next pass-48 row: the no-JavaScript line in every served page said "a co-op survival dice-builder for 1 to 4 players: defend the base, build your dice and last as many rounds as you can", a third way of describing the game, with the player count written by hand. Scored 2.1 (external-critique LOW: impact 3, ease 7); below 3.0, but expand ran 13 commits ago, so handing to it would repeat that pass. Fix: `index.html` now holds an `<!--app-noscript-->` marker, and `pageHtml` fills it with `NOSCRIPT_TEXT`, the home pitch built from `TAGLINE` and `playersText` of the default config, then the JavaScript line; a missing marker fails the build. A head test pins the text, and the smoke e2e checks the served /play shell. Next in line: the remaining Pending critique rows are /decisions items that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.1] /play: the noscript line describes the game in a third way and hard-codes the player count
- category: external-critique
- impact: 3
- ease: 7
- next: build the noscript line from the tagline and the config player count at prerender time
- issue: #401
- fixed: (this commit)

# Site audit — 2026-11-14 (pass 342, cloud tick)

Pass 341 gave the /config Knockout field a plain label (9f2925d). No issues wait for triage. The critique gate is closed (pass 48 ran 5 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 32 ran 12 commits ago, under its 20-commit / 48-hour window. This pass takes the next pass-48 row: the /config Enemy move help read "Hexes each enemy moves toward its target at the start of Combat.", as if every enemy always moves the full number, while / says each enemy, oldest first, moves up to that number before the spawn nodes spawn and stops next to its target (rules 7.5, 9.4). Scored 2.4 (external-critique LOW: impact 3, ease 8); below 3.0, but expand ran 12 commits ago, so handing to it would repeat that pass. Fix: the help now reads "The most hexes each enemy, oldest first, moves toward its target at each Combat, before the spawn nodes spawn; it stops next to its target." A configMetaText test pins it. Next in line: the LOW row on the /play noscript line.

## Top 5 findings (scored)

### [x] [2.4] /config: the Enemy move help omits "up to", the order and the stop next to the target
- category: external-critique
- impact: 3
- ease: 8
- next: "The most hexes each enemy, oldest first, moves ..."
- issue: #400
- fixed: (this commit)

### [ ] [2.4] /play: the noscript line describes the game in a third way and hard-codes the player count
- category: external-critique
- impact: 3
- ease: 7
- next: build the noscript line from the tagline and the config player count at prerender time

# Site audit — 2026-11-14 (pass 341, cloud tick)

Pass 340 wrote the site names in lower case on /tiles and /play (72ecd05). No issues wait for triage. The critique gate is closed (pass 48 ran 4 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 32 ran 11 commits ago, under its 20-commit / 48-hour window. This pass takes the next pass-48 row: the /config Knockout field was labelled "Return health divisor", a math term, while / says "half of their maximum health, rounded up". Scored 2.4 (external-critique LOW: impact 3, ease 8); below 3.0, but expand ran 11 commits ago, so handing to it would repeat that pass. Fix: the label now reads "Health on return: 1 part in", so the field reads "1 part in 2", and the help starts with "2 (default): ... half their maximum health, rounded up, as in the written rules" and names what 1, 3 and 4 give. A configMetaText test pins the label and the help's start. Next in line: the LOW row on the /config Enemy move help.

## Top 5 findings (scored)

### [x] [2.4] /config: the Knockout label "Return health divisor" is a math term
- category: external-critique
- impact: 3
- ease: 8
- next: plain label and help that starts with the default
- issue: #399
- fixed: (this commit)

### [x] [2.4] /config: the Enemy move help omits "up to", the order and the stop next to the target
- category: external-critique
- impact: 3
- ease: 8
- next: "The most hexes each enemy moves toward its target at each Combat ..."

# Site audit — 2026-11-14 (pass 340, cloud tick)

Pass 339 put the compass words on the /tiles hex list (68e0314). No issues wait for triage. The critique gate is closed (pass 48 ran 3 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 32 ran 10 commits ago, under its 20-commit / 48-hour window. This pass takes the next pass-48 row: /tiles and /play capitalised the site names ("2 Gathering nodes and 1 Spawn node", "Plains, Base"), while the / rule lines, the /config help and Spec v2 write them lower case. Scored 2.4 (external-critique LOW: impact 3, ease 8); below 3.0, but expand ran 10 commits ago, so handing to it would repeat that pass. Fix: `SITE_LABEL` now holds the lower-case names, so every mid-sentence use (tile site counts, hex names on /tiles, /play and /debug, map titles, the Place figure choices) reads "spawn node" and "Plains, base"; the /tiles site legend, the one place a name starts a list item, capitalizes it. A TileView test pins the lower-case names. Next in line: the LOW rows on the /config Knockout label and the Enemy move help.

## Top 5 findings (scored)

### [x] [2.4] /tiles and /play capitalise site names; / and /config write them lower case
- category: external-critique
- impact: 3
- ease: 8
- next: lower-case `SITE_LABEL`, capitalize only at the start of a legend item
- issue: #398
- fixed: (this commit)

### [ ] [2.4] /config: the Knockout label "Return health divisor" is a math term
- category: external-critique
- impact: 3
- ease: 8
- next: plain label and help that starts with the default

# Site audit — 2026-11-14 (pass 339, cloud tick)

Pass 338 named the /play figure by its place and each defense by kind and health (2b3c086). No issues wait for triage. The critique gate is closed (pass 48 ran 2 commits ago, today), no build plan phase is pending (35 is blocked), and expand pass 32 ran 9 commits ago, under its 20-commit / 48-hour window. This pass takes the next pass-48 row: the /tiles hex list named hexes Top, Upper right, Lower left, while /play names moves north, north-east, south-west. Scored 7.2 (external-critique MED with the x1.5 bias: impact 6, ease 8). `HEX_POSITION` now reads Center, then North, North-east, South-east, South, South-west, North-west, and a TileView test pins each word against `bearing` from the tile center, so the two pages cannot drift apart. Next in line: the LOW row on lower-case site names on / and /config.

## Top 5 findings (scored)

### [x] [7.2] /tiles and /play: the Tile sheet names hexes by screen position; /play names directions by compass
- category: external-critique
- impact: 6
- ease: 8
- next: use the compass words on the /tiles hex list
- issue: #397
- fixed: (this commit)

### [ ] [2.4] / and /config: site names are lower case; /tiles and /play capitalise them
- category: external-critique
- impact: 3
- ease: 8
- next: capitalise site names in the / and /config copy

# Site audit — 2026-11-14 (pass 338, cloud tick)

Pass 337 pinned the enemy pathfinder (ebd74ee); critique pass 48 then filed 6 findings (a7fb957). No issues wait for triage. The critique gate is closed (pass 48 ran at the previous commit), no build plan phase is pending (35 is blocked), and expand pass 32 ran 8 commits ago, under its 20-commit / 48-hour window. Two new MED critique rows are actionable without /oversight; the bias (external-critique MED, x1.5) lifts both to 7.2. The tie-break picks the a11y row: a screen reader user hears the figure as raw coordinates, or not at all, and hears each defense only as a number. Fix: a shared `placeName` (hex name plus steps from the base center) in `map/places.ts`, used by the figure label, `defenseName` and the Place figure choice; the figure and each defense get `role="img"`, and each defense is named "Barricade, 3 health". Next in line: the /tiles compass-word row (7.2).

## Top 5 findings (scored)

### [x] [7.2] /play: the figure's map label reads raw coordinates, and defenses have no name
- category: external-critique
- impact: 6
- ease: 8
- next: role="img" and a place label on the figure; role="img" and kind plus health on each defense
- issue: #396
- fixed: 2b3c086

### [ ] [7.2] /tiles and /play: the Tile sheet names hexes by screen position; /play names directions by compass
- category: external-critique
- impact: 6
- ease: 8
- next: use the compass words on the /tiles hex list

# Site audit — 2026-11-14 (pass 337, cloud tick)

Pass 336 pinned the /debug map view's site letters, tile label and stacked figures (c2e01d5). No issues wait for triage. The critique gate is closed (pass 47 ran 11 commits ago, about 18 hours) and expand pass 32 ran 6 commits ago (1fdbd86). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` item, which only /oversight edits. A fresh audit of engine exports that no test names found `enemies/pathing.ts` `pathNextTo`, the breadth-first search behind every enemy step: it was only reached through `moveEnemies`, so its empty path when already adjacent, the detour around a lake, the direction-order tie-break, refusing other base hexes and the null result when an enemy, figure or defense fills the only way in were unpinned. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 6 commits ago, so handing to it would repeat that pass. A new `pathing.test.ts` pins all of them on hand-built maps and that the state it reads is unchanged. Next in line: the pending critique rows wait on /oversight; the next tick critiques when its gate opens (1 more commit).

## Top 5 findings (scored)

### [x] [2.4] engine: the enemy pathfinder `pathNextTo` has no test of its own
- category: tests
- impact: 3
- ease: 8
- next: add `packages/engine/src/enemies/pathing.test.ts`
- issue: #395
- fixed: (this commit)

# Site audit — 2026-11-13 (pass 336, cloud tick)

Pass 335 pinned the sim batch summary's band call and the JSON writer (4755528). No issues wait for triage. The critique gate is closed (pass 47 ran 10 commits ago, today) and expand pass 32 ran 5 commits ago (4217481). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` item, which only /oversight edits. A fresh audit of web modules without a colocated test found `debug/MapView.tsx`, the SVG map on /debug: only its "1 tile" label and the "E" elite spawn mark were touched, through StateView tests, and the e2e only checks it draws polygons. The plural tile label, the B, g and s site letters, one polygon per hex and the order figures stack on a shared hex were unpinned. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 5 commits ago, so handing to it would repeat that pass. A new `MapView.test.tsx` pins all of them and that an empty hex draws no figure text. Next in line: the pending critique rows wait on /oversight; the next tick audits afresh or critiques when its gate opens.

## Top 5 findings (scored)

### [x] [2.4] web: the /debug map view has no test of its marks and label
- category: tests
- impact: 3
- ease: 8
- next: add `apps/web/src/debug/MapView.test.tsx`
- issue: #394
- fixed: (this commit)

# Site audit — 2026-11-13 (pass 335, cloud tick)

Pass 334 pinned the /decisions Try button's save-blocked alert and unmeasured branch (64e387d). No issues wait for triage. The critique gate is closed (pass 47 ran 9 commits ago, today) and expand pass 32 ran 4 commits ago (4217481). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` item, which only /oversight edits. A fresh audit of tools/sim found `format.ts` `describe()`, the summary every `pnpm sim` batch prints (counts, end rounds, causes, tally totals and the "target band: inside / OUTSIDE" call the balance checks quote), untested, and `toJson()` (the `--out x.json` writer) untested too; only `csvField` and `toCsv` were pinned. Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 4 commits ago, so handing to it would repeat that pass. A new `format.test.ts` pins the summary lines, both band edges counting as inside, a median past either edge printing OUTSIDE, and the JSON shape (indent, final newline, NaN written as null). Next in line: the pending critique rows wait on /oversight; the next tick audits afresh or critiques when its gate opens.

## Top 5 findings (scored)

### [x] [2.4] sim: the batch summary `describe()` and `toJson()` have no test
- category: tests
- impact: 3
- ease: 8
- next: add `tools/sim/src/format.test.ts`
- issue: #393
- fixed: (this commit)

# Site audit — 2026-11-13 (pass 334, cloud tick)

Pass 333 pinned the sound player's Web Audio guard, resume and note timing (c2bac57). No issues wait for triage. The critique gate is closed (pass 47 ran 8 commits ago, about 14 hours) and expand pass 32 ran 3 commits ago (4217481). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` item, which only /oversight edits. A fresh audit of web modules found every non-page module tested except `decisions/ProposalTry.tsx`, the "Try this on the Play page" control on /decisions: its "Not saved: ..." alert when the browser blocks saving was untested anywhere, and so was the no-button branch for an unmeasured proposal (the e2e covers only the click and the already-playing note). Scored 2.4 (tests: impact 3, ease 8); below 3.0, but expand ran 3 commits ago, so handing to it would repeat that pass. A new `ProposalTry.test.tsx` pins the button, the already-playing note and its links, the unmeasured branch, the save-blocked alert (no navigation, nothing stored) and the save-then-open path. Next in line: the pending critique rows wait on /oversight; the next tick audits afresh or critiques when its gate opens.

## Top 5 findings (scored)

### [x] [2.4] web: the /decisions Try button's save-blocked alert and unmeasured branch have no test
- category: tests
- impact: 3
- ease: 8
- next: add `apps/web/src/decisions/ProposalTry.test.tsx`
- issue: #392
- fixed: (this commit)

# Site audit — 2026-11-13 (pass 333, cloud tick)

Pass 332 capitalised threat die faces and Sundial days in the Event Calendar help (beae6e1). No issues wait for triage. The critique gate is closed (pass 47 ran 7 commits ago, about 15 hours) and expand pass 32 ran 2 commits ago (4217481). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` item, which only /oversight edits. A fresh audit found every /config field the engine reads already has its rule line (the 8 without one are retired or unused), and every route is in the a11y e2e. The gap it found is a test: `sound/sound.ts` `play()`, the only code that turns cues into audio, had none, so its silent fallback without Web Audio, the resume of a suspended context, the shared context and the note timing were unpinned. Scored 2.7 (tests: impact 3, ease 9); below 3.0, but expand ran 2 commits ago, so handing to it would repeat that pass. A new `sound.test.ts` plays cues into a recording fake AudioContext and pins all four. Next in line: the pending critique rows wait on /oversight; the next tick audits afresh or critiques when its gate opens.

## Top 5 findings (scored)

### [x] [2.7] web: sound `play()` has no test for its Web Audio guard and note scheduling
- category: tests
- impact: 3
- ease: 9
- next: add `apps/web/src/sound/sound.test.ts` with a fake AudioContext
- issue: #391
- fixed: (this commit)

# Site audit — 2026-11-13 (pass 332, cloud tick)

Pass 331 dropped the serial comma from the Sundial days help (1fdbd86). No issues wait for triage. The critique gate is closed (pass 47 ran 6 commits ago, today) and expand pass 32 ran last tick (4217481). Every build plan phase is shipped or blocked. The MED /decisions rows wait on `[needs-user-call]` items that only /oversight edits. So this pass takes the last open pass-47 row: the /config Event Calendar help wrote threat die faces and Sundial days in lower case ("raids, elites, calm days and boons", "a calm dawn, harvest and feast days") while the lists and Blood Moon use capitals. Scored 2.4 (external-critique LOW: impact 3, ease 8); below 3.0, but expand ran last tick, so handing to it again would only repeat that pass. The help now reads "roll dice whose faces are Raid, Elite, Calm and Boon" and "a ring of 8 days, among them Dawn (no enemies), Harvest, Feast and Blood Moon", and a configMetaText test pins both. Next in line: the pending critique rows all wait on /oversight; the next tick audits afresh or critiques when its gate opens.

## Top 5 findings (scored)

### [x] [2.4] /config: Event Calendar summaries write face and day names in lower case
- category: external-critique
- impact: 3
- ease: 8
- next: capitalise Raid, Elite, Calm, Boon, Dawn, Harvest, Feast in `calendar.system` help
- issue: #390
- fixed: (this commit)

# Site audit — 2026-11-13 (pass 331, cloud tick)

Pass 330 named the Notoriety ladder and the fields that set each step in the Event Calendar help (5434fc3). No issues wait for triage. The critique gate is closed (pass 47 ran 4 commits ago, today) and so is the expand gate (pass 31 ran 19 commits ago, about 38 hours). Every build plan phase is shipped or blocked. The MED /decisions rows wait on `[needs-user-call]` items that only /oversight edits. So this pass takes the next pass-47 row: the /config Sundial days help kept a serial comma ("extra elites, and a boon") after earlier passes removed it everywhere else. Scored 2.7 (external-critique LOW: impact 3, ease 9). The help now reads "enemies at each spawn node and elite spawn node, extra elites and a boon (Respite or Harvest).", and the existing "and lists without a comma" test pins it. Next in line: the LOW voice row on lower-case face and day names in the Event Calendar help.

## Top 5 findings (scored)

### [x] [2.7] /config: the Sundial days help uses the serial comma
- category: external-critique
- impact: 3
- ease: 9
- next: drop the comma before "and a boon" in `calendar.sundial.days` help
- issue: #389
- fixed: (this commit)

### [ ] [2.4] /config: Event Calendar summaries write face and day names in lower case
- category: external-critique
- impact: 3
- ease: 8
- next: capitalise Raid, Calm, Boon, Dawn, Harvest, Feast in `config.meta.json`

# Site audit — 2026-11-13 (pass 330, cloud tick)

Pass 329 glossed the Sundial's named days in its rule line and editor (334787a). No issues wait for triage. The critique gate is closed (pass 47 ran 4 commits ago, today) and so is the expand gate (pass 31 ran 18 commits ago, about 37 hours). Every build plan phase is shipped or blocked. So this pass takes the top remaining pass-47 row: the /config Event Calendar help called the option "Notoriety" while its label and rule line say "Notoriety ladder", and said "every few rounds" for both the ladder and the Threat dice. Scored 3.2 (external-critique LOW: impact 3, ease 7). The help cannot write the config's numbers by hand (the meta text test forbids it, and the rule line below the field already gives them), so it now names the field that sets each step: "1 more die every so many rounds, as Add a threat die every sets" and "Notoriety ladder: the threat climbs 1 rung every so many rounds, as Notoriety climbs every sets, and 1 rung at each new milestone". A configMetaText test pins both. Next in line: the two LOW voice rows from pass 47 (serial comma, lower-case face and day names).

## Top 5 findings (scored)

### [x] [3.2] /config: Notoriety has two names and a vague step length in the option help
- category: external-critique
- impact: 3
- ease: 7
- next: use "Notoriety ladder" and name the fields that set each step in `calendar.system` help
- issue: #388
- fixed: (this commit)

### [ ] [2.7] /config: the Sundial days help uses the serial comma
- category: external-critique
- impact: 3
- ease: 9
- next: drop the comma before "and a boon" in `calendar.sundial.days` help

### [ ] [2.4] /config: Event Calendar summaries write face and day names in lower case
- category: external-critique
- impact: 3
- ease: 8
- next: capitalise Raid, Calm, Boon, Dawn, Harvest, Feast in `config.meta.json`

# Site audit — 2026-11-13 (pass 329, cloud tick)

Pass 328 made the Sundial lap help match the rule line (95d2e99). No issues wait for triage. The critique gate is closed (pass 47 ran 3 commits ago, today) and so is the expand gate (pass 31 ran 17 commits ago, about 36 hours). Every build plan phase is shipped or blocked. So this pass takes the next pass-47 row: the Sundial rule line named Dawn, Feast and Blood Moon but said nothing of what they do, and the Sundial days editor rows showed no visible name. Scored 6.3 (external-critique MED: impact 6, ease 7, bias 1.5). A new `sundialDayGloss` / `sundialDayText` pair in `ruleText.ts` reads each day's data: "no enemies" for a calm day, its extra elites, and its boon unless the day is named after it. The rule line now reads "in a ring of 8 days: Dawn (no enemies, a Respite), Raid, Raid, Harvest, Raid, Feast (a Respite), Blood Moon (1 extra elite) and Raid.", and each editor row is captioned "Day 7: Blood Moon (1 extra elite)". Tests pin both. Next in line: the three LOW voice rows from pass 47.

## Top 5 findings (scored)

### [x] [6.3] /config: the Sundial names Feast and Blood Moon but nothing says what they do
- category: external-critique
- impact: 6
- ease: 7
- next: gloss special days in the Sundial rule line from day data; label Sundial days editor rows
- issue: #387
- fixed: (this commit)

### [ ] [3.2] /config: Notoriety has two names and a vague step length in the option help
- category: external-critique
- impact: 3
- ease: 7
- next: use "Notoriety ladder" and the configured steps in `calendar.system` help

### [ ] [2.7] /config: the Sundial days help uses the serial comma
- category: external-critique
- impact: 3
- ease: 9
- next: drop the comma before "and a boon" in `calendar.sundial.days` help

### [ ] [2.4] /config: Event Calendar summaries write face and day names in lower case
- category: external-critique
- impact: 3
- ease: 8
- next: capitalise Raid, Calm, Boon, Dawn, Harvest, Feast in `config.meta.json`

# Site audit — 2026-11-13 (pass 328, cloud tick)

Pass 327 made the run summary say which rules the run played (ec54070), and critique pass 47 filed 5 rows at 848c296. No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 47 ran 1 commit ago) and so is the expand gate (pass 31 ran 16 commits ago, about 35 hours). Every build plan phase is shipped or blocked. So this pass takes the top pass-47 row: the /config "Sundial lap" help says only raid days spawn 1 more enemy per lap and calls the lap length "days", while the rule line and the engine (`sundialDay`) raise every non-zero enemy, elite and extra-elite count, and the lap is counted in rounds. Scored 8.1 (external-critique MED: impact 6, ease 9, bias 1.5). The help now reads "Rounds in one lap of the Sundial. After each lap, each number of enemies or elites a day spawns rises by 1, unless it is 0.", matching the rule line; a ruleText test pins both. Next in line: the MED row on the Sundial's named days (Feast, Blood Moon) and the three LOW voice rows from pass 47.

## Top 5 findings (scored)

### [x] [8.1] /config: the Sundial lap help says only raid days grow each lap
- category: external-critique
- impact: 6
- ease: 9
- next: edit `calendar.sundial.eraEvery` help in `config.meta.json`, pinned in `ruleText.test.ts`
- issue: #386
- fixed: (this commit)

### [ ] [6.3] /config: the Sundial names Feast and Blood Moon but nothing says what they do
- category: external-critique
- impact: 6
- ease: 7
- next: gloss special days in the Sundial rule line from day data; label Sundial days editor rows

### [ ] [3.2] /config: Notoriety has two names and a vague step length in the option help
- category: external-critique
- impact: 3
- ease: 7
- next: use "Notoriety ladder" and the configured steps in `calendar.system` help

### [ ] [2.7] /config: the Sundial days help uses the serial comma
- category: external-critique
- impact: 3
- ease: 9
- next: drop the comma before "and a boon" in `calendar.sundial.days` help

### [ ] [2.4] /config: Event Calendar summaries write face and day names in lower case
- category: external-critique
- impact: 3
- ease: 8
- next: capitalise Raid, Calm, Boon, Dawn, Harvest, Feast in `config.meta.json`

# Site audit — 2026-11-12 (pass 327, cloud tick)

Pass 326 made the changes list spell out Sundial days and deck presets (522aac9). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 46 ran at cf41877, 11 commits ago, under 24 hours) and so is the expand gate (pass 31 ran 14 commits ago, under 48 hours). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` /decisions item and waits for /oversight. So this pass audits afresh: the /play run summary gives cause, round, level, milestones and base health, but not the rules the run played. The start panel says "Playing with N changes from the standard rules" before the run; once the base falls, a playtester reading or screenshotting the summary cannot tell a standard run from one on a changed config (only the downloaded JSON carries `changedKeys`). Scored 3.2 (comprehension: impact 4, ease 8). The summary now shows the same `ConfigChanges` list for the run's own config, under the seed line, with no "review or reset" link; two RunSummary tests pin the standard and the changed case. Next in line: the next tick audits afresh or waits for the critique gate.

## Top 5 findings (scored)

### [x] [3.2] /play: the run summary does not say which rules the run played
- category: comprehension
- impact: 4
- ease: 8
- next: render `ConfigChanges` for `run.config` in `RunSummary.tsx`, pinned in `RunSummary.test.tsx`
- issue: #385
- fixed: (this commit)

# Site audit — 2026-11-12 (pass 326, cloud tick)

Pass 325 made the changes list give a changed list field's items (b4661de). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 46 ran at cf41877, 10 commits ago, under 24 hours) and so is the expand gate (pass 31 ran 13 commits ago, under 48 hours). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` /decisions item and waits for /oversight. So this pass audits afresh and takes the gap pass 325 left: the "Playing with N changes from the standard rules" list still prints "Sundial days: changed" and "Deck and hand presets: changed", and an emptied list (Starter Skills with none) reads "changed" too, so a playtest on a saved config cannot say which days or starter deck it plays. Scored 3.2 (comprehension: impact 4, ease 8). New `fieldValue` spells out each Sundial day by name, spawns and boon ("Dawn: no spawns, Respite; Raid: 1 enemy, 1 elite") and each deck preset by hand size and card names ("deck-10-hand-5: hand of 5, 4 Move, 4 Gather, 1 Build, 1 Rest"); an empty list reads "none". A ConfigChanges test pins both lists and the empty case. Next in line: no field in the changes list reads "changed"; the next tick audits afresh or waits for the critique gate.

## Top 5 findings (scored)

### [x] [3.2] /play and /config: the changes list shows Sundial days and deck presets as "changed"
- category: comprehension
- impact: 4
- ease: 8
- next: `fieldValue` spells out record lists, pinned in `ConfigChanges.test.tsx`
- issue: #384
- fixed: (this commit)

# Site audit — 2026-11-12 (pass 325, cloud tick)

Pass 324 made the changes list name a choice field's option, not its stored key (4672694). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 46 ran at cf41877, 9 commits ago, about 19 hours) and so is the expand gate (pass 31 ran 12 commits ago, under 48 hours). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` /decisions item and waits for /oversight. So this pass audits afresh: the same "Playing with N changes from the standard rules" list prints every changed list field as "changed" ("Enemy die faces: changed", "Survive to rounds: changed", "Enemy target order: changed", "Starter Skills: changed"), so a playtest on a saved config cannot say which faces, rounds, order or Skills it plays, while /config shows them. Scored 3.2 (comprehension: impact 4, ease 8). `shortValue` now lists a list of words or numbers in order, each word by its /config phrase (option phrase, Skill or card name, or the capitalised key): "Enemy die faces: Hit, Hit, Hit, Miss, Miss, Special". Lists of records (Sundial days, deck presets) still read "changed". A ConfigChanges test pins three list fields. Next in line: the next tick audits afresh or waits for the critique gate.

## Top 5 findings (scored)

### [x] [3.2] /play and /config: the changes list shows a changed list field as "changed"
- category: comprehension
- impact: 4
- ease: 8
- next: `shortValue` lists words and numbers by their /config phrase, pinned in `ConfigChanges.test.tsx`
- issue: #383
- fixed: (this commit)

# Site audit — 2026-11-12 (pass 324, cloud tick)

Pass 323 gave the /config Event Calendar fields their rule line (a9f8ddc). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 46 ran at cf41877, 8 commits ago, about 18 hours) and so is the expand gate (pass 31 ran 11 commits ago, under 48 hours). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` /decisions item and waits for /oversight. So this pass audits afresh: the "Playing with N changes from the standard rules" list on the /play start panel and on /config prints a changed choice field by its stored key ("Event Calendar: threat-dice", "Shop timing: prepare-only", "Combat model: exchange"), while the /config drop-down for the same field reads "Threat dice (experiment)", "Only in the Prepare phase", "Exchanges (older rule)". Scored 3.6 (comprehension: impact 4, ease 9). `shortValue` now takes the field's option phrases from config meta and the list passes them, so it reads "Event Calendar: Threat dice (experiment)"; a ConfigChanges test pins two fields. Next in line: the next tick audits afresh or waits for the critique gate.

## Top 5 findings (scored)

### [x] [3.6] /play and /config: the changes list prints a choice field's stored key
- category: comprehension
- impact: 4
- ease: 9
- next: give `shortValue` the option phrases from config meta, pinned in `ConfigChanges.test.tsx`
- issue: #382
- fixed: (this commit)

# Site audit — 2026-11-12 (pass 323, cloud tick)

Pass 322 gave the /config Countryside and Core tiles fields their rule line (176207c). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 46 ran at cf41877, 7 commits ago, same day) and so is the expand gate (pass 31 ran 10 commits ago, under 48 hours). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` /decisions item and waits for /oversight. So this pass audits afresh: the 11 Event Calendar fields are the last live /config settings with no rule line. Their help says "this many" without the draft's values, the Sundial lap counts rounds apart from the ring length, and nothing says a Sundial, Threat dice or Notoriety field does nothing while another system is chosen. Scored 3.2 (comprehension: impact 4, ease 8). New `calendarText` builds each system's line from config, as `sundialDay`, `threatDiceDay`, `notorietyDay` and `applyBoons` play it (default Threat dice: "Threat dice: 1 die in round 1, and 1 more every 3 rounds. The faces are Calm, Raid, Raid, Raid, Elite and Boon." then what a Respite gives); `respiteText` gives the Respite fields' line; `ruleLineFor` maps every `calendar.*` field and adds "Not in play: the Event Calendar is Off." when the field's system is not chosen. A ruleText test pins the four systems, singular values, the mapping and the not-in-play note. Next in line: no live /config field lacks a rule line; the next tick audits afresh or waits for the critique gate.

## Top 5 findings (scored)

### [x] [3.2] /config: the Event Calendar fields show no rule line
- category: comprehension
- impact: 4
- ease: 8
- next: `calendarText` and `respiteText` from config, mapped in `ruleLineFor`, pinned in `ruleText.test.ts`
- issue: #381
- fixed: (this commit)

# Site audit — 2026-11-12 (pass 322, cloud tick)

Pass 321 made the /config Event Calendar help say what Respite and Harvest do (1b5f4b3). No issues are open for triage. The critique gate is closed (pass 46 ran at cf41877, 6 commits ago, same day) and so is the expand gate (pass 31 ran 9 commits ago, under 48 hours). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` /decisions item and waits for /oversight. So this pass audits afresh and takes the last /config fields on the pass 308 list with no rule line: Countryside tiles and Core tiles. Their help ("Countryside tiles in the game.", range 1 to 10) reads as a free setting, while `createGame` builds the tile deck from the tile set and `configRefs` reports any other count as an error. Scored 3.6 (comprehension: impact 4, ease 9). New `tileDeckText` reads the counts from content: "The map starts with the Base tile alone. The tile deck is the 3 countryside tiles, shuffled, on top of the 5 core tiles, shuffled. These numbers must match the tile set on the Tile sheet.", as Spec v2 2.2, 4.1 and 4.3 and `createGame` play it. `ruleLineFor` maps both fields to it; a ruleText test pins the default, a one-tile set and the mapping. Next in line: no /config field with a live setting lacks a rule line; the next tick audits afresh or waits for the critique gate.

## Top 5 findings (scored)

### [x] [3.6] /config: the Countryside and Core tiles fields show no rule line
- category: comprehension
- impact: 4
- ease: 9
- next: `tileDeckText` from content, mapped in `ruleLineFor`, pinned in `ruleText.test.ts`
- issue: #380
- fixed: (this commit)

# Site audit — 2026-11-12 (pass 321, cloud tick)

Pass 320 made the Event Calendar log line give units, plurals, capitals and the elite count (1afd780). No issues are open for triage. The critique gate is closed (pass 46 ran at cf41877, 5 commits ago, same day) and so is the expand gate (pass 31 ran 8 commits ago, under 48 hours). Every build plan phase is shipped or blocked. The pass 20/21 MED rows and the pass 25/46 /decisions LOW rows edit `[needs-user-call]` items and wait for /oversight. Top of the queue: the pass 46 LOW row, the /config Event Calendar help naming Respite and Harvest without saying what they do. Scored 3.2 (external-critique LOW: impact 4, ease 8). The `calendar.system` help now ends "Respite: each player who is not knocked out heals and the base is repaired. Harvest: every spent gathering node works again.", matching the engine's `applyBoons`; a test in `configMetaText.test.ts` pins it. Next in line: no pending critique row that a cloud tick can ship; the next tick audits afresh.

## Top 5 findings (scored)

### [x] [3.2] /config: the Event Calendar help uses Respite and Harvest without saying what they do
- category: external-critique
- impact: 4
- ease: 8
- next: add one sentence defining Respite and Harvest to the `calendar.system` help
- issue: #379
- fixed: (this commit)

# Site audit — 2026-11-12 (pass 320, cloud tick)

Pass 319 made the Build levels help name the Build numeral (7bc0336). No issues are open for triage. The critique gate is closed (pass 46 ran at cf41877, 3 commits ago, same day) and so is the expand gate (pass 31 ran 6 commits ago, under 48 hours). Every build plan phase is shipped or blocked. Top of the queue: the pass 46 MED row, reading 79's Setting line on /decisions printing "`sundial`: no config field; `notoriety`: no config field" because the flag parser read the `(experiment: ...)` note's option values as setting keys. Scored 6.3 (external-critique MED: impact 6, ease 7, x1.5 bias). `flagSettings` now drops an `(experiment ...)` note (a setting written after it, as in row 77's `miniatureLimit`, still counts); the line reads "`calendar.system` = `\"off\"`". Tests in `decisions.test.ts` pin both. Next in line: the pass 46 LOW rows (Event Calendar log line, Respite and Harvest help).

## Top 5 findings (scored)

### [x] [6.3] /decisions: reading 79's Setting line reads option values as config fields
- category: external-critique
- impact: 6
- ease: 7
- next: teach `flagSettings` to skip `(experiment: ...)` notes
- issue: #377
- fixed: (this commit)

### [ ] [3.0] /play: the Event Calendar log line drops units, plurals and capitals
- category: external-critique
- impact: 4
- ease: 7
- next: reword `calendarDay` in `describeEvent.ts`

# Site audit — 2026-11-12 (pass 319, cloud tick)

Pass 318 made the Threat die Raid help say each Raid is the whole spawn count (e744a6c). No issues are open for triage. The critique gate is closed (pass 46 ran at cf41877, 2 commits ago, same day) and so is the expand gate (pass 31 ran 5 commits ago, under 48 hours). Every build plan phase is shipped or blocked. Top of the queue: the pass 46 MED row, the /config Build levels help saying a Build card reaches "only up to its own level", read as the card level now printed on card faces (Engineer is Level 2 but carries Build I). Scored 8.1 (external-critique MED: impact 6, ease 9, x1.5 bias). The help and the `buildLevelsText` rule line now read "only up to its Build level (the numeral after Build, not the card level)"; tests in `configMetaText.test.ts` and `ruleText.test.ts` pin it. Next in line: the pass 46 MED row on reading 79's Setting line.

## Top 5 findings (scored)

### [x] [8.1] /config and /play: "up to its own level" reads as the card level
- category: external-critique
- impact: 6
- ease: 9
- next: reword the Build levels help and `buildLevelsText` to name the Build numeral
- issue: #376
- fixed: (this commit)

### [ ] [6.8] /decisions: reading 79's Setting line reads option values as config fields
- category: external-critique
- impact: 6
- ease: 7
- next: teach `decisions.ts` to skip option values, or write the flag as `calendar.system` only

# Site audit — 2026-11-12 (pass 318, cloud tick)

Pass 317 printed card levels as numbers on card faces (fa7a233). No issues are open for triage. The critique gate is closed (pass 46 ran at cf41877, 1 commit ago, same day) and so is the expand gate (pass 31 ran 4 commits ago, about 10 hours, under 48). Every build plan phase is shipped or blocked. Top of the queue: the pass 46 MED row, the /config Threat die faces help saying a Raid gives "another" enemy, while the engine makes the Raid count the whole spawn per node and adds 1 elite at each elite spawn node on any Raid day. Scored 8.1 (external-critique MED: impact 6, ease 9, x1.5 bias). The help now reads "Raid (each spawn node spawns 1 enemy per Raid, and any Raid also brings 1 elite at each elite spawn node; with no Raid, the spawn nodes spawn nothing)"; a test in `configMetaText.test.ts` pins it. Next in line: the other pass 46 MED rows (Build level wording, reading 79's Setting line).

## Top 5 findings (scored)

### [x] [8.1] /config: the Threat die Raid face says "another enemy"; each Raid is the whole spawn count
- category: external-critique
- impact: 6
- ease: 9
- next: reword `calendar.threatDice.faces` help, pinned in `configMetaText.test.ts`
- issue: #375
- fixed: (this commit)

### [ ] [8.1] /config and /play: "up to its own level" reads as the card level
- category: external-critique
- impact: 6
- ease: 9
- next: reword the Build levels help to name the Build numeral

### [ ] [6.8] /decisions: reading 79's Setting line reads option values as config fields
- category: external-critique
- impact: 6
- ease: 7
- next: teach `decisions.ts` to skip option values, or write the flag as `calendar.system` only

# Site audit — 2026-11-11 (pass 317, cloud tick)

Pass 316 capitalised Lake and Mountain on the /config Blocked enemy line (9dd75be). No issues are open for triage. The critique gate is closed (pass 45 ran 10 commits ago, same day) and so is the expand gate (pass 30 ran 18 commits ago, about 35 hours, under 48). Every build plan phase is shipped or blocked. The MED /decisions rows edit `[needs-user-call]` items and wait for /oversight. Top of the queue: the last pass 45 LOW row, card faces printing "Level II" while the /config Supplies and Milestones lines give levels as numbers. Scored 2.7 (external-critique LOW: impact 3, ease 9). New `cardLevelText` prints "Level 2" on the card face ("Starter" for level 0); Roman numerals stay on upgrade and Build names (Shop II, Build I). Tests pin the helper and a rendered card. Next in line: the pass 45 rows are drained; the remaining Pending rows wait for /oversight, so the next tick re-audits.

## Top 5 findings (scored)

### [x] [2.7] /play: card faces print "Level II" while /config gives levels as numbers
- category: external-critique
- impact: 3
- ease: 9
- next: `cardLevelText` on `CardView`, pinned in `CardView.test.tsx`
- issue: #374
- fixed: (this commit)

# Site audit — 2026-11-11 (pass 316, cloud tick)

Pass 315 gave the / Enemies line each enemy's health (aee21d7). No issues are open for triage. The critique gate is closed (pass 45 ran 5 commits ago, same day) and so is the expand gate (pass 30 ran 13 commits ago, about 32 hours, under 48). Every build plan phase is shipped or blocked. The MED /decisions rows edit `[needs-user-call]` items and wait for /oversight. Top of the queue: the pass 45 LOW row, the /config Blocked enemy line writing "lakes and mountains" in lower case while /tiles and the /play log capitalise Lake and Mountain. Scored 2.7 (external-critique LOW: impact 3, ease 9). `blockedPathText` now reads "Enemies, player figures, Barricades, Towers, Lake and Mountain hexes block an enemy."; the two ruling tests pin the new text. Next in line: the other pass 45 LOW row (Level II on card faces).

## Top 5 findings (scored)

### [x] [2.7] /config: the Blocked enemy line writes "lakes and mountains" in lower case
- category: external-critique
- impact: 3
- ease: 9
- next: "Lake and Mountain hexes" in `blockedPathText`, pinned in tests
- issue: #372
- fixed: (this commit)

# Site audit — 2026-11-11 (pass 315, cloud tick)

Pass 314 gave the Repair card option its unit and the / Combat step its repair line (9d37532). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 45 ran 4 commits ago, same day) and so is the expand gate (pass 30 ran 12 commits ago, about 32 hours, under 48). Every build plan phase is shipped or blocked. The MED /decisions rows edit `[needs-user-call]` items and wait for /oversight. Top of the queue: the pass 45 LOW row, the / Enemies line giving no enemy's health, so a reader cannot tell a grunt falls to one Strike while an elite takes several. Scored 2.7 (external-critique LOW: impact 3, ease 9). New `enemyHealthText`, built from `enemies.json`, ends the Enemies line: "A grunt has 2 health, an elite 14." Tests pin the default, a changed record, an empty list, and the / Enemies item. Next in line: the other pass 45 LOW rows (Lake and Mountain case, Level II on card faces).

## Top 5 findings (scored)

### [x] [2.7] /: the Enemies line never gives each enemy's health
- category: external-critique
- impact: 3
- ease: 9
- next: `enemyHealthText` from `enemies.json` on the / Enemies line, pinned in tests
- issue: #370
- fixed: (this commit)

# Site audit — 2026-11-11 (pass 314, cloud tick)

Pass 313 gave the / Tower clause its order after the enemy move and spawn (2ab35f5). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 45 ran 3 commits ago, same day) and so is the expand gate (pass 30 ran 11 commits ago, about 26 hours, under 48). Every build plan phase is shipped or blocked. The MED /decisions rows edit `[needs-user-call]` items and wait for /oversight. Top of the queue: the pass 45 LOW row, the starter Build card's Combat option reading "Repair 2" with no unit and no page saying what a repair heals. Scored 2.7 (external-critique LOW: impact 3, ease 9). `optionText` now prints "Repair 2 health", and the Combat step on / ends with `repairText`, built from `repair`: the base gets the health on the Base tile, anywhere else the most damaged defense on or next to your hex, never above full health. Tests pin the option text, `repairText`, and the / Combat item. Next in line: the other pass 45 LOW rows (enemy health, Lake and Mountain case, Level II on card faces).

## Top 5 findings (scored)

### [x] [2.7] /play: the Repair 2 card option does not say what it repairs
- category: external-critique
- impact: 3
- ease: 9
- next: unit on `optionText`, `repairText` on the / Combat step, pinned in tests
- issue: #368
- fixed: (this commit)

# Site audit — 2026-11-11 (pass 313, cloud tick)

Pass 312 made the / Defenses line say no enemy can enter any defense hex (22440d9). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 45 ran 2 commits ago) and so is the expand gate (pass 30 ran 10 commits ago, about 25 hours, under 48). Every build plan phase is shipped or blocked. Top of the queue: the first pass 45 LOW row, the / Defenses line saying a Tower fires "at the start of each Combat" while the Enemies line says enemies move and spawn then, with no order between them. Scored 2.7 (external-critique LOW: impact 3, ease 9). `defenseText` now reads "at each Combat, after the enemies move and spawn, it deals 2 damage to the nearest enemy within 2 hexes", as `startCombat` chains `moveEnemies`, `spawnAtNodes`, `towerAttacks`; the ruleText test pins the default and a changed defense. Next in line: the other pass 45 LOW rows (Repair 2, enemy health, Lake and Mountain case, Level II on card faces).

## Top 5 findings (scored)

### [x] [2.7] /: the Tower attack and the enemy move have no stated order
- category: external-critique
- impact: 3
- ease: 9
- next: name the order in `defenseText`, pinned in `ruleText.test.ts`
- issue: #367
- fixed: (this commit)

# Site audit — 2026-11-11 (pass 312, cloud tick)

Pass 311 gave the /config Copies of each card and Skill fields their rule line (551d569), and critique pass 45 filed 6 rows (c0e2e32). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 45 ran 1 commit ago) and so is the expand gate (pass 30 ran 9 commits ago, under 48 hours). Every build plan phase is shipped or blocked. Top of the queue: the MED critique row from pass 45, the / Defenses line saying only a Barricade stops enemies while `enemyCanEnter` keeps every enemy off every defense hex. Scored 8.1 (external-critique MED: impact 6, ease 9, x1.5 bias). `defenseText` drops the `blocksEnemies` clause and adds one sentence after the defense list: "No enemy can enter a hex with a defense on it." A ruleText test pins the default, a changed config, an empty defense list, and a defense with `blocksEnemies` false. Next in line: the pass 45 LOW rows (Tower attack order, Repair 2, enemy health, Lake and Mountain case, Level II on card faces).

## Top 5 findings (scored)

### [x] [8.1] /: the Defenses line says only a Barricade stops enemies
- category: external-critique
- impact: 6
- ease: 9
- next: one sentence for every defense in `defenseText`, pinned in `ruleText.test.ts`
- issue: #366
- fixed: (this commit)

# Site audit — 2026-11-11 (pass 311, cloud tick)

Pass 310 gave the /config Defenses on gathering nodes field its rule line (d446740). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 44 ran 10 commits ago, a few minutes under 24 hours) and so is the expand gate (pass 30 ran 7 commits ago). Every build plan phase is shipped or blocked. The Pending critique rows all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the /config Copies of each card and Copies of each Skill fields, which show no rule line. Scored 2.7 (comprehension: impact 3, ease 9). New `suppliesText` reads from config and content: "The Shop offers cards from a supply of 2 copies of each level 1 to 3 card (28 cards), and the Training Ground draft offers Skills from a supply of 1 copy of each level 1 to 3 Skill (14 Skills). Each draws from the highest level opened, or from a lower level when that one runs out.", as `buildSupplies` and `drawLevel` play it. Both fields map to it; a ruleText test pins the default and a changed config. Next in line: the Countryside and Core tiles fields.

## Top 5 findings (scored)

### [x] [2.7] /config: the Copies of each card and Copies of each Skill fields show no rule line
- category: comprehension
- impact: 3
- ease: 9
- next: add `suppliesText` and map the `supplies` group to it in `ruleLineFor`
- issue: #365
- fixed: (this commit)

# Site audit — 2026-11-11 (pass 310, cloud tick)

Pass 309 gave the /config Build levels field its rule line (99e0b5e). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 44 ran 9 commits ago, a few minutes under 24 hours) and so is the expand gate (pass 30 ran 6 commits ago). Every build plan phase is shipped or blocked. The Pending critique rows all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the next /config field with no rule line, Defenses on gathering nodes (`rulings.buildOnNode`, row 14). Scored 2.7 (comprehension: impact 3, ease 9). New `buildOnNodeText` reads from config: ticked (the default), "A defense is built on your hex or a hex next to it, one per hex. It may stand on a gathering node hex, and the node still works for Gather."; not ticked, the second sentence reads "It may not stand on a gathering node hex.", as `canBuildOn` plays it. A ruleText test pins both. Next in line: the Copies of each card and Copies of each Skill fields, and Countryside and Core tiles.

## Top 5 findings (scored)

### [x] [2.7] /config: the Defenses on gathering nodes field shows no rule line
- category: comprehension
- impact: 3
- ease: 9
- next: add `buildOnNodeText` and map `rulings.buildOnNode` to it in `ruleLineFor`
- issue: #364
- fixed: d446740

# Site audit — 2026-11-11 (pass 309, cloud tick)

Pass 308 gave the /debug intro its Copy replay sentence (55b76cf). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 44 ran 8 commits ago, under 24 hours) and so is the expand gate (pass 30 ran 4 commits ago). Every build plan phase is shipped or blocked. The Pending critique rows all edit `[needs-user-call]` items, which /oversight owns. Checked this pass: which /config fields `ruleLineFor` answers. 14 of the 67 fields have no rule line; 7 are retired or unused, and of the 7 left the Build levels field matters most, since it decides why "Buy 3 base upgrades" and "Fire Arcane Rain" are out of reach (row 78). Scored 3.6 (comprehension: impact 4, ease 9). New `buildLevelsText` reads from config: levelled (the default), "A Build card buys a base upgrade or builds a defense only up to its own level: Build I buys tier I. Build cards can buy only Shop I and Training I.", the second sentence from `upgradesReachNote`; any tier, "A Build card buys the next tier of an upgrade track and builds any defense, whatever its level.". A ruleText test pins both. Next in line: the Defenses on gathering nodes, Copies of each card and Skill, and Countryside and Core tiles fields, which also show no rule line.

## Top 5 findings (scored)

### [x] [3.6] /config: the Build levels field shows no rule line
- category: comprehension
- impact: 4
- ease: 9
- next: add `buildLevelsText` and map `rulings.buildLevels` to it in `ruleLineFor`
- issue: #363
- fixed: 99e0b5e

# Site audit — 2026-11-11 (pass 308, cloud tick)

Pass 307 gave the /debug intro its Bot step and Autoplay sentences (7a870b6). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 44 ran 7 commits ago, under 24 hours) and so is the expand gate (pass 30 ran 3 commits ago). Every build plan phase is shipped or blocked. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the critique pass 44 LOW row on /debug, where "Copy replay" copies the seed and every action as JSON but the page does not say what the copy is for, and no page loads it back. Scored 2.7 (comprehension: impact 3, ease 9). The intro now ends "Copy replay copies the seed and every action, to paste into a bug report."; the debug e2e intro test pins it. Next in line: no LOW rows remain outside the /oversight-owned /decisions items, so the next tick likely waits for the critique gate or hands to /expand.

## Top 5 findings (scored)

### [x] [2.7] /debug: Copy replay does not say what the copied replay is for
- category: external-critique
- impact: 3
- ease: 9
- next: add the Copy replay sentence to the intro
- issue: #362
- fixed: 55b76cf

# Site audit — 2026-11-10 (pass 307, cloud tick)

Pass 306 capitalised the /credits enemy die faces (00f4b35). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 44 ran 6 commits ago, today) and so is the expand gate (pass 30 ran 2 commits ago). Every build plan phase is shipped or blocked. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the critique pass 44 LOW row on /debug, where the intro explains the log tags but not Bot step or Autoplay, and the actions heading says "Legal actions". Scored 2.7 (voice: impact 3, ease 9). The intro now says "Bot step lets the bot choose the next action. Autoplay lets the bot play up to 5000 actions, usually to the end of the run.", reading the number from AUTOPLAY_LIMIT, and the heading reads "Actions you can take (n)". A debug e2e test pins both; the a11y focus test follows the new heading. Next in line: the /debug "Copy replay" row.

## Top 5 findings (scored)

### [x] [2.7] /debug: the intro does not explain Bot step or Autoplay
- category: external-critique
- impact: 3
- ease: 9
- next: add the Bot step and Autoplay sentences to the intro; rename the actions heading
- issue: #361
- fixed: 7a870b6

# Site audit — 2026-11-10 (pass 306, cloud tick)

Pass 305 gave the /credits Fonts and Software links their own text (5242a2e). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 44 ran 5 commits ago, today) and so is the expand gate (pass 30 ran 2 commits ago). Every build plan phase is shipped or blocked. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the critique pass 44 LOW row on /credits, where the enemy die faces read "hit", "miss" and "special" while the action faces on the same page and the rules, /play, /config and the home page write Hit, Miss and Special. Scored 1.8 (voice: impact 2, ease 9). The three ASSETS.md rows now read "Enemy die face: Hit (claw marks)", "Enemy die face: Miss (empty)" and "Enemy die face: Special (skull)"; a CreditsPage test pins the capitals. Next in line: the two /debug intro rows.

## Top 5 findings (scored)

### [x] [1.8] /credits: the enemy die face names are lower case
- category: external-critique
- impact: 2
- ease: 9
- next: capitalise Hit, Miss and Special in the three ASSETS.md rows
- issue: #360
- fixed: 00f4b35

# Site audit — 2026-11-10 (pass 305, cloud tick)

Pass 304 gave the home page Also line its glosses (935724e), and expand pass 30 (d1664ac) filed no candidates. No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 44 ran 4 commits ago, today) and the expand gate too (pass 30 ran 1 commit ago). Every build plan phase is shipped or blocked. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the critique pass 44 LOW row on /credits, where three Software links read "MIT" and two Fonts links read "SIL OFL 1.1", so a screen-reader links list cannot tell them apart. Scored 2.8 (a11y: impact 4, ease 7). Each font and library name now links to its source (a new Source column in the ASSETS.md fonts table; a role and source on each SOFTWARE entry), and each license link reads "<name> license (<license>)". A CreditsPage test pins the roles, the source links and that no Fonts or Software link name repeats. Font designers are not named yet. Next in line: the enemy face case row, then the /debug intro rows.

## Top 5 findings (scored)

### [x] [2.8] /credits: the Software and Fonts links repeat the same link text
- category: external-critique
- impact: 4
- ease: 7
- next: link names to sources, give libraries a role, make license link text unique
- issue: #359
- fixed: 5242a2e

# Site audit — 2026-11-10 (pass 304, cloud tick)

Pass 303 gave the home page knockout line the free base hex and the 1-round delay (6aacbc9). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 44 ran 2 commits ago) and so is the expand gate (pass 29 ran 19 commits ago, about 43 hours). Every build plan phase is shipped or blocked. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the critique pass 44 LOW row on /, where the closing "Also:" line said what only the Decisions page is for. Scored 2.7 (comprehension: impact 3, ease 9). The line now glosses the Tile sheet (every map tile, hex by hex), the Config page (change a rule for your next runs) and Credits (every asset and its license), from their route descriptions; a HomePage test pins the three glosses. Next in line: the /credits link text and enemy face case rows, then the /debug intro rows.

## Top 5 findings (scored)

### [x] [2.7] /: the closing Also line glosses only the Decisions page
- category: external-critique
- impact: 3
- ease: 9
- next: add a short gloss after the Tile sheet, Config and Credits links
- issue: #358
- fixed: 6aacbc9

# Site audit — 2026-11-10 (pass 303, cloud tick)

Pass 302 gave the /config Forced reveal every field its line (ea2b332), and critique pass 44 (25c7d0c) filed 6 findings. No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 44 ran 1 commit ago) and so is the expand gate (pass 29 ran 18 commits ago, under 48 hours). Every build plan phase is shipped or blocked. The top row is the pass 44 MED finding: the knockout line on the home page and the /play start panel says a knocked-out player comes back next round, but not where, or that a full base keeps them out 1 more round (Spec v2 14.4). Scored 5.4 (external-critique MED: impact 4, ease 9, x1.5 bias). `knockoutText` now reads "A player at 0 health is knocked out and comes back at the start of the next round on a free base hex, with half of their maximum health, rounded up. If no base hex is free, they stay out 1 more round." then the losses, as `returnKnockedOut` and `freeFigurePlaces` play it (a free base hex has no enemy and room under the figure limit). The ruleText and HomePage tests pin it; the playtest kit was regenerated.

## Top 5 findings (scored)

### [x] [5.4] /: the knockout line does not say where a player comes back, or that a full base delays it
- category: external-critique
- impact: 4
- ease: 9
- next: extend `knockoutText` with the round start, the free base hex and the 1-round delay
- issue: #357
- fixed: (this commit)

# Site audit — 2026-11-10 (pass 302, cloud tick)

Pass 301 gave the /config Blocked enemy field its line (ed35cf9). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 43 ran 10 commits ago, just under 24 hours) and so is the expand gate (pass 29 ran 16 commits ago, about 40 hours). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. So this pass takes the next field on the pass 284 list: Forced reveal every shows no line, so a playtester who turns it on sees no line saying when a tile is revealed without a step. Scored 3.6 (comprehension: impact 4, ease 9). The new `forcedRevealText` (Spec v2 6.7, row 63) reads "A tile is revealed only when a player steps off the edge of the map." while it is off (the default); set to N it reads "At round end, if no tile was revealed in the last N rounds and the tile deck is not empty, the top tile is revealed in the open slot nearest the base.", as `forcedRevealDue` and `forcedReveal` play it. `ruleLineFor` maps `clock.forcedRevealEvery` to it; a ruleText test pins off, 3 and 1. Still without a line: the supply copies, the tile counts, Defenses on gathering nodes and Build levels.

## Top 5 findings (scored)

### [x] [3.6] /config: the Forced reveal every field shows no rule line
- category: comprehension
- impact: 4
- ease: 9
- next: add `forcedRevealText` and map `clock.forcedRevealEvery` to it in `ruleLineFor`
- issue: #356
- fixed: (this commit)

# Site audit — 2026-11-10 (pass 301, cloud tick)

Pass 300 gave the /config Figures per hex field its line (63b5033). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 43 ran 9 commits ago, about 22 hours) and so is the expand gate (pass 29 ran 15 commits ago, about 39 hours). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. So this pass takes the next field on the pass 284 list: Blocked enemy shows no line, so a playtester who changes it is not told what blocks an enemy or what a blocked enemy does. Scored 3.6 (comprehension: impact 4, ease 9). The new `blockedPathText` (Spec v2 9.7, rows 2, 39) reads "Enemies, player figures, Barricades, Towers, lakes and mountains block an enemy. If every path to its target is blocked, the enemy moves toward the next nearest target; if no path reaches any target, it does not move." from config; in wait mode the enemy "waits where it is", as `chooseRoute` and `pathNextTo` play it. `ruleLineFor` maps `rulings.blockedPathRule` to it; a ruleText test pins both modes. Still without a line: the supply copies, the tile counts, Forced reveal, Defenses on gathering nodes and Build levels.

## Top 5 findings (scored)

### [x] [3.6] /config: the Blocked enemy field shows no rule line
- category: comprehension
- impact: 4
- ease: 9
- next: add `blockedPathText` and map `rulings.blockedPathRule` to it in `ruleLineFor`
- issue: #355
- fixed: (this commit)

# Site audit — 2026-11-10 (pass 300, cloud tick)

Pass 299 gave the /config Smallest deck and Bought cards fields their line (b0a3361). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 43 ran 8 commits ago, about 22 hours) and so is the expand gate (pass 29 ran 14 commits ago, about 38 hours). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. So this pass takes the next field on the pass 284 list: Figures per hex shows no line, so a playtester who changes it is not told that the limit holds on the base too, that a figure cannot move into a full hex, or that a knocked-out player with no free base hex stays out. Scored 3.6 (comprehension: impact 4, ease 9). The new `figuresPerHexText` (Spec v2 3.8, 4.6, 14.4, row 16) reads "A hex holds at most 1 player figure, on the base too: you cannot move into a hex where another figure stands, and a knocked-out player who finds no free base hex stays out until the next round start." from config, as `blockedByFigure` and `returnKnockedOut` play it; `ruleLineFor` maps `rulings.figuresPerHex` to it; a ruleText test pins it at 1 and 2. Still without a line: the supply copies, the tile counts, Blocked enemy, Forced reveal, Defenses on gathering nodes and Build levels.

## Top 5 findings (scored)

### [x] [3.6] /config: the Figures per hex field shows no rule line
- category: comprehension
- impact: 4
- ease: 9
- next: add `figuresPerHexText` and map `rulings.figuresPerHex` to it in `ruleLineFor`
- issue: #354
- fixed: (this commit)

# Site audit — 2026-11-10 (pass 299, cloud tick)

Pass 298 gave the /tiles lede the reveal line (64cb599). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 43 ran 7 commits ago, under 24 hours) and so is the expand gate (pass 29 ran 13 commits ago, about 37 hours). Every build plan phase is shipped or blocked. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. So this pass goes back to the pass 284 list of /config fields `ruleLineFor` still gives no line, and takes Smallest deck with Bought cards, which only together say when a starter card leaves. Scored 3.6 (comprehension: impact 4, ease 9). The new `boughtCardsText` (Spec v2 13.1, 18.1, row 44) reads "A card you buy goes to your discard pile and adds to your deck; no starter card leaves it." from config; in replace-starter mode it reads "then, if you have more than 10 cards, you return a starter card from your deck or discard pile and it leaves the game.", as `returnableStarters` plays it. `ruleLineFor` maps `deck.minimumSize` and `options.boughtCards` to it; a ruleText test pins both modes. Still without a line: the supply copies, the tile counts, Figures per hex, Blocked enemy, Forced reveal, Defenses on gathering nodes and Build levels.

## Top 5 findings (scored)

### [x] [3.6] /config: the Smallest deck and Bought cards fields show no rule line
- category: comprehension
- impact: 4
- ease: 9
- next: add `boughtCardsText` and map `deck.minimumSize` and `options.boughtCards` to it in `ruleLineFor`
- issue: #353
- fixed: (this commit)

# Site audit — 2026-11-10 (pass 298, cloud tick)

Pass 297 labelled the /play undo tick box "Allow undo" (87e4658). No issues are open for triage. The critique gate is closed (pass 43 ran 6 commits ago, under 24 hours) and so is the expand gate (pass 29 ran 13 commits ago, under 48 hours). Every build plan phase is shipped or blocked. This pass takes the last open pass 43 row: the /tiles lede says tiles are "drawn" but not when a tile joins the map. Scored 3.6 (impact 3, ease 8; comprehension, no bias). The lede now prints `revealText` from content after the draw order: "Step off the edge of the map to reveal a new tile; the step costs N movement." A TileSheet test pins the line and its cost from config. The remaining Pending critique rows are /decisions items that edit `[needs-user-call]` AUDIT items, which wait for /oversight.

## Top 5 findings (scored)

### [x] [3.6] /tiles: the lede says tiles are "drawn", but not when a tile joins the map (critique pass 43)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: add the reveal rule line after the lede, from the rule text
- issue: #352
- fixed: (this commit)

# Site audit — 2026-11-09 (pass 297, cloud tick)

Pass 296 gave Shop offers and card faces the "currency" unit (805b259). No issues are open for triage. The critique gate is closed (pass 43 ran 5 commits ago) and so is the expand gate (pass 29 ran 12 commits ago, under 48 hours). Every build plan phase is shipped or blocked. This pass takes the next pass 43 LOW row: the /play footer labels the undo tick box "Developer: allow undo", beside Sound and 3D dice. Undo shipped as a player option in phase 13 and shows in production, unlike the real dev tools (`import.meta.env.DEV` only). Scored 4.0 (impact 3, ease 8; comprehension, no bias). The tick box now reads "Allow undo". The polish e2e pins the label and that ticking it shows "Undo last decision". Next in line: the /tiles reveal line (LOW).

## Top 5 findings (scored)

### [x] [4.0] /play: the footer shows a "Developer: allow undo" tick box beside the player options (critique pass 43)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: label it "Allow undo"
- issue: #351
- fixed: (this commit)

### [ ] [3.6] /tiles: the lede says tiles are "drawn", but not when a tile joins the map (critique pass 43)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: add the reveal rule line after the lede, from the rule text

# Site audit — 2026-11-09 (pass 296, cloud tick)

Pass 295 gave the /play player panel each player's Skills list (d2fa477). No issues are open for triage. The critique gate is closed (pass 43 ran 4 commits ago) and so is the expand gate (pass 29 ran 10 commits ago, under 48 hours). Every build plan phase is shipped or blocked. Every pass 43 MED row has shipped, so this pass takes the top LOW row: Shop offers and card faces print "Cost 3" with no unit, next to upgrade prices that say "materials". Scored 4.5 (impact 3, ease 9; voice, no bias). `cardPriceText` in `CardView.tsx` (Table 8, card supplies cost in currency) now prints "Cost 3 currency" on Shop offers and card faces. A CardView test and a BasePanel test pin it. Next in line: the developer undo tick box in the /play footer (LOW), then the /tiles reveal line (LOW).

## Top 5 findings (scored)

### [x] [4.5] /play: Shop offers and card faces show "Cost 3" with no unit (critique pass 43)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: show "Cost 3 currency" on Shop offers and card faces
- issue: #350
- fixed: (this commit)

### [ ] [4.0] /play: the footer shows a "Developer: allow undo" tick box beside the player options (critique pass 43)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: label it "Allow undo" or move it to the dev tools

# Site audit — 2026-11-09 (pass 295, cloud tick)

Pass 294 gave the /play start panel the round line (2ab93b8). No issues are open for triage. The critique gate is closed (pass 43 ran 3 commits ago) and so is the expand gate (pass 29 ran 8 commits ago, under 48 hours). Every build plan phase is shipped or blocked. This pass takes the last pass 43 MED row: under Engagements Combat the player cannot see their Skills or ranges before choosing where to engage. Scored 7.2 (impact 6, ease 8, x1.5 bias). The player panel now lists each player's Skills read-only under their tracks (name, the faces it needs, `skillText` with its range from content), in every phase and for every seat. Two PlayerPanel tests pin the list solo and in co-op. Next in line: the pass 43 LOW rows (Shop "Cost" unit, the developer undo tick box).

## Top 5 findings (scored)

### [x] [7.2] /play: no Skills or ranges in view before engaging (critique pass 43)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: list the player's Skills read-only in the player panel
- issue: #349
- fixed: (this commit)

# Site audit — 2026-11-09 (pass 294, cloud tick)

Pass 293 gave the /play start panel and the home page the enemy-move line (e915510). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 43 ran 2 commits ago) and so is the expand gate (pass 29 ran 8 commits ago, under 48 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). This pass takes the next pass 43 MED row: /play says when Combat ends but never when Prepare ends. Scored 8.1 (impact 6, ease 9, x1.5 bias). The start panel intro now reads the goal, then `roundText` (Spec v2 5.1, 5.3, 16.4, 16.8) from config, then the knockout line; with 2 or more players allowed it also says how players share one screen. A StartPanel test pins the round line under the default config and under a solo-only config (no shared-screen sentence), and the a11y e2e pins the intro order. Next in line: the Skills list in the player panel (MED), then the pass 43 LOW rows.

## Top 5 findings (scored)

### [x] [8.1] /play: the start panel never says when Prepare ends (critique pass 43)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: add the `roundText` round line to the start panel
- issue: #348
- fixed: (this commit)

### [ ] [5.4] /play: the player cannot see their Skills or ranges before engaging (critique pass 43)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: read-only Skill list in the player panel in Prepare and Combat

### [ ] [4.5] /play: Shop offers and card faces show "Cost 3" with no unit (critique pass 43)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: show "Cost 3 currency" on Shop offers and card faces

# Site audit — 2026-11-09 (pass 293, cloud tick)

Pass 292 gave the /config Move cost next to an enemy field its line (add46fe), and critique pass 43 filed 6 rows (b44072d). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 43 ran 1 commit ago) and so is the expand gate (pass 29 ran 7 commits ago, under 48 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The new pass 43 MED rows are actionable from cloud; the bias (external-critique MED, x1.5) puts them on top. This pass takes the enemy-move row: no page a player reads before a run says that enemies move at each Combat, or how far. Scored 8.1 (impact 6, ease 9, x1.5). The /play start panel's Combat hint and the home page Enemies item now add `enemyMoveText` (Spec v2 7.5) from config, the line /config already prints; both Combat choices move enemies (`advance.ts` runs `moveEnemies` for each), so the hint names it under both. Tests pin the home item and the start panel hint at 1 hex under both choices. Next in line: the pass 43 round line on the /play start panel (MED), then the Skills list in the player panel (MED).

## Top 5 findings (scored)

### [x] [8.1] /play and /: no page before a run says when and how far enemies move (critique pass 43)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: add `enemyMoveText` to the start panel Combat hint and the home Enemies item
- issue: #347
- fixed: (this commit)

### [ ] [8.1] /play: the start panel never says when Prepare ends (critique pass 43)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: add the `roundText` round line to the start panel

### [ ] [5.4] /play: the player cannot see their Skills or ranges before engaging (critique pass 43)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: read-only Skill list in the player panel in Prepare and Combat

# Site audit — 2026-11-09 (pass 292, cloud tick)

Pass 291 gave the /config Rolls per engagement field its line (fc1932a). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 42 ran 10 commits ago, just under 24 hours) and so is the expand gate (pass 29 ran 5 commits ago). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. So this pass takes the next field on the pass 284 list: Move cost next to an enemy shows no line, so a playtester who sets it to 2 is not told that no step enters an enemy's hex or that Blink ignores the extra cost. Scored 3.6 (comprehension: impact 4, ease 9). The new `moveCostText` (Spec v2 6.9, row 76) reads "You cannot move into a hex that has an enemy, and a step onto a hex next to an enemy costs 1, the same as each step." from config; above 1 it reads "costs 2 movement instead of 1; Blink ignores that cost.", naming the cards whose Move has `ignoreEnemyCost` from content, as `moveCost` plays it. `ruleLineFor` maps `combat.moveCostNextToEnemy` to it; a ruleText test pins it at 1 and 2. Still without a line: Smallest deck, the supply copies, the tile counts, Bought cards, Figures per hex, Blocked enemy, Forced reveal, Defenses on gathering nodes and Build levels.

## Top 5 findings (scored)

### [x] [3.6] /config: the Move cost next to an enemy field shows no rule line
- category: comprehension
- impact: 4
- ease: 9
- next: add `moveCostText` and map `combat.moveCostNextToEnemy` to it in `ruleLineFor`
- issue: #346
- fixed: (this commit)

# Site audit — 2026-11-09 (pass 291, cloud tick)

Pass 290 gave the /config Enemy move field its line (fb9904e). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 42 ran 9 commits ago, about 23 hours) and so is the expand gate (pass 29 ran 4 commits ago). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. So this pass takes the next field on the pass 284 list: Rolls per engagement shows no line, so a playtester who changes it is not told that the first roll counts, that you keep dice between rolls, or that the enemy dice and a card's Reroll sit outside the limit. Scored 3.6 (comprehension: impact 4, ease 9). The new `rollsText` (Spec v2 7.8 steps 2, 3 and 6) reads "In an engagement you roll all your dice, then keep the dice you want and roll the others again, up to 3 rolls in all. The enemy dice roll only once, and a card's Reroll does not count as a roll." from config, the count `rollsUsed` keeps (the first roll is 1), and `ruleLineFor` maps `combat.maxRolls` to it; a ruleText test pins it at 3, 2 and 1. Still without a line: Move cost next to an enemy, Smallest deck, the supply copies, the tile counts, Bought cards, Figures per hex, Blocked enemy, Forced reveal, Defenses on gathering nodes and Build levels.

## Top 5 findings (scored)

### [x] [3.6] /config: the Rolls per engagement field shows no rule line
- category: comprehension
- impact: 4
- ease: 9
- next: add `rollsText` and map `combat.maxRolls` to it in `ruleLineFor`
- issue: #345
- fixed: (this commit)

# Site audit — 2026-11-09 (pass 290, cloud tick)

Pass 289 gave the /config spawn fields one verb and made the Spawn range help read in order (c7b5f85). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 42 ran 8 commits ago, about 21 hours) and so is the expand gate (pass 29 ran 3 commits ago). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. So this pass goes back to the pass 284 list of /config fields `ruleLineFor` still gives no line, and takes the next one: the Enemy move field never says when enemies move, in which order, or where they stop. Scored 3.6 (comprehension: impact 4, ease 9). The new `enemyMoveText` (Spec v2 7.5) reads "At each Combat, before the spawn nodes spawn, each enemy, oldest first, moves up to 2 hexes toward its target and stops next to it." from config, the same order `moveEnemies` and `startCombat` play, and `ruleLineFor` maps `combat.enemyMoveHexes` to it plus `targetOrderText`; a ruleText test pins it at 2 and at 1 hex. Still without a line: Rolls per engagement, Move cost next to an enemy, Smallest deck, the supply copies, the tile counts, Bought cards, Figures per hex, Blocked enemy, Forced reveal, Defenses on gathering nodes and Build levels.

## Top 5 findings (scored)

### [x] [3.6] /config: the Enemy move field shows no rule line
- category: comprehension
- impact: 4
- ease: 9
- next: add `enemyMoveText` and map `combat.enemyMoveHexes` to it plus `targetOrderText` in `ruleLineFor`
- issue: #344
- fixed: (this commit)

# Site audit — 2026-11-09 (pass 289, cloud tick)

Pass 288 named the highest open level Skill supply in the Skills revealed help (74c1915). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 42 ran 7 commits ago, about 21 hours) and so is the expand gate (pass 29 ran 2 commits ago). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. The last open pass 42 row is the [LOW] Spawn pressure wording: New tile waits says "add enemies at every Combat" while the other spawn fields say "gets 1 grunt at each Combat", and the Spawn range help puts its list between subject and verb. Scored 3.6 (external-critique LOW: impact 4, ease 9). `spawnText` now reads "Each new tile's spawn nodes get enemies at each Combat." (Spec v2 7.3, row 66); the Spawn range help reads "A spawn node spawns only when a player figure, a Barricade, a Tower or the base is within this many hexes." and `siteText` names the same list (row 70, `nodeInRange`); the /debug reveal line and the playtest protocol follow. Next in line: the /oversight-owned /decisions rows; no other open critique row is actionable from cloud.

## Top 5 findings (scored)

### [x] [3.6] /config: the Spawn pressure fields use three verbs, and the Spawn range help is hard to parse (critique pass 42)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: "get enemies at each Combat" in `spawnText`; rewrite the `spawn.nodeRange` help; name the same list in `siteText`
- issue: #343
- fixed: (this commit)

# Site audit — 2026-11-09 (pass 288, cloud tick)

Pass 287 gave the /config Base fields a base line (23e3a42), and expand pass 29 filed 1 candidate (48c4f73). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 42 ran 6 commits ago, about 19 hours) and so is the expand gate (pass 29 just ran). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. The two open pass 42 [LOW] /config rows tie at 3.6 (external-critique LOW: impact 4, ease 9); the cheaper one wins: the Skills revealed help says "from the top of the supply", but there is one Skill supply for each level. The help now reads "New Skills each player looks at in a draft, from the top of the highest open level Skill supply." (Spec v2 11.6), which is the supply `draft.ts` draws from. Next in line: the pass 42 [LOW] Spawn pressure wording row.

## Top 5 findings (scored)

### [x] [3.6] /config: the Skills revealed help does not say which Skill supply (critique pass 42)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: name the highest open level Skill supply in the `draft.reveal` help
- issue: #342
- fixed: (this commit)

# Site audit — 2026-11-08 (pass 287, cloud tick)

Pass 286 made the enemy die line say the enemy dice hit you (8cb7ef3). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 42 ran 4 commits ago) and so is the expand gate (pass 28 ran 19 commits ago, about 36 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. The top open row is pass 42's [LOW]: the Starting base health field shows the whole Defenses line, and Health per upgrade shows none. Scored 3.6 (external-critique LOW: impact 4, ease 9). The new `baseText` (Spec v2 8.2, 11.3) reads "The base starts with 20 health. Each base upgrade adds 5 to its maximum health and to its health." from config, and `ruleLineFor` maps both Base fields to it; ruleText tests pin both at default and changed values. Next in line: the two other pass 42 [LOW] /config rows.

## Top 5 findings (scored)

### [x] [3.6] /config: the Base fields show the whole Defenses line, or none (critique pass 42)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: add `baseText` and map `base.startingHealth` and `base.healthPerUpgrade` to it in `ruleLineFor`
- issue: #341
- fixed: (this commit)

# Site audit — 2026-11-08 (pass 286, cloud tick)

Pass 285 named the seat scaling and the spawn ramp in the /config spawn fields' line (2612c69). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 42 ran 3 commits ago) and so is the expand gate (pass 28 ran 18 commits ago, about 30 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The Pending MED critique rows edit `[needs-user-call]` items, which /oversight owns. The top open row is pass 42's [LOW]: the enemy die line says a Miss does no damage, then "every enemy die hits you at once". Scored 3.6 (external-critique LOW: impact 4, ease 9). `enemyHitText` now uses the rules' words, "the enemy dice hit you at once" (Spec v2 7.8 step 7); the playtest protocol is regenerated. Next in line: the three other pass 42 [LOW] /config rows.

## Top 5 findings (scored)

### [x] [3.6] /config: the enemy die line says a Miss does no damage, then that every die hits (critique pass 42)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: use the rules' words in `enemyHitText`
- issue: #340
- fixed: (this commit)

# Site audit — 2026-11-08 (pass 285, cloud tick)

Pass 284 gave the /config enemy die fields their line (23d4b52); critique pass 42 filed 6 rows and its home Combat row shipped (42279ab). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 42 ran 2 commits ago) and so is the expand gate (pass 28 ran 17 commits ago, about 34 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The top Pending critique row is pass 42's [MED]: with the spawn ramp or seat scaling on, `siteText` drops the count and says "gets grunts at each Combat", so the /config spawn fields' line says less than the help. Scored 6.3 (external-critique MED: impact 6, ease 7, bias 1.5). `siteText` now reads `spawnCount`'s two terms: "gets 1 grunt for each 2 seats, rounded up, at each Combat" and ", and 1 more for every N rounds after round 1" (or "each round" at 1); ruleText tests pin ramp, seats and both. Next in line: the four pass 42 [LOW] /config rows, then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [6.3] /config: the spawn fields' rule line says only "grunts" with the ramp or seat scaling on (critique pass 42)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: name the seat scaling and the ramp in `siteText`
- issue: #339
- fixed: (this commit)

# Site audit — 2026-11-08 (pass 284, cloud tick)

Pass 283 gave the /config spawn ramp, seats, range and maximum level fields their rule line (71630e8). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 41 ran 10 commits ago, just under 24 hours) and so is the expand gate (pass 28 ran 14 commits ago, about 28 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass listed every /config field `ruleLineFor` still gives no line. No existing phrase reads the rest, so this pass added one for the closest group: Enemy die faces and Special damage show no line, and the Hit damage field's line (`enemyHitText`) never names the damage it sets. Scored 3.6 (comprehension: impact 4, ease 9). The new `enemyDieText` (Spec v2 Table 4) reads "An enemy die has 2 Hit faces, 3 Miss faces and 1 Special face. A Hit deals 1 damage, a Special 2, a Miss none." from config, and `ruleLineFor` maps the three fields to it plus `enemyHitText`; ruleText tests pin it at default and changed values. Still without a line: Rolls per engagement, Enemy move, Move cost next to an enemy, Health per upgrade, Smallest deck, the supply copies, the tile counts, Bought cards, Figures per hex, Blocked enemy, Forced reveal, Defenses on gathering nodes and Build levels (each needs a new phrase), plus the unused and retired fields. The critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [3.6] /config: Enemy die faces, Hit damage and Special damage show no die line (audit)
- category: content-gaps (comprehension)
- impact: 4
- ease: 9
- next: add `enemyDieText` (Table 4) and map `combat.engage.enemyDie`, `hitDamage`, `specialDamage` to it plus `enemyHitText` in `ruleLineFor`
- issue: #337
- fixed: (this commit)

# Site audit — 2026-11-08 (pass 283, cloud tick)

Pass 282 gave the /config start and base health fields their rule line (3d0184d). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 41 ran 9 commits ago, about 23 hours) and so is the expand gate (pass 28 ran 13 commits ago, about 27 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass went on down the list of /config fields `ruleLineFor` gives no line. Four more are fields an existing phrase already reads: Spawn ramp every, Spawns scale with seats and Spawn range (the tile sheet's spawn node phrase, `siteText`), and Maximum level (`levelText`, "The level stops at N."). A playtester who changes one of them sees no "With these values" line. Scored 3.6 (comprehension: impact 4, ease 9). `ruleLineFor` now maps the three spawn fields to "A spawn node ...; an elite spawn node ..." built from `siteText`, and `options.maxLevel` to `levelText`; ruleText tests pin each. Next in line: the /oversight-owned /decisions rows. The critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [3.6] /config: Spawn ramp every, Spawns scale with seats, Spawn range and Maximum level show no rule line (audit)
- category: content-gaps (comprehension)
- impact: 4
- ease: 9
- next: map `spawn.rampEvery`, `spawn.perSeat`, `spawn.nodeRange` to a spawn node line from `siteText`, and `options.maxLevel` to `levelText`, in `ruleLineFor`
- issue: #336
- fixed: (this commit)

# Site audit — 2026-11-08 (pass 282, cloud tick)

Pass 281 gave the /config Skills revealed, Shop and Co-op order fields their rule line (bff296e). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 41 ran 8 commits ago, about 22 hours) and so is the expand gate (pass 28 ran 12 commits ago, about 26 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass went on from pass 281's list of /config fields that `ruleLineFor` gives no line. Five more are fields the home page lines already read: Maximum health, Starting dice, Starter Skills and Deck and hand preset (`startText`), and Starting base health (`defenseText`). A playtester who changes one of them sees no "With these values" line. Scored 3.6 (comprehension: impact 4, ease 9). `ruleLineFor` now maps the four start fields to `startText` and `base.startingHealth` to `defenseText`. ruleText tests pin each, and the "others get none" check now uses Copies of each card. Next in line: the /oversight-owned /decisions rows. The critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [3.6] /config: Maximum health, Starting dice, Starter Skills, Deck preset and Starting base health show no rule line (audit)
- category: content-gaps (comprehension)
- impact: 4
- ease: 9
- next: map `player.maxHealth`, `player.startingDice`, `player.starterSkills`, `deck.preset` to `startText` and `base.startingHealth` to `defenseText` in `ruleLineFor`
- issue: #335
- fixed: (this commit)

# Site audit — 2026-11-08 (pass 281, cloud tick)

Pass 280 reworded the /config draft cadence help and gave it a rule line (b8e6e1b). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 41 ran 7 commits ago, about 21 hours) and so is the expand gate (pass 28 ran 11 commits ago, about 25 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass listed every /config field `ruleLineFor` gives no line, and found four the home page lines already read: Skills revealed (`trainingText`), Shop offers and Shop timing (`shopText`), and Co-op Prepare order (`roundText`). A playtester who changes one sees no "With these values" line, while Draft every N rounds, beside Skills revealed, shows one. Scored 3.6 (comprehension: impact 4, ease 9). `ruleLineFor` now maps the four fields to those lines, and ruleText tests pin each. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [3.6] /config: Skills revealed, Shop offers, Shop timing and Co-op Prepare order show no rule line (audit)
- category: content-gaps (comprehension)
- impact: 4
- ease: 9
- next: map `draft.reveal`, `shop.offers`, `rulings.shopTiming` and `rulings.coopPrepareOrder` in `ruleLineFor`
- issue: #334
- fixed: (this commit)

# Site audit — 2026-11-08 (pass 280, cloud tick)

Pass 279 named the player in the /play Skill draft opening and skip log lines (56ff19b). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 41 ran 6 commits ago, about 20 hours) and so is the expand gate (pass 28 ran 10 commits ago, about 24 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top finding, from critique pass 41: the /config "Draft every N rounds" help reads "at 2, in rounds 2, 4 and 6", as if drafts stop at round 6, and the field has no "With these values" line. Scored 3.6 (critique LOW comprehension: impact 4, ease 9). The help now reads "With the Training Ground open, a draft happens every N rounds. At 2: rounds 2, 4, 6 and so on.", and `ruleLineFor` prints `trainingText` for `draft.everyNRounds`, so the line follows the draft's value. Next in line: the remaining Pending critique rows edit durable `[needs-user-call]` items and wait for /oversight; the next tick audits afresh.

## Top 5 findings (scored)

### [x] [3.6] /config: the "Draft every N rounds" help example reads as if drafts stop at round 6 (critique LOW, pass 41)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: reword the `draft.everyNRounds` help ("At 2: rounds 2, 4, 6 and so on.") and add a `ruleLineFor` branch printing `trainingText`
- issue: #333
- fixed: (this commit)

# Site audit — 2026-11-08 (pass 279, cloud tick)

Pass 278 numbered the /play event log newest-highest and noted hidden lines (1ac7823). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 41 ran 5 commits ago, about 19 hours) and so is the expand gate (pass 28 ran 9 commits ago, about 23 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The pending /decisions MED rows edit durable `[needs-user-call]` items and wait for /oversight. Top finding, from critique pass 41: the /play Skill draft opening and skip log lines have no subject, while the lines beside them name the player. Scored 3.6 (critique LOW voice: impact 4, ease 9). The lines now read "Player 2's Skill draft: <a> or <b>." and "No Skills left for Player 2 to draft." in co-op, and "Your Skill draft: ..." and "No Skills left for you to draft." solo; `draftLog.test.ts` pins both. Next in line: the pass 41 LOW draft cadence help row.

## Top 5 findings (scored)

### [x] [3.6] /play: the Skill draft opening and skip log lines do not name the player (critique LOW, pass 41)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: "Player 2's Skill draft: ..." and "No Skills left for Player 2 to draft." in `describeEvent.ts` (solo: "Your Skill draft: ...")
- issue: #332
- fixed: (this commit)

### [ ] [3.6] /config: the "Draft every N rounds" help example reads as if drafts stop at round 6 (critique LOW, pass 41)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: reword the `draft.everyNRounds` help ("At 2: rounds 2, 4, 6 and so on.") and add a `ruleLineFor` branch printing `trainingText`

# Site audit — 2026-11-08 (pass 278, cloud tick)

Pass 277 named the seat in the co-op /play draft and starter-return dialogs (0b6ec28). No issues are open for triage (#223 waits for the user; #330 is this loop's own mirror). The critique gate is closed (pass 41 ran 4 commits ago, about 18 hours) and so is the expand gate (pass 28 ran 8 commits ago, about 18 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top finding, from critique pass 41: the /play event log shows the 60 newest lines in a plain `<ol>`, says nothing about older lines, and a screen reader numbers the newest line 1. Rescored 3.6 (critique LOW a11y: impact 4, since every long run passes 60 lines and the numbering misleads every screen-reader user, ease 9); it ties the draft log subjects row and wins the tie-break as the row already mirrored to a public issue (#330). The log `<ol>` is now `reversed`, and past 60 lines a muted line under the heading reads "Showing the 60 newest of N lines."; component tests pin the attribute, the note at 75 lines and no note at 60. Next in line: the pass 41 LOW rows (the draft log subjects, the draft cadence help).

## Top 5 findings (scored)

### [x] [3.6] /play: the event log hides lines past 60 without saying so, and numbers the newest line 1 (critique LOW, pass 41)
- category: external-critique (a11y)
- impact: 4
- ease: 9
- next: `reversed` on the log `<ol>`, and a muted "Showing the 60 newest of N lines" past 60
- issue: #330
- fixed: (this commit)

### [ ] [3.6] /play: the Skill draft opening and skip log lines do not name the player (critique LOW, pass 41)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: "Player 2's Skill draft: ..." and "No Skills left for Player 2 to draft." in `describeEvent.ts` (solo: "Your Skill draft: ...")

# Site audit — 2026-11-07 (pass 277, cloud tick)

Pass 276 stated the full-slots rule on the /config Draft Skill slots line (bbddbbd). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 41 ran 3 commits ago) and so is the expand gate (pass 28 ran 7 commits ago, about 11 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top finding, from critique pass 41: in co-op the /play draft, replace and starter-return dialogs name the seat ("Player 2") above the title, but the title and help lines say "you" and "your". Scored 3.6 (critique LOW voice: impact 4, ease 9). `draftPoolText`, `replaceSkillText`, `returnStarterText` and `draftFullText` take an optional seat name; the dialog passes it in co-op, so the lines read "The Skills Player 2 does not keep go to Player 2's pool.", "The Skill Player 2 replaces goes to the bottom of its supply.", "Player 2 bought a card, so a starter card leaves Player 2's deck for good." and "Player 2's 6 draft slots are full: ...". Solo, /config, / and the playtest kit keep "you". Next in line: the pass 41 LOW rows (the draft log subjects, the log cap, already mirrored as #330, and the draft cadence help).

## Top 5 findings (scored)

### [x] [3.6] /play: in co-op the draft and starter-return help says "you" under a dialog that names the seat (critique LOW, pass 41)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: pass the seat name to `draftPoolText`, `returnStarterText`, `replaceSkillText` and `draftFullText`
- issue: #331
- fixed: (this commit)

### [ ] [2.7] /play: the event log hides lines past 60 without saying so, and numbers the newest line 1 (critique LOW, pass 41)
- category: external-critique (a11y)
- impact: 3
- ease: 9
- next: `reversed` on the log `<ol>`, and a muted "Showing the 60 newest of N lines" past 60
- issue: #330

# Site audit — 2026-11-07 (pass 276, cloud tick)

Pass 275 reworded the / Skills line for the draft pool (d92b945). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 41 ran 2 commits ago) and so is the expand gate (pass 28 ran 6 commits ago, about 4 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top finding, from critique pass 41: the /config Draft Skill slots line read "Your 6 draft slots are full: the new Skill replaces a Skill.", a game moment that does not say only drafted Skills are replaced or where the old one goes (11.9). Scored 8.1 (critique MED: impact 6, ease 9, bias x1.5). A new `draftSlotsText` states the rule for the Draft Skill slots and Draft with full slots fields: "With all 6 draft slots full, a newly kept Skill replaces one of your drafted Skills, which goes to the bottom of its supply." (skip: "a player has no Skill draft"; 0 slots: "no player drafts a Skill"). The /play replace dialog adds "The Skill you replace goes to the bottom of its supply." Next in line: the pass 41 LOW rows (co-op seat voice in the draft help, draft log subjects, log cap, draft cadence help).

## Top 5 findings (scored)

### [x] [8.1] /config: the Draft Skill slots line states a game moment and does not say which Skill is replaced or where it goes (critique MED, pass 41, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: `draftSlotsText` in `ruleLineFor`; replace help line in the /play dialog
- issue: #329
- fixed: (this commit)

### [ ] [3.6] /play: in co-op the draft and starter-return help says "you" under a dialog that names the seat (critique LOW, pass 41)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: pass the seat name to `draftPoolText`, `returnStarterText` and `replaceSkillText`

# Site audit — 2026-11-07 (pass 275, cloud tick)

Pass 274 added the /decisions inline markdown unit test (8e8b4a3), and critique pass 41 filed 6 findings (290d32f). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 41 just ran) and so is the expand gate (pass 28 ran 5 commits ago, about 3 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top finding, from critique pass 41: the / Skills line says each player looks at 2 Skills, but under the default pool rule (11.6) every later draft also offers that player's pool, and the /config "Skills revealed" help has the same gap. Scored 9.0 (critique MED: impact 6, ease 10, bias x1.5, capped). `trainingText` now says "looks at 2 new Skills plus their own pool" under the pool rule and keeps "looks at 2 Skills" under the supply rule; the "Skills revealed" help says "New Skills each player looks at in a draft, from the top of the supply." Next in line: the pass 41 MED Draft Skill slots line, then the pass 41 LOW rows.

## Top 5 findings (scored)

### [x] [9.0] /: the Skills line says a draft shows 2 Skills, but later drafts add the pool (critique MED, pass 41, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 10
- next: reword `trainingText` and the "Skills revealed" help
- issue: #328
- fixed: (this commit)

### [ ] [8.1] /config: the Draft Skill slots line states a game moment and does not say which Skill is replaced or where it goes (critique MED, pass 41, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: write the rule in `ruleLineFor` and add "it goes to the bottom of its supply" to the /play dialog

# Site audit — 2026-11-07 (pass 274, cloud tick)

Pass 273 added the /play event log component test (b5e5475). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 40 ran 10 commits ago, about 22 hours) and so is the expand gate (pass 28 ran 3 commits ago, about 3 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). This pass looked again for web modules with no test: `decisions/Inline.tsx` renders the inline markdown on /decisions (bold, code, repository file links, row links) and is only checked through `DecisionsPage.test.tsx` against the live `OPEN-QUESTIONS.md`, so a reading edit can drop the case a check relied on. Scored 2.7 (tests: impact 3, ease 9). It ships ahead of a hand-off to /expand, as earlier sub-3.0 rows did, because the expand gate is closed. A new unit test uses fixed strings: bold and code, a repository path linked and a bare file name left plain, "row N" in-page or to the full table, each number after "rows" in list and range forms, and no link for "Row N", a number inside a word, or a row inside bold or code. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [2.7] /decisions inline markdown: no unit test of its own (tests)
- category: tests
- impact: 3
- ease: 9
- next: add `decisions/Inline.test.tsx`
- issue: #327
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-07 (pass 273, cloud tick)

Pass 272 labelled the Engine console Skill draft option "Keep <Skill>" (bfbd11e). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 40 ran 9 commits ago, about 19 hours) and so is the expand gate (pass 28 ran 2 commits ago, about 2 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). This pass looked again for web modules with no test: `play/PlayLog.tsx` draws the /play event log, and only its `logRuleNote` helper is tested. A change that showed the oldest line first, dropped the 60-line cap, or lost the rule note after a line would go unnoticed outside the e2e tests. Scored 2.7 (tests: impact 3, ease 9). It ships ahead of a hand-off to /expand, as earlier sub-3.0 rows did, because the expand gate is closed. A new component test checks the labelled region and heading, the newest line first with its rule note, only the 60 newest lines in a long run, and "not in the written rules" for a tag with no section. Checked this pass: /decisions links every lower-case "row N" and "rows N, M and K" in the rendered readings and checks; the capitalised "Row N" in `OPEN-QUESTIONS.md` and `plan/AUDIT.md` sits in prose the page does not render. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [2.7] /play event log: no component test for order, cap and rule notes (tests)
- category: tests
- impact: 3
- ease: 9
- next: add `play/PlayLog.test.tsx`
- issue: #326
- fixed: b5e5475

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-07 (pass 272, cloud tick)

Pass 271 handed to `/expand` (pass 28, 4961141). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 40 ran 8 commits ago, about 18 hours) and so is the expand gate (pass 28 ran 0 commits ago, about 1 hour); a second expand pass with nothing moved would be churn. Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top: the Engine console still labels a Skill draft option "Draft <Skill>" and its state row "Draft", while /play (b0967f1) and the shared event log say "keep". Pass 271's "no Draft <Skill> left" check did not cover the Engine console's `describeAction`. Scored 1.8 (voice: impact 2, ease 9). It ships ahead of a hand-off to /expand, as earlier sub-3.0 rows did, because the expand gate is closed. The action now reads "Keep <Skill>" and the state row "Skill draft"; a describeAction test pins the label. Next in line: the /oversight-owned /decisions rows; the next tick hands to /critique or /expand as their gates open.

## Top 5 findings (scored)

### [x] [1.8] Engine console: the Skill draft option says "Draft <Skill>", not "Keep" (voice)
- category: voice
- impact: 2
- ease: 9
- next: label the action "Keep <Skill>" and the state row "Skill draft"
- issue: #325
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-07 (pass 271, cloud tick)

Pass 270's /config Skills help labels shipped (7ec021c). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 40 ran 7 commits ago, about 17 hours) and so is the expand gate (pass 27 ran 9 commits ago, about 22 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every critique pass 40 row has shipped. No finding the loop can ship scores 3.0 or more, so there is no actionable iterate work. Handed to `/expand` (pass 28, bold posture). The five /decisions critique rows (three MED at 8.1 with the bias, two LOW) all edit `[needs-user-call]` items and wait for /oversight. Checked this pass: no "Draft <Skill>" button or "drafts" log string is left in non-test `apps/web/src` or `packages/content/src` after b0967f1; the Shop offer and Return a starter card texts no longer reach the Exchanges bottom half under the default Combat (92c6634).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-07 (pass 270, cloud tick)

Pass 269 said "keep" on the /play Skill draft buttons and log (b0967f1). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 40 ran 6 commits ago, about 16 hours) and so is the expand gate (pass 27 ran 8 commits ago, about 22 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top: the /config "Skills you do not keep" help writes "Your pool (default):" and "Back to the supply:" while the list says "Your pool (default, written rules)" and "Back to the supply (older rule)". Scored 2.4 (critique LOW: impact 2, ease 9). It ships ahead of a hand-off to /expand, as earlier sub-3.0 rows did, because the expand gate is closed. The help now opens each choice with its exact list label, and the configMetaText 11.7 test pins both. Next in line: the /oversight-owned /decisions rows; with the critique queue otherwise drained, the next tick hands to /critique or /expand as their gates open.

## Top 5 findings (scored)

### [x] [2.4] /config: the "Skills you do not keep" help does not start each choice with its list label (external-critique LOW, pass 40)
- category: external-critique (voice)
- impact: 2
- ease: 9
- next: start each choice with its exact list label
- issue: #324
- fixed: 7ec021c

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-07 (pass 269, cloud tick)

Pass 268 named the Build card in the /tiles Base legend (da2f86d). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 40 ran 5 commits ago, about 15 hours) and so is the expand gate (pass 27 ran 8 commits ago, about 21 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top: the /play Skill draft buttons say "Draft <Skill>" and the log says "drafts" under a banner ("Choose a Skill to keep") and title ("Skill draft: keep a Skill") that say keep. Scored 2.4 (critique LOW: impact 3, ease 8). It ships ahead of a hand-off to /expand, as earlier sub-3.0 rows did, because the expand gate is closed. The buttons now read "Keep <Skill> (<faces>)" and the log "<who> keep(s) <Skill>"; a DecisionDialog test and the tenseLog test pin them, and the e2e click policies match "Keep" (not the card strip's "Keep the card"). Next in line: the /config Skills help labels row, then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [2.4] /play: the Skill draft buttons say "Draft" under a banner that says "keep" (external-critique LOW, pass 40)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: label the buttons "Keep <name> (<faces>)"
- issue: #323
- fixed: (this commit)

### [ ] [2.4] /config: the "Skills you do not keep" help does not start each choice with its list label (external-critique LOW, pass 40)
- category: external-critique (voice)
- impact: 2
- ease: 9
- next: start each choice with its exact list label

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-07 (pass 268, cloud tick)

Pass 267 added "with no enemy on it" to the Gather texts (b96be5c). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 40 ran 4 commits ago, about 16 hours) and so is the expand gate (pass 27 ran 6 commits ago, about 20 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top: the /tiles Base legend says "stand on the Base tile to buy upgrades" and never names the Build card, while / and the /play Base panel say a Build card and its materials buy an upgrade. Scored 2.7 (critique LOW: impact 3, ease 9). It ships ahead of a hand-off to /expand, as earlier sub-3.0 rows did, because the expand gate is closed. The legend now reads "stand on the Base tile and play a Build card to buy upgrades, and buy cards once Shop I is built"; the ruleText and TileView tests pin it. Next in line: the pass 40 LOW rows (Skill draft "Keep" buttons, /config Skills help labels), then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [2.7] /tiles: the Base legend does not say a Build card is needed to buy upgrades (external-critique LOW, pass 40)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: "stand on the Base tile and play a Build card to buy upgrades"
- issue: #322
- fixed: (this commit)

### [ ] [2.4] /play: the Skill draft buttons say "Draft" under a banner that says "keep" (external-critique LOW, pass 40)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: label the buttons "Keep <name> (<faces>)"

### [ ] [2.4] /config: the "Skills you do not keep" help does not start each choice with its list label (external-critique LOW, pass 40)
- category: external-critique (voice)
- impact: 2
- ease: 9
- next: start each choice with its exact list label

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-07 (pass 267, cloud tick)

Passes since 266 fixed the two pass 40 MED rows on /play (Shop offers print the default Combat half, 92c6634; the Build banner says no upgrade is in reach, cd95418). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 40 ran 3 commits ago, about 13 hours) and so is the expand gate (pass 27 ran 5 commits ago, about 19 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Four pass 40 LOW rows can ship without /oversight. Top: the Gather card, the /tiles node legend and the / Materials line never say an enemy on the hex blocks a Gather (rule 6.9), so a player learns it only from the log after the card is spent. Scored 3.2 (critique LOW: impact 4, a wasted card; ease 8). Each text now says "with no enemy on it" in every reading (node rule, off-node amount, anywhere), and a ruleText test checks all three readings. Next in line: the pass 40 LOW rows (/tiles Base legend Build card, Skill draft "Keep" buttons, /config Skills help labels), then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.2] /play: the Gather texts never say an enemy on the hex blocks it (external-critique LOW, pass 40)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: add "with no enemy on it" to the card text, the node legend and the Materials line
- issue: #321
- fixed: (this commit)

### [ ] [2.7] /tiles: the Base legend does not say a Build card is needed to buy upgrades (external-critique LOW, pass 40)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: "stand on the Base tile and play a Build card to buy upgrades"

### [ ] [2.4] /play: the Skill draft buttons say "Draft" under a banner that says "keep" (external-critique LOW, pass 40)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: label the buttons "Keep <name> (<faces>)"

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-06 (pass 266, cloud tick)

Pass 265 tested the /play board damage number (7ac55c4). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 39 ran 9 commits ago, about 23 hours) and so is the expand gate (pass 27 ran 1 commit ago). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass looked again for web modules with no test: `play/NextStepBanner.tsx` draws the line at the top of /play and holds the only buttons for stop moving, stop building, and a Tower's target. Only e2e tests read its text. A change that sent the wrong action from a button, showed a map move as a button, named a Tower target by its engine id, or lost the combat colour would go unnoticed. Scored 2.7 (tests: impact 3, ease 9). It ships ahead of a hand-off to /expand, as earlier sub-3.0 rows did, because the expand gate is closed. A new component test checks the phase and step text with no buttons during setup, a stop-moving button that sends exactly that action (and no button for the map move), and a Tower target button that names the enemy and its health but no engine id, with the banner in its combat colour. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours, and the expand gate after 20 commits or 48 hours.

## Top 5 findings (scored)

### [x] [2.7] /play: the next-step banner buttons have no component test (tests)
- category: tests
- impact: 3
- ease: 9
- next: a `NextStepBanner` component test for the step text, the actions its buttons send, Tower target labels, and the combat colour
- issue: #317
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-06 (pass 265, cloud tick)

Pass 264 renamed the /decisions proposal buttons to name the Play page (a109944). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 39 ran 7 commits ago, about 18 hours) and so is the expand gate (pass 26 ran 18 commits ago, about 43 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass looked again for web modules with no test: `play/damageFloats.ts` builds the damage number that floats off an enemy on the /play board after a target pick, and only the engagement e2e test sees one float. A change that dropped the defeated flag (the token that fades out with the number), placed a float at the wrong hex, or drew one for an enemy the state does not have would go unnoticed. Scored 2.7 (tests: impact 3, ease 9). It ships ahead of a hand-off to /expand, as earlier sub-3.0 rows did, because the expand gate is closed. A new unit test checks one float per `enemyDamaged` event at the enemy hex with its kind and amount, the defeated flag only on the enemy the same action defeats, and no float for a missing enemy or for other events. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours, and the expand gate after 20 commits or 48 hours.

## Top 5 findings (scored)

### [x] [2.7] /play: the board damage number has no unit test (tests)
- category: tests
- impact: 3
- ease: 9
- next: a `damageFloats` unit test for hex, kind, amount, the defeated flag, and missing enemies
- issue: #316
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-06 (pass 264, cloud tick)

Pass 263 tested that every icon name the app draws has a file (af1c087). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 39 ran 6 commits ago, about 18 hours) and so is the expand gate (pass 26 ran 18 commits ago, about 43 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass looked for page text that names a URL path where the nav names the page: each of the 6 proposals on /decisions has a button labelled "Try this on /play". The /config save message had the same problem and now says "the Play page" (#103). Scored 2.7 (voice: impact 3, ease 9). It ships ahead of a hand-off to /expand, as earlier sub-3.0 rows did, because the expand gate is closed. The button now reads "Try this on the Play page"; a DecisionsPage test checks that no button on the page names a path, and the e2e tests click the new label. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [2.7] /decisions: proposal buttons say "Try this on /play", a URL path (voice)
- category: voice
- impact: 3
- ease: 9
- next: label the button "Try this on the Play page"; a test checks that no /decisions button names a path
- issue: #315
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-06 (pass 263, cloud tick)

Pass 262 named the player count in the /play description (00806c6). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 39 ran 5 commits ago, about 17 hours) and so is the expand gate (pass 26 ran 17 commits ago, about 42 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass looked for web modules with no test: `icons/gameIcons.ts` has none, and every lookup into it falls back to empty markup, so an icon name with no file draws nothing. The play map draws enemies and defenses by their content id, so a new enemy or defense in the content with no icon file would be an invisible piece on the board, and a renamed die-face file a blank die. The site-to-icon map was also written out twice, in the tile sheet and the play map. Scored 2.7 (tests: impact 3, ease 9). It ships ahead of a hand-off to /expand, as earlier sub-3.0 rows did, because the expand gate is closed. `SITE_ICON` now lives once in `icons/gameIcons.ts`, typed over every site; a new unit test checks that every action and enemy die face, every content enemy and defense id, every site and every panel icon has a file, and that the markup keeps only the shapes. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [2.7] Icons: a missing icon name draws nothing and no test checks the names the app asks for (tests)
- category: tests
- impact: 3
- ease: 9
- next: one `SITE_ICON` in `icons/gameIcons.ts`, and a unit test that every name the app draws has a file
- issue: #314
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-06 (pass 262, cloud tick)

Pass 261 gave the / pitch the one tagline wording (0424f8d). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 39 ran 4 commits ago, about 15 hours) and so is the expand gate (pass 26 ran 16 commits ago, about 40 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The top row is the pass 39 /play description row: it says "defend the base together at one screen", while the home page says "on one screen" and /play also starts solo runs. Scored 2.4 (voice: impact 3, ease 8). It ships ahead of a hand-off to /expand, as earlier sub-3.0 critique rows did, because the expand gate is closed. The description now reads "Start a run in the browser: 1 to 4 players on one screen defend the base, build their dice and last as many rounds as they can.", with the player count from `playersText`, as the home page has it; a routes test ties the two and bars "together" and "at one screen". Next in line: the /oversight-owned /decisions rows; with no other actionable row, the next tick with the expand gate open hands to /expand.

## Top 5 findings (scored)

### [x] [2.4] /play description says "at one screen" and "together" for a page that starts solo runs (critique LOW, pass 39)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: reword the /play description to the suggested fix, player count from `playersText`
- issue: #313
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-06 (pass 261, cloud tick)

Pass 260 left /debug out of the sitemap (a245cec). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 39 ran 3 commits ago, about 14 hours) and so is the expand gate (pass 26 ran 15 commits ago, about 40 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The top row is the pass 39 tagline row: the / pitch says "Defend the base, build your dice", while the home description, the manifest, the preview-image alt and the og-card image say "Defend the base together". Scored 2.7 (voice: impact 3, ease 9). It ships ahead of a hand-off to /expand, as earlier sub-3.0 critique rows did, because the expand gate is closed. `TAGLINE` in `apps/web/src/router.tsx` is now the one wording: the pitch, the home description (which the manifest test already ties to the manifest) and the preview-image alt read it. A HomePage test ties all four to it and to the og-card script's line, and the smoke e2e test checks the served pitch. Next in line: the /play description; then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [2.7] / and the head word the tagline two ways ("together") (critique LOW, pass 39)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: one wording from one constant for the pitch and the descriptions
- issue: #312
- fixed: (this commit)

### [ ] [2.4] /play description says "at one screen" and "together" for a page that starts solo runs (critique LOW, pass 39)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: reword the /play description to the suggested fix

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-06 (pass 260, cloud tick)

Pass 259 gave iOS the manifest's home-screen label (516c4f4). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 39 ran 2 commits ago, about 14 hours) and so is the expand gate (pass 26 ran 14 commits ago, about 39 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The top row is the pass 39 sitemap row: `public/sitemap.xml` lists /debug, the engine console, which is a shell-served design tool with no content until its script runs. Scored 3.2 (seo: impact 4, ease 8). The sitemap now leaves /debug out; `SITEMAP_PATHS` in `apps/web/src/routes.tsx` names the routes it lists (every route but a shell-served tool), a unit test ties the file to it, and the smoke e2e test checks the served sitemap lists every nav page but the engine console. /play stays listed: it is a shell, but it is the game. Next in line: the pitch and descriptions word the tagline two ways; the /play description; then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.2] /sitemap.xml lists /debug, a shell-served design tool (critique LOW, pass 39)
- category: external-critique (seo)
- impact: 4
- ease: 8
- next: drop shell-served tool routes from the sitemap, with a test that it lists only prerendered routes
- issue: #311
- fixed: (this commit)

### [ ] [2.7] / and the head word the tagline two ways ("together") (critique LOW, pass 39)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: one wording from one constant for the pitch and the descriptions

### [ ] [2.4] /play description says "at one screen" and "together" for a page that starts solo runs (critique LOW, pass 39)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: reword the /play description to the suggested fix

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-05 (pass 259, cloud tick)

Pass 258 linked a web app manifest with home-screen icons (0bc9e92), and critique pass 39 then filed four LOW rows (330c0df). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 39 ran 1 commit ago) and so is the expand gate (pass 26 ran 13 commits ago, about 24 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Of the four new critique rows, the iOS home-screen label is the cheapest: the shell names no `apple-mobile-web-app-title`, so iOS labels a home-screen icon with the page title, which differs per page ("Play - Survival Dice-Builder"), instead of the manifest's "Dice-Builder". Scored 3.6 (seo: impact 4, every iOS home-screen add; ease 9). The shell now names `apple-mobile-web-app-title` with the manifest short_name; a unit test ties the two together, and the smoke e2e test checks the served tag. Next in line: the other pass 39 rows (the sitemap lists /debug; the pitch and descriptions word the tagline two ways; the /play description), then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.6] Every page: no apple-mobile-web-app-title, so iOS labels home-screen icons with the page title (critique LOW, pass 39)
- category: external-critique (seo)
- impact: 4
- ease: 9
- next: name `apple-mobile-web-app-title` with the manifest short_name in `apps/web/index.html`, with tests
- issue: #310
- fixed: (this commit)

### [ ] [3.2] /sitemap.xml lists /debug, a shell-served design tool (critique LOW, pass 39)
- category: external-critique (seo)
- impact: 4
- ease: 8
- next: drop shell-served tool routes from the sitemap, with a test that it lists only prerendered routes

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-05 (pass 258, cloud tick)

Pass 257 named the site in WebSite structured data on the home page (fcf9708). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 38 ran 10 commits ago, under 24 hours) and so is the expand gate (pass 26 ran 11 commits ago, about 25 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass requested the files a browser asks for when a visitor installs a site: `/manifest.webmanifest` returns the 404 page and the shell links no manifest, so Android's "Add to Home screen" and desktop Chrome's "Install" give a page shortcut with a guessed name and icon, and the game cannot open in its own window. A one-screen hot-seat game is likely played on a tablet on the table. Scored 3.2 (seo: impact 4, every install on Android and desktop; ease 8). `apps/web/public/manifest.webmanifest` names the site, the home description, start URL /, standalone display, and the light theme colours; `scripts/touch-icon.mjs` now also renders opaque 192 and 512 icons and a maskable 512 (the die in the middle 60%), and the shell links the manifest. A unit test ties the name, description and colours to the shell, routes and tokens and checks each icon's size and opacity; the smoke e2e test checks the served link, manifest and icons. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [3.2] Every page: no web app manifest, so Android installs get a guessed name and icon (seo)
- category: seo
- impact: 4
- ease: 8
- next: add `apps/web/public/manifest.webmanifest` with 192, 512 and maskable 512 icons from `scripts/touch-icon.mjs`, link it from the shell, with tests
- issue: #309
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-05 (pass 257, cloud tick)

Pass 256 named both colour schemes and a theme-color for each (1d74198). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 38 ran 9 commits ago, about 23 hours) and so is the expand gate (pass 26 ran 10 commits ago, about 24 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass looked for structured data on the served pages and found none: search engines read the site name for a result from a schema.org `WebSite` object on the home page, and without one they guess from the title or the domain. Scored 3.2 (seo: impact 4, every search result for the site; ease 8). `headTags` now writes a `WebSite` JSON-LD script (name, url, the home description) on the home page only, with `<` escaped so no text can close the script. A unit test checks the object, that no other page or the not-found page carries it, and the escaping; the smoke e2e test checks the served home page and /play. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [3.2] Home page: no WebSite structured data, so search results guess the site name (seo)
- category: seo
- impact: 4
- ease: 8
- next: write a `WebSite` JSON-LD script into the home page head in `apps/web/src/head.ts`, with tests
- issue: #308
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-05 (pass 256, cloud tick)

Pass 255 linked an opaque 180x180 home-screen icon (1276380). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 38 ran 8 commits ago, about 22 hours) and so is the expand gate (pass 26 ran 9 commits ago, about 22 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass read the served head again: the site follows `prefers-color-scheme`, but only its stylesheet says so. The shell names no `color-scheme`, so a dark-mode visitor's browser paints a white canvas until the CSS arrives, and no `theme-color`, so phone browsers leave their toolbar untinted. Scored 3.6 (seo: impact 4, every dark-mode visit and every phone; ease 9). The shell now names `color-scheme: light dark` and one `theme-color` per scheme, the `--wood-table` colour the page paints around the board. A unit test ties both colours to tokens.css; the served-head e2e test allows `theme-color` twice (one per scheme) and still bars any other repeated meta tag; the smoke e2e test checks served pages carry all three tags. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [3.6] Every page: no color-scheme or theme-color meta, so dark mode flashes white and phone toolbars stay untinted (seo)
- category: seo
- impact: 4
- ease: 9
- next: name `color-scheme` and a `theme-color` per scheme (the `--wood-table` token) in `apps/web/index.html`, with tests
- issue: #307
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-05 (pass 255, cloud tick)

Pass 254 made each /config settings section a heading (80e495d). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 38 ran 7 commits ago, about 19 hours) and so is the expand gate (pass 26 ran 8 commits ago, about 19 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass requested the icon files a browser or phone asks for on its own: the shell links only the SVG favicon, and `/apple-touch-icon.png` returns the 404 page, so an iOS home-screen bookmark shows a page screenshot, not the game's icon. Scored 3.2 (seo: impact 4, every phone bookmark and link share on iOS; ease 8). `scripts/touch-icon.mjs` renders the favicon on the light background to an opaque 180x180 `apps/web/public/apple-touch-icon.png`; the shell links it; a unit test checks the link, the size and that the PNG has no alpha, and the smoke e2e test checks the served file. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [3.2] Every page: no apple-touch-icon, so iOS home-screen bookmarks show a screenshot (seo)
- category: seo
- impact: 4
- ease: 8
- next: render the favicon to an opaque 180x180 `apps/web/public/apple-touch-icon.png` and link it from the shell, with tests
- issue: #306
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-05 (pass 254, cloud tick)

Pass 253 gave the hashed `/assets/` files a one-year immutable cache (e39aed3). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 38 ran 6 commits ago, about 18 hours) and so is the expand gate (pass 26 ran 7 commits ago, about 19 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass re-read the live headers, fonts, chunks, titles, sitemap and 404, which are all right, and the heading outline of every prerendered page. /config is one long form of 18 settings sections, each a fieldset with a legend, but its only heading is the h1, so a screen reader user cannot jump between sections by heading. Scored 3.2 (a11y: impact 4, the longest page; ease 8). Each section legend now holds an h2 (the nested "Enemy die" group an h3), styled like the plaque; the root "Rules" group stays plain text. A unit test checks the heading levels and an e2e test checks the served headings and that each group keeps its name. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [3.2] /config: the 18 settings sections are not headings, so they cannot be jumped to (a11y)
- category: a11y
- impact: 4
- ease: 8
- next: put an h2 in each section legend (h3 when nested), styled like the plaque, with tests
- issue: #305
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-05 (pass 253, cloud tick)

Pass 252 named `twitter:card` once on every page (5c352a8). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 38 ran 5 commits ago, under 5 hours) and so is the expand gate (pass 26 ran 7 commits ago, about 17 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass read the live response headers: Cloudflare Pages serves the content-hashed files under `/assets/` (page chunks, the three.js dice chunk, the CSS, the fonts) with `max-age=0, must-revalidate`, so every repeat visit asks again for each one. Scored 4.5 (perf: impact 5, every repeat visit; ease 9). `apps/web/public/_headers` gives `/assets/*` a one-year immutable cache; pages and unhashed files keep the default so a deploy shows at once. A unit test reads the file and bars a long cache on any other path. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [4.5] Every page: hashed /assets files served with max-age=0, so repeat visits refetch (perf)
- category: perf
- impact: 5
- ease: 9
- next: add `apps/web/public/_headers` with a one-year immutable cache on `/assets/*`, with a test
- issue: #304
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-05 (pass 252, cloud tick)

Pass 251 named a link-preview image on every page (566d865). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 38 ran 4 commits ago, under 4 hours) and so is the expand gate (pass 26 ran 6 commits ago, about 17 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass read the served head of / on the live site: `apps/web/index.html` still carried its own `og:type`, `og:site_name` and `twitter:card` ("summary"), and pass 251's `headTags` adds all three again, so every page names `twitter:card` twice with different values. A preview service that reads the first one shows a small card, not the new image. Scored 4.9 (seo: impact 7, every page and the point of pass 251; ease 7). The three static tags are dropped, so `headTags` alone names them; the /play shell test now expects `summary_large_image`, and the served-head e2e test fails when any route names a meta tag twice. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [4.9] Every page: twitter:card named twice, "summary" before "summary_large_image" (seo)
- category: seo
- impact: 7
- ease: 7
- next: drop the static `og:type`, `og:site_name` and `twitter:card` from `apps/web/index.html`; e2e bars a repeated meta tag
- issue: #303
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-05 (pass 251, cloud tick)

Pass 250 made decided row 49 say what Spec v2 plays (4fca278). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 38 ran 3 commits ago, under 3 hours) and so is the expand gate (pass 26 ran 4 commits ago, about 15 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass checked the served head of every live route: titles, descriptions, canonicals, the sitemap and the 404 are right, but no page names a link-preview image, so a shared link shows no card. Scored 3.5 (seo: impact 5, every page; ease 7). `scripts/og-card.mjs` renders one 1200x630 card in the light palette and the site fonts to `apps/web/public/og-card.png`; `headTags` names it (og:image with size and alt, og:type, og:site_name, twitter:card); a unit test checks the PNG size against the tags and an e2e test checks every served page names it and the server returns it. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [3.5] Every page: no link-preview image for shared links (seo)
- category: seo
- impact: 5
- ease: 7
- next: render a card to `apps/web/public/og-card.png` and name it from `headTags`, with tests
- issue: #302
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-05 (pass 250, cloud tick)

Pass 249 cut the older bot reports from the measured proposal rows (d0e124f). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 38 ran 2 commits ago, about 14 hours) and so is the expand gate (pass 26 ran 3 commits ago, about 15 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top finding, from critique pass 38: decided row 49 still opened "Current engine: yes, each Build is a separate purchase" and ended "To write into Spec v2." Scored 7.2 (critique MED: impact 6, ease 8, bias x1.5). Row 49 now says what the game plays under Spec v2 (11.4) in a Spec v2 note, and a test bars "To write into Spec v2" in every decided row. Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [x] [7.2] /decisions: decided row 49 still says the engine lets one Build card buy tier I and tier II (critique MED, pass 38, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: drop "To write into Spec v2." from row 49 and add a Spec v2 note naming 11.4, regenerate `docs/DECISIONS.md`, add a test
- issue: #301
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-04 (pass 249, cloud tick)

Critique pass 38 filed two MED rows on /decisions (e356f80). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 38 ran 1 commit ago) and so is the expand gate (pass 26 ran 2 commits ago). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top finding, from critique pass 38: rule reading 68 says the 4-seat median goes from 5 to 4 while its measured block says 5 to 3. Scored 7.2 (critique MED: impact 6, ease 8, bias x1.5). Rows 63, 64, 66 and 70 carry the same older "Bot report:" sentence next to their measured blocks, so all five are cut (row 70 keeps its physical-edition note); a test bars "Bot report" in a measured proposal's reading. Next in line: the pass 38 MED row 49 (decided row still says "To write into Spec v2.").

## Top 5 findings (scored)

### [x] [7.2] /decisions: row 68 gives two different 4-seat bot results for seat scaling (critique MED, pass 38, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: cut the older "Bot report:" sentences from every measured proposal row in `OPEN-QUESTIONS.md`, regenerate `docs/DECISIONS.md`, add a test
- issue: #300
- fixed: (this commit)

### [ ] [7.2] /decisions: decided row 49 still says the engine lets one Build card buy tier I and tier II (critique MED, pass 38, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: drop "To write into Spec v2." from row 49 and add a Spec v2 note naming ruling 25

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-04 (pass 248, cloud tick)

Pass 247 matched the /config Combat model help to its option label (81aa9d9). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 37 ran 7 commits ago, about 15 hours) and so is the expand gate (pass 25 ran 11 commits ago, about 24 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass re-checked the older open LOW rows still marked `[ ]` in earlier audit blocks (the /credits Icons intro, the / "Also:" line, the "not in the written rules" log tags, the "Unpicked Skills" option names) against the source; each was fixed by a later commit. Nothing scored 3.0 or more. No actionable iterate work, so the tick hands to /expand (bold posture): pass 26 adds critique pass 37 and audit passes 239-247 as evidence for "Player text on Spec v2" and "The exchange Combat model after Spec v2". Next in line: the /oversight-owned /decisions rows; the critique gate opens after 12 commits or 24 hours.

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-04 (pass 247, cloud tick)

Pass 246 capitalised the model name in the /config model-only note (01c5227). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 37 ran 6 commits ago, about 14 hours) and so is the expand gate (pass 25 ran 10 commits ago, under 48 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The /decisions MED rows (balance checks, Structural v2 questions, Spec v2 design work) still wait for /oversight. Top finding, from critique pass 37: the /config Combat model help names the second option "Exchanges:" while the list says "Exchanges (older rules)", and the page writes the tag both "(older rules)" and "(older rule)". Re-scored 3.0 (critique LOW: impact 3, ease 10, two strings in one JSON file). The help now reads "Exchanges (older rule): the earlier Combat, kept for playtests." and the option reads "Exchanges (older rule)"; a test bars "(older rules)" in every option label. Next in line: the /oversight-owned /decisions rows; with no LOW rows left outside them, the next tick likely hands to /expand or waits for the critique gate.

## Top 5 findings (scored)

### [x] [3.0] /config: the Combat model help names the second option "Exchanges:", the list says "Exchanges (older rules)" (critique LOW, pass 37)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: match the help to the option label in `config.meta.json`, and use one form of the older-rule tag
- issue: #298
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-04 (pass 246, cloud tick)

Pass 245 rewrote the /tiles gathering-node legend (b4c7e2c). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 37 ran 5 commits ago, about 12 hours) and so is the expand gate (pass 25 ran 9 commits ago, under 48 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The /decisions MED rows (balance checks, Structural v2 questions, Spec v2 design work) still wait for /oversight. Top finding, from critique pass 37: the /config model-only note writes the tag "Engagements only." and then "Combat is set to exchanges", lower-casing the model it just capitalised. A 3.0 (critique LOW: impact 3, ease 10, a two-word case change). `combatModelNote` now writes "Combat is set to Exchanges" (or "Engagements"), the names the Combat model list uses. Next in line: the pass 37 LOW Combat model help row ("Exchanges:" against "Exchanges (older rules)").

## Top 5 findings (scored)

### [x] [3.0] /config: the model-only note writes "Exchanges only" then "Combat is set to exchanges" (critique LOW, pass 37)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: capitalise the model name in `packages/content/src/decisions.ts:321-322`
- issue: #297
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [2.4] /config: the Combat model help names the second option "Exchanges:", the list says "Exchanges (older rules)" (critique LOW, pass 37)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: match the help to the option label in `config.meta.json`, and use one form of the older-rule tag

# Site audit — 2026-11-04 (pass 245, cloud tick)

Pass 244 appended the draft-pool sentence to the / Skills line (dd58ace). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 37 ran 4 commits ago, under 24 hours) and so is the expand gate (pass 25 ran 9 commits ago, under 48 hours). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The /decisions MED rows (balance checks, Structural v2 questions, Spec v2 design work) still wait for /oversight. Top finding, from critique pass 37: the /tiles gathering-node legend says "a Gather card here gets its materials, once", while / says any card's Gather option works on a node and a spent node stays spent for the run. A 3.0 (critique LOW: impact 3, ease 10). The legend now reads "a card's Gather option here gets its materials once; then the node is spent for the rest of the run" (and, with the node ruling off, "the first Gather option played here spends it"). Next in line: the pass 37 LOW /config wording rows (Combat model help "Exchanges:", the model-only note).

## Top 5 findings (scored)

### [x] [3.0] /tiles: the gathering-node legend still says "a Gather card ... once" (critique LOW, pass 37)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: legend wording in `ruleText.ts:83`
- issue: #296
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [2.4] /config: the Combat model help names the second option "Exchanges:", the list says "Exchanges (older rules)" (critique LOW, pass 37)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: match the help to the option label in `config.meta.json`

### [ ] [2.4] /config: the model-only note writes "Exchanges only" then "Combat is set to exchanges" (critique LOW, pass 37)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: capitalise the model name in `packages/content/src/decisions.ts:321-322`

# Site audit — 2026-11-03 (pass 244, cloud tick)

Pass 243 moved /decisions row 77 to "(the older rule)" (412c645). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 37 ran 3 commits ago) and so is the expand gate (pass 25 ran 8 commits ago). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). The /decisions MED rows (balance checks, Structural v2 questions, Spec v2 design work) still wait for /oversight. Top finding, from critique pass 37: the / Skills line says each player looks at 2 Skills and keeps 1, but never says the others go to the draft pool (11.7) that later drafts also offer (11.6). A 3.2 (critique LOW: impact 4, ease 8). `trainingText` now ends with `draftPoolText`, the same sentence /play shows: "The Skills you do not keep go to your pool. Later drafts offer them again." (or "go back to the supply." under the older rule). Next in line: the pass 37 LOW /config wording rows and the /tiles gathering-node legend.

## Top 5 findings (scored)

### [x] [3.2] /: the Skills line never says the unkept Skills go to your pool (critique LOW, pass 37)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: append `draftPoolText` to `trainingText` in `packages/content/src/ruleText.ts`
- issue: #295
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [3.0] /tiles: the gathering-node legend still says "a Gather card ... once" (critique LOW, pass 37)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: legend wording in `ruleText.ts:83`

### [ ] [2.4] /config: the Combat model help names the second option "Exchanges:", the list says "Exchanges (older rules)" (critique LOW, pass 37)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: match the help to the option label in `config.meta.json`

# Site audit — 2026-11-03 (pass 243, cloud tick)

Pass 242 dropped the "yet" from the /config Exchange range note (799b5b9). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 37 ran 2 commits ago) and so is the expand gate (pass 25 ran 7 commits ago). Every build plan phase is shipped or blocked (phase 35 waits on the designer's Skills session). Top finding, from critique pass 37: /decisions row 77 calls the bottom of the supply "the written 11.7", while Spec v2 11.7 sends unkept Skills to the draft pool and /config labels the supply "older rule". An 8.1 (critique MED: impact 6, ease 9, bias x1.5). Row 77 and the structural note now say "(the older rule)"; the decided reading is unchanged. Next in line: the pass 37 LOW /config wording rows (Combat model help "Exchanges:", the model-only note).

## Top 5 findings (scored)

### [x] [8.1] /decisions: row 77 calls the bottom of the supply the written 11.7, which is the draft pool (critique MED, pass 37, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: wording in `OPEN-QUESTIONS.md` row 77 and the structural note; regenerate `docs/DECISIONS.md`
- issue: #294
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [2.4] /config: the Combat model help names the second option "Exchanges:", the list says "Exchanges (older rules)" (critique LOW, pass 37)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: match the help to the option label in `config.meta.json`

# Site audit — 2026-11-03 (pass 242, cloud tick)

Pass 241 moved the /play log tags off the deleted Spec v2 rules 9.2 and 10.1 (cbaf8a6), and critique pass 37 (adbd215) filed 6 rows. No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 37 ran 1 commit ago) and so is the expand gate (pass 25 ran 6 commits ago). Phase 35 is still blocked on the designer's Skills session. Top finding, new from critique pass 37: the /config Exchange range help describes the older Exchanges Combat, then the unused mark says "Not used by the engine yet", which reads as a promise the engine will use it, while no Combat model in this build reads the field. An 8.1 (critique MED: impact 6, ease 9, bias x1.5). The help now ends "The Exchanges Combat in this build does not use this range either.", and the metadata schema gains a "retired" unused mark, which /config shows as "Not used by the engine: changing it changes nothing." Removing the field instead would need a config version bump and golden replays for a range nothing reads. Next in line: the /decisions row 77 cite (critique MED, pass 37), then the pass 37 LOW /config wording rows.

## Top 5 findings (scored)

### [x] [8.1] /config: the Exchange range says "not used by the engine yet" for a range no Combat model reads (critique MED, pass 37, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: retired unused mark and a help sentence in `config.meta.json`
- issue: #293
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-03 (pass 241, cloud tick)

Pass 240 moved seven /config cites off the deleted Spec v2 rules 9.2 and 10.1 (ee64539). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 36 ran 10 commits ago, just under 24 hours) and so is the expand gate (pass 25 ran 3 commits ago). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass checked the engine's log tags against the deleted section list. Top finding, new this pass: the /play log shows "rule 9.2" after every spawn and "rule 10.1" after every tile reveal, and two default-off experiments show "rule 8.3, row 17" and "rule 10.1, row 63". The engine passes these tags as arguments, so the log-tag test, which reads only `rule: '...'`, missed them. A 3.0 (impact 3: every run logs them; ease 10: four tags). Spawns now cite 7.3 and step-off reveals 6.7; the two experiments are tagged by row only, so the log says "not in the written rules". A new ruleNumbers test reads every tag literal in the engine and fails on a deleted section or a row in a log note. Next in line: the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.0] /play: the log cites Spec v2 rules 9.2 and 10.1, which v2 deleted (audit)
- category: comprehension
- impact: 3
- ease: 10
- next: tag spawns 7.3 and reveals 6.7 in the engine; test every engine tag literal
- issue: #292
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-03 (pass 240, cloud tick)

Pass 239 reworded the /config Exchange range help (76e49e4). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 36 ran 9 commits ago, about 17 hours) and so is the expand gate (pass 25 ran 2 commits ago). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass checked every /config rule cite against the Spec v2 section list. Top finding, new this pass: seven fields cite sections Spec v2 deleted. "Rule 9.2" (spawn ramp, new tile wait, spawns per seat, spawn range) now reads "Deleted in Spec v2: each spawn node gets an enemy in each Combat (7.3)", and "Rule 10.1" (forced reveal, new tile wait, reveal move cost, tile rotation) reads "Deleted in Spec v2: tiles are revealed when a figure steps off the map (6.7)". A 3.0 (impact 3: a playtester who looks up the cite finds a deleted line; ease 10: seven rule strings). The fields now cite 7.3 and 6.7, the sections the deleted lines point to, and a configMeta test reads the spec and fails on any cite of a deleted section. The generated docs/RULES-AS-PLAYED.md is unchanged (it lists changed fields only when the config differs from the defaults). Next in line: the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.0] /config: seven fields cite Spec v2 rules 9.2 and 10.1, which v2 deleted (audit)
- category: comprehension
- impact: 3
- ease: 10
- next: cite 7.3 and 6.7 in `config.meta.json`; test that no cite names a deleted section
- issue: #291
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-03 (pass 239, cloud tick)

Pass 238 found nothing to ship and handed to /expand (pass 25, 0fa67de). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 36 ran 8 commits ago, about 17 hours) and so is the expand gate (pass 25 ran 1 commit ago). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass read the served text of /config against Spec v2. Top finding, new this pass: the "Exchange range" help ("If no enemy is within this many hexes, the exchange has no effect and the hand is discarded.") is the Spec v1 text of 7.9, but the field cites "Rule 7.9.", whose Spec v2 text is "If no enemy is next to you, no enemy dice roll." A 3.0 (impact 3: a playtester who follows the rule link reads a different rule; ease 10: one help string). The help now opens "The older rules:" and gives the written 7.9 reading; the configMeta test pins both. The field stays marked as not read by the engine. Next in line: the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.0] /config: the Exchange range help paraphrases Spec v1 7.9 under a Spec v2 "Rule 7.9" cite (audit)
- category: comprehension
- impact: 3
- ease: 10
- next: reword the `combat.exchangeRange` help in `config.meta.json`
- issue: #290
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-03 (pass 238, cloud tick)

Pass 237 dropped the [not in the written rules] clause from the /debug intro (185d655). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 36 ran 7 commits ago, about 15 hours) and so is the expand gate (pass 24 ran 9 commits ago, about 23 hours). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass read the served text of /, /tiles and /credits against Spec v2 (start, round, Combat, knockout, level and shop lines), checked the status codes of every route, the 404 page, robots.txt and the sitemap, the head tags of /, /play and /tiles, and the colocated tests of the /play helpers. Nothing scored 3.0 or more. The /credits line "the icons drawn for this game are not" names no license for them, but the repo has no license file, so that wording is the designer's call, not a loop fix. No actionable iterate work, so the tick hands to /expand (bold posture): pass 25 adds critique pass 36's two hand-typed rule phrases (51499f9, 185d655) as evidence for "Player text on Spec v2". Next in line: the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-03 (pass 237, cloud tick)

Pass 236 named the next level and its experience total on the /play player panel (4a48ed0). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 36 ran 6 commits ago, about 13 hours) and so is the expand gate (pass 24 ran 7 commits ago, about 22 hours). Phase 35 is still blocked on the designer's Skills session. Top finding, from critique pass 36: the /debug intro explains a [not in the written rules] tag that the standard rules never log (the only such event, "Combat v3", fires only with the non-default "cancelled" defeated dice). A 3.0 (impact 3, ease 10: one clause). The intro drops the clause; the debug e2e pins its absence. Next in line: the /oversight-owned /decisions rows; with nothing else queued, the next tick hands to /expand when its gate opens.

## Top 5 findings (scored)

### [x] [3.0] /debug: the intro explains a [not in the written rules] tag the page never shows (critique LOW, pass 36)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: drop the clause from the /debug intro in `DebugPage.tsx`
- issue: #289
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-03 (pass 236, cloud tick)

Pass 235 cited one rule section as "Rule 7.8." on /config (0f7f6cc). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 36 ran 5 commits ago, about 12 hours) and so is the expand gate (pass 24 ran 7 commits ago, about 21 hours). Phase 35 is still blocked on the designer's Skills session. Top finding, from critique pass 36: the /play player panel shows "experience 3 / 9", a running total, while / and /config give level costs as "6 more". A 3.0 (impact 3, ease 9). The panel now names the target as "experience 3 (level 3 at 9)"; the PlayerPanel test pins the level 1 and level 2 wording and the absence of the bare "/ total". Next in line: the /debug [not in the written rules] clause (pass 36), then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.0] /play: the player panel's next-level target is a total (critique LOW, pass 36)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: name the target in `PlayerPanel.tsx`, for example "experience 3 (level 3 at 9)"
- issue: #288
- fixed: (this commit)

### [ ] [2.7] /debug: the intro explains a [not in the written rules] tag the page never shows (critique LOW, pass 36)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: drop the clause from the /debug intro in `DebugPage.tsx`

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-03 (pass 235, cloud tick)

Pass 234 said a spent node stays spent for the run on the / Materials line (40f75d9). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 36 ran 4 commits ago, about 11 hours) and so is the expand gate (pass 24 ran 6 commits ago, about 13 hours). Phase 35 is still blocked on the designer's Skills session. Top finding, from critique pass 36: /config cites one section with the plural "Rules 7.8.", while the /play log says "rule 7.8". A 3.0 (impact 3, ease 10). `configRuleNote` now writes "Rule 7.8." for one section and "Rules 4.10, Table 3." for more than one; the ruleText, configMetaText and /config e2e tests pin both. Next in line: the two other LOW rows from pass 36 (/play experience target, /debug tag clause), then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.0] /config: a single rule section is cited as "Rules 7.8." (critique LOW, pass 36)
- category: external-critique (voice)
- impact: 3
- ease: 10
- next: singular "Rule" for one section in `ruleText.ts`
- issue: #287
- fixed: (this commit)

### [ ] [3.0] /play: the player panel's next-level target is a total (critique LOW, pass 36)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: name the target in `PlayerPanel.tsx`, for example "experience 3 (level 3 at 9)"

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-03 (pass 234, cloud tick)

Pass 233 kept a blank Seed field from announcing an error on /play and /debug (6eb51c8). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 36 ran 3 commits ago, about 10 hours) and so is the expand gate (pass 24 ran 5 commits ago, about 19 hours). Phase 35 is still blocked on the designer's Skills session. Top finding, from critique pass 36: the / Materials line sits under "On the board, every round:" and says "each node gives its materials once", which can read as once per round; the engine spends a node for the rest of the run. A 3.0 (impact 3, ease 10). The default-rules line now ends "each node gives its materials once, then it is spent for the rest of the run."; the ruleText and HomePage tests pin it. The gatherNeedsNode-off wording is unchanged: there a spent node gives the same as any other hex. Next in line: the three other LOW rows from pass 36, then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.0] /: the Materials line under "every round" says a node gives its materials "once" (critique LOW, pass 36)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: add "then it is spent for the rest of the run" in `ruleText.ts`
- issue: #286
- fixed: (this commit)

### [ ] [3.0] /config: a single rule section is cited as "Rules 7.8." (critique LOW, pass 36)
- category: external-critique (voice)
- impact: 3
- ease: 10
- next: singular "Rule" for one section in `ruleText.ts`

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-02 (pass 233, cloud tick)

Pass 232 put the /config Combat model siege step after both options (51499f9). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 36 ran 2 commits ago) and so is the expand gate (pass 24 ran 4 commits ago). Phase 35 is still blocked on the designer's Skills session. The five LOW rows from critique pass 36 score 3.0-3.2; the top one is the a11y row: clearing the Seed field on /play or /debug shows "Type a whole number." in a role="alert" at once, so a screen reader announces an error before the player types. A 3.2 (impact 4: every screen-reader player who types a seed; ease 8: two components and one helper). A blank field now keeps Start disabled and shows the message quietly (no alert, aria-invalid false); text that is not digits still gets the alert. A component test pins both cases. Next in line: the other four LOW rows from pass 36, then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.2] /play and /debug: clearing the Seed field announces an error at once (critique LOW, pass 36)
- category: external-critique (a11y)
- impact: 4
- ease: 8
- next: `isSeedBlank` in `apps/web/src/play/seed.ts`; blank field renders the message without role="alert" on both pages
- issue: #285
- fixed: (this commit)

### [ ] [3.0] /: the Materials line under "every round" says a node gives its materials "once" (critique LOW, pass 36)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: add "then it is spent for the rest of the run" in `ruleText.ts`

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-02 (pass 232, cloud tick)

Pass 231 named the tests in the RULES-COVERAGE row for Tables 5 and 7 (634872c), and critique pass 36 ran after it (7bedca7). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 36 ran 1 commit ago) and so is the expand gate (pass 24 ran 3 commits ago). Phase 35 is still blocked on the designer's Skills session. Top finding, new from critique pass 36: the /config Combat model help puts the siege step under Engagements only, while the engine runs it under both models and / says "Either way". A 9.0 (critique MED, impact 6, ease 10, bias x1.5, clamped). The help now names both options, then "In both, enemies hit structures in the siege step at the end of Combat."; a content test pins it. Next in line: the five LOW rows from pass 36, then the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [9.0] /config Combat model help puts the siege step under Engagements only (critique MED, pass 36, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 10
- next: move the siege clause after both options in `config.meta.json` `combat.model.help`
- issue: #284
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-02 (pass 231, cloud tick)

Pass 230 handed to /expand (pass 24, 6dd10e4). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 35 ran 11 commits ago, just under 24 hours) and so is the expand gate (pass 24 ran 1 commit ago). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. Top finding, new this pass: the `RULES-COVERAGE.md` row for Tables 5 and 7 (the enemy and defense records) names no test. Its test column still reads "schema validation only; behaviour tests in phases 6-7", a plan note from before those phases shipped. A 3.0 (impact 3: standing rule 6 asks every rule to map to a test in this file and the rules-lawyer audits it; ease 10: one row). The row now names the two schemas, the load and rule-text tests and the Tower test, and points to the rows that hold the behaviour tests. Every other row names at least one test. Next in line: the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.0] RULES-COVERAGE row for Tables 5 and 7 names no test (audit, tests)
- category: tests (rules coverage)
- impact: 3
- ease: 10
- next: name `EnemyDefSchema`, `DefenseDefSchema` and their tests in the row
- issue: #283
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-02 (pass 230, cloud tick)

Pass 229 made the READMEs, sim help and content TSDoc say Spec v2 (e74354f). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 35 ran 10 commits ago, about 23 hours) and so is the expand gate (pass 23 ran 5 commits ago). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. This pass checked the rest of the repo for Spec v1 text (only history lines and Spec v1 option names remain), the route descriptions and served head tags, the count-and-noun strings in /play and /debug, and the sim option sets against OPEN-QUESTIONS (rows 63, 64, 66, 67 and 70 are still proposed, and rows 65 and 69 are already left out). Nothing scored 3.0 or more. No actionable iterate work, so the tick hands to /expand (bold posture): pass 24 adds the Spec v1 doc drift from passes 228 and 229 as evidence for "Player text on Spec v2". Next in line: the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-02 (pass 229, cloud tick)

Pass 228 made the engine and web doc comments quote Spec v2 (9191956). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 35 ran 9 commits ago, about 16 hours) and so is the expand gate (pass 23 ran 4 commits ago). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. Top finding, new this pass: pass 228 swept engine and web doc comments, but four other places still describe the game as Spec v1. The repo README (the GitHub landing page) says "(Spec v1)"; the engine README says "the pure rules engine for Spec v1" and "feature-complete for Spec v1"; the `pnpm sim` help says `rules` prints "each Spec v1 rule" while it renders Spec v2; the `defaultContent` TSDoc says "Spec v1, Issue 006 draft". A 3.0 (impact 3: the first page a GitHub visitor reads names the wrong rules; ease 10: five lines). All now say Spec v2; the engine README keeps Milestone 1 as Spec v1 history and adds that phase 41 moved the engine to Spec v2. `agents.md` and `spec/` keep their Spec v1 lines: the rule book and the spec change only through /oversight. Next in line: the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.0] README, engine README, sim help and content TSDoc still say Spec v1 (audit, docs)
- category: docs (rules accuracy)
- impact: 3
- ease: 10
- next: "Spec v2" in `README.md`, `packages/engine/README.md`, the `rules` line of the `pnpm sim` help, and the `defaultContent` TSDoc
- issue: #282
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-02 (pass 228, cloud tick)

Pass 227 dropped the /play next-level target when experience cannot raise the level (ac87099). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 35 ran 8 commits ago, about 16 hours) and so is the expand gate (pass 23 ran 3 commits ago). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row edits a `[needs-user-call]` item, which /oversight owns. Top finding, new this pass: two doc comments still describe Spec v1. The TSDoc of `experienceForLevel` (rule 8.5) quotes Spec v1 steps of 5, 10, 15 (totals 5, 15, 30, 50) while Spec v2 8.5 and `config.default.json` use steps of 3 (totals 3, 9, 18, 30); the `rulesUrl` comment calls the linked `spec/01-spec-v2-rules.md` "Spec v1". A 3.0 (impact 3: the rule-cited TSDoc that standing rule 6 makes the engine's contract misstates a rule's numbers, and the rules-lawyer reads it; ease 10: two comment lines). Both now say Spec v2; the numbers are already pinned by `levels.test.ts` and `spec-v2.test.ts` "change 6". No other Spec v1 numbers remain in engine or web doc comments. Next in line: the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.0] Engine and web doc comments still quote Spec v1 (rule 8.5 steps, the rules link) (audit, docs)
- category: docs (rules accuracy)
- impact: 3
- ease: 10
- next: Spec v2 numbers in the `experienceForLevel` TSDoc; "Spec v2" in the `rulesUrl` comment
- issue: #281
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-02 (pass 227, cloud tick)

Pass 226 fixed the Materials line on / (4414830). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 35 ran 7 commits ago, about 14 hours) and so is the expand gate (pass 23 ran 1 commit ago). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row now edits a `[needs-user-call]` item, which /oversight owns. Top finding, new this pass: the /play player panel always shows "experience N / T" for the next level, but with a Maximum level set on /config and reached, or with the "1 level for each elite that spawns" experiment on, no experience total raises the level (`levelForExperience`, `raiseLevel`). The panel shows a target the player cannot reach. A 3.2 (impact 4: the one progress number on /play misleads under two /config options; ease 8: an engine helper, one label and tests). The engine's new `experienceForNextLevel` returns null in both cases. The panel then shows "experience N" with no target, and "level N (maximum)" at the cap. Engine and PlayerPanel tests pin it. Next in line: the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.2] /play: the player panel shows a next-level target no experience can reach (audit, comprehension)
- category: comprehension
- impact: 4
- ease: 8
- next: `experienceForNextLevel` in the engine; the panel drops the target when it is null and says "(maximum)" at the cap
- issue: #280
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-02 (pass 226, cloud tick)

Pass 225 made /config tick boxes that start unticked say "Not ticked (default)" (3c0624a), and expand pass 23 found no new candidates (c88a809). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 35 ran 6 commits ago, about 13 hours) and so is the expand gate (pass 23 ran 0 commits ago). Phase 35 is still blocked on the designer's Skills session. Top finding, from pass 35: the Materials line on / names only the starter Gather card, while Shop cards (Haul, Excavate, Quarry) gather too under the same node rule. A 2.7 (impact 3, ease 9), the last Pending critique row the site can act on without /oversight. `materialsText` now says "Play a card's Gather option on a gathering node to get its materials (2 materials for the starter Gather card)", in the "Engage option" wording the Combat line uses; the off-node and anywhere readings follow. ruleText and HomePage tests pin it. Next in line: only the /oversight-owned /decisions rows remain.

## Top 5 findings (scored)

### [x] [2.7] /: the Materials line names only the starter Gather card, not the Shop cards that also gather (critique LOW, pass 35)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: "Play a card's Gather option ... to get its materials (2 materials for the starter Gather card)" in `materialsText`
- issue: #279
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-02 (pass 225, cloud tick)

Pass 224 made /play and /debug refuse a seed that is not a whole number (f0ed9f4). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 35 ran 4 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 19 commits ago, about 45 hours). Phase 35 is still blocked on the designer's Skills session. Top finding, from pass 35: on /config the tick boxes that start unticked say "Off (default)" while the control shows a box, not an "Off" state, and the boxes ticked by default say "When ticked (default)". A 2.7 (impact 3, ease 9), the only Pending critique row the site can act on without /oversight. The four boolean helps (1 level for each elite that spawns, Spawns scale with seats, Tile rotation, Every card must be played) now say "Not ticked (default):"; number limits keep "Off". A configMetaText test fails when a tick box says "Off (default)". Next in line: the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [2.7] /config: tick-box helps say "Off (default)" for a box with no "Off" label (critique LOW, pass 35)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: for tick boxes only, write "Not ticked (default):" in `config.meta.json`
- issue: #278
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-02 (pass 224, cloud tick)

Pass 223 tagged engagement and draft-pool log lines with rules 7.7, 7.8 and 11.7 (611750c). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 35 ran 3 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 18 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Top finding, from pass 35: on /play and /debug a seed that is not a whole number silently starts seed 0, against the hint "The same seed and the same choices give the same game." A 3.5 (impact 5: a run starts on a seed the player did not type, and nothing says so; ease 7: one shared parser, two forms, tests). Both forms now read the field with one `parseSeed` (digits only, a safe integer); while it is not a whole number the start button is disabled and the field says "Type a whole number." A unit test and a StartPanel test pin it. Next in line: the pass 35 LOWs (tick-box "Off (default)" wording, the Materials line) and the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.5] /play and /debug: a seed that is not a number silently starts seed 0 (critique LOW, pass 35)
- category: external-critique (comprehension)
- impact: 5
- ease: 7
- next: one `parseSeed` for both forms; disable the start button and say "Type a whole number." while the seed is not one
- issue: #277
- fixed: (this commit)

### [x] [2.7] /config: tick-box helps say "Off (default)" for a box with no "Off" label (critique LOW, pass 35)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: for tick boxes only, write "Not ticked (default):" in `config.meta.json`

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-01 (pass 223, cloud tick)

Pass 222 cited rule 7.8 on the /config defeated dice note (4144937). No issues are open for triage (#223 waits for the user). The critique gate is closed (pass 35 ran 2 commits ago) and so is the expand gate (pass 22 ran 17 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Top finding, from pass 35: under the default rules the /play log and /debug tag most engagement events and every pooled Skill "not in the written rules", while Spec v2 writes them as rules 7.7, 7.8 and 11.7. A 5.4 (impact 6, ease 6, bias x1.5 for critique MED). The engine now tags a bottom-half card, its heal, move or repair 7.7 (repair "7.7, 12.5"), the Combat draw 7.7, a card reroll, a fired Skill, an ignored hit and the damage 7.8, an enemy die hit "7.8, Table 4", an engagement's end "7.8 step 9" (exported as `ENGAGEMENT_END`, so the log still tells it from a v1 exchange's "7.8"), and a pooled Skill 11.7. Only the "Cancelled" experiment's cancelled die keeps the engagement design tag, as it is not the written rule. Engine tests pin the engagement-end tags and the pool tag; the engagement golden replay hash was regenerated because the log is part of the state (only `expectedHash` changed). Next in line: the pass 35 LOWs and the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [5.4] /play and /debug: engagement and draft-pool log lines say "not in the written rules" (critique MED, pass 35, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: tag engagement events with their 7.7 / 7.8 section and the pooled Skill with 11.7; pin with an engine test
- issue: #276
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-01 (pass 222, cloud tick)

Pass 221 named all 7 Base tile hexes the base (800a190), and critique pass 35 filed 6 rows (2f8713b). No issues are open for triage. The critique gate is closed (pass 35 ran 1 commit ago) and so is the expand gate (pass 22 ran 16 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Top finding, new from pass 35: the /config "Defeated enemies' dice" note says "Not in the written rules", but Spec v2 rule 7.8 step 7 is the default choice. A 6.8 (impact 5: a rules note contradicts the written rules; ease 9: one content field and a test; bias x1.5 for critique MED). The field now cites 7.8 and its help says Still hit is the written rule; the same sentence takes the pass 35 LOW marker-placement fix. Next in line: the pass 35 MED log-tag row (engagement and draft-pool log lines say "not in the written rules"; tag them 7.8 and 11.7), then the pass 35 LOWs.

## Top 5 findings (scored)

### [x] [6.8] /config: "Defeated enemies' dice" says not in the written rules; rule 7.8 step 7 is the default (critique MED, pass 35, bias x1.5)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: cite 7.8 on the field and name Still hit as the written rule
- issue: #275
- fixed: (this commit)

### [ ] [5.4] /play and /debug: engagement and draft-pool log lines say "not in the written rules" (critique MED, pass 35, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: tag engagement events with their 7.8 / 7.10 / 7.11 step and the pooled Skill with 11.7; pin with an engine test

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-11-01 (pass 221, cloud tick)

Pass 220 closed the sim row (bea13b7). No issues are open for triage. The critique gate is closed (pass 34 ran 10 commits ago, a few minutes under 24 hours) and so is the expand gate (pass 22 ran 14 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The two MED /decisions rows edit `[needs-user-call]` items, which /oversight owns. Top finding, new this pass: the Tile sheet says the Broken Village has "1 Base" and lists only its center as "Plains, Base", while rule 3.6 and decided reading 16 make all 7 hexes the base, and the engine and the page's own site legend ("stand on the Base tile") play it that way. A 4.0 (impact 5: a reference page contradicts a rule; ease 8: one caption, one label helper and tests). The caption now reads "All 7 hexes are the base", and every Base tile hex names "Base" in its hex list and drawing label; the printed icon stays on the center, as the tile prints it. Next in line: no row scores 3.0 or more outside the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [4.0] /tiles: the Base tile reads as 1 base hex; rule 3.6 makes all 7 the base (audit, comprehension)
- category: comprehension
- impact: 5
- ease: 8
- next: say all 7 hexes are the base under the tile and name each hex "Base"
- issue: #274
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

# Site audit — 2026-11-01 (pass 220, cloud tick)

Pass 219 named the default in every /config tick box and limit (6abf961). No issues are open for triage. The critique gate is closed (pass 34 ran 9 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 13 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The two MED /decisions rows edit `[needs-user-call]` items, which /oversight owns. Top finding: the sim LOW row (the bot cannot measure today's designer changes) is stale. Phase 36 (5890e54) shipped the defender bot, which defeats enemies before their dice hit, keeps its heal cards across engagements and buys Training, and `docs/reports/phase-36-defender.md` sections 3 and 4 re-ran the defeated-dice and draft-pool comparisons the row asks for. A 3.2 (impact 3: a stale row keeps a done ask in the queue; ease 9: state files only; +0.5 user source). The row moves to Done with the phase 36 numbers and the residual the report's caveat records (the bot keeps only heal cards). Next in line: no row scores 3.0 or more outside the /oversight-owned /decisions rows.

## Top 5 findings (scored)

### [x] [3.2] sim: the bot cannot measure today's designer changes; phase 36 already measured them (critique LOW, source user)
- category: external-critique (tests)
- impact: 3
- ease: 9
- next: move the CRITIQUE.md row to Done, citing the phase 36 report
- issue: #273
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

# Site audit — 2026-11-01 (pass 219, cloud tick)

Pass 218 marked the default choice in every /config list (6a8354f). No issues are open for triage. The critique gate is closed (pass 34 ran 8 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 12 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The two MED /decisions rows edit `[needs-user-call]` items, which /oversight owns. Top finding, new this pass: the lists now mark their default, and some tick boxes and limits say "(default)" in their help, but five do not: Maximum level ("Off: no maximum."), Tile rotation, Every card must be played, Defenses on gathering nodes and Gather needs a node. A 3.2 (impact 4: five fields on a tool page, and the designer cannot tell which setting the written rules use; ease 8: five strings and a content test). Each help now names its default ("Off (default): as in the written rules." or "When ticked (default), ..."), every default being a written rule or a decided reading (spec 8.4 and 18.1; open questions 5, 10, 14, 59), and a configMetaText test fails when a tick box or optional limit leaves its default unnamed. Next in line: the sim LOW row (the bot cannot measure today's designer changes).

## Top 5 findings (scored)

### [x] [3.2] /config: five tick boxes and limits do not name their default; their siblings and every list do (audit, comprehension)
- category: comprehension
- impact: 4
- ease: 8
- next: name the default in each help and add a test over every tick box and optional limit
- issue: #272
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

### [ ] [1.8] sim: the bot cannot measure today's designer changes (critique LOW)
- category: external-critique (tests)
- impact: 3
- ease: 6
- next: see the CRITIQUE.md row

# Site audit — 2026-11-01 (pass 218, cloud tick)

Pass 217 fixed the /config "Skills you do not keep" help (95d7426). No issues are open for triage. The critique gate is closed (pass 34 ran 7 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 11 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The two MED /decisions rows edit `[needs-user-call]` items, which /oversight owns. Top finding, new this pass: four /config lists mark their default choice and eight do not (Bought cards, Blocked enemy, Co-op Prepare order, Draft with full slots, Shop timing, and the unused Shop refill, Heal targets and Grunt that becomes an elite). A 3.2 (impact 4: eight fields on a tool page, and the designer cannot tell which choice the written rules use; ease 8: eight strings and a content test). Each default choice now ends "(default)", and a configMetaText test fails when any list leaves its default unmarked. /decisions drops the bracket when it quotes a choice, so its text is unchanged. Next in line: the sim LOW row (the bot cannot measure today's designer changes).

## Top 5 findings (scored)

### [x] [3.2] /config: eight lists do not mark their default choice; four others do (audit, comprehension)
- category: comprehension
- impact: 4
- ease: 8
- next: add "(default)" to each default choice and a test over every list
- issue: #271
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

### [ ] [1.8] sim: the bot cannot measure today's designer changes (critique LOW)
- category: external-critique (tests)
- impact: 3
- ease: 6
- next: see the CRITIQUE.md row

# Site audit — 2026-11-01 (pass 217, cloud tick)

Pass 216 fixed the /credits Icons intro (650e1b9). No issues are open for triage. The critique gate is closed (pass 34 ran 6 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 10 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The two MED /decisions rows edit `[needs-user-call]` items, which /oversight owns. Top finding: the pass 214 audit note on the /config "Skills you do not keep" help. A 2.4 (impact 3: one field on a tool page; ease 8: one string and a unit check). The help now opens "Your pool (default):" and names the other choice "Back to the supply:", so both choices read as the list labels them, and a configMetaText test pins it. Next in line: the sim LOW row (the bot cannot measure today's designer changes).

## Top 5 findings (scored)

### [x] [2.4] /config: the "Unpicked Skills" help names its choices "Pool" and "Supply"; the list says "Your pool" and "Back to the supply" (audit, voice)
- category: voice
- impact: 3
- ease: 8
- next: open each choice in the help with the list label
- issue: #270
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

### [ ] [1.8] sim: the bot cannot measure today's designer changes (critique LOW)
- category: external-critique (tests)
- impact: 3
- ease: 6
- next: see the CRITIQUE.md row

# Site audit — 2026-11-01 (pass 216, cloud tick)

Pass 215 fixed the home page "Also:" line (ab521ad). No issues are open for triage. The critique gate is closed (pass 34 ran 5 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 9 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The two MED /decisions rows edit `[needs-user-call]` items, which /oversight owns. Top finding: the pass 34 LOW row on the /credits Icons intro. A 2.7 (impact 3: one sentence on a tool page; ease 9: one string and a unit check). The intro now reads "Every icon by a named artist is under CC BY 3.0; the icons drawn for this game are not. Each name links to its source." The Textures intro is unchanged ("Every texture is under CC0."), and a CreditsPage test pins both. Next in line: the "Unpicked Skills" help names.

## Top 5 findings (scored)

### [x] [2.7] /credits: the Icons intro reads as if the icons drawn for this game are CC BY 3.0 too (critique LOW, pass 34)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: "Every icon by a named artist is under CC BY 3.0; the icons drawn for this game are not."
- issue: #269
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

### [ ] [2.4] /config: the "Unpicked Skills" help names its choices "Pool" and "Supply"; the list says "Your pool" and "Back to the supply" (audit, voice)
- category: voice
- impact: 3
- ease: 8
- next: open each choice in the help with the list label

### [ ] [1.8] sim: the bot cannot measure today's designer changes (critique LOW)
- category: external-critique (tests)
- impact: 3
- ease: 6
- next: see the CRITIQUE.md row

# Site audit — 2026-11-01 (pass 215, cloud tick)

Pass 214 fixed the /config "Defeated enemies' dice" help (62a3e23). No issues are open for triage. The critique gate is closed (pass 34 ran 5 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 9 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The two MED /decisions rows edit `[needs-user-call]` items, which /oversight owns. Top finding: the pass 34 LOW row on the home page "Also:" line. A 2.7 (impact 3: one line on the home page; ease 9: one string and a unit check). The line now reads "Also: the Tile sheet, the Config page, the Decisions page (rule readings that wait on the designer) and Credits.", and a HomePage test checks the Tile sheet, Config and Credits links against their nav labels. Next in line: the /credits icon license intro, the "Unpicked Skills" help names.

## Top 5 findings (scored)

### [x] [2.7] /: the "Also:" line names the Tile sheet and Config pages differently from their headings (critique LOW, pass 34)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: "Also: the Tile sheet, the Config page, the Decisions page ... and Credits."
- issue: #268
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

### [ ] [2.7] /credits: the Icons intro reads as if the icons drawn for this game are CC BY 3.0 too (critique LOW, pass 34)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: "Every icon by a named artist is under CC BY 3.0; the icons drawn for this game are not."

### [ ] [2.4] /config: the "Unpicked Skills" help names its choices "Pool" and "Supply"; the list says "Your pool" and "Back to the supply" (audit, voice)
- category: voice
- impact: 3
- ease: 8
- next: open each choice in the help with the list label

# Site audit — 2026-11-01 (pass 214, cloud tick)

Pass 213 fixed the /config Enemy die damage helps (e655e40). No issues are open for triage. The critique gate is closed (pass 34 ran 4 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 8 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The two MED /decisions rows edit `[needs-user-call]` items, which /oversight owns. Top finding: the pass 34 LOW row on the /config "Defeated enemies' dice" help. A 2.7 (impact 3: one field on a tool page; ease 9: one string and a unit check). The help now opens "Still hit: a defeated enemy's dice hit anyway (default).", so both choices read as the list labels them, and a configMetaText test pins it. Fresh audit note for a later tick: the "Unpicked Skills" help names its choices "Pool" and "Supply" while the list says "Your pool" and "Back to the supply" (same class, 2.4). Next in line: the "Also:" line names, the /credits icon license intro.

## Top 5 findings (scored)

### [x] [2.7] /config: the "Defeated enemies' dice" help names an option "Hit" that the list calls "Still hit" (critique LOW, pass 34)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: start the help with "Still hit:" to match the option label
- issue: #267
- fixed: 62a3e23

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

### [ ] [2.7] /: the "Also:" line names the Tile sheet and Config pages differently from their headings (critique LOW, pass 34)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: "Also: the Tile sheet, the Config page, the Decisions page ... and Credits."

### [ ] [2.4] /config: the "Unpicked Skills" help names its choices "Pool" and "Supply"; the list says "Your pool" and "Back to the supply" (audit, voice)
- category: voice
- impact: 3
- ease: 8
- next: open each choice in the help with the list label

# Site audit — 2026-11-01 (pass 213, cloud tick)

Pass 212 fixed the home page materials line (ab3aab8). No issues are open for triage. The critique gate is closed (pass 34 ran 1 commit ago, under 24 hours) and so is the expand gate (pass 22 ran 6 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The two MED /decisions rows edit `[needs-user-call]` items, which /oversight owns. Top finding: the pass 34 LOW row on the /config Enemy die damage help. A 2.7 (impact 3: one field group on a tool page; ease 9: two strings and a unit check). The helps now read "Damage a Hit face deals to the player." and "Damage a Special face deals to the player.", and a configMetaText test pins both. Next in line: the three pass 34 LOW rows left ("Still hit" help, the "Also:" line names, the /credits icon license intro).

## Top 5 findings (scored)

### [x] [2.7] /config: the Enemy die damage help writes the faces in lower case (critique LOW, pass 34)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: "Damage a Hit face deals to the player." and the Special line to match
- issue: #266
- fixed: e655e40

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

### [ ] [2.7] /config: the "Defeated enemies' dice" help names an option "Hit" that the list calls "Still hit" (critique LOW, pass 34)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: start the help with "Still hit:" to match the option label

### [ ] [2.7] /: the "Also:" line names the Tile sheet and Config pages differently from their headings (critique LOW, pass 34)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: "Also: the Tile sheet, the Config page, the Decisions page ... and Credits."

# Site audit — 2026-10-31 (pass 212, cloud tick)

Pass 211 fixed the /decisions file links (7418ddf), and critique pass 34 (32a483b) filed five rows. No issues are open for triage. The critique gate is closed (pass 34 ran 1 commit ago) and so is the expand gate (pass 22 ran 4 commits ago). Phase 35 is still blocked on the designer's Skills session. Top finding: the pass 34 MED row. The home page prices Barricades, Towers and Shop I in materials but never says where materials come from. A 6.3 (impact 6: the first page every visitor reads; ease 7: one rule-text helper and two tests; MED bias x1.5). A Materials item now opens the "On the board, every round:" list, built by `materialsText` from the starter deck's Gather amount and the Gather config. Next in line: the four pass 34 LOW rows (Enemy die damage help, "Still hit" help, the "Also:" line names, the /credits icon license intro).

## Top 5 findings (scored)

### [x] [6.3] /: the home page never says where materials come from (critique MED, pass 34, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: add a Materials item from the Gather amount and the gathering-node rule
- issue: #265
- fixed: ab3aab8

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

### [ ] [2.7] /config: the Enemy die damage help writes the faces in lower case (critique LOW, pass 34)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: "Damage a Hit face deals to the player." and the Special line to match

### [ ] [2.7] /: the "Also:" line names the Tile sheet and Config pages differently from their headings (critique LOW, pass 34)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: "Also: the Tile sheet, the Config page, the Decisions page ... and Credits."

# Site audit — 2026-10-31 (pass 211, cloud tick)

Pass 210 fixed the /debug rules link (47d29d5). No issues are open for triage. The critique gate is closed (pass 33 ran 9 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 2 commits ago). Phase 35 is still blocked on the designer's Skills session. Fresh audit finding: the /decisions intro links `OPEN-QUESTIONS.md` and `docs/DECISIONS.md` to GitHub with no notice, while /, /config, /credits and /debug now say "(on GitHub)". A 1.8 (impact 2: two links on one page; ease 9: one string and a unit check). The intro now ends "docs/DECISIONS.md (both on GitHub).", and a DecisionsPage test pins it. With this, every intro link to GitHub on the site says so. The rows left all edit `[needs-user-call]` items, which /oversight owns.

## Top 5 findings (scored)

### [x] [1.8] /decisions: the two file links in the intro do not say they open GitHub (audit, navigation)
- category: links (navigation)
- impact: 2
- ease: 9
- next: add "(both on GitHub)" as on /, /config, /credits and /debug
- issue: #264
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

# Site audit — 2026-10-31 (pass 210, cloud tick)

Pass 209 fixed the /credits issue link (6dbc4b2). No issues are open for triage. The critique gate is closed (pass 33 ran 8 commits ago, under 24 hours) and so is the expand gate (pass 22 ran 1 commit ago). Phase 35 is still blocked on the designer's Skills session. Fresh audit finding: the /debug intro links "written rules" to GitHub with no notice, while / and /config say "(on GitHub)" after the same link. A 1.8 (impact 2: one link on a tool page; ease 9: one string and an e2e check). The intro now says "the section of the written rules (on GitHub) it follows", and the debug e2e test pins it. The rows left all edit `[needs-user-call]` items, which /oversight owns.

## Top 5 findings (scored)

### [x] [1.8] /debug: the "written rules" link does not say it opens GitHub (audit, navigation)
- category: links (navigation)
- impact: 2
- ease: 9
- next: add "(on GitHub)" as on / and /config
- issue: #263
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

# Site audit — 2026-10-31 (pass 209, cloud tick)

Pass 208 handed to `/expand` (pass 22, 05dbd05). No issues are open for triage. The critique gate is closed (pass 33 ran 7 commits ago, under 24 hours) and so is the expand gate (pass 22 ran at the last commit). Phase 35 is still blocked on the designer's Skills session. Fresh audit finding: the /credits intro links "open an issue" to GitHub with no notice, while / and /config say "(on GitHub)" after theirs (pass 206 fixed /config). A 1.8 (impact 2: one link; ease 9: one string and an e2e check). The intro now says "open an issue (on GitHub).", and the credits e2e test pins it. The rows left all edit `[needs-user-call]` items, which /oversight owns.

## Top 5 findings (scored)

### [x] [1.8] /credits: the "open an issue" link does not say it opens GitHub (audit, navigation)
- category: links (navigation)
- impact: 2
- ease: 9
- next: add "(on GitHub)" as on / and /config
- issue: #262
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

# Site audit — 2026-10-31 (pass 208, cloud tick)

Pass 207's /decisions row links shipped (d29b03d). No issues are open for triage. The critique gate is closed (pass 33 ran 6 commits ago, under 24 hours) and so is the expand gate (pass 21 ran 7 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Every critique pass 33 row has shipped. No finding the loop can ship scores 3.0 or more, so there is no actionable iterate work. Handed to `/expand` (pass 22, bold posture). The five /decisions critique rows (three MED at 8.1 with the bias, two LOW) all edit `[needs-user-call]` items and wait for /oversight. The sim bot-policy row (critique LOW, user) is phase-sized. Checked this pass: no "(s)" plurals, doubled words or wrong articles in non-test `apps/web/src` strings; the solo level line that pass 103 noted now says "You get 1 action die" (`describeEvent.ts:197`).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

# Site audit — 2026-10-31 (pass 207, cloud tick)

Pass 206's "written rules" link fix shipped (35073ff). No issues are open for triage. The critique gate is closed (pass 33 ran 6 commits ago, under 24 hours) and so is the expand gate (pass 21 ran 7 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Top of the queue the loop can ship: the pass 33 LOW navigation row on /decisions, where a "row N" link to a reading under Decided recently left for GitHub because those items had no id, and "rows 65 and 69" was not linked. A 1.2 (impact 2: a few links on one page; ease 6: an id, a wider set and a list regex). Decided recently items now carry `q-N` ids and count as listed, and each number after "rows" links to its reading; a DecisionsPage test pins both. The rows left all edit `[needs-user-call]` items, which /oversight owns.

## Top 5 findings (scored)

### [x] [1.2] /decisions: "row N" links to Decided recently rows leave the page (critique pass 33 LOW)
- category: external-critique (navigation)
- impact: 2
- ease: 6
- next: ids on Decided recently items, link each number after "rows"
- issue: #261
- fixed: d29b03d

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

# Site audit — 2026-10-31 (pass 206, cloud tick)

Pass 205's Build step fix shipped (9ea1df7). No issues are open for triage. The critique gate is closed (pass 33 ran 5 commits ago, under 24 hours) and so is the expand gate (pass 21 ran 6 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Top of the queue: the pass 33 LOW navigation row on /config, where the intro linked "written rules" to GitHub with no notice, while the home page says "(on GitHub)". A 1.8 (impact 2: one link; ease 9: one string and an e2e check). The intro now says "the written rules (on GitHub)", and a config e2e test pins the text and the link. Next in line: the /decisions row links, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.8] /config: the "written rules" link does not say it opens GitHub (critique pass 33 LOW)
- category: external-critique (navigation)
- impact: 2
- ease: 9
- next: add "(on GitHub)" as on the home page
- issue: #260
- fixed: (this commit)

### [ ] [1.2] /decisions: "row N" links to Decided recently rows leave the page (critique pass 33 LOW)
- category: external-critique (navigation)
- impact: 2
- ease: 6
- next: ids on Decided recently items, link each number after "rows"

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [7.2] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: /oversight drops rows 65 and 69 from that item

# Site audit — 2026-10-31 (pass 204, cloud tick)

Pass 203's /config bar fix shipped (216c617). No issues are open for triage. The critique gate is closed (pass 33 ran 2 commits ago, under 24 hours) and so is the expand gate (pass 21 ran 3 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the pass 33 LOW voice row on /config, where the Combat model help said "play Engage" although Engage is an option on the Move and Gather cards, not a card. A 1.8 (impact 2: one help line; ease 9: one string and a pinned test). The help now says "play a card's Engage option to roll from where you stand", as the home page does, and a configMetaText test fails if any help says "play Engage". Next in line: the Build step unit on /play, the "written rules" link on /config, the /decisions row links, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.8] /config: the Combat model help still says "play Engage" (critique pass 33 LOW)
- category: external-critique (voice)
- impact: 2
- ease: 9
- next: reword the config.meta.json help string
- issue: #258
- fixed: a239cf6

### [ ] [1.8] /play: the Build step says "(2 left)" with no unit (critique pass 33 LOW)
- category: external-critique (comprehension)
- impact: 2
- ease: 9
- next: "(2 builds left)", singular for 1, pin in the nextStep test

### [ ] [1.8] /config: the "written rules" link does not say it opens GitHub (critique pass 33 LOW)
- category: external-critique (navigation)
- impact: 2
- ease: 9
- next: add "(on GitHub)" as on the home page

### [ ] [1.2] /decisions: "row N" links to Decided recently rows leave the page (critique pass 33 LOW)
- category: external-critique (navigation)
- impact: 2
- ease: 6
- next: ids on Decided recently items, link each number after "rows"

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

# Site audit — 2026-10-31 (pass 203, cloud tick)

Critique pass 33 (914aacb) filed five rows: one MED, four LOW. No issues are open for triage. The critique gate is closed (pass 33 ran at the last commit) and so is the expand gate (pass 21 ran 2 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Top of the queue: the pass 33 MED navigation row on /config, where the bar's Start run button opened /play with a seed and no player count, so it always started a solo run and failed when the saved Fewest players was 2 or more. A 7.2 (impact 6: every run started from /config, and co-op could not start there; ease 8: one button and one e2e test; bias x1.5). The button now reads "Set up a run" and opens the /play start panel, which offers the player counts the config allows and a seed. Next in line: the four pass 33 LOW rows (Combat model help wording, /decisions row links, the "written rules" link, the Build step unit), then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [7.2] /config: Start run always starts a solo run, and fails when the saved minimum is above 1 (critique pass 33 MED, bias x1.5)
- category: external-critique (navigation)
- impact: 6
- ease: 8
- next: point the bar button at the /play start panel, pin it in e2e
- issue: #257
- fixed: 216c617

### [ ] [1.8] /play: the Build step says "(2 left)" with no unit (critique pass 33 LOW)
- category: external-critique (comprehension)
- impact: 2
- ease: 9
- next: "(2 builds left)", singular for 1, pin in the nextStep test

### [ ] [1.8] /config: the "written rules" link does not say it opens GitHub (critique pass 33 LOW)
- category: external-critique (navigation)
- impact: 2
- ease: 9
- next: add "(on GitHub)" as on the home page

### [ ] [1.8] /config: the Combat model help still says "play Engage" (critique pass 33 LOW)
- category: external-critique (voice)
- impact: 2
- ease: 9
- next: reword the config.meta.json help string

### [ ] [1.2] /decisions: "row N" links to Decided recently rows leave the page (critique pass 33 LOW)
- category: external-critique (navigation)
- impact: 2
- ease: 6
- next: ids on Decided recently items, link each number after "rows"

# Site audit — 2026-10-30 (pass 202, cloud tick)

Pass 201's rule reading 70 fix shipped (d632676). No issues are open for triage. The critique gate is closed (pass 32 ran 8 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 18 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. No finding the loop can ship scores 3.0 or more, so there is no actionable iterate work. Handed to `/expand` (pass 21, bold posture). The five /decisions critique rows (three MED at 8.1 with the bias, two LOW) all edit `[needs-user-call]` items and wait for /oversight. The sim bot-policy row (critique LOW, user) is phase-sized. Checked this pass: every "you" and "your" string in `apps/web/src/play` (non-test) either names the seat in co-op through `seatName`, `whose` or a `seat` argument, or is solo-only (`nextStep.ts`, `engageView.ts`). The co-op wording drip from passes 189 to 199 found nothing new. Seat logic is now in 12 files, 25 sites.

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the item

### [ ] [1.4] /decisions: the Event Calendar check still cites ruling numbers (critique LOW, pass 25; waits for /oversight)
- category: external-critique (comprehension)
- impact: 2
- ease: 7
- next: /oversight names the rules in words in that `[needs-user-call]` item

# Site audit — 2026-10-30 (pass 201, cloud tick)

Pass 200's /decisions case fix shipped (70ad49a). No issues are open for triage. The critique gate is closed (pass 32 ran 7 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 17 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the critique pass 32 LOW voice row on /decisions, where rule reading 70 still called the upkeep saving "a table question". A 1.2 (impact 2: one sentence on one page; ease 6: one reading and a regenerated digest). The reading now says "whether fewer enemies to place each round saves time is a question for the physical edition.", and a DecisionsPage test pins it. Next in line: the rows that wait for /oversight; the next critique pass opens the queue again.

## Top 5 findings (scored)

### [x] [1.2] /decisions: rule reading 70 still calls the upkeep saving "a table question" (critique pass 32 LOW)
- category: external-critique
- impact: 2
- ease: 6
- next: reword row 70 in `OPEN-QUESTIONS.md`, regenerate `docs/DECISIONS.md`
- issue: #256
- fixed: d632676

# Site audit — 2026-10-30 (pass 200, cloud tick)

Pass 199's co-op map figure fix shipped (855d09c). No issues are open for triage. The critique gate is closed (pass 32 ran 6 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 16 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the critique pass 32 LOW voice row on /decisions, where game terms changed case inside the page: "engagements" beside "Exchanges" in the intro, "lake or mountain" in row 61 while /tiles and /play write "Lake" and "Mountain", and "hit, miss or special" on /config while row 72, the rules and /play write "Hit", "Miss" and "Special". A 1.6 (impact 2: three lines on two pages; ease 8: three strings and two pinned tests). The intro now says "Combat uses Engagements by default.", row 61 says "Lake or Mountain", and the /config Enemy die faces help says "Hit, Miss or Special." Next in line: rule reading 70's wording, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.6] /decisions: game terms change case inside the page (critique pass 32 LOW)
- category: external-critique
- impact: 2
- ease: 8
- next: "Engagements" in the intro, "Lake or Mountain" in row 61, one case for die faces
- issue: #255
- fixed: 70ad49a

### [ ] [1.2] /decisions: rule reading 70 still calls the upkeep saving "a table question" (critique pass 32 LOW)
- category: external-critique
- impact: 2
- ease: 6
- next: reword row 70 in `OPEN-QUESTIONS.md`, regenerate `docs/DECISIONS.md`

# Site audit — 2026-10-30 (pass 199, cloud tick)

Pass 198's base health fix shipped (07a74ee). No issues are open for triage. The critique gate is closed (pass 32 ran 5 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 15 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the audit LOW a11y row on the /play map figure. In co-op its accessible name read "P2's figure at 0,0", taken from the short "P2" drawn on the token, while every other /play panel names the seat "Player 2". A 1.8 (impact 2: screen-reader users in co-op; ease 9: one label). The name now comes from `seatName` ("Player 2's figure at 0,0"); the token still shows "P2". A new PlayMap test pins the solo and co-op names. Next in line: the /decisions case row, then rule reading 70's wording, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.8] /play: in co-op the map figure's accessible name says "P2's figure" (audit LOW)
- category: a11y
- impact: 2
- ease: 9
- next: use the seat name in `PlayMap.tsx` figure `aria-label`
- issue: #254
- fixed: 855d09c

### [ ] [1.6] /decisions: game terms change case inside the page (critique pass 32 LOW)
- category: external-critique
- impact: 2
- ease: 8
- next: "Engagements" in the intro, "Lake or Mountain" in row 61, one case for die faces

### [ ] [1.2] /decisions: rule reading 70 still calls the upkeep saving "a table question" (critique pass 32 LOW)
- category: external-critique
- impact: 2
- ease: 6
- next: reword row 70 in `OPEN-QUESTIONS.md`, regenerate `docs/DECISIONS.md`

# Site audit — 2026-10-30 (pass 198, cloud tick)

Pass 197's Knockout tick box fix shipped (f86dd08). No issues are open for triage. The critique gate is closed (pass 32 ran 4 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 14 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the critique pass 32 LOW voice row on the /config base health help, which said "The run stops when it reaches 0." while the home page says "The run ends when the base falls." "Stops" can read as a pause. A 2.7 (impact 3: the first setting on /config; ease 9: one string). It now says "The run ends when it reaches 0." Next in line: the co-op map figure label, then the /decisions case row, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] /config: base health help says the run "stops" (critique pass 32 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "The run ends when it reaches 0." in `config.meta.json`
- issue: #253
- fixed: 07a74ee

### [ ] [1.8] /play: in co-op the map figure's accessible name says "P2's figure" (audit LOW)
- category: a11y
- impact: 2
- ease: 9
- next: use the seat name in `PlayMap.tsx` figure `aria-label`

### [ ] [1.6] /decisions: game terms change case inside the page (critique pass 32 LOW)
- category: external-critique
- impact: 2
- ease: 8
- next: "Engagements" in the intro, "Lake or Mountain" in row 61, one case for die faces

### [ ] [1.2] /decisions: rule reading 70 still calls the upkeep saving "a table question" (critique pass 32 LOW)
- category: external-critique
- impact: 2
- ease: 6
- next: reword row 70 in `OPEN-QUESTIONS.md`, regenerate `docs/DECISIONS.md`

# Site audit — 2026-10-30 (pass 197, cloud tick)

Pass 196's Move cost fix shipped (8437dae). No issues are open for triage. The critique gate is closed (pass 32 ran 3 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 13 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the critique pass 32 LOW voice row on the /config Knockout tick boxes. Both are ticked by default, but the materials help said "When on" with no default mark, and the currency help said "When on (default)" with a "too" that pointed back at it, while every other tick box on the page says "When ticked". A 2.7 (impact 3: two help lines on the page where a designer sets the knockout rules; ease 9: two strings). Both now say "When ticked (default), a knocked-out player loses all ...". Next in line: the /config base health wording, then the co-op map figure label, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] /config: Knockout tick boxes say "When on", only one marks its default (critique pass 32 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "When ticked (default), ..." in `config.meta.json`
- issue: #252
- fixed: f86dd08

### [ ] [2.7] /config: base health help says the run "stops" (critique pass 32 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "The run ends when it reaches 0." in `config.meta.json`

### [ ] [1.8] /play: in co-op the map figure's accessible name says "P2's figure" (audit LOW)
- category: a11y
- impact: 2
- ease: 9
- next: use the seat name in `PlayMap.tsx` figure `aria-label`

### [ ] [1.6] /decisions: game terms change case inside the page (critique pass 32 LOW)
- category: external-critique
- impact: 2
- ease: 8
- next: "Engagements" in the intro, "Lake or Mountain" in row 61, one case for die faces

### [ ] [1.2] /decisions: rule reading 70 still calls the upkeep saving "a table question" (critique pass 32 LOW)
- category: external-critique
- impact: 2
- ease: 6
- next: reword row 70 in `OPEN-QUESTIONS.md`, regenerate `docs/DECISIONS.md`

# Site audit — 2026-10-30 (pass 196, cloud tick)

Pass 195's rule reading 56 fix shipped (eead64e). No issues are open for triage. The critique gate is closed (pass 32 ran 2 commits ago) and so is the expand gate (pass 20 ran 12 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left all edit `[needs-user-call]` items, which /oversight owns. Top of the queue: the critique pass 32 LOW voice row. The home page map item said "the step costs 1 hex of movement" and the /config Move cost help began "Hexes a Move pays", while the log, /debug and the Move banner count the Move budget in movement. A 3.0 (impact 3: two lines a new player reads while learning Move; ease 10: two strings, their tests and the regenerated playtest kit). The map item now says "the step costs 1 movement." and the help begins "Movement a Move pays to enter a hex next to an enemy." Next in line: the /config Knockout and base health wording, then the co-op map figure label, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [3.0] / and /config: Move cost still given in hexes, not movement (critique pass 32 LOW)
- category: external-critique
- impact: 3
- ease: 10
- next: reword `ruleText.ts` map item and `config.meta.json` move-cost help, regenerate `docs/playtests/PROTOCOL.md`
- issue: #251
- fixed: 8437dae

### [ ] [2.7] /config: Knockout tick boxes say "When on", only one marks its default (critique pass 32 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "When ticked (default), ..." in `config.meta.json`

### [ ] [2.7] /config: base health help says the run "stops" (critique pass 32 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "The run ends when it reaches 0." in `config.meta.json`

### [ ] [1.8] /play: in co-op the map figure's accessible name says "P2's figure" (audit LOW)
- category: a11y
- impact: 2
- ease: 9
- next: use the seat name in `PlayMap.tsx` figure `aria-label`

### [ ] [1.6] /decisions: game terms change case inside the page (critique pass 32 LOW)
- category: external-critique
- impact: 2
- ease: 8
- next: "Engagements" in the intro, "Lake or Mountain" in row 61, one case for die faces

# Site audit — 2026-10-30 (pass 195, cloud tick)

Pass 194's co-op card chips fix shipped (a97bccc), and critique pass 32 filed 6 findings (96669d8). No issues are open for triage. The critique gate is closed (pass 32 ran at the last commit) and so is the expand gate (pass 20 ran 11 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Top of the queue: the critique pass 32 MED row. /decisions rule reading 56 said "An enemy attacks only its target", which is false in the default Engagements Combat, where every enemy next to the player rolls its dice (row 69 and the home page Combat step say so). A 7.2 (impact 6: the /decisions page is where the designer confirms readings, and the sentence contradicts two other texts; ease 8: one sentence and a regenerated doc; bias x1.5: external-critique MED). Row 56 now limits the sentence to targeting: "An enemy moves only toward its target, so a figure on the Base tile is never pulled". Next in line: the pass 32 LOW voice rows, then the co-op map figure label, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [7.2] /decisions: rule reading 56 says an enemy attacks only its target (critique pass 32 MED)
- category: external-critique
- impact: 6
- ease: 8
- next: reword row 56 in `OPEN-QUESTIONS.md`, regenerate `docs/DECISIONS.md`
- issue: #250
- fixed: (this commit)

### [ ] [3.0] / and /config: Move cost still given in hexes, not movement (critique pass 32 LOW)
- category: external-critique
- impact: 3
- ease: 10
- next: reword `ruleText.ts` map item and `config.meta.json` move-cost help

### [ ] [2.7] /config: Knockout tick boxes say "When on", only one marks its default (critique pass 32 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "When ticked (default), ..." in `config.meta.json`

### [ ] [2.7] /config: base health help says the run "stops" (critique pass 32 LOW)
- category: external-critique
- impact: 3
- ease: 9
- next: "The run ends when it reaches 0." in `config.meta.json`

### [ ] [1.8] /play: in co-op the map figure's accessible name says "P2's figure" (audit LOW)
- category: a11y
- impact: 2
- ease: 9
- next: use the seat name in `PlayMap.tsx` figure `aria-label`

# Site audit — 2026-10-29 (pass 194, cloud tick)

Pass 193's co-op Shop hint fix shipped (8809bb7). No issues are open for triage. The critique gate is closed (pass 31 ran 11 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 9 commits ago). Phase 35 is still blocked on the designer's Skills session. Top of the queue: the item pass 193 saw while auditing. In co-op the × button that takes a dropped card back from the option chips was named "Keep the card in your hand", under a hand list named "Player 2's hand". Rescored as a11y to 3.0 (impact 3: the label is the button's only name, read on every co-op card drop with more than one option; ease 10: one prop, the seat name already at hand; no bias: LOW). It now reads "Keep the card in Player 2's hand" in co-op and "your hand" solo, through a `seat` prop the engagement modal fills from `seatName`, pinned by new CardStrip tests. Seen while auditing: the map figure's accessible name reads "P2's figure" in co-op, where the rest of the page says "Player 2's figure". Next in line: that label, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [3.0] /play: in co-op the card chips' back button says "your hand" (audit LOW)
- category: a11y
- impact: 3
- ease: 10
- next: name the seat in co-op in `CardStrip.tsx` `OptionChips`
- issue: #249
- fixed: (this commit)

### [ ] [1.8] /play: in co-op the map figure's accessible name says "P2's figure" (audit LOW)
- category: a11y
- impact: 2
- ease: 9
- next: use the seat name in `PlayMap.tsx` figure `aria-label`

# Site audit — 2026-10-29 (pass 193, cloud tick)

Pass 192's co-op draft and return dialog fix shipped (2814744). No issues are open for triage. The critique gate is closed (pass 31 ran 10 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 8 commits ago). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight and the sim bot-policy row, so this pass audited /play fresh for co-op wording. In co-op the Base panel's Shop hint still read "Buy a card while your figure is on the Base tile, with enough currency." under a Shop heading that says "Player 2 has 3 currency". A 3.2 (impact 4: the hint shows on every co-op turn after Shop I when the seat cannot buy, the same reach as the Base panel lines fixed at d0fc360; ease 8; no bias: LOW). It now reads "while Player 2's figure is on the Base tile" in co-op and "your figure" solo, through `whose`, pinned by a new BasePanel test. Seen while auditing: the card strip's back button is labelled "Keep the card in your hand" under a "Player 2's hand" list in co-op (screen readers only). Next in line: that label, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [3.2] /play: in co-op the Shop hint says "your figure" (audit LOW)
- category: voice
- impact: 4
- ease: 8
- next: name the seat in co-op in `BasePanel.tsx`
- issue: #248
- fixed: (this commit)

### [x] [1.6] /play: in co-op the card strip's back button says "your hand" (audit LOW)
- category: voice
- impact: 2
- ease: 8
- next: name the seat in co-op in `CardStrip.tsx` `OptionChips`

# Site audit — 2026-10-29 (pass 192, cloud tick)

Pass 191's co-op Skill dice hint fix shipped (39716c8). No issues are open for triage. The critique gate is closed (pass 31 ran 9 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 7 commits ago). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight and the sim bot-policy row, so this pass audited /play fresh for co-op wording. In co-op the Skill draft and starter-return dialog never said whose choice it was: the modal covers the banner and the Players panel that name the seat, its accessible name was only "Skill draft: keep a Skill" or "Return a starter card", and its options said "(from your pool)" and "(you have 4)". A 3.2 (impact 4: every co-op level up drafts once per seat, and a co-op card buy can return a starter; ease 8; no bias: LOW). In co-op the dialog now shows "Player 2" above the title and in its accessible name, and the options read "(from Player 2's pool)" and "(Player 2 has 4)", as the engagement modal does; solo is unchanged. Pinned by new DecisionDialog tests. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [3.2] /play: in co-op the draft and return dialog does not name the seat (audit LOW)
- category: voice
- impact: 4
- ease: 8
- next: name the seat in co-op in `DecisionDialog.tsx`
- issue: #247
- fixed: (this commit)

# Site audit — 2026-10-29 (pass 191, cloud tick)

Pass 190's co-op Base panel fix shipped (d0fc360). No issues are open for triage. The critique gate is closed (pass 31 ran 8 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 6 commits ago). Phase 35 is still blocked on the designer's Skills session. Top of the queue: the item pass 190 saw while auditing. In co-op a Skill with more slots than the seat has dice said "Needs 2 dice, you have 1. A level up or a card that adds a die gives you more." under a "Player 2's Skills" heading. Rescored to 3.2 (impact 4: shows on every co-op turn at 1 die with a 2-slot Skill, the same reach as the Base panel lines; ease 8; no bias: LOW). It now reads "Player 2 has 1 ... gives Player 2 more" in co-op and "you have" solo, through `seatName`, pinned by a new SkillBoard test. Next in line: the rows that wait for /oversight; the critique queue holds no other actionable row.

## Top 5 findings (scored)

### [x] [3.2] /play: in co-op the Skill dice hint says "you have 1" (audit LOW)
- category: voice
- impact: 4
- ease: 8
- next: name the seat in co-op in `SkillBoard.tsx`
- issue: #246
- fixed: (this commit)

# Site audit — 2026-10-29 (pass 190, cloud tick)

Pass 189's co-op enemy-dice subheading fix shipped (c98bce0). No issues are open for triage. The critique gate is closed (pass 31 ran 7 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 5 commits ago). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight and the sim bot-policy row, so this pass audited /play fresh for co-op wording. In co-op the Base panel still spoke to "you" about one seat's purse: the Build-card hint ended "You have 2 materials." and the Shop offers heading read "you have 3 currency", beside Hand, Skills and Dice panels that name the seat. A 3.2 (impact 4: both lines show on every co-op turn; ease 8; no bias: LOW). Both now read "Player 2 has" in co-op and "You have" solo, through `seatName`, pinned by new BasePanel tests. Seen while auditing: the Skill hint "Needs 2 dice, you have 1." in `SkillBoard.tsx` has the same co-op gap. Next in line: that hint, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [3.2] /play: in co-op the Base panel says "You have" for one seat's materials and currency (audit LOW)
- category: voice
- impact: 4
- ease: 8
- next: name the seat in co-op in `BasePanel.tsx`
- issue: #245
- fixed: (this commit)

### [ ] [2.4] /play: in co-op the Skill dice hint says "you have 1" (audit LOW)
- category: voice
- impact: 3
- ease: 8
- next: name the seat in co-op in `SkillBoard.tsx`

# Site audit — 2026-10-29 (pass 189, cloud tick)

Pass 188's movement-left fix shipped (d77cf3d). No issues are open for triage. The critique gate is closed (pass 31 ran 6 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 4 commits ago). Phase 35 is still blocked on the designer's Skills session. Top of the queue: in co-op the enemy-dice subheading in the Dice panel said "no enemy next to you" and "they hit you after your Skills" under a "Player 2's dice" heading. Rescored to 3.2 (impact 4: the subheading on every engagement turn in co-op, the same reach as the all-placed note fixed at 9e64aa5; ease 8; no bias: LOW). The subheading now names the seat in co-op and still speaks to "you" solo, pinned by new DiceTray tests. Next in line: the rows that wait for /oversight; the critique queue holds no other actionable row.

## Top 5 findings (scored)

### [x] [3.2] /play: in co-op the enemy-dice subheading still says "you" (critique LOW, pass 31)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: name the seat in co-op in `DiceTray.tsx`
- issue: #244
- fixed: (this commit)

# Site audit — 2026-10-29 (pass 188, cloud tick)

Pass 187's rule tag fix shipped (2f58448). No issues are open for triage. The critique gate is closed (pass 31 ran 5 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 3 commits ago). Phase 35 is still blocked on the designer's Skills session. Top of the queue: after a step the log read "(cost 2, 3 left)" and "it is impassable (1 left)" with no unit, while /debug called the same number "hexes", which is wrong when a step costs 2. Rescored to 3.2 (impact 4: the line after every step on /play, plus /debug and the Move banner; ease 8; no bias: LOW). All three now read "movement left", the word the engine uses for the Move budget, pinned by new move log tests and the updated /debug and banner tests. Next in line: the rows that wait for /oversight and the co-op enemy-dice subheading.

## Top 5 findings (scored)

### [x] [3.2] /play and /debug: "3 left" after a move has no unit (critique LOW, pass 31)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: name the unit ("movement left") in the log, /debug, and the Move banner
- issue: #243
- fixed: (this commit)

### [ ] [2.4] /play: in co-op the enemy-dice subheading still says "you" (critique LOW, pass 31)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: name the seat in co-op in `DiceTray.tsx`

# Site audit — 2026-10-29 (pass 187, cloud tick)

Pass 186's enemy move line fix shipped (66e0753). No issues are open for triage. The critique gate is closed (pass 31 ran 4 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 2 commits ago). Phase 35 is still blocked on the designer's Skills session. Top of the queue: the /play log tagged a Skill going to the draft pool "rule Draft pool (designer 2026-10-09)" and engagement events "rule engagements", neither a section a reader can look up. A 3.0 (impact 3, ease 8, no bias: LOW). The log note now reads "rule 7.8" for a section of the written rules and "not in the written rules" for any other tag, the /debug reading, pinned by a new test. Next in line: the rows that wait for /oversight and the low critique rows (co-op enemy-dice subheading, the unit of "3 left").

## Top 5 findings (scored)

### [x] [3.0] /play log: the rule tag prints "rule Draft pool (designer 2026-10-09)" (critique LOW, pass 31)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: use the /debug ruleTag reading in the /play log
- issue: #242
- fixed: (this commit)

### [ ] [2.4] /play: in co-op the enemy-dice subheading still says "you" (critique LOW, pass 31)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: name the seat in co-op in `DiceTray.tsx`

### [ ] [2.4] /play and /debug: "3 left" after a move has no unit (critique LOW, pass 31)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: name the unit ("movement left") in the log and /debug

# Site audit — 2026-10-29 (pass 186, cloud tick)

Pass 185's returned-starter line fix shipped (c1e3be6), and expand pass 20 filed 1 candidate (2585c5b). No issues are open for triage. The critique gate is closed (pass 31 ran 3 commits ago, under 24 hours) and so is the expand gate (pass 20 ran 1 commit ago). Phase 35 is still blocked on the designer's Skills session. Top of the queue: the enemy move line named the enemy by the hex it had just moved to, so "Grunt 1 hex north of the base center moves to Plains (0,-1)" said the grunt was already where it was going, and older move lines changed their wording each time it moved. A 4.5 (impact 5, ease 6, bias x1.5). The line now names the enemy where it stood before the move, from `event.from`, with its kind from the map or the log, pinned by a new log test. The damage and attack lines still name an enemy where it stands now, since their events carry no hex. Next in line: the rows that wait for /oversight and the low critique rows (rule tag, co-op enemy-dice subheading).

## Top 5 findings (scored)

### [x] [4.5] /play log: an enemy is named by where it stands now, not where it stood (critique MED, pass 31, bias x1.5)
- category: external-critique (comprehension)
- impact: 5
- ease: 6
- next: name the moving enemy from `event.from` with `kindFromBase`
- issue: #241
- fixed: (this commit)

### [ ] [3.0] /play log: the rule tag prints "rule Draft pool (designer 2026-10-09)" (critique LOW, pass 31)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: use the /debug ruleTag reading in the /play log

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-29 (pass 185, cloud tick)

Pass 184's destroyed Tower fix shipped (293e981), and critique pass 31 filed 5 rows (06a684f). No issues are open for triage. The critique gate is closed (pass 31 ran 1 commit ago) and so is the expand gate (pass 19 ran 19 commits and about 42 hours ago, under 20 and 48). Phase 35 is still blocked on the designer's Skills session. Top of the new critique rows: the returned-starter log line always read "Starter card a card leaves the game.", because the engine removes the card before the line names it, and in co-op it did not say who returned it. A 6.0 (impact 5, ease 8, bias x1.5). The `starterReturned` event now carries the card's definition, and the line reads "Player 2 returns Rest: it leaves the game." ("You return ..." solo), pinned by an engine test and a new log test. Next in line: the enemy move line that names an enemy by where it stands now (critique MED, pass 31).

## Top 5 findings (scored)

### [x] [6.0] /play log: the returned-starter line reads "Starter card a card leaves the game." (critique MED, pass 31, bias x1.5)
- category: external-critique (comprehension)
- impact: 5
- ease: 8
- next: carry the card definition on `starterReturned`; name the player and the card
- issue: #240
- fixed: (this commit)

### [ ] [4.5] /play log: an enemy is named by where it stands now, not where it stood (critique MED, pass 31, bias x1.5)
- category: external-critique (comprehension)
- impact: 5
- ease: 6
- next: name the moving enemy from `event.from` with `kindFromBase`

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 184, cloud tick)

Pass 183's miniature limit line fix shipped (9e43257). No issues are open for triage. The critique gate is closed (pass 30 ran 10 commits ago, under 24 hours) and so is the expand gate (pass 19 ran 17 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight and the sim bot-policy row, so this pass audited the /play log lines fresh. The log names pieces from the current state, so once a Tower was destroyed every line about it fell back to "a defense": "a defense is destroyed.", "a defense takes 2 damage (health 0).", lower case at the start of the sentence and with the Tower's name and place lost. A 3.6 (impact 4, ease 9). A destroyed defense is now named where it stood, from its build event in the log, and the defense lines start with a capital, pinned by a new log test. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [3.6] /play log: a destroyed Tower reads "a defense is destroyed." (audit, pass 184)
- category: voice
- impact: 4
- ease: 9
- next: name a destroyed defense from its build in the log; capitalise the defense lines
- issue: #239
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 183, cloud tick)

Pass 182's preset editor size line fix shipped (2298840). No issues are open for triage. The critique gate is closed (pass 30 ran 10 commits ago, under 24 hours) and so is the expand gate (pass 19 ran 16 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight and the sim bot-policy row, so this pass audited the /play log lines fresh. The miniature limit line named the grunt by relabelling the new elite: once that elite was defeated it read "Miniature limit: the elite becomes an elite.", after the elite moved it gave the elite's new place, and an ordinal meant for another elite could land on the grunt. A 3.6 (impact 4, ease 9). The line now names the grunt from the event's own hex through a shared `kindFromBase`, pinned by a new log test. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [3.6] /play log: the miniature limit line says "the elite becomes an elite" once that elite is defeated (audit, pass 183)
- category: voice
- impact: 4
- ease: 9
- next: name the grunt from the event's hex, not by relabelling the elite
- issue: #238
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 182, cloud tick)

Pass 181's deck shuffled log line fix shipped (418b03c). No issues are open for triage. The critique gate is closed (pass 30 ran 9 commits ago, under 24 hours) and so is the expand gate (pass 19 ran 15 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight and the sim bot-policy row, so this pass audited the shipped pages fresh for fixed plurals. Pass 180 made the deck preset label say "1 card", but the preset editor's own size line on /config still said "Deck: 1 cards" for a one-card preset. A 2.7 (impact 3, ease 9). Both now share one `cardCount` wording, pinned by a new unit test; the e2e check accepts either form. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] /config: the preset editor says "Deck: 1 cards" for a one-card preset (audit, pass 182)
- category: voice
- impact: 3
- ease: 9
- next: say "1 card" for a count of 1, as the preset label does
- issue: #237
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 181, cloud tick)

Pass 180's deck preset label fix shipped (cbc36d2). No issues are open for triage. The critique gate is closed (pass 30 ran 8 commits ago, same day) and so is the expand gate (pass 19 ran 14 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight and the sim bot-policy row, so this tick takes pass 180's next row. The /play log said "Your deck shuffled (1 cards)." for a one-card deck preset, while the preset label and the start text say "1 card". A 2.4 (impact 3, ease 8). The line now says "1 card" for a count of 1, pinned by a new deck log test. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.4] /play log: the deck shuffled line says "(1 cards)" for a one-card deck (audit, pass 180)
- category: voice
- impact: 3
- ease: 8
- next: say "1 card" for a count of 1
- issue: #236
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 180, cloud tick)

Pass 179's Defenses row fix shipped (0ffe618). No issues are open for triage. The critique gate is closed (pass 30 ran 7 commits ago, same day) and so is the expand gate (pass 19 ran 13 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight and the sim bot-policy row, so this pass audited the shipped pages fresh. The /debug Enemies row keeps "grunt" in lower case, as bearings writes it. Shipped this pass: a voice LOW on /config. The deck preset label said "Preset 1: 1 cards, hand of 5" for a one-card preset, while the start text for the same deck says "1 card". A 2.7 (impact 3, ease 9). The label now says "1 card" for a count of 1, pinned by a new unit test. Next in line: the log's "deck shuffled (1 cards)" line for a one-card deck, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] /config: a one-card deck preset reads "1 cards" (audit, pass 180)
- category: voice
- impact: 3
- ease: 9
- next: say "1 card" for a count of 1, as the start text does
- issue: #235
- fixed: (this commit)

### [ ] [2.4] /play log: the deck shuffled line says "(1 cards)" for a one-card deck (audit, pass 180)
- category: voice
- impact: 3
- ease: 8
- next: say "1 card" for a count of 1

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 179, cloud tick)

No issues are open for triage. The critique gate is closed (pass 30 ran 6 commits ago, same day) and so is the expand gate (pass 19 ran 12 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left in the queue wait for /oversight, so this tick takes the last pass 30 LOW row. On /debug the State panel Defenses row printed the kind in lower case ("d1 tower, 3 health, at (1,0)"), while the Impassable hexes row in the same panel capitalises terrain. The kind now goes through the same `capital` helper: "d1 Tower, 3 health, at (1,0)". The id prefix stays, as a /debug choice. A new StateView test pins the row.

## Top 5 findings (scored)

### [x] [3.6] /debug: the State panel Defenses row prints the kind in lower case (critique LOW, pass 30)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: capitalise the kind, as the Impassable hexes row does
- issue: #234
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 178, cloud tick)

No issues are open for triage. The critique gate is closed (pass 30 ran 5 commits ago, same day) and so is the expand gate (pass 19 ran 11 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left in the queue wait for /oversight, so this tick takes a pass 30 LOW row. On /config the three optional limits (Forced reveal every, Spawn ramp every, Spawn range) showed "off" in lower case beside "Maximum level Off", and the spawn ramp help kept the formula "(1 + (round - 1) / N, rounded down)". The placeholders now read "Off" and the formula is gone; /decisions still prints the value in lower case mid-sentence. New content tests pin capitalised placeholders and formula-free help.

## Top 5 findings (scored)

### [x] [3.6] /config: optional limits show "off" in lower case; spawn ramp help keeps a formula (critique LOW, pass 30)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: "Off" placeholders, drop the formula
- issue: #233
- fixed: (this commit)

### [ ] [3.6] /debug: the State panel Defenses row prints the kind in lower case (critique LOW, pass 30)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: capitalise the kind, as the Impassable hexes row does

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 177, cloud tick)

No issues are open for triage. The critique gate is closed (pass 30 ran 4 commits ago, same day) and so is the expand gate (pass 19 ran 10 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left in the queue wait for /oversight, so this tick takes the last pass 30 LOW row. The blocked-step log line read "You cannot enter Lake (1,-1): it is Lake or Mountain (2 left).", naming the terrain and then guessing at it. The reason now says what the terrain does, in the word /tiles uses: "You cannot enter Lake (1,-1): it is impassable (2 left)." The "(2 left)" stays as on the move line beside it. The export log test pins the whole line.

## Top 5 findings (scored)

### [x] [3.6] /play: the blocked-step log line hedges "it is Lake or Mountain" (critique LOW, pass 30)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: say "it is impassable", as /tiles does
- issue: #232
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 176, cloud tick)

No issues are open for triage. The critique gate is closed (pass 30 ran 3 commits ago, same day) and so is the expand gate (pass 19 ran 9 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left in the queue wait for /oversight, so this tick takes the first pass 30 LOW row. The delayed-return log line read "No free base hex: You stay knocked out this round.", with a capital after the colon where other log lines use lower case. It now leads with the player and gives the reason after the colon: "You stay knocked out this round: no free base hex." solo, "Player 2 stays knocked out this round: no free base hex." in co-op. New knockout log tests pin both wordings.

## Top 5 findings (scored)

### [x] [3.6] /play: the delayed-return log line capitalises "You" after a colon (critique LOW, pass 30)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: lead with the player, reason after the colon
- issue: #231
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 175, cloud tick)

No issues are open for triage. The critique gate is closed (pass 30 ran 2 commits ago, same day) and so is the expand gate (pass 19 ran 8 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED critique rows left in the queue wait for /oversight, so this tick takes the cheapest pass 30 LOW row. In co-op the Dice panel's note under "Player 2's dice" still read "All your dice are on Skills." once every die was placed; the engagement window's copy of the note already named the seat. Both now share one owner-aware line: "All Player 2's dice are on Skills." in co-op, "All your dice are on Skills." solo. New DiceTray tests pin both wordings in and out of the engagement window.

## Top 5 findings (scored)

### [x] [3.6] /play: the Dice panel all-placed note says "your" under "Player 2's dice" (critique LOW, pass 30)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: use the owner-aware note in both places
- issue: #230
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-28 (pass 174, cloud tick)

No issues are open for triage. The critique gate is closed (pass 30 ran 1 commit ago, same day) and so is the expand gate (pass 19 ran 7 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Pass 30 filed one MED row that does not wait for /oversight: in co-op the engagement result still said "You dealt", "You healed", "You gained" under vitals that name "Player 2", and it gave the shared experience to "You" while the log says "All players gain". The result lines and the verdict now name the seat in co-op ("Player 2 dealt 3 damage.", "1 enemy die hit Player 2", "Player 2 was knocked out."), experience goes to "All players" and currency to the seat, and the heal line reads "healed 2 health." The seat comes from the engagement's own `engaged` event. Solo wording is unchanged apart from the heal line. The lines move into a pure `resultLines` helper in `engageView.ts`, pinned by new tests for both wordings.

## Top 5 findings (scored)

### [x] [9.0] /play: the engagement result says "You" in co-op and gives shared experience to one player (critique MED, pass 30, bias x1.5)
- category: external-critique (voice)
- impact: 6
- ease: 10
- next: name the seat in the result lines and verdict, experience to all players
- issue: #229
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-27 (pass 173, cloud tick)

No issues are open for triage. The critique gate is closed (pass 29 ran 11 commits ago, same day) and so is the expand gate (pass 19 ran 4 commits ago). Phase 35 is still blocked on the designer's Skills session. The critique queue's open rows wait for /oversight or need a new bot policy, so this tick follows the last two ticks' heading fixes into the engagement window. In co-op the window covers the Players panel, yet its header line read "Health 5/8 Guard 1" with no owner, and screen readers heard the card strip as "Your hand" and the dice as "Your dice" on every player's turn. In co-op the line now starts with "Player 2", and the strip and dice list are named "Player 2's hand" and "Player 2's dice"; solo stays "Your". The "Your"/"Player N's" wording moves into one `whose` helper beside `seatName`, which the Hand, Skills and Dice headings now share. New EngageVitals, CardStrip and DiceTray tests pin both wordings.

## Top 5 findings (scored)

### [x] [3.2] /play: the engagement window does not say whose engagement it is (audit, pass 173)
- category: voice
- impact: 4
- ease: 8
- next: name the seat in the vitals line, the hand strip and the dice list in co-op
- issue: #228
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-27 (pass 172, cloud tick)

No issues are open for triage. The critique gate is closed (pass 29 ran 10 commits ago, same day) and so is the expand gate (pass 19 ran 5 commits ago). Phase 35 is still blocked on the designer's Skills session. The critique queue's open rows wait for /oversight, so this tick follows last tick's Hand fix on /play. In co-op each seat has its own Skills and dice, but the Skills panel heading read just "Skills" and the Dice panel "Dice — roll 1 of 3", with "Your dice" under the enemy dice, on every player's turn. They now read "Player 2's Skills", "Player 2's dice — roll 1 of 3" and "Player 2's dice" in co-op, and "Your Skills", "Your dice" solo, the same wording as the Hand heading. The sections' accessible names stay "Skills" and "Dice". New SkillBoard and DiceTray tests pin both wordings.

## Top 5 findings (scored)

### [x] [3.2] /play: the Skills and Dice headings do not say whose they are (audit, pass 172)
- category: voice
- impact: 4
- ease: 8
- next: start both headings with whose Skills and dice they are
- issue: #227
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-27 (pass 171, cloud tick)

No issues are open for triage. The critique gate is closed (pass 29 ran 9 commits ago, same day) and so is the expand gate (pass 19 ran 4 commits ago). Phase 35 is still blocked on the designer's Skills session. The critique queue's open rows wait for /oversight or need a new bot policy, so this tick audits /play afresh. In co-op every hand is open and the Players panel names each seat, but the Hand panel heading read "Hand — top halves up (Prepare) · deck 7 · discard 0" without saying whose hand it shows, though it changes with every turn. It now reads "Player 2's hand — ..." in co-op and "Your hand — ..." solo, the same wording as the log's whose(...) lines. The section's accessible name stays "Hand". A new Hand.test.tsx pins both wordings.

## Top 5 findings (scored)

### [x] [3.2] /play: the Hand panel heading does not say whose hand it is (audit, pass 171)
- category: voice
- impact: 4
- ease: 8
- next: start the heading with whose hand it is
- issue: #226
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-27 (pass 170, cloud tick)

No issues are open for triage. The critique gate is closed (pass 29 ran 8 commits ago, same day) and so is the expand gate (pass 19 ran 3 commits ago). Phase 35 is still blocked on the designer's Skills session. The pass-29 critique queue is drained and its MED rows wait for /oversight, so this tick ships the item the last tick saw while testing. The /debug State panel's Tiles row ended with "; waiting to place: p1": those are players whose figure is not on the map yet, named by engine id, inside a row about tiles. They now get their own "Figures to place" row ("Player 2"), shown only while a figure waits. Two StateView tests pin the row and its absence.

## Top 5 findings (scored)

### [x] [3.2] /debug: the Tiles row lists figures to place by engine id (audit, pass 170)
- category: voice
- impact: 4
- ease: 8
- next: own "Figures to place" row named by player number
- issue: #225
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-27 (pass 169, cloud tick)

No issues are open for triage. The critique gate is closed (pass 29 ran 7 commits ago, same day) and so is the expand gate (pass 19 ran last tick). Phase 35 is still blocked on the designer's Skills session. The /decisions MED rows still wait for /oversight, so the last pass-29 LOW row ships. The /debug State panel headed each player with the engine id ("Player p1"), printed "orientation top", named impassable hexes in lower case ("lake at (1,-1)") and showed the exchange step as a raw id ("engagement: targets"); the step status line said "Round 1, setup." under a panel that says "Setup". Players are now "Player 1", "Player 2"; the row says "top halves up"; terrain reads "Lake", "Mountain"; the exchange step reads "Exchange: Pick targets"; and stepStatus shares the panel's PHASE_WORDS ("Round 1, Setup."). A new StateView test pins the player heading, halves and step words; the Lake/Mountain and stepStatus tests follow. Seen while testing: the Tiles row still lists unplaced tiles by id ("waiting to place: p1"), a candidate for the next critique pass. The pass-29 queue is drained; what remains waits for /oversight.

## Top 5 findings (scored)

### [x] [3.2] /debug: State panel and step status print raw engine ids (critique LOW, pass 29)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: player numbers, halves in words, capital terrain, PHASE_WORDS and step words
- issue: #224
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-27 (pass 168, cloud tick)

No issues are open for triage (#223, the push 403 from run 40468433445, waits for the user). The critique gate is closed (pass 29 ran 5 commits ago, same day) and so is the expand gate (pass 18, about 47 hours and 19 commits ago). Phase 35 is still blocked on the designer's Skills session. The /decisions MED rows still wait for /oversight, so the next pass-29 LOW row ships: the fix the 403 tick could not push. The /play log told drawing, playing, discarding, healing, guard, moving, gathering, building, buying, drafting and gaining in the past tense but engaging, repairing and losing health in the present, beside enemy lines that are all present. Every player-action line is now present tense with verb agreement ("You build a Tower", "Player 2 builds a Tower", "All players gain 2 experience"); tenseLog.test.ts pins all 13 lines solo and co-op, and the older log tests follow. The engagement result readout stays past tense: it sums up a finished fight. The next tick takes the next pass-29 LOW row (/debug raw engine ids).

## Top 5 findings (scored)

### [x] [3.2] /play log: player actions mix past and present tense (critique LOW, pass 29)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: one tense for every player action line
- issue: #222
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

# Site audit — 2026-10-27 (pass 167, cloud tick)

No issues are open for triage. The critique gate is closed (pass 29 ran 4 commits ago, same day) and so is the expand gate (pass 18, about 44 hours and 18 commits ago). Phase 35 is still blocked on the designer's Skills session. The /decisions MED rows still wait for /oversight, so the top pass-29 LOW row ships. In co-op the /play log named whose dice rolled and rerolled ("Player 2's die 1 rerolled: Star.") but not whose die was kept, released, placed on a Skill or taken back ("Die 1 kept."). Those three lines now start the same way: "Player 2's die 1 kept." in co-op, "Your die 1 kept." solo; a unit test pins all four wordings both ways. The next tick takes the next pass-29 LOW row (the log's mixed past and present tense).

## Top 5 findings (scored)

### [x] [3.6] /play log: kept, placed and taken-back die lines do not name whose die (critique LOW, pass 29)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: start the three die lines with whose(...)
- issue: #221
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [3.2] /play log: player actions mix past and present tense (critique LOW, pass 29)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: one tense for every player action line

# Site audit — 2026-10-27 (pass 166, cloud tick)

No issues are open for triage. The critique gate is closed (pass 29 ran 3 commits ago, same day) and so is the expand gate (pass 18, about 43 hours and 17 commits ago). Phase 35 is still blocked on the designer's Skills session. The /decisions MED rows still wait for /oversight, so the top pass-29 LOW row ships. Experience is shared by every player, but its /play log line had no subject ("+2 experience (5).") right before a currency line that names one player. It now reads "All players gained 2 experience (now 5)." in co-op and "You gained ..." solo, in the same past tense as the currency line; a unit test pins both. The next tick takes the next pass-29 LOW row (whose die was kept, placed or taken back).

## Top 5 findings (scored)

### [x] [3.6] /play log: the experience line has no subject next to a currency line that names a player (critique LOW, pass 29)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: "All players gained N experience (now M)." in co-op, "You gained ..." solo
- issue: #220
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [3.6] /play log: kept, placed and taken-back die lines do not name whose die (critique LOW, pass 29)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: start the three die lines with whose(...)

# Site audit — 2026-10-27 (pass 165, cloud tick)

No issues are open for triage. The critique gate is closed (pass 29 ran 2 commits ago, same day) and so is the expand gate (pass 18, about 41 hours and 16 commits ago). Phase 35 is still blocked on the designer's Skills session. Shipped: the other pass-29 MED row. On / the Defenses, map and Enemies items sat in a second list right after the numbered Prepare and Combat steps, with no lead-in and a near-identical style, so they read like steps 3 to 5. An 8.1 (impact 6, ease 9, bias x1.5). A lead-in "On the board, every round:" now labels the list, and the list drops its bullets for a rule down its left edge; a unit test pins it. The next tick takes the top remaining row; the /decisions MED rows still wait for /oversight, so the pass-29 LOW rows are next.

## Top 5 findings (scored)

### [x] [8.1] /: the Defenses, map and Enemies list reads like more steps of a round (critique MED, pass 29, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: a short lead-in before the list and its own list style
- issue: #219
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: waits for /oversight

### [ ] [3.6] /play log: the experience line has no subject next to a currency line that names a player (critique LOW, pass 29)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: "All players gain N experience (now M)." in co-op, "You gain ..." solo

# Site audit — 2026-10-27 (pass 164, cloud tick)

No issues are open for triage. The critique gate is closed (pass 29 ran 1 commit ago, same day) and so is the expand gate (pass 18, about 40 hours and 15 commits ago). Phase 35 is still blocked on the designer's Skills session. Critique pass 29 filed 2 new MED rows; this pass took the first. Shipped: the Defenses item on / never said that a Tower's kill pays the player who built it, which the engine does (8.2, rows 40 and 53), so in co-op a "Player 2 gained 1 currency" line in Player 1's Combat had no explanation anywhere. An 8.1 (impact 6, ease 9, bias x1.5). `defenseText` now adds "When a Tower defeats an enemy, the player who built it gets the currency." after each defense with an attack, pinned by the unit test. The next tick takes the other pass-29 MED row (the Defenses, map and Enemies list reads like more steps).

## Top 5 findings (scored)

### [x] [8.1] /: the home page never says a Tower's kill pays the player who built it (critique MED, pass 29, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: add the builder-pays sentence to `defenseText`
- issue: #218
- fixed: (this commit)

### [ ] [8.1] /: the Defenses, map and Enemies list reads like more steps of a round (critique MED, pass 29, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: a short lead-in before the list and its own list style

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

# Site audit — 2026-10-26 (pass 163, cloud tick)

No issues are open for triage. The critique gate is closed (pass 28, 10 commits ago, same day) and so is the expand gate (pass 18, about 28 hours and 15 commits ago). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight, so this pass took the row pass 162 left next in line. Shipped this pass: a bug LOW in the /play log, the same shape as passes 160 to 162. Every player rolls their own dice, but the roll, reroll, extra-dice, damage-bonus and Skill-fired lines ("Roll 1: hit, blank.", "Strike fires.") named no player, so in co-op a reader could not tell whose roll or Skill each line was. A 3.2 (impact 4, ease 8). The lines now read "Player 2's roll 1: ...", "Player 2's die 2 rerolled: ...", "Player 2's extra dice rolled: ...", "+1 damage for Player 2's next damage Skill." and "Player 2's Strike fires." ("Your ..." in a solo run), pinned by a new unit test. The next tick re-audits.

## Top 5 findings (scored)

### [x] [3.2] /play log: the roll, reroll, extra-dice, damage-bonus and Skill-fired lines name no player (audit, pass 162)
- category: bug
- impact: 4
- ease: 8
- next: name the owner, as the deck, build, upgrade and currency lines do
- issue: #217
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

# Site audit — 2026-10-26 (pass 162, cloud tick)

No issues are open for triage. The critique gate is closed (pass 28, 9 commits ago, same day) and so is the expand gate (pass 18, 12 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight, so this pass audited the shipped pages fresh. Shipped this pass: a bug LOW in the /play log, the same shape as passes 160 and 161. At each phase start every player's deck turns at once, and the log printed "Deck shuffled (10 cards)." and "Deck turned: bottom halves up." once per player with no name, so in co-op the lines repeated and did not say whose deck each was. A 3.6 (impact 4, ease 9). The lines now read "Player 2's deck shuffled (10 cards)." and "Player 2's deck turned: bottom halves up." ("Your deck ..." in a solo run), pinned by a new unit test. Next in line: the roll and Skill lines ("Roll 1: ...", "Strike fires.") also carry a player the log does not name; the next tick re-audits.

## Top 5 findings (scored)

### [x] [3.6] /play log: the deck lines do not say whose deck turned (audit, pass 162)
- category: bug
- impact: 4
- ease: 9
- next: name the owner, as the build, upgrade and currency lines do
- issue: #216
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [3.2] /play log: the roll, reroll, extra-dice, damage-bonus and Skill-fired lines name no player (audit, pass 162)
- category: bug
- impact: 4
- ease: 8
- next: name the player on each, as the card-played line does

# Site audit — 2026-10-26 (pass 161, cloud tick)

No issues are open for triage. The critique gate is closed (pass 28, 8 commits ago, same day) and so is the expand gate (pass 18, 11 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight, so this pass audited the shipped pages fresh. Shipped this pass: a bug LOW in the /play log, the same shape as pass 160. A build read "Tower built on Plains (1,0) for 3 materials." and an upgrade "Shop I bought for 2 materials (base health 12)." Materials belong to one player, and a Tower's defeats pay its builder, so in co-op the log did not say who paid. A 3.6 (impact 4, ease 9). The lines now read "Player 2 built a Tower on ... for 3 materials." and "Player 2 bought Shop I for 2 materials ..." ("You" in a solo run), pinned by a new unit test. Next in line: the rows that wait for /oversight; the next tick re-audits.

## Top 5 findings (scored)

### [x] [3.6] /play log: build and upgrade lines do not say which player paid (audit, pass 161)
- category: bug
- impact: 4
- ease: 9
- next: name the player, as the gather, card-bought and currency lines do
- issue: #215
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

# Site audit — 2026-10-26 (pass 160, cloud tick)

No issues are open for triage. The critique gate is closed (pass 28, 7 commits ago, same day) and so is the expand gate (pass 18, 10 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight, so this pass audited the shipped pages fresh. Shipped this pass: a bug LOW in the /play log. When an enemy was defeated, the currency line read "+3 currency (5)." and named no one, though currency belongs to one player (8.2) and a Tower's defeat pays the player who built it. In co-op the log did not say who got it. A 3.6 (impact 4, ease 9). The line now reads "Player 2 gained 3 currency (now 5)." ("You gained" in a solo run), pinned by a new unit test. Next in line: the rows that wait for /oversight; the next tick re-audits.

## Top 5 findings (scored)

### [x] [3.6] /play log: the currency line does not say which player got it (audit, pass 160)
- category: bug
- impact: 4
- ease: 9
- next: name the player, as the guard and gather lines do
- issue: #214
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

# Site audit — 2026-10-26 (pass 159, cloud tick)

No issues are open for triage. The critique gate is closed (pass 28, 6 commits ago, same day) and so is the expand gate (pass 18, 9 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Shipped this pass: the critique LOW on the / Prepare step. One list item joined the card halves, Barricade and Tower stats, the base's health, tile reveal, spawns and enemy targeting, and filled several screens at 375px. A 2.0 (impact 3, ease 7), named next in line by pass 158; the two 8.1 rows above it wait for /oversight. Prepare now keeps to the card-halves sentence, and Defenses, The map and Enemies follow as their own short items. Next in line: the /decisions rows wait for /oversight; the next tick re-audits.

## Top 5 findings (scored)

### [x] [2.0] /: the Prepare step is one long item that also explains enemy targeting (critique LOW, pass 28)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: keep Prepare to the card-halves sentence; move defenses, reveal and enemies into their own items
- issue: #213
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

# Site audit — 2026-10-26 (pass 158, cloud tick)

No issues are open for triage. The critique gate is closed (pass 28, 5 commits ago, same day) and so is the expand gate (pass 18, 10 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Shipped this pass: the critique LOW on the Engine console State panel. The map's text alternative read "Map: 1 tiles." and the panel printed upgrades, milestones, the phase and the end reason as raw ids ("shop-1", "survive-round-5", "3 / prepare", "(ended: base)"). A 2.1 (impact 3, ease 7), named next in line by pass 157. The map now says "1 tile", upgrades and milestones carry their names, the phase reads Setup, Prepare, Combat or Run over, and an ended run says "(the base fell)". Next in line: the / Prepare step split (critique LOW, pass 28, 2.0).

## Top 5 findings (scored)

### [x] [2.1] /debug: "Map: 1 tiles." and raw engine ids in the State panel (critique LOW, pass 28)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: say "1 tile"; name upgrades, milestones, phase and end reason in words
- issue: #212
- fixed: 29e9061

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.0] /: the Prepare step is one long item that also explains enemy targeting (critique LOW, pass 28)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: keep Prepare to the card-halves sentence; move defenses, reveal and enemies into their own items

# Site audit — 2026-10-26 (pass 157, cloud tick)

No issues are open for triage. The critique gate is closed (pass 28, 4 commits ago, same day) and so is the expand gate (pass 18, 9 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Shipped this pass: the critique LOW on the /play hit line. After a target pick the status line said "Strike hit grunt, 1 hex east for 2. 1 health left.", and "1 hex east for 2" is hard to parse by ear. A 2.4 (impact 3, ease 8), named next in line by pass 156. It now says "Strike hit grunt, 1 hex east: 2 damage, 1 health left." Next in line: the /debug "Map: 1 tiles." and raw engine ids (critique LOW, pass 28, 2.1).

## Top 5 findings (scored)

### [x] [2.4] /play: the spoken hit line says "for 2" with no unit (critique LOW, pass 28)
- category: external-critique (a11y)
- impact: 3
- ease: 8
- next: say "Strike hit grunt, 1 hex east: 2 damage, 1 health left."
- issue: #211
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.1] /debug: "Map: 1 tiles." and raw engine ids in the State panel (critique LOW, pass 28)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: use count() for tiles; name upgrades, milestones, phase and end reason in words

### [ ] [2.0] /: the Prepare step is one long item that also explains enemy targeting (critique LOW, pass 28)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: keep Prepare to the card-halves sentence; move defenses, reveal and enemies into their own items

# Site audit — 2026-10-26 (pass 156, cloud tick)

No issues are open for triage. The critique gate is closed (pass 28, 3 commits ago, same day) and so is the expand gate (pass 18, 8 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Shipped this pass: the critique LOW on the Engine console map. Terrain was a colour only, the State text never named the lake and mountain hexes, and spawn nodes were "s" and "S", which a screen reader does not tell apart. A 2.1 (impact 3, ease 7), named next in line by pass 155 (the /play hit line scores 2.4 and is next). The elite spawn node is now "E" and the State panel lists the impassable hexes. Next in line: the /play hit line (critique LOW, pass 28, 2.4).

## Top 5 findings (scored)

### [x] [2.1] /debug: map terrain is colour-only and spawn marks differ only by case (critique LOW, pass 28)
- category: external-critique (a11y)
- impact: 3
- ease: 7
- next: mark the elite spawn node "E" and list lake and mountain hexes in the State text
- issue: #210
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.4] /play: the spoken hit line says "for 2" with no unit (critique LOW, pass 28)
- category: external-critique (a11y)
- impact: 3
- ease: 8
- next: say "Strike hit the grunt 1 hex east: 2 damage, 1 health left."

### [ ] [2.1] /debug: "Map: 1 tiles." and raw engine ids in the State panel (critique LOW, pass 28)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: use count() for tiles; name upgrades, milestones, phase and end reason in words

# Site audit — 2026-10-26 (pass 155, cloud tick)

No issues are open for triage. The critique gate is closed (pass 28, 2 commits ago, same day) and so is the expand gate (pass 18, 7 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Shipped this pass: the critique MED on the Engine console's rule tags. The intro said numbers in [brackets] are rules sections, but Combat events showed "[Combat v3]" and draft events "[Draft pool (designer 2026-10-09)]". A 5.3 (impact 5, ease 7, bias x1.5). Non-numeric tags now read "[not in the written rules]" and the intro says so. Next in line: the /debug map's colour-only terrain and case-only spawn marks (critique LOW, pass 28).

## Top 5 findings (scored)

### [x] [5.3] /debug: the intro says bracketed tags are rule sections, but Combat events show "[Combat v3]" (critique MED, pass 28, bias x1.5)
- category: external-critique (comprehension)
- impact: 5
- ease: 7
- next: show non-numeric tags in words and reword the intro
- issue: #209
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.4] /play: the spoken hit line says "for 2" with no unit (critique LOW, pass 28)
- category: external-critique (a11y)
- impact: 3
- ease: 8
- next: say "Strike hit the grunt 1 hex east: 2 damage, 1 health left."

# Site audit — 2026-10-26 (pass 153, cloud tick)

Pass 152's Copy replay fix shipped (6948e73). No issues are open for triage. The critique gate is closed (pass 27, 10 commits ago, under 24 hours) and so is the expand gate (pass 18, 2 commits ago). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight, so this pass audited the shipped pages fresh. Shipped this pass: a bug LOW on the Engine console. The State panel said "1 materials" for a player holding one material and "Move: 1 hexes left" for a Move with one hex left, though the same line already says "1 die". A 2.4 (impact 3, ease 8). Both counts now take the singular for 1, pinned by a new StateView unit test. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.4] /debug: the State panel says "1 materials" and "1 hexes left" (audit, pass 153)
- category: bug
- impact: 3
- ease: 8
- next: say "1 material" and "1 hex left" for a count of 1
- issue: #207
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.0] /decisions: the Event Calendar check cites ruling numbers (critique LOW, pass 25; waits for /oversight)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: /oversight rewrites the [needs-user-call] Event Calendar item in words

### [ ] [1.2] sim: the bot cannot measure today's designer changes (critique LOW, session residue)
- category: external-critique (sim)
- impact: 3
- ease: 4
- next: a phase-sized bot policy change; belongs with /expand or /oversight

# Site audit — 2026-10-25 (pass 152, cloud tick)

Pass 151's run summary health chart fix shipped (bacf29d), and expand pass 18 found no new candidates (d03f0fb). No issues are open for triage. The critique gate is closed (pass 27, 8 commits ago, under 24 hours) and so is the expand gate (pass 18 ran last commit). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight, so this pass audited the shipped pages fresh. Shipped this pass: a bug LOW on the Engine console. After Copy replay the button said "Replay copied" through every later action until New run, though the copied replay no longer matched the run, and a refused clipboard write failed silently. A 2.4 (impact 3, ease 8). Every step now clears the label, and a refused write says "Copy failed", pinned by the debug e2e. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.4] /debug: Copy replay still says "Replay copied" after more actions (audit, pass 152)
- category: bug
- impact: 3
- ease: 8
- next: clear the copied state on every step; say "Copy failed" when the clipboard refuses
- issue: #206
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.0] /decisions: the Event Calendar check cites ruling numbers (critique LOW, pass 25; waits for /oversight)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: /oversight rewrites the [needs-user-call] Event Calendar item in words

### [ ] [1.2] sim: the bot cannot measure today's designer changes (critique LOW, session residue)
- category: external-critique (sim)
- impact: 3
- ease: 4
- next: a phase-sized bot policy change; belongs with /expand or /oversight

# Site audit — 2026-10-25 (pass 151, cloud tick)

Pass 150's /config preset button fix shipped (f021080). No issues are open for triage. The critique gate is closed (pass 27, 7 commits ago, under 24 hours) and so is the expand gate (pass 17, 19 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The critique queue holds only rows that wait for /oversight, so this pass audited the shipped pages fresh. Shipped this pass: an a11y LOW. The run summary's base health chart labelled each bar "1: 10", so a screen reader heard a number, a colon and a number with no word for round or health. A 2.4 (impact 3, ease 8). The short label is now hidden from screen readers, which hear "Round 1: base health 10", pinned by a RunSummary unit test. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.4] /play: the run summary health chart reads "1: 10" to screen readers (audit, pass 151)
- category: a11y
- impact: 3
- ease: 8
- next: hide the short label and add "Round N: base health H" as visually hidden text
- issue: #205
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.0] /decisions: the Event Calendar check cites ruling numbers (critique LOW, pass 25; waits for /oversight)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: /oversight rewrites the [needs-user-call] Event Calendar item in words

### [ ] [1.2] sim: the bot cannot measure today's designer changes (critique LOW, session residue)
- category: external-critique (sim)
- impact: 3
- ease: 4
- next: a phase-sized bot policy change; belongs with /expand or /oversight

# Site audit — 2026-10-25 (pass 150, cloud tick)

Pass 149's cancelled-die line fix shipped (84a8dfd). No issues are open for triage. The critique gate is closed (pass 27, 6 commits ago, under 24 hours) and so is the expand gate (pass 17, 18 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED rows above the LOWs all wait for /oversight. Shipped this pass: the pass 27 a11y LOW. The /config card remove button was named "Remove preset 1: card 1", so it started like the whole-preset "Remove preset" button, which had no number, and the Id help ended on a preposition. A 2.4 (impact 3, ease 8). The buttons now read "Remove card 1 from preset 1" and "Remove preset 1", and the help reads "Id: a short name for this preset. Saved configs use it to find the preset.", pinned by the /config e2e. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.4] /config: the preset card remove button sounds like "Remove preset" (critique LOW, pass 27)
- category: external-critique (a11y)
- impact: 3
- ease: 8
- next: "Remove card N from preset P" and "Remove preset P", and reword the Id help
- issue: #204
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.0] /decisions: the Event Calendar check cites ruling numbers (critique LOW, pass 25; waits for /oversight)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: /oversight rewrites the [needs-user-call] Event Calendar item in words

### [ ] [1.2] sim: the bot cannot measure today's designer changes (critique LOW, session residue)
- category: external-critique (sim)
- impact: 3
- ease: 4
- next: a phase-sized bot policy change; belongs with /expand or /oversight

# Site audit — 2026-10-25 (pass 149, cloud tick)

Pass 148's log wording fix shipped (94683e4). No issues are open for triage. The critique gate is closed (pass 27, 5 commits ago, under 24 hours) and so is the expand gate (pass 17, 16 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED rows above the LOWs all wait for /oversight. Shipped this pass: the pass 27 voice LOW. The cancelled-die line read "A die of grunt is cancelled: grunt was defeated.", naming the defeated enemy twice with no article. A 2.4 (impact 3, ease 8). The line now reads "The defeated grunt's die is cancelled.", pinned by an exportRun unit test. Next in line: the /config preset button names, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.4] /play log: the cancelled-die line names the defeated enemy twice with no article (critique LOW, pass 27)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: "The defeated grunt's die is cancelled." in describeEvent
- issue: #203
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.4] /config: the preset card remove button sounds like "Remove preset" (critique LOW, pass 27)
- category: external-critique (a11y)
- impact: 3
- ease: 8
- next: "Remove card N from preset P" and "Remove preset P", and reword the Id help

### [ ] [2.0] /decisions: the Event Calendar check cites ruling numbers (critique LOW, pass 25; waits for /oversight)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: /oversight rewrites the [needs-user-call] Event Calendar item in words

# Site audit — 2026-10-25 (pass 148, cloud tick)

Pass 147's upgrade hint fix shipped (d274490). No issues are open for triage. The critique gate is closed (pass 27, 4 commits ago, under 24 hours) and so is the expand gate (pass 17, 16 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED rows above the LOWs all wait for /oversight. Shipped this pass: the pass 27 voice LOW. The log's attack, siege, tower and repair lines ended in a bare number while nearby lines say "takes 2 damage", and the blocked-step line wrote terrain in lower case. A 2.4 (impact 3, ease 8). The lines now say "for 2 damage", "by 2 health" and "Lake or Mountain", pinned by an exportRun unit test. Next in line: the cancelled-die line, the /config preset button names, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.4] /play log: attack and repair lines end in a bare number; terrain is lower case (critique LOW, pass 27)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: "for 2 damage", "repairs the base by 2 health", "Lake or Mountain" in describeEvent
- issue: #202
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.4] /play log: the cancelled-die line names the defeated enemy twice with no article (critique LOW, pass 27)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: "The defeated grunt's die is cancelled." with the article helper in describeEvent

### [ ] [2.4] /config: the preset card remove button sounds like "Remove preset" (critique LOW, pass 27)
- category: external-critique (a11y)
- impact: 3
- ease: 8
- next: "Remove card N from preset P" and "Remove preset P", and reword the Id help

# Site audit — 2026-10-25 (pass 147, cloud tick)

Pass 146's milestone list fix shipped (149cdaa). No issues are open for triage. The critique gate is closed (pass 27, 3 commits ago, under 24 hours) and so is the expand gate (pass 17, 15 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED rows above the LOWs all wait for /oversight. Shipped this pass: the pass 27 voice LOW. The hint under the upgrade tracks read "You have 1 materials." while the Buy button in the same panel already says "1 material". A 2.7 (impact 3, ease 9). The hint now uses the panel's `materials` helper, and a BasePanel unit test pins 1 and 2. Next in line: the log wording, the cancelled-die line, the /config preset button names, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] /play: the upgrade hint says "You have 1 materials" (critique LOW, pass 27)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: use the `materials` helper in the BasePanel hint, with a unit test
- issue: #201
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.4] /play log: attack and repair lines end in a bare number; terrain is lower case (critique LOW, pass 27)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: "for 2 damage", "repairs the base by 2 health", "Lake or Mountain" in describeEvent

### [ ] [2.4] /play log: the cancelled-die line names the defeated enemy twice with no article (critique LOW, pass 27)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: "The defeated grunt's die is cancelled." with the article helper in describeEvent

# Site audit — 2026-10-25 (pass 146, cloud tick)

Pass 145's Base panel fix shipped (af6b6e9). No issues are open for triage. The critique gate is closed (pass 27, 2 commits ago, under 24 hours) and so is the expand gate (pass 17, 13 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. The MED rows above the LOWs all wait for /oversight. Shipped this pass: the pass 27 a11y LOW. Each milestone item said met or not met only by a check mark or an en dash and a colour, so a screen reader heard "check mark" or nothing. A 2.7 (impact 3, ease 9). The glyph is now `aria-hidden` and visually hidden "Met:" or "Not met:" text comes before each label, in the base panel and the run summary. Next in line: the "1 materials" hint, the log wording, the /config preset button names, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] /play: the milestone list tells met from not met only by a glyph (critique LOW, pass 27)
- category: external-critique (a11y)
- impact: 3
- ease: 9
- next: `aria-hidden` glyph and visually hidden "Met:" / "Not met:" text in MilestoneList, with a unit test
- issue: #200
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.7] /play: the upgrade hint says "You have 1 materials" (critique LOW, pass 27)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: use the `materials` helper in the BasePanel hint

### [ ] [2.4] /play log: attack and repair lines end in a bare number; terrain is lower case (critique LOW, pass 27)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: "for 2 damage", "repairs the base by 2 health", "Lake or Mountain" in describeEvent

# Site audit — 2026-10-25 (pass 145, cloud tick)

Pass 144's log line fix shipped (a3ab1b5), then critique pass 27 filed 6 findings (73726d0). No issues are open for triage. The critique gate is closed (pass 27, 1 commit ago) and so is the expand gate (pass 17, 12 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Shipped this pass: the pass 27 MED. The /play base panel priced Shop II, Shop III, Training II and Training III like tiers a player can buy, though under the default rules Build cards buy only the tier I upgrades, and its Build-card hint stayed up after both were bought. An 8.1 (impact 6, ease 9, bias x1.5). Those tiers now read "out of reach", one line gives the reason in the milestone list's words, and the hint shows only while a tier in reach is left. Next in line: the pass 27 LOW rows (the "1 materials" hint, the milestone list's met/not met text, the log wording, the /config preset button names), then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [8.1] /play: the Base panel prices upgrade tiers Build cards can never buy (critique MED, pass 27, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: "out of reach" on tiers outside `upgradesReachable`, the reason from `upgradesReachNote`, the Build-card hint only while a tier in reach is left; BasePanel and content unit tests
- issue: #199
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [2.7] /play: the milestone list tells met from not met only by a glyph (critique LOW, pass 27)
- category: external-critique (a11y)
- impact: 3
- ease: 9
- next: `aria-hidden` glyph and visually hidden "met" / "not met" text in MilestoneList

### [ ] [2.7] /play: the upgrade hint says "You have 1 materials" (critique LOW, pass 27)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: use the `materials` helper in the BasePanel hint

# Site audit — 2026-10-25 (pass 144, cloud tick)

Pass 143's Buy upgrade price fix shipped (ec50ca8). No issues are open for triage. The critique gate is closed (pass 26, 10 commits ago, under 24 hours since the pass ran) and so is the expand gate (pass 17, 11 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row the site can act on waits for /oversight. Shipped this pass: the next-in-line log line. A Mason or Engineer Build can bring a build or an upgrade down to 1 material, and the /play log said "for 1 materials" in both lines. A 1.8 (impact 2, ease 9), shipped as pass 126's gather line was. One `materials` helper in describeEvent now names every materials amount (gather, build, upgrade, knockout), and an exportRun unit test pins a cost of 1 and of 2. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.8] /play: a Mason or Engineer Build logs "for 1 materials"
- category: content-gaps (voice)
- impact: 2
- ease: 9
- next: one `materials` helper in describeEvent for the gather, build, upgrade and knockout lines, with an exportRun unit test
- issue: #198
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49, 50 and 55 from that item

### [ ] [2.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: /oversight rewords the item to name the "Reset to defaults" button and a readable date, or closes it

# Site audit — 2026-10-24 (pass 143, cloud tick)

Pass 142's /decisions citation guard shipped (ec2ebf6). No issues are open for triage. The critique gate is closed (pass 26, 9 commits ago, under 24 hours) and so is the expand gate (pass 17, 10 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row the site can act on waits for /oversight. Checked this pass: the prices the /play base panel shows against the prices the engine charges. With a Mason or Engineer Build active on the base, the Buy button for an upgrade showed the list price, while `legalUpgrades` charges it less the card's cut. An Engineer Build read "Buy Training I (3 materials)" and took 1 material. A 4.5 (impact 5, ease 9). The engine now exports `legalUpgrades`, the button shows the price it returns, "1 material" is singular, and a BasePanel unit test pins a plain Build and an Engineer Build. Next in line: the "Barricade built for 1 materials." log line a Mason Build gives, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [4.5] /play: the Buy upgrade button shows the list price, not the Mason or Engineer price
- category: bugs
- impact: 5
- ease: 9
- next: show the engine's `legalUpgrades` price on the button, singular "1 material", and a BasePanel unit test
- issue: #197
- fixed: (this commit)

### [x] [1.8] /play: a Mason Build logs "Barricade built for 1 materials."
- category: content-gaps (voice)
- impact: 2
- ease: 9
- next: singular "1 material" in the build and upgrade log lines, with an exportRun unit test
- fixed: in pass 144 (issue #198)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49, 50 and 55 from that item

# Site audit — 2026-10-24 (pass 142, cloud tick)

Pass 141's milestone-kind test shipped (023653b), so the "Milestones a default run can reach" candidate has its last test and only the designer question is left. No issues are open for triage. The critique gate is closed (pass 26, 8 commits ago, under 24 hours) and so is the expand gate (pass 17, 9 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row the site can act on waits for /oversight. Checked this pass: the guard half of the "/decisions checks that stay true" candidate. /decisions shows every check word for word, and no test compares the rule-reading rows a check cites with their status. When the designer decides a row, a check that still asks about it goes stale and no test fails. A 3.2 (impact 4, ease 8). `citedRows` reads the rows a check cites ("row 57", "rows 30, 49", "rule readings 63-70"). A content test fails when a public check cites a row that does not exist, or a decided row outside the pinned list of today's stale citations. That list holds rows 7, 30, 49, 50 and 55 in "Spec v2 design work" and rows 65 and 69 in "Structural v2 questions". Row 50 is decided too, and no critique row named it. A check may drop rows from the list but not add any. The wording stays for /oversight. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [3.2] tests: a /decisions check can cite a decided rule reading and no test fails
- category: tests
- impact: 4
- ease: 8
- next: a content test that every row a public check cites exists and is open, apart from the pinned known-stale rows
- issue: #196
- fixed: ec2ebf6

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49, 50 and 55 from that item (row 50 found by this pass's test)

### [ ] [1.2] sim: the bot cannot measure today's designer changes (critique LOW, session residue)
- category: external-critique (sim)
- impact: 3
- ease: 4
- next: a phase-sized bot policy change; belongs with /expand or /oversight

# Site audit — 2026-10-24 (pass 141, cloud tick)

Pass 140's milestone id guard shipped (e2a17fd). No issues are open for triage. The critique gate is closed (pass 26, 7 commits ago, under 24 hours) and so is the expand gate (pass 17, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row the site can act on waits for /oversight, and the sim-bot row is phase-sized. Checked this pass: the last test the "Milestones a default run can reach" candidate still lacks. `milestoneOutOfReach` answers null for any milestone it does not name, so a new milestone kind would show on /play, /config and the run summary as within reach even when the default game cannot meet it, and no test would fail. A 3.2 (impact 4, ease 8). A content test now sorts every milestone kind into "always within reach" (survive to a round, defeat an elite) or "has a config that puts it out of reach, with a reason" (fire a Skill, buy upgrades, reveal tiles, reach a level); a kind in neither list fails it. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [3.2] tests: a new milestone kind is treated as within reach and no test fails
- category: tests
- impact: 4
- ease: 8
- next: a content test that every milestone kind is always within reach or can be marked out of reach
- issue: #195
- fixed: 023653b

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.2] sim: the bot cannot measure today's designer changes (critique LOW, session residue)
- category: external-critique (sim)
- impact: 3
- ease: 4
- next: a phase-sized bot policy change; belongs with /expand or /oversight

# Site audit — 2026-10-24 (pass 140, cloud tick)

Pass 139's open-readings fix shipped (6eb1c7f). No issues are open for triage. The critique gate is closed (pass 26, 6 commits ago, under 24 hours) and so is the expand gate (pass 17, 7 commits ago, under 48 hours). Phase 35 is still blocked on the designer's Skills session. Every Pending critique row the site can act on waits for /oversight, and the sim-bot row is phase-sized. Checked this pass: the guard the "Milestones a default run can reach" candidate still lacks. The engine records milestones from its own list (`reachedMilestones`), while /play's "Milestones: N of 8 met", the /config milestone lines and the sim report count from the content's `milestoneIds`; no test compared the two, so a milestone added to one list only would be recorded and never shown, or shown and never met. A 3.2 (impact 4, ease 8). An engine test now meets every milestone and checks that `checkMilestones` records exactly `milestoneIds`, under the default config and a custom one; dropping an id from either list fails it. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [3.2] tests: the engine's milestone ids and the list /play, /config and the sim show are never compared
- category: tests
- impact: 4
- ease: 8
- next: an engine test that every milestone met records exactly `milestoneIds`
- issue: #194
- fixed: e2a17fd

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.2] sim: the bot cannot measure today's designer changes (critique LOW, session residue)
- category: external-critique (sim)
- impact: 3
- ease: 4
- next: a phase-sized bot policy change; belongs with /expand or /oversight

# Site audit — 2026-10-24 (pass 139, cloud tick)

Pass 138's row 70 fix shipped (34fb231). No issues are open for triage. The critique gate is closed (pass 26, 5 commits ago) and so is the expand gate (pass 17, today). Phase 35 is still blocked on the designer's Skills session. The three MEDs at 8.1 still wait for /oversight, so the top pick a cloud tick can act on is the last pass 26 LOW: the open readings on /decisions still printed a code formula (row 64), phase numbers (rows 9, 17, 63-70, 78), the report path in each proposal row, and config keys (rows 67, 78). That scores 1.8 (impact 3, ease 6). The readings now say "1 more enemy per Combat every N rounds", drop the "(option, default off; measured in phase 22)" note the status line already gives, drop the report path (the phase 22 notes under the OPEN-QUESTIONS.md table still name it), and name the Config options by their labels. A /decisions unit test pins it. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.8] /decisions: open rule readings still print code formulas, phase numbers, report paths, and config keys (critique LOW, pass 26)
- category: external-critique (voice)
- impact: 3
- ease: 6
- next: write the open readings in player words, cut phase numbers and file paths, name /config options not keys
- issue: #193
- fixed: 6eb1c7f

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.2] sim: the bot cannot measure today's designer changes (critique LOW, session residue)
- category: external-critique (sim)
- impact: 3
- ease: 4
- next: a phase-sized bot policy change; belongs with /expand or /oversight

# Site audit — 2026-10-24 (pass 138, cloud tick)

Pass 137's /config preset naming fix shipped (a4b5d3f). No issues are open for triage. The critique gate is closed (pass 26, 4 commits ago) and so is the expand gate (pass 17, today). Phase 35 is still blocked on the designer's Skills session. The three MEDs at 8.1 still wait for /oversight, so the top pick a cloud tick can act on is the pass 26 voice LOW: row 70 on /decisions said "table upkeep", "placements" and "the 20 cap" where /play and /config say "miniature limit", and its tag nested one pair of brackets in another. That scores 2.0 (impact 3, ease 7). The row now speaks in player words and names the miniature limit, and a rule tag's note joins with a comma. Next in line: the rows that wait for /oversight, then the pass 26 LOW on code tokens in open readings.

## Top 5 findings (scored)

### [x] [2.0] /decisions: row 70 uses tabletop words and a second name for the miniature limit (critique LOW, pass 26)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: reword row 70 to "miniature limit" and drop the nested brackets in its tag
- issue: #192
- fixed: 34fb231

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.8] /decisions: open rule readings still print code formulas, phase numbers, report paths, and config keys (critique LOW, pass 26)
- category: external-critique (voice)
- impact: 3
- ease: 6
- next: write the open readings in player words, cut phase numbers and file paths, name /config options not keys

# Site audit — 2026-10-24 (pass 137, cloud tick)

Pass 136's row 67 Shop I fix shipped (14daa93). No issues are open for triage. The critique gate is closed (pass 26, 3 commits ago) and so is the expand gate (pass 17, today). Phase 35 is still blocked on the designer's Skills session. The three MEDs at 8.1 still wait for /oversight, so the top pick a cloud tick can act on is the pass 26 a11y LOW: on /config each preset quantity input and remove button was named after the raw preset id ("deck-10-hand-5: card 1 quantity") while the card select beside it says "Preset 1: card 1". That scores 3.6 (impact 4, ease 9). Both now name the preset by its place, the Id field gets help text, and the /config e2e checks the names. Next in line: the rows that wait for /oversight, then the pass 26 LOWs (row 70 wording, code tokens in open readings).

## Top 5 findings (scored)

### [x] [3.6] /config: preset quantity inputs are named after the raw preset id (critique LOW, pass 26)
- category: external-critique (a11y)
- impact: 4
- ease: 9
- next: name quantity inputs and remove buttons "Preset N: card M"; help text on the Id field
- issue: #191
- fixed: a4b5d3f

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.0] /decisions: row 70 uses tabletop words and a second name for the miniature limit (critique LOW, pass 26)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: reword row 70 to "miniature limit" and drop the nested brackets in its tag

# Site audit — 2026-10-24 (pass 136, cloud tick)

Pass 135's row 67 recommendation fix shipped (af4b13f). No issues are open for triage. The critique gate is closed (pass 26, 2 commits ago) and so is the expand gate (pass 17, today). Phase 35 is still blocked on the designer's Skills session. The top pick is the other pass 26 MED on rule reading 67: "In 4-player, 2.5 nodes each is below Shop I" contradicts the row's own numbers (2.5 nodes at Gather 2 give 5 materials; Shop I costs 4). That scores 8.1 (impact 6, ease 9, bias x1.5). The sentence is cut; the rest of the row stands. Next in line: the rows that wait for /oversight, then the pass 26 LOWs (row 70 wording, code tokens in open readings, /config preset input names).

## Top 5 findings (scored)

### [x] [8.1] /decisions: row 67 says 4 players get too few materials for Shop I; its own numbers say enough (critique MED, pass 26, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: cut the 4-player Shop I sentence from row 67
- issue: #190
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.0] /decisions: row 70 uses tabletop words and a second name for the miniature limit (critique LOW, pass 26)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: reword row 70 to "miniature limit" and drop the nested brackets in its tag

# Site audit — 2026-10-24 (pass 135, cloud tick)

Critique pass 26 filed five rows, and expand pass 17 found no new candidates. No issues are open for triage. The critique gate is closed (pass 26, 1 commit ago) and so is the expand gate (pass 17, today). Phase 35 is still blocked on the designer's Skills session. The top pick is the pass 26 MED on rule reading 67: the reading said "Recommendation: turn on" and gave a median of 6 to 9, but the proposal block under it says it needs a playtest and gives 6, now 8. That scores 8.1 (impact 6, ease 9, bias x1.5). The reading's own report sentences are cut, and a DecisionsPage test keeps each reading's own recommendation in line with its proposal's advice. Next in line: the second row-67 MED (the 4-player Shop I claim contradicts the row's own numbers).

## Top 5 findings (scored)

### [x] [8.1] /decisions: rule reading 67 gives two recommendations and two bot results (critique MED, pass 26, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: cut row 67's old bot report sentences; DecisionsPage test guards reading-vs-proposal advice
- issue: #189
- fixed: (this commit)

### [ ] [8.1] /decisions: row 67 says 4 players get too few materials for Shop I; its own numbers say enough (critique MED, pass 26, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: recompute the 4-player claim against Gather 2 and Shop I cost 4, or cut it

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

# Site audit — 2026-10-23 (pass 134, cloud tick)

Pass 133's /tiles row shipped (5ea4a9b). No issues are open for triage, the critique gate is closed (pass 25, 8 commits ago, under 24 hours), the expand gate is closed (pass 16, 15 commits ago, under 48 hours), and the only pending phase (35) is blocked on the designer's Skills session. Every critique row left waits for /oversight or is the phase-sized sim-bot row, so this pass read the prerendered pages for copy that breaks the site's own rules. Two /config help lines still ended an "and" list with a serial comma, which the rest of the site has dropped: "an id, a hand size, and its starter cards" (deck presets) and "in rounds 2, 4, and 6" (draft), a 1.8 (impact 2, ease 9). The serial-comma guard in ruleText.test.ts only caught ", or" lists. Both lines now drop the comma, and a new guard bars "x, y, and z" lists from every /config help line. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.8] /config: deck preset and draft help keep the serial comma (audit, pass 134)
- category: voice
- impact: 2
- ease: 9
- next: config.meta.json drops both commas; ruleText test guards "and" lists in /config help
- issue: #188
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.0] /decisions: the Event Calendar check cites ruling numbers (critique LOW, pass 25; waits for /oversight)
- category: external-critique (comprehension)
- impact: 3
- ease: 6.5
- next: /oversight names the spawn cadence and gathering-node rules in words in that `[needs-user-call]` item

# Site audit — 2026-10-23 (pass 133, cloud tick)

Pass 132's /decisions row 17 shipped (26a870b). No issues are open for triage, the critique gate is closed (pass 25, 7 commits ago, under 24 hours), the expand gate is closed (pass 16, 14 commits ago, under 48 hours), and the only pending phase (35) is blocked on the designer's Skills session. Every critique row left waits for /oversight or is the phase-sized sim-bot row, so this pass checked the /tiles captions against the page's own wording. Under each tile name the site count joined its parts with commas only ("2 Gathering nodes, 1 Spawn node"), while the intro on the same page reads "1 Base tile, 3 Countryside tiles and 5 Core tiles", a 1.8 (impact 2, ease 9). The site count now ends with "and" ("2 Gathering nodes and 1 Spawn node"), both lists share one `andList` in TileSheet.tsx, and a TileSheet test pins it. Next in line: the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.8] /tiles: tile site counts end without "and", unlike the intro (audit, pass 133)
- category: voice
- impact: 2
- ease: 9
- next: siteSummary ends with "and" through a shared andList; TileSheet unit test
- issue: #187
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.0] /decisions: the Event Calendar check cites ruling numbers (critique LOW, pass 25; waits for /oversight)
- category: external-critique (comprehension)
- impact: 3
- ease: 6.5
- next: /oversight names the spawn cadence and gathering-node rules in words in that `[needs-user-call]` item

# Site audit — 2026-10-23 (pass 132, cloud tick)

Pass 131's /credits row shipped (4acb1eb). No issues are open for triage, the critique gate is closed (pass 25, 6 commits ago, under 24 hours), the expand gate is closed (pass 16, 13 commits ago, under 48 hours), and the only pending phase (35) is blocked on the designer's Skills session. The three 8.1 rows on /decisions still wait for /oversight, so this tick takes the last shippable pass-25 LOW row at 2.0: /decisions still cited ruling numbers the visitor cannot look up. Row 17's reading status read "Spec v2 ruling 20: steps of 3 by default"; it now reads "Spec v2 sets steps of 3 by default", docs/DECISIONS.md is regenerated, and the decisions test bars "ruling N" from every open reading's status label. The row's other half, the Event Calendar check ("Spec v2 ruling 14", "ruling 9"), edits a `[needs-user-call]` item, so it is split into its own LOW row that waits for /oversight. With this row gone the critique queue holds only rows that wait for /oversight and the sim-bot row.

## Top 5 findings (scored)

### [x] [2.0] /decisions: row 17's reading status cites a ruling number (critique LOW, pass 25)
- category: external-critique (comprehension)
- impact: 3
- ease: 6.5
- next: OPEN-QUESTIONS.md row 17 names the rule in words; docs/DECISIONS.md regenerated; decisions test bars "ruling N" in status labels
- issue: #186
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.0] /decisions: the Event Calendar check cites ruling numbers (critique LOW, pass 25; waits for /oversight)
- category: external-critique (comprehension)
- impact: 3
- ease: 6.5
- next: /oversight names the spawn cadence and gathering-node rules in words in that `[needs-user-call]` item

# Site audit — 2026-10-23 (pass 131, cloud tick)

Pass 130's home page serial-comma row shipped (3917feb). No issues are open for triage, the critique gate is closed (pass 25, 5 commits ago), the expand gate is closed (pass 16, 12 commits ago, under 48 hours), and the only pending phase (35) is blocked on the designer's Skills session. The three 8.1 rows on /decisions still wait for /oversight, so this tick takes the top pass-25 LOW row at 2.2: on /credits the two empty die faces glossed their own names ("Blank die face (empty: a blank face shows nothing)") and every in-house line ended "drawn for this game (Project-owned)". ASSETS.md shortens the two names, the page drops the license note on in-house lines, and a CreditsPage unit test keeps both off. Next in line: the /decisions ruling-numbers LOW row, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.2] /credits: empty die faces gloss themselves twice (critique LOW, pass 25)
- category: external-critique (voice)
- impact: 3
- ease: 7.5
- next: names shortened in ASSETS.md; CreditLine ends in-house lines at "drawn for this game"; CreditsPage unit test
- issue: #185
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.0] /decisions: two items still cite ruling numbers the visitor cannot look up (critique LOW, pass 25)
- category: external-critique (voice)
- impact: 3
- ease: 6.5
- next: name the rules in words in OPEN-QUESTIONS.md row 32 and the AUDIT.md item, drop the ruling numbers

# Site audit — 2026-10-23 (pass 130, cloud tick)

Pass 129's /config Combat-name row shipped (be81353). No issues are open for triage, the critique gate is closed (pass 25, 4 commits ago), the expand gate is closed (pass 16, 11 commits ago, under 48 hours), and the only pending phase (35) is blocked on the designer's Skills session. The three 8.1 rows on /decisions still wait for /oversight, so this tick takes the top pass-25 LOW row at 2.4: the home page's Prepare step kept the serial comma ("gather materials, and build"). It drops it, as does the home page's level line ("9 more, and each next step"), and a HomePage unit test now scans the page's text for a serial comma. Next in line: the /credits and /decisions LOW rows, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.4] /: the Prepare step keeps the serial comma (critique LOW, pass 25)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: comma dropped in HomePage.tsx and the level line in ruleText.ts; HomePage unit test scans the page for a serial comma
- issue: #184
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.2] /credits: empty die faces gloss themselves twice (critique LOW, pass 25)
- category: external-critique (voice)
- impact: 3
- ease: 7.5
- next: shorten the two die-face names and end in-house lines at "drawn for this game"

# Site audit — 2026-10-23 (pass 129, cloud tick)

Pass 128's /config bots row shipped (1115343). No issues are open for triage, the critique gate is closed (pass 25, 3 commits ago), the expand gate is closed (pass 16, 10 commits ago, under 48 hours), and the only pending phase (35) is blocked on the designer's Skills session. The three 8.1 rows on /decisions still wait for /oversight, so this tick takes the top pass-25 LOW row at 2.7: every proposal's measured line on /config and /decisions wrote the Combat model in lower case ("Measured under engagements"), while the home page and the Combat select capitalise it. The measured, unmeasured and advice lines now say "Engagements Combat" and "Exchanges", and a unit test keeps the lower-case names out of every proposal line. Next in line: the home page serial comma, then the /credits and /decisions LOW rows, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.7] /config: measured lines write the Combat model in lower case (critique LOW, pass 25)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: `measuredText` and `adviceText` name "Engagements Combat" and "Exchanges"; unit, component and e2e checks updated
- issue: #183
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.4] /: the Prepare step keeps the serial comma (critique LOW, pass 25)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: drop the comma in HomePage.tsx and add the home page copy to the serial-comma test

# Site audit — 2026-10-23 (pass 128, cloud tick)

Pass 127's /config "Rules" group row shipped (362bf37). No issues are open for triage, the critique gate is closed (pass 25, 2 commits ago), the expand gate is closed (pass 16, 9 commits ago, under 48 hours), and the only pending phase (35) is blocked on the designer's Skills session. The three 8.1 rows on /decisions still wait for /oversight, so the top row this tick can ship is the pass-25 MED row on /config at 6.8: each measured line names "Default bot" and "Defender bot", but the page never said what either bot does. The Proposals intro now has one line per bot, from the bot package's policy descriptions. Next in line: the pass-25 LOW rows, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [6.8] /config: proposals name "Default bot" and "Defender bot" but never say what they are (critique MED, pass 25, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 7.5
- next: `BOTS_TEXT` in the Proposals intro; unit tests and config.spec.ts check it
- issue: #182
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.4] /: the Prepare step keeps the serial comma (critique LOW, pass 25)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: drop the comma in HomePage.tsx and add the home page copy to the serial-comma test

# Site audit — 2026-10-23 (pass 127, cloud tick)

Pass 126's /play gather line row shipped (690f48e), and critique pass 25 (fe9d292) filed six rows. The critique gate is closed (pass 25, 0 commits ago) and the expand gate is closed (pass 16, 8 commits ago, under 48 hours). The only pending phase (35) is blocked on the designer's Skills session. The new pass-25 MED row on /config scores 8.1 with the bias (impact 6, ease 9, x1.5) and is the cheapest of the 8.1 rows that need no /oversight call: the whole rules form sat in a fieldset whose legend was the raw key "config", so a screen reader announced the form's group as "config". The root fieldset is now named "Rules", and the /config e2e spec pins it. Next in line: the other pass-25 MED row (what "Default bot" and "Defender bot" are), then the pass-25 LOW rows, then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [8.1] /config: the rules form's group is named "config", a raw key (critique MED, pass 25, bias x1.5)
- category: external-critique (a11y)
- impact: 6
- ease: 9
- next: the root fieldset's legend reads "Rules"; e2e check in config.spec.ts
- issue: #181
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [6.8] /config: proposals name "Default bot" and "Defender bot" but never say what they are (critique MED, pass 25, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 7.5
- next: one line per bot in the proposals intro, from the bot's own description

# Site audit — 2026-10-23 (pass 126, cloud tick)

Pass 125's /play card-buy line row shipped (c2b3128). The critique gate is closed (pass 24, 10 commits ago, under 24 hours) and the expand gate is closed (pass 16, 6 commits ago). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. This pass checked the /play log amounts for singular and plural. The gather line always said "materials", so with "Gather off a node" set to 1 on /config a Gather off a node read "You gathered 1 materials (now 3).", while the knockout line already says "1 material", a 1.8 (impact 2, ease 9). It now reads "You gathered 1 material (now 3).", and an exportRun unit test pins it. Next in line: the sim bot row (session residue), then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.8] /play log: a gather of 1 says "1 materials" (audit, pass 126)
- category: voice
- impact: 2
- ease: 9
- next: the gather line uses the singular for 1, as the knockout line does; unit test in exportRun.test.ts
- issue: #180
- fixed: 690f48e

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords the check or closes it

# Site audit — 2026-10-23 (pass 125, cloud tick)

Pass 124's /play heal line row shipped (b93855c). The critique gate is closed (pass 24, 9 commits ago, under 24 hours) and the expand gate is closed (pass 16, 5 commits ago). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. This pass read the rest of the /play log lines in `describeEvent` for amounts with no unit. The card-buy line read "You bought Sprint for 3." while the upgrade line reads "bought for 4 materials." and the Base panel says the Shop's cards cost currency, a 1.8 (impact 2, ease 9). It now reads "You bought Sprint for 3 currency.", and an exportRun unit test pins it. Next in line: the sim bot row (session residue), then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.8] /play log: the card-buy line says "for 3" with no unit (audit, pass 125)
- category: voice
- impact: 2
- ease: 9
- next: the card-buy line names "currency", as the upgrade line names "materials"; unit test in exportRun.test.ts
- issue: #179
- fixed: c2b3128

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords the check or closes it

# Site audit — 2026-10-22 (pass 124, cloud tick)

Pass 123's /decisions serial comma row shipped (054341d). The critique gate is closed (pass 24, 8 commits ago, under 24 hours) and the expand gate is closed (pass 16, 3 commits ago). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. No pass 24 row is left, so this pass checked the /play log lines in `describeEvent` against the site's wording. The heal line read "You healed 2 (health 7)." with no unit, while the guard line reads "You gained 2 guard (guard 3)." and Skills and cards say "Heal 1 health" (d6ee0fd), a 1.8 (impact 2, ease 9). It now reads "You healed 2 health (health 7).", and the exportRun unit test pins the solo and co-op heal lines and the guard line. Next in line: the sim bot row (session residue), then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [1.8] /play log: the heal line says "healed 2" with no unit (audit, pass 124)
- category: voice
- impact: 2
- ease: 9
- next: the heal line names "health", as the guard line names "guard"; unit test in exportRun.test.ts
- issue: #178
- fixed: b93855c

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords the check or closes it

# Site audit — 2026-10-22 (pass 123, cloud tick)

Pass 122's rule reading 4 row shipped (142c4e6). The critique gate is closed (pass 24, 7 commits ago, under 24 hours) and the expand gate is closed (pass 16, 3 commits ago). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. The top row the loop can ship is the /decisions serial comma at 2.1 (impact 3, ease 7): the site dropped the serial comma, but the open readings in `OPEN-QUESTIONS.md` and the checks in this file still wrote "Training II, or Training III" and "enemy type, and health". Those rows now drop it, three clause lists are reworded around one comma, docs/DECISIONS.md is regenerated, and a decisions test fails on any list-ending ", and" or ", or" on the rendered page. Next in line: the sim bot row (session residue), then the rows that wait for /oversight.

## Top 5 findings (scored)

### [x] [2.1] /decisions: rule readings and checks still use the serial comma (critique LOW, pass 24)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: drop the comma before "and"/"or" in the readings and checks; a decisions test scans the rendered page
- issue: #177
- fixed: 054341d

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords the check or closes it

# Site audit — 2026-10-22 (pass 122, cloud tick)

Pass 121's /config Milestones row shipped (9dacefa). The critique gate is closed (pass 24, 6 commits ago, under 24 hours) and the expand gate is closed (pass 16, 2 commits ago). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Of pass 24's rows the top one the loop can ship is rule reading 4's wording at 2.7 (impact 3, ease 9): /decisions said ""Reveal 10 tiles" is unreachable with 8 non-base tiles" while /play and /config say "out of reach: the tile deck holds 8 tiles". Row 4 now uses the /play words, docs/DECISIONS.md is regenerated, and a decisions test builds the expected question from the same label and reason /play shows. Next in line: the /decisions serial comma (2.1), then the sim bot row.

## Top 5 findings (scored)

### [x] [2.7] /decisions: rule reading 4 says "unreachable with 8 non-base tiles" (critique LOW, pass 24)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: reword row 4's question to "out of reach: the tile deck holds 8 tiles"
- issue: #176
- fixed: 142c4e6

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.1] /decisions: rule readings and checks still use the serial comma (critique LOW, pass 24)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: drop the comma before "and"/"or" in the named rows and extend the serial-comma test to the /decisions sources

# Site audit — 2026-10-22 (pass 121, cloud tick)

Pass 120's /config measured line row shipped (d720367), and expand pass 16 ran at b4f5814 with no new candidates. The critique gate is closed (pass 24, 5 commits ago, under 24 hours) and the expand gate is closed (pass 16, 0 commits ago). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Of pass 24's rows the three left are LOW; the top one is the /config Milestones row at 3.2 (impact 4, ease 8): /config listed 7 milestone lines while /play lists 8, because "Defeat an elite" has no setting. A config group may now carry help in `config.meta.json`, and the Milestones section opens with "Defeat an elite is always a milestone and has no setting." A configMeta test checks that every milestone is named on /config, and the config e2e checks the note. Next in line: rule reading 4's wording (2.7) and the /decisions serial comma (2.1).

## Top 5 findings (scored)

### [x] [3.2] /config: the Milestones section does not name "Defeat an elite" (critique LOW, pass 24)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: show group help on /config and give the Milestones group a note naming the milestone with no setting
- issue: #175
- fixed: 9dacefa

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.7] /decisions: rule reading 4 says "unreachable with 8 non-base tiles" (critique LOW, pass 24)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: reword row 4's question to "out of reach: the tile deck holds 8 tiles"

# Site audit — 2026-10-22 (pass 120, cloud tick)

Pass 119's base panel row shipped (7fbb0b8). The critique gate is closed (pass 24, 3 commits ago, under 24 hours) and the expand gate is closed (pass 15, 19 commits ago, under 48 hours). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Of pass 24's rows the top one the loop can ship is the /config measured line at 5.3 (impact 5, ease 7, bias x1.5): each proposal's bot result was one long sentence with a semicolon, "middle half" and "runs that reach the sim cap", and an unchanged median read as two numbers. Each bot is now two short sentences: "the median run ends in round 10 (no change)" and "Runs stopped with the base still standing: 26, now 1." The new words explain the stalled runs, so no section intro is needed. A proposals test bans the semicolon and the two harness phrases in every measured line.

## Top 5 findings (scored)

### [x] [5.3] /config: each proposal's measured result is one long sentence with test-harness words (critique MED, pass 24, bias x1.5)
- category: external-critique (voice)
- impact: 5
- ease: 7
- next: split `batchText` into short sentences per bot and say "no change" when a count is the same
- issue: #174
- fixed: d720367

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

# Site audit — 2026-10-22 (pass 119, cloud tick)

Pass 118's milestone panel row shipped (3baaf7b), and critique pass 24 ran at that commit and filed 6 rows (3 MED, 3 LOW). The critique gate is closed (pass 24, 1 commit ago) and the expand gate is closed (pass 15, 17 commits ago, under 48 hours). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Of pass 24's rows the top one is rule reading 78 at 8.1 (impact 6, ease 9, bias x1.5): /play and /config mark "Fire Arcane Rain" out of reach because Build cards buy only Training I, but row 78, the reading for that cause, named only "Buy 3 base upgrades". Row 78 now names both milestones, docs/DECISIONS.md is regenerated, and a decisions test checks that every milestone the default rules put out of reach is named in an open reading.

## Top 5 findings (scored)

### [x] [8.1] /decisions: rule reading 78 does not name "Fire Arcane Rain" (critique MED, pass 24, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: name the milestone in row 78's question and pin it with a decisions test
- issue: #172
- fixed: 289c846

### [x] [7.2] /play: the folded milestone count includes milestones the list marks out of reach (critique MED, pass 24, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: add the out-of-reach count to the base panel summary line
- issue: #173
- fixed: 7fbb0b8

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

# Site audit — 2026-10-22 (pass 118, cloud tick)

Pass 117's sim milestone row shipped (e2f727e). The critique gate is closed (pass 23, 10 commits ago, 3 minutes under 24 hours) and the expand gate is closed (pass 15, 15 commits ago, under 48 hours). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Checked this pass: where /play shows the milestones. Spec v2 1.4 says milestones show the progress of a run, but /play lists them only on the run summary after the base falls; mid-run a milestone is one log line when it is met, and the out-of-reach reasons pass 113 to 116 added are seen only at the end. A 3.5 (impact 5, ease 7). The run summary's list is now a shared `MilestoneList`, and the base panel ends with a folded "Milestones: N of 8 met" section that shows the same list; a component test and the full-run e2e pin it.

## Top 5 findings (scored)

### [x] [3.5] /play: the milestones are listed only after the base falls (audit, pass 118)
- category: tests
- impact: 5
- ease: 7
- next: share the run summary's milestone list and fold it into the base panel with a met count
- issue: #171
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the item

# Site audit — 2026-10-22 (pass 117, cloud tick)

Pass 116's "Fire Arcane Rain" row shipped (8c3b940), so `milestoneOutOfReach` now answers every milestone kind. The critique gate is closed (pass 23, 9 commits ago, under 24 hours) and the expand gate is closed (pass 15, 14 commits ago, under 48 hours). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Checked this pass: the third part of the "Milestones a default run can reach" candidate, the sim report. `summarize` counted only the milestones some run met, so the 5 milestones no default run meets (round 15, Arcane Rain, 3 upgrades, 10 tiles, level 5) were missing from the terminal line and the JSON report instead of reading 0, a 3.2 (impact 4, ease 8). The batch, compare and sweep commands now pass the config's `milestoneIds`, every milestone is listed from 0, and the default-batch pin lists all 8.

## Top 5 findings (scored)

### [x] [3.2] sim: a milestone no run meets is missing from the batch summary (audit, pass 117)
- category: tests
- impact: 4
- ease: 8
- next: seed `summarize`'s milestone counts with the config's `milestoneIds` at 0
- issue: #170
- fixed: e2f727e

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the item

# Site audit — 2026-10-22 (pass 116, cloud tick)

Pass 115's "Reach level 5" row shipped (23f95a5). The critique gate is closed (pass 23, 8 commits ago, under 24 hours) and the expand gate is closed (pass 15, 13 commits ago, under 48 hours). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Checked this pass: the last milestone kind `milestoneOutOfReach` did not answer, `fire-<skill>`. The default "Fire Arcane Rain" cannot be met: Arcane Rain is a level 3 Skill, a draft offers Skills only up to the open Training level (11.8), and under `rulings.buildLevels: "levelled"` Build cards buy only Training I (row 78). The run summary showed it as a plain miss on every default run, a 2.8 (impact 4, ease 7). It now reads "out of reach: a level 3 Skill needs Training III, and Build cards can buy only Training I" on the run summary and the /config milestone line; a ruleText test and the full-run e2e pin it.

## Top 5 findings (scored)

### [x] [2.8] /play and /config: "Fire Arcane Rain" is not marked out of reach while Build cards buy only Training I (audit, pass 116)
- category: tests
- impact: 4
- ease: 7
- next: mark `fire-<skill>` in `milestoneOutOfReach` when no reachable Training upgrade opens the Skill's level
- issue: #169
- fixed: 8c3b940

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the item

# Site audit — 2026-10-21 (pass 115, cloud tick)

Pass 114's rule-reading order row shipped (92706e6). The critique gate is closed (pass 23, 7 commits ago, under 24 hours) and the expand gate is closed (pass 15, 12 commits ago, under 48 hours). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. The critique queue has no other row the loop can ship but the phase-sized sim-bot row. Checked this pass: `milestoneOutOfReach` against every milestone kind, the part of the "Milestones a default run can reach" candidate still open. It marked upgrades and tiles but not "Reach level 5" when /config's Maximum level is below 5, so the run summary showed that milestone as missed with no reason, a 2.7 (impact 3, ease 9). It now reads "out of reach: the level stops at 4" on the run summary and the /config milestone line, and a ruleText test pins it.

## Top 5 findings (scored)

### [x] [2.7] /play and /config: "Reach level 5" is not marked out of reach under a lower maximum level (audit, pass 115)
- category: tests
- impact: 3
- ease: 9
- next: mark `reach-level` in `milestoneOutOfReach` when `options.maxLevel` is below `milestones.level`
- issue: #168
- fixed: 23f95a5

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the item

# Site audit — 2026-10-21 (pass 114, cloud tick)

Pass 113's Decisions-link row shipped (458564e). The critique gate is closed (pass 23, 6 commits ago, under 24 hours) and the expand gate is closed (pass 15, 11 commits ago, under 48 hours). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Every shippable row is LOW and scores under 3.0, so the loop drains the last LOW critique row: pass 23's rule-reading order row at 2.5 (impact 3, ease 8). /decisions listed `pending-spec` readings first, so the numbers ran 4 ... 58, then 56, 61 with no subheading. openQuestions now sorts by number only (each row's status line already says what it waits on), docs/DECISIONS.md is regenerated, and the decisions test pins number order. With this row gone the critique queue holds only rows that wait for /oversight and the sim-bot row.

## Top 5 findings (scored)

### [x] [2.5] /decisions: Rule readings are out of number order with no subheading (critique LOW, pass 23)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: sort the open readings by number only
- issue: #167
- fixed: 92706e6

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the item

# Site audit — 2026-10-21 (pass 113, cloud tick)

Pass 112's heal-unit row shipped (d6ee0fd). The critique gate is closed (pass 23, 4 commits ago, under 24 hours) and the expand gate is closed (pass 15, 9 commits ago, under 48 hours). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Every shippable row is LOW and scores under 3.0, so the loop keeps draining LOW critique rows. The top one is pass 23's Decisions-link row at 2.6 (impact 3, ease 9): the home page's Also line linked /decisions as "the open rules questions", a third name for a page the nav calls "Decisions". The link now reads "the Decisions page" with the gloss "(rule readings that wait on the designer)", and the HomePage test pins the link name and gloss and bars the old wording.

## Top 5 findings (scored)

### [x] [2.6] /: the link to /decisions is named "the open rules questions" (critique LOW, pass 23)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: name the link "the Decisions page" with a short gloss
- issue: #166
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.5] /decisions: Rule readings are out of number order with no subheading (critique LOW, pass 23)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: split the list under "Waiting for a rule" and "Played as proposed" subheadings

# Site audit — 2026-10-21 (pass 112, cloud tick)

Pass 111's enemy-cap row shipped (2014593). The critique gate is closed (pass 23, 3 commits ago, under 24 hours) and the expand gate is closed (pass 15, 9 commits ago, under 48 hours). The only pending phase (35) is blocked on the designer's Skills session. The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Every shippable row is LOW and scores under 3.0, so the loop keeps draining LOW critique rows. The top one is pass 23's heal-unit row at 2.7 (impact 3, ease 9): the starter Skill line read "Mend (Wand: heal 1)" beside "gain 2 guard". skillEffectText now returns "Heal N health", the startText test pins the new line, and a skillEffectText test pins the heal and guard wording.

## Top 5 findings (scored)

### [x] [2.7] / and /play: the heal effect reads "Heal 1" with no unit (critique LOW, pass 23)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: return "Heal N health" from skillEffectText; update the pinned tests
- issue: #165
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.6] /: the link to /decisions is named "the open rules questions" (critique LOW, pass 23)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: name the link "the Decisions page" with a short gloss

# Site audit — 2026-10-21 (pass 111, cloud tick)

Pass 110's serial-comma row shipped (f5a5c17). The critique gate is closed (pass 23, 2 commits ago, under 24 hours) and the expand gate is closed (pass 15, 8 commits ago, under 48 hours). The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Every shippable row is LOW and scores under 3.0, so the loop keeps draining LOW critique rows. The top one is pass 23's enemy-cap row at 2.7 (impact 3, ease 9): the /play counter said "(map limit)" while /config and rule 10.5 say "miniature limit", and two proposals spoke of a table. The counter now says "(miniature limit)", the proposals say "when more players play" and "so fewer enemies are on the map", and a ruleText test scans proposals and /config metadata for tabletop phrasing.

## Top 5 findings (scored)

### [x] [2.7] /play and /config: one enemy cap has two names, and proposals talk about a table (critique LOW, pass 23)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: say "miniature limit" on the /play counter; reword the two proposals
- issue: #164
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.7] / and /play: the heal effect reads "Heal 1" with no unit (critique LOW, pass 23)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: return "Heal N health" from skillEffectText; update the pinned tests

# Site audit — 2026-10-21 (pass 110, cloud tick)

Pass 109's /config proposal-result row shipped (5db99a1). The critique gate is closed (pass 23, 1 commit ago, under 24 hours) and the expand gate is closed (pass 15, 7 commits ago, under 48 hours). The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Every shippable row is LOW and scores under 3.0, so the loop keeps draining LOW critique rows. The top one is pass 23's serial-comma row at 2.7 (impact 3, ease 9): the / siege sentence and the "Spawn range" proposal read "a Barricade, a Tower, or ...". Both now drop the comma, and so do the engagement card step and two /config help lines. A ruleText test scans ruleText, the proposals and the /config metadata for a list comma before "or".

## Top 5 findings (scored)

### [x] [2.7] / and /config: the siege sentence and a proposal still use the serial comma (critique LOW, pass 23)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: drop the comma before "or" in both lines; add a test for ", or " in rule text and proposals
- issue: #163
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.7] /play and /config: one enemy cap has two names, and proposals talk about a table (critique LOW, pass 23)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: say "miniature limit" on the /play counter; reword the two proposals

# Site audit — 2026-10-21 (pass 109, cloud tick)

Pass 108's "base center" fix shipped (14de3ef) and critique pass 23 filed 6 findings (096c182). The critique gate is closed (pass 23, 1 commit ago) and the expand gate is closed (pass 15, 6 commits ago). The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. The top shippable row is pass 23's MED: on /config each proposal's measured bot result sat only in the Apply button's title tooltip, so touch users never saw it and screen readers might not hear it, a 6.8 (impact 5, ease 9, bias x1.5). The result is now visible text under each proposal, named by the button's aria-describedby.

## Top 5 findings (scored)

### [x] [6.8] /config: a proposal's measured bot result is only in the Apply button's tooltip (critique MED, pass 23, bias x1.5)
- category: external-critique (a11y)
- impact: 5
- ease: 9
- next: show measuredText as visible text; link it to the button with aria-describedby
- issue: #162
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.7] / and /config: the siege sentence and a proposal still use the serial comma (critique LOW, pass 23)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: drop the comma before "or" in both lines; add a test for ", or " in rule text and proposals

# Site audit — 2026-10-21 (pass 108, cloud tick)

Pass 107's damage line shipped (cbffc78). The critique gate is closed (pass 22, 11 commits, under 24 hours by minutes) and the expand gate is closed (pass 15, 4 commits ago). The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Checked this pass: the spelling of the base in visible text. The /play log, piece names and action labels said "the base centre", while Spec v2 (1.3, 3.1, 4.1) and the /tiles legend say "center", a 2.4 (impact 3, ease 8). Every visible "base centre" now reads "base center"; the unit and e2e tests that pin the words follow.

## Top 5 findings (scored)

### [x] [2.4] /play and /debug: "the base centre" where the rules and /tiles say "center" (iterate audit)
- category: voice
- impact: 3
- ease: 8
- next: say "base center" in piece names, the log and action labels; update the pinned tests
- issue: #161
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)

# Site audit — 2026-10-21 (pass 107, cloud tick)

Pass 106's co-op engage line shipped (32a58ca). The critique gate is closed (pass 22, 10 commits, under 24 hours by minutes) and the expand gate is closed (pass 15, 3 commits ago). The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Checked this pass: the damage line in `describeEvent`. Every hit named both parts, so a player with no guard, the usual case, read "You lose 0 guard and 3 health", a 2.7 (impact 3, ease 9). It now names only what was lost and says "lose nothing" for a 0-damage hit. A new unit test pins all four cases.

## Top 5 findings (scored)

### [x] [2.7] /play log: the damage line says "lose 0 guard" when no guard is lost (iterate audit)
- category: voice
- impact: 3
- ease: 9
- next: name only the parts lost; "lose nothing" for a 0-damage hit
- issue: #160
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)

# Site audit — 2026-10-21 (pass 106, cloud tick)

Pass 105's solo level line shipped (bb008c0). The critique gate is closed (pass 22, 9 commits, under 24 hours) and the expand gate is closed (pass 15, 2 commits ago). The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. Checked this pass: the rest of `describeEvent` for solo and co-op wording. In a co-op run the engage line with no enemy dice said "Player 2 engages. No enemy is next to you", a 1.8 (impact 2, ease 9): it now names the seat in co-op and keeps "you" in a solo run. A new unit test pins both. Gather, build and upgrade lines say "materials" for any amount, but no card, cost or default config gives 1, so that is left.

## Top 5 findings (scored)

### [x] [1.8] /play log: the co-op engage line says "No enemy is next to you" (iterate audit)
- category: voice
- impact: 2
- ease: 9
- next: name the engaging player in co-op, keep "you" in a solo run
- issue: #159
- fixed: 32a58ca

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the item

# Site audit — 2026-10-20 (pass 105, cloud tick)

Expand pass 15 shipped (e8d495e) with no new candidates, so the expand gate is closed again (under 48 hours) and the critique gate is closed (pass 22, 8 commits, under 24 hours). The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. The top row the loop can ship is pass 104's solo level line at 1.8: in a solo run the level line now reads "You get 1 action die", as the other solo log lines do, and co-op still reads "Every player gets 1 action die". A new unit test pins both.

## Top 5 findings (scored)

### [x] [1.8] /play log: the solo level line says "Every player gets 1 action die" (iterate audit)
- category: voice
- impact: 2
- ease: 9
- next: say "You get 1 action die" in a solo run, as the other solo log lines do
- issue: #158
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the item

# Site audit — 2026-10-20 (pass 104, cloud tick)

Pass 103's 1280x800 Skills row shipped (016c38a), the last blind round 4 row. No finding the loop can ship scores 3.0 or more: no actionable iterate work, handed to `/expand` (pass 15, bold posture). The three `[needs-user-call]` MED rows still score 8.1 and the LOW "Reset /config once" row 1.4; all four wait for /oversight. The sim bot-policy row (critique LOW, user) is phase-sized and sits in the promoted bot candidate's follow-up. Checked this pass: `describeEvent` (60 event types) is pinned by `exportRun.test.ts`, `knockoutLog.test.ts`, `milestoneLog.test.ts` and `pieceNames.test.ts`; the solo level line "Every player gets 1 action die" reads oddly with one player, a 1.8 (impact 2, ease 9), left for a later pass. The critique gate is closed (pass 22, 7 commits, under 24 hours).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.8] /play log: the solo level line says "Every player gets 1 action die" (iterate audit)
- category: voice
- impact: 2
- ease: 9
- next: say "You get 1 action die" in a solo run, as the other solo log lines do

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the item

# Site audit — 2026-10-20 (pass 103, cloud tick)

Pass 102's serial-comma row shipped (448f6e6). The three `[needs-user-call]` MED rows from passes 20 and 21 still score 8.1 and wait for /oversight. Every shippable row is LOW and scores under 3.0, and the expand gate is closed (pass 14 at f7dc176, 13 commits, under 48 hours), so the loop keeps draining LOW critique rows. The top one is the last part of the blind-round-4 row at 1.8 (impact 3, ease 6): at 1280x800 the effect texts of the 4 starter Skills fit, but with 5 or more Skills the modal held 4 columns, so the fifth and sixth Skills sat under the footer. Above 760px, 5 or more Skills now take tiles of at least 160px with 28px slots, smaller effect text and the short reach line (screen readers still hear the long one), so 6 Skills with the longest effect texts share 1 row and the body does not scroll. A new e2e at 1280x800 pins it. The critique gate is closed (pass 22, 7 commits, under 24 hours).

## Top 5 findings (scored)

### [x] [1.8] /play: at 1280x800 a long Skill effect text is cut by the footer (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: 5 or more Skills share 1 row above the footer at desktop width
- issue: #157
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the item

# Site audit — 2026-10-20 (pass 102, cloud tick)

Pass 101's /tiles hex-list row shipped (52e9393). The three `[needs-user-call]` MED rows from passes 20 and 21 still score 8.1 and wait for /oversight. Every shippable row is LOW and scores under 3.0, and the expand gate is closed (pass 14 at f7dc176, 12 commits, under 48 hours), so the loop keeps draining LOW critique rows. The top one is the serial-comma row at 2.4 (impact 3, ease 8): / and /tiles mixed lists with and without the serial comma. Most lists, and `andList` in ruleText, drop it, so the site now drops it everywhere: the / start line ("15 health, 1 action die and 4 Skills"), the exchange line ("roll, play cards and fire Skills"), the / "Also:" links, the /tiles tile count ("3 Countryside tiles and 5 Core tiles"), and the /play and /decisions descriptions and the noscript line. The ruleText, HomePage and TileView tests pin the new text. The critique gate is closed (pass 22, 6 commits, under 24 hours).

## Top 5 findings (scored)

### [x] [2.4] / and /tiles: lists mix the serial comma (critique LOW, pass 22)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: drop the serial comma in the hand-written lists, as andList does
- issue: #156
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [1.8] /play: at 1280x800 a long Skill effect text is cut by the footer (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: keep a long effect text above the footer

# Site audit — 2026-10-20 (pass 101, cloud tick)

Pass 100's Dodge row shipped (bf619f8). The three `[needs-user-call]` MED rows from passes 20 and 21 still score 8.1 and wait for /oversight. Every shippable row is LOW and scores under 3.0, and the expand gate is closed (pass 14 at f7dc176, 11 commits, under 48 hours), so the loop keeps draining LOW critique rows. The top one is the /tiles hex-list order at 2.7 (impact 3, ease 9): each list ran Center, Lower right, Upper right, Top, then counter-clockwise, the engine's direction order. The lists now read Center, then Top and clockwise, from a new `HEX_LIST_ORDER`; the drawing is unchanged. A TileSheet test pins the order. The critique gate is closed (pass 22, 5 commits, under 24 hours).

## Top 5 findings (scored)

### [x] [2.7] /tiles: each hex list jumps from Center to Lower right, then runs counter-clockwise (critique LOW, pass 22)
- category: external-critique (comprehension)
- impact: 3
- ease: 9
- next: list Center, then Top and clockwise
- issue: #155
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.4] / and /tiles: lists mix the serial comma (critique LOW, pass 22)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: pick one list style in andList and the hand-written lists on / and /tiles

# Site audit — 2026-10-20 (pass 100, cloud tick)

Pass 99's /tiles Base-legend row shipped (4362104). With the oversight bias (external-critique MED x1.5), the top shippable row is the Dodge row at 6.3 (impact 5, ease 8.5): the draft Skill Dodge read "Ignore 1 enemy hit this exchange" while the default Combat is Engagements. The engine resets ignored hits at the start of each engagement, so `skillEffectText` now takes the run's Combat model and reads "this engagement" under Engagements and "this exchange" under Exchanges, on the /play Skill board, the draft dialog and the / starter Skills line. An effectText test pins both. The three `[needs-user-call]` MED rows from passes 20 and 21 still score 8.1 and wait for /oversight. Every other pending row is LOW and scores under 3.0. The critique gate is closed (pass 22, 4 commits, under 24 hours), and the expand gate is closed (pass 14 at f7dc176, 10 commits, under 48 hours).

## Top 5 findings (scored)

### [x] [6.3] /play: the Dodge effect says "this exchange" under Engagements (critique MED, pass 22, bias x1.5)
- category: external-critique (voice)
- impact: 5
- ease: 8.5
- next: word the Dodge effect in ruleText by Combat model
- issue: #154
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

### [ ] [2.4] / and /tiles: lists mix the serial comma (critique LOW, pass 22)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: pick one list style in andList and the hand-written lists on / and /tiles

# Site audit — 2026-10-20 (pass 99, cloud tick)

Pass 98's home co-op row shipped (8c4708d). With the oversight bias (external-critique MED x1.5), the top shippable row is the /tiles Base-legend row at 7.6 (impact 6, ease 8.5): the legend said upgrades are "bought here" on the Base site, which /tiles marks on the Center hex only, and / said "on the base". The engine takes any hex of the Base tile (OPEN-QUESTIONS row 16). The legend now says "stand on the Base tile to buy upgrades", and the / Shop and Training lines say "Stand on the Base tile and buy ...", as the /play Base panel does. The three `[needs-user-call]` MED rows from passes 20 and 21 still score 8.1 and wait for /oversight. Next: the Dodge "this exchange" row (MED, pass 22). The critique gate is closed (pass 22, 2 commits, under 24 hours), and the expand gate is closed (pass 14 at f7dc176, 10 commits, under 48 hours).

## Top 5 findings (scored)

### [x] [7.6] /tiles: the Base legend says upgrades are bought "here", on the one Center hex (critique MED, pass 22, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 8.5
- next: "stand on the Base tile" in the /tiles Base legend and the / Shop and Training lines
- issue: #153
- fixed: (this commit)

### [ ] [6.3] /play: the Dodge effect says "this exchange" under Engagements (critique MED, pass 22, bias x1.5)
- category: external-critique (voice)
- impact: 5
- ease: 8.5
- next: word the Dodge effect in ruleText by Combat model

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [8.1] /decisions: the "Spec v2 design work" check lists rows already decided (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 7, 30, 49 and 55 from that item

# Site audit — 2026-10-20 (pass 98, cloud tick)

Pass 97's target-pick row shipped (5e9eef1), and critique pass 22 (85d700f) filed 5 rows: 3 MED, 2 LOW. With the oversight bias (external-critique MED x1.5), the top shippable row is the home co-op row at 8.1 (impact 6, ease 9): the / pitch and meta description never said the players work together. The pitch now says "A co-op survival dice-builder for 1 to 4 players on one screen: all players defend one base.", and the meta description says "together" and "co-op". The three `[needs-user-call]` MED rows from passes 20 and 21 also score 8.1 and still wait for /oversight. Next: the /tiles Base-legend row and the Dodge "this exchange" row (both MED, pass 22). The critique gate is closed (pass 22, under 24 hours), and the expand gate is closed (pass 14 at f7dc176, 9 commits, under 48 hours).

## Top 5 findings (scored)

### [x] [8.1] /: the home page never says the game is co-op (critique MED, pass 22, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: "co-op" in the / pitch and the / meta description
- issue: #152
- fixed: (this commit)

### [ ] [7.6] /tiles: the Base legend says upgrades are bought "here", on the one Center hex (critique MED, pass 22, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 8.5
- next: "stand on the Base tile" in the /tiles Base legend and the / Shop and Training lines

### [ ] [6.3] /play: the Dodge effect says "this exchange" under Engagements (critique MED, pass 22, bias x1.5)
- category: external-critique (voice)
- impact: 5
- ease: 8.5
- next: word the Dodge effect in ruleText by Combat model

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

# Site audit — 2026-10-20 (pass 97, cloud tick)

Pass 96's hand-strip row shipped (77ce2eb). The two MED rows from critique pass 21, the pass 20 design-work row, and the LOW reset-wording row still edit `[needs-user-call]` items, which only /oversight changes, so they wait. Every shippable row scores under 3.0, and the expand gate is closed (pass 14 at f7dc176, 6 commits since, under 48 hours), so the loop keeps draining LOW critique rows. The top one is the target-pick half of the blind-round-4 row at 1.4: with 4 targets in range the Skills started about 215px below the screen at 375x812 and below the footer at 1280x800. During a pick the Skills now come up under the targets and the felt (every die already placed) goes last; at phone width the mini map is 150px tall, the target buttons are compact, and the "Choose a target" heading is heard, not shown. The first Skills row and the fired Skill end above the footer at both sizes; a new e2e pins it. The 1280x800 effect-text part of the row stays pending. The critique gate is closed (pass 21, 11 commits, under 24 hours).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [x] [1.4] /play: the target pick pushes the Skills off screen (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 2
- ease: 7
- next: Skills under the targets during a pick; smaller mini map and compact target buttons at phone width
- issue: #151
- fixed: (this commit)

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the `[needs-user-call]` reset item

# Site audit — 2026-10-20 (pass 96, cloud tick)

Pass 95's 5-Skill row shipped (a2cdf09). The two MED rows from critique pass 21, the pass 20 design-work row, and the LOW reset-wording row still edit `[needs-user-call]` items, which only /oversight changes, so they wait. Every shippable row scores under 3.0, and the expand gate is closed (pass 14 at f7dc176, 5 commits since, under 48 hours), so the loop keeps draining LOW critique rows. The top one is the hand-strip half of the blind-round-4 375px row at 1.4: at phone width each strip card was 70px wide, so a 2-word name (Field Medic) and "Reroll all dice" wrapped, and the last option line ended about 18px below the screen. At phone width the cards now share the strip (up to 84px each, at least 66px), the colour band is 6px and the name padding is smaller, so with a Field Medic / Sanctuary hand every option line ends above the bottom edge and all 4 cards show without scrolling. A new e2e at 375x812 with a deck of the wordiest cards pins it. The target-pick half and the 1280x800 effect-text part of the row stay pending. The critique gate is closed (pass 21, 10 commits, under 24 hours).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [x] [1.4] /play: at 375px the hand strip clips its option text (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 2
- ease: 7
- next: strip cards share the width at phone size; slimmer band and name padding
- issue: #150
- fixed: (this commit)

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the `[needs-user-call]` reset item

# Site audit — 2026-10-19 (pass 95, cloud tick)

Pass 94's mini-map tag row shipped (b444fc3). The two MED rows from critique pass 21, the pass 20 design-work row, and the LOW reset-wording row still edit `[needs-user-call]` items, which only /oversight changes, so they wait. Every shippable row scores under 3.0, and the expand gate is closed (pass 14 at f7dc176, 4 commits since, under 48 hours), so the loop keeps draining LOW critique rows. The top one is the 5-Skill half of the blind-round-4 375px row at 1.4: at phone width the Skills sat in 2 columns, so with 5 Skills and 6 dice the fifth tile (Cleave) ended about 42px under the footer. With 5 or more Skills the grid now takes 3 columns of smaller tiles (slots 1.6rem, still over 24px; name 0.85rem; effect 0.7rem), and the fifth ends above the footer. A new e2e at 375x812 pins it. The target-pick and hand-strip halves of the row stay pending. The critique gate is closed (pass 21, 9 commits, under 24 hours).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [x] [1.4] /play: at 375px a fifth Skill sits behind the footer (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 2
- ease: 7
- next: 3 columns of smaller tiles for 5+ Skills at phone width
- issue: #149
- fixed: (this commit)

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the `[needs-user-call]` reset item

# Site audit — 2026-10-19 (pass 94, cloud tick)

Pass 93's Roll-step row shipped (ec0ca26). The two MED rows from critique pass 21, the pass 20 design-work row, and the LOW reset-wording row still edit `[needs-user-call]` items, which only /oversight changes, so they wait. Every shippable row scores under 3.0, and the expand gate is closed (pass 14 at f7dc176, 3 commits since, under 48 hours), so the loop keeps draining LOW critique rows. The top one is the blind-round-4 mini-map row at 1.4: the target tag always sat right of the token (left only at the frame edge), so it could cover the "You" figure or another enemy, and an enemy in range beyond the 3-hex frame was cut off. A new `placeTag` helper (`apps/web/src/play/mapTag.ts`) tries right, left, above, below and takes the first side that stays in the frame and covers no figure, defense or other enemy; the mini map now also frames every enemy it can target. Five unit tests pin the placement. The critique gate is closed (pass 21, 8 commits, under 24 hours).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [x] [1.4] /play: the mini-map target label can cover tokens (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 2
- ease: 7
- next: place the tag on a free side in the frame; frame every targetable enemy
- issue: #148
- fixed: (this commit)

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the `[needs-user-call]` reset item

# Site audit — 2026-10-19 (pass 93, cloud tick)

Pass 92's /play "in range" row shipped (1d42ce4). The two MED rows from critique pass 21, the pass 20 design-work row, and the LOW reset-wording row still edit `[needs-user-call]` items, which only /oversight changes, so they wait. Every shippable row scores under 3.0, and the expand gate is closed (pass 14 at f7dc176, 1 commit since, under 48 hours), so the loop keeps draining LOW critique rows. The top one is the blind-round-4 Roll row at 1.4: the engine offers cards in an engagement only at Use dice, but the Roll instruction said nothing about cards, and a Star's meaning showed only at Use dice. The Roll instruction now adds "You can add cards from your hand when you use the dice." (exchanges without an engagement: "Then you can add cards from your hand.") and "A Star fits any Skill slot."; the phone line reads "Keep or roll dice. Cards come after." The Special face already reads "Special 2" under each enemy die, so that half of the row was stale. An engageView test pins both lines. The critique gate is closed (pass 21, 7 commits, under 24 hours).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [x] [1.4] /play: the Roll step does not say when cards come or what a Star fits (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 2
- ease: 7
- next: add the card timing and the Star meaning to the Roll instruction
- issue: #147
- fixed: (this commit)

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the `[needs-user-call]` reset item

# Site audit — 2026-10-19 (pass 92, cloud tick)

Pass 91's "Reveal 10 tiles" row shipped (f7dc176). The two MED rows from critique pass 21, the pass 20 design-work row, and the LOW reset-wording row still edit `[needs-user-call]` items, which only /oversight changes, so they wait. Every shippable row scores under 3.0, and the expand gate is closed (pass 14 at f7dc176, 0 commits since), so the loop keeps draining LOW critique rows. The top one is the /play "in range" row at 0.8, rescored to 1.4 now the fix is a prop on the reach line: in an engagement the title names the enemies that rolled dice ("vs 1 elite") while Shot said "3 enemies in range". `InReach` now takes the engaged count (in-range enemies in `exchange.engage.enemyDice`) and, when it is lower, reads "3 enemies in range, 1 of them engaged" (phones: "3 in range, 1 engaged"). Two SkillBoard tests pin both lines. The critique gate is closed (pass 21, 6 commits, under 24 hours).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [x] [1.4] /play: "in range" counts differ from the engaged enemies (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 2
- ease: 7
- next: say "3 in range, 1 engaged" on the Skill reach line in an engagement
- issue: #146
- fixed: (this commit)

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the `[needs-user-call]` reset item

# Site audit — 2026-10-19 (pass 91, cloud tick)

Pass 90's /decisions row-20 wording shipped (dda37ce). The two MED rows from critique pass 21, the pass 20 design-work row, and the LOW reset-wording row still edit `[needs-user-call]` items, which only /oversight changes, so they wait. The top shippable row is the oversight "reveal 10 tiles" row at 2.1: tracing `createGame` shows the tile deck is the countryside and core tiles only (the Base tile starts on the map), so with 8 tiles in the deck "Reveal 10 tiles" can never fire. OPEN-QUESTIONS row 4 already holds the reading (pending-spec), so the value is not changed from cloud. `milestoneOutOfReach` now covers `reveal-tiles` the way it covers `buy-upgrades`: the /play run summary and the /config milestone line read "Reveal 10 tiles (out of reach: the tile deck holds 8 tiles)". A ruleText test pins the helper and the rule line; the full-run e2e checks the summary. The critique gate is closed (pass 21, 5 commits, under 24 hours) and the expand gate is closed (pass 13 at 8fc13ac, 19 commits, under 48 hours).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [x] [2.1] /play and /config: "Reveal 10 tiles" cannot be met with 8 tiles in the tile deck (critique LOW, oversight 2026-10-10)
- category: external-critique (rules)
- impact: 3
- ease: 7
- next: mark the milestone out of reach on the run summary and /config; the value waits on OPEN-QUESTIONS row 4
- issue: #145
- fixed: (this commit)

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the `[needs-user-call]` reset item

# Site audit — 2026-10-19 (pass 90, cloud tick)

Pass 89's /tiles caption row shipped (ceada01). The two MED rows from critique pass 21 and the pass 20 design-work row still edit `[needs-user-call]` items, which only /oversight changes, so they wait. The top shippable row is the /decisions row-20 wording at 1.6: rows 59 and 60 opened with "Row 20 says/reads", their rule tag ended "row 20" (a row of rules Table 8 the page does not show), and row 78 cited "ruling 25". Rows 59 and 60 now name the Haul card, row 78 drops the ruling number, and `readingRuleText` drops a rules-table row from a rule tag ("rule 6.7, Table 8"); the decisions tests pin the helper and the page test checks rows 59, 60 and 78. The "Spec v2 ruling 14" citation sits in a `[needs-user-call]` check, so it waits for /oversight. The critique gate is closed (pass 21, 4 commits, under 24 hours) and the expand gate is closed (pass 13 at 8fc13ac, 18 commits, under 48 hours).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [x] [1.6] /decisions: headings cite "row 20" and ruling numbers a visitor cannot look up (critique LOW, pass 21)
- category: external-critique (comprehension)
- impact: 2
- ease: 8
- next: name the Haul card in rows 59 and 60; drop the ruling number in row 78; drop the table row from rule tags
- issue: #144
- fixed: (this commit)

### [ ] [1.4] /decisions: the "Reset /config once" check names a URL path and an unknowable date (critique LOW, pass 21; waits for /oversight)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: /oversight rewords or closes the `[needs-user-call]` reset item

# Site audit — 2026-10-19 (pass 89, cloud tick)

Pass 88's reset-wording row shipped (3a23999). The two MED rows from critique pass 21 and the pass 20 design-work row still edit `[needs-user-call]` items, which only /oversight changes, so they wait. The top shippable row is the /tiles caption at 1.8: each tile's site count read "1 base", "2 gathering nodes" while the site legend and hex lists write "Base", "Gathering node". The caption now uses the legend's labels as written ("1 Base", "2 Gathering nodes, 1 Spawn node"); a TileSheet test pins it. The critique gate is closed (pass 21, 2 commits, under 24 hours) and the expand gate is closed (pass 13 at 8fc13ac, 17 commits, under 48 hours).

## Top 5 findings (scored)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [x] [1.8] /tiles: tile captions write site names in lower case (critique LOW, pass 21)
- category: external-critique (voice)
- impact: 2
- ease: 9
- next: drop the `.toLowerCase()` in the TileSheet caption
- issue: #143
- fixed: (this commit)

### [ ] [1.6] /decisions: headings cite "row 20" and ruling numbers a visitor cannot look up (critique LOW, pass 21)
- category: external-critique (comprehension)
- impact: 2
- ease: 8
- next: name the Haul card instead of the rules table row in rows 59 and 60; drop or link the ruling numbers

# Site audit — 2026-10-19 (pass 88, cloud tick)

Pass 87's defeated-dice row shipped (a6dc51f). Critique pass 21 filed six rows. Its two MED rows (the /decisions balance checks at 8.1 and the "Structural v2 questions" check at 8.1, both with the MED bias) edit `[needs-user-call]` rows, which only /oversight changes, so they wait with the design-work row. The top shippable row is the /config reset wording at 2.4: the status line said "the standard rules" while the button said "Reset to defaults". /config and the /play start panel now say "Reset to the standard rules", confirm with "Reset every value to the standard rules?", and /config reports "Reset to the standard rules."; the StartPanel test and the config e2e pin the new words. The critique gate is closed (pass 21, 1 commit, under 24 hours) and the expand gate is closed (pass 13 at 8fc13ac, 16 commits, under 48 hours).

## Top 5 findings (scored)

### [x] [2.4] /config: "standard rules" and "defaults" name the same baseline (critique LOW, pass 21)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: name the reset button and its confirm after the standard rules on /config and /play
- issue: #142
- fixed: (this commit)

### [ ] [8.1] /decisions: three balance checks give three different bot results (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight closes the 2026-10-03 and first 2026-10-04 balance items and keeps the latest batch

### [ ] [8.1] /decisions: the "Structural v2 questions" check names rows already decided (critique MED, pass 21, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: /oversight drops rows 65 and 69 and the advice to turn on removed options

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [ ] [1.8] /tiles: tile captions write site names in lower case (critique LOW, pass 21)
- category: external-critique (voice)
- impact: 2
- ease: 9
- next: drop the `.toLowerCase()` in the TileSheet caption

# Site audit — 2026-10-19 (pass 87, cloud tick)

Pass 86's nav row shipped (39fccdf). The /decisions design-work row (6.8 with the MED bias) still edits a `[needs-user-call]` row and waits for /oversight. The top shippable row is the result's enemy dice at 0.8: a defeated enemy's dice looked like any other. The result now passes its defeated enemies (from the summary's `hits`) to `EnemyDice`, which dims their dice (`data-defeated`), labels them "grunt, defeated" and names them "its enemy was defeated"; the DiceTray test pins the mark. Every shippable row scores under 3.0, the critique gate is closed (pass 20, 9 commits, under 24 hours) and the expand gate is closed (pass 13 at 8fc13ac, 14 commits, under 48 hours), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [0.8] /play: the result's enemy dice do not mark a defeated enemy (critique LOW, split from blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 3
- next: pass the defeated enemies to the result's EnemyDice and mark their dice
- issue: #141
- fixed: (this commit)

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [ ] [0.8] /play: "in range" counts differ from the engaged enemies (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 3
- next: say "3 in range, 1 engaged" on the Skill reach line

### [ ] [0.7] /play: card timing and the Special face are explained only later (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 2.5
- next: a one-time note at Roll on when cards can be added; Special and Star meanings at Roll

### [ ] [0.6] /play: at 375px a fifth Skill, the target pick, and the hand still need scrolling (critique LOW)
- category: external-critique (mobile)
- impact: 3
- ease: 2
- next: compact the engagement modal at 375px

# Site audit — 2026-10-18 (pass 86, cloud tick)

Pass 85's /play result row shipped (eb40e28). The /decisions design-work row (6.8 with the MED bias) still edits a `[needs-user-call]` row and waits for /oversight. The top shippable row is the nav at 0.9: Tile sheet, Decisions and Engine console sat beside Home and Play as equals. `NAV` now gives each link a group; the nav lists the game pages (Home, Play, Config, Credits) and then a group labelled "Design tools" at the rail's far end. The routes unit test pins the tool paths and the a11y e2e checks the labelled group holds the three tool links. Every shippable row scores under 3.0 and the expand gate is closed (pass 13 at 8fc13ac, 13 commits, under 48 hours), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [0.9] all pages: design tools sit in the nav as equals of Play (critique LOW, pass 9)
- category: external-critique (navigation)
- impact: 3
- ease: 3
- next: group Tiles, Decisions and Debug under a "Design tools" label
- issue: #140
- fixed: 39fccdf

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [ ] [0.8] /play: "in range" counts differ from the engaged enemies (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 3
- next: say "3 in range, 1 engaged" on the Skill reach line

### [ ] [0.8] /play: the result's enemy dice do not mark a defeated enemy (critique LOW, split from blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 3
- next: pass the defeated enemies to the result's EnemyDice and mark their dice

### [ ] [0.7] /play: card timing and the Special face are explained only later (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 2.5
- next: a one-time note at Roll on when cards can be added; Special and Star meanings at Roll

# Site audit — 2026-10-18 (pass 85, cloud tick)

Pass 84's /credits row shipped (a409efe). The /decisions design-work row (6.8 with the MED bias) still edits a `[needs-user-call]` row and waits for /oversight. The top shippable row is the /play result at 1.0: "You dealt 2 damage" named no enemy. The engagement summary now keeps each damaged enemy's damage and health after (`hits`), and the result adds "Elite, 1 hex north took 2 damage: 12 health left." or "Grunt took 2 damage and was defeated." (`hitsLine`); the engageView test pins both. The row's second half, marking a defeated enemy's dice on the result, is split into its own LOW row. Every shippable row scores under 3.0 and the expand gate is closed (pass 13 at 8fc13ac, 12 commits, under 48 hours), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [1.0] /play: the result does not say who took the damage (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 4
- ease: 3
- next: name each damaged enemy and its health left
- issue: #139
- fixed: eb40e28

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [ ] [0.9] all pages: design tools sit in the nav as equals of Play (critique LOW, pass 9)
- category: external-critique (navigation)
- impact: 3
- ease: 3
- next: group Tiles, Decisions and Debug under a "Design tools" label

### [ ] [0.8] /play: "in range" counts differ from the engaged enemies (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 3
- next: say "3 in range, 1 engaged" on the Skill reach line

### [ ] [0.8] /play: the result's enemy dice do not mark a defeated enemy (critique LOW, split from blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 3
- next: pass the defeated enemies to the result's EnemyDice and mark their dice

# Site audit — 2026-10-18 (pass 84, cloud tick)

Pass 83's /decisions row 57 shipped (4936726). The /decisions design-work row (6.8 with the MED bias) still edits a `[needs-user-call]` row and waits for /oversight. The "reveal 10 tiles" critique row is already `OPEN-QUESTIONS.md` row 4 (pending-spec, proposed "Reveal 8"); it changes a rule value, so it stays with the designer. The top shippable row is the /credits intro at 1.2: its second sentence, "Generated from the project's asset register", described the build. It now says "If a credit is missing or wrong, open an issue", linking the repo's issues page; the polish e2e checks the link and that the old sentence is gone. Every shippable row scores under 3.0 and the expand gate is closed (pass 13 at 8fc13ac, 11 commits), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [1.2] /credits: the intro describes how the page is built (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 2
- ease: 6
- next: replace the sentence with where to report a missing credit
- issue: #138
- fixed: (this commit)

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [ ] [1.0] /play: the result does not say who took the damage (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 4
- ease: 3
- next: name each damaged enemy and its health left; mark a defeated enemy's dice

### [ ] [0.9] all pages: design tools sit in the nav as equals of Play (critique LOW, pass 9)
- category: external-critique (navigation)
- impact: 3
- ease: 3
- next: group Tiles, Decisions and Debug under a "Design tools" label

### [ ] [0.8] /play: "in range" counts differ from the engaged enemies (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 3
- next: say "3 in range, 1 engaged" on the Skill reach line

# Site audit — 2026-10-18 (pass 83, cloud tick)

Pass 82's /tiles Base legend row shipped (b1cd77c). The /decisions design-work row (6.8 with the MED bias) still edits a `[needs-user-call]` row and waits for /oversight. The top shippable row is /decisions row 57 at 2.1: its heading printed "(rule Core loop v2)", its setting "tiles.json: no config field", and the tile kinds were lower case. Reading headings (open and decided) now go through `readingRuleText`, which uses the play log's `ruleCitation` and words a tag with no section as "not in the written rules"; a content-file setting reads "Set in the map tiles, not on the Config page" (`unlistedSettingText`); row 57 writes "Countryside" and "Core". The decisions tests pin both helpers; the page test checks row 57. Every shippable row scores under 3.0 and the expand gate is closed (pass 13 at 8fc13ac, under 48 hours and 20 commits), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [2.1] /decisions: row 57 shows a raw rule tag and a data file name (critique LOW, pass 20)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: cite the rule through the play log helper; "Set in the map tiles, not on the Config page"
- issue: #137
- fixed: 4936726

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [ ] [1.2] /credits: the intro describes how the page is built (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 2
- ease: 6
- next: drop "Generated from the project's asset register" from the intro

### [ ] [1.0] /play: the result does not say who took the damage (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 4
- ease: 3
- next: name each damaged enemy and its health left; mark a defeated enemy's dice

### [ ] [0.9] all pages: design tools sit in the nav as equals of Play (critique LOW, pass 9)
- category: external-critique (navigation)
- impact: 3
- ease: 3
- next: group Tiles, Decisions and Debug under a "Design tools" label

# Site audit — 2026-10-18 (pass 82, cloud tick)

Pass 81's "What you have" row shipped (d1099a2). The external-critique MED bias (x1.5) now applies only to the /decisions design-work row, which edits a `[needs-user-call]` row and waits for /oversight. The top shippable row is the /tiles Base legend at 2.4: it said cards are bought on the base, while / says the Shop opens only with Shop I, and the home Shop line gave no currency per enemy. `siteText` now takes the upgrades content and says "upgrades are bought here, and cards once Shop I is built"; `shopText` lists each enemy's currency from `enemies.json` ("a grunt 1, an elite 4"). The ruleText tests pin both sentences and a changed-currency content; the TileSheet legend test checks the new Base text. Every shippable row scores under 3.0 and the expand gate is closed (pass 13 ran yesterday at 8fc13ac), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [2.4] /tiles: the Base legend says cards are bought there with no Shop I condition (critique LOW, pass 20)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: say cards are bought there once Shop I is built; add per-enemy currency to the home Shop line
- issue: #136
- fixed: b1cd77c

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [ ] [2.1] /decisions: row 57 shows a raw rule tag and a data file name (critique LOW, pass 20)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: cite the rule through the /config helper; "Set in the map tiles, not on the Config page"

### [ ] [1.2] /credits: the intro describes how the page is built (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 2
- ease: 6
- next: drop "Generated from the project's asset register" from the intro

### [ ] [1.0] /play: the result does not say who took the damage (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 4
- ease: 3
- next: name each damaged enemy and its health left; mark a defeated enemy's dice

# Site audit — 2026-10-18 (pass 81, cloud tick)

Pass 80's / Prepare defenses row shipped (a4a370b). The external-critique MED bias (x1.5) still applies to the two pass 20 MED rows left. The /decisions design-work row scores highest on paper but edits a `[needs-user-call]` row, so it waits for /oversight. The top shippable row is "What you have" on / at 5.4: it named Strike, Shot, Mend and Guard with no face or effect, and nothing said where guard comes from. `skillEffectText` moves from the /play app into `ruleText` (the Skill board and decision dialog keep the same words through it), and `startText` now gives each starter Skill its faces and effect from `skills.json` and says guard comes from the Guard Skill (and the card bottom halves under the exchange model). The ruleText start test pins the default sentence, a one-Skill config, and the exchange model.

## Top 5 findings (scored)

### [x] [5.4] /: "What you have" names the four Skills without faces or effects (critique MED, pass 20, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: generate each Skill's face and effect from skills.json; say where guard comes from
- issue: #135
- fixed: d1099a2

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [ ] [2.4] /tiles: the Base legend says cards are bought there with no Shop I condition (critique LOW, pass 20)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: say cards are bought there once Shop I is built; add per-enemy currency to the home Shop line

### [ ] [2.1] /decisions: row 57 shows a raw rule tag and a data file name (critique LOW, pass 20)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: cite the rule through the /config helper; "Set in the map tiles, not on the Config page"

### [ ] [1.2] /credits: the intro describes how the page is built (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 2
- ease: 6
- next: drop "Generated from the project's asset register" from the intro

# Site audit — 2026-10-18 (pass 80, cloud tick)

Pass 79's /play start panel reset row shipped (b5e61e1). The external-critique MED bias (x1.5) still applies to the three pass 20 MED rows. The /decisions design-work row scores highest on paper but edits a `[needs-user-call]` row, so it waits for /oversight. Of the two 5.4 rows, the Prepare defenses row ships first (older in the queue, cheaper): / said to build Barricades and Towers with no cost, health, or effect, and no base health. A new `defenseText(config, content)` in `ruleText` reads each defense's cost, health, and effect from `defenses.json` and the base's starting health from config; the Prepare step on / shows it. A ruleText test pins the default sentence and one with changed numbers.

## Top 5 findings (scored)

### [x] [5.4] /: Prepare names Barricades and Towers without cost or effect (critique MED, pass 20, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: add `defenseText` to ruleText from defenses.json and show it in the Prepare step
- issue: #134
- fixed: a4a370b

### [ ] [5.4] /: "What you have" names the four Skills without faces or effects (critique MED, pass 20, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: generate each Skill's face and effect from skills.json; say where guard comes from

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [ ] [1.2] /credits: the intro describes how the page is built (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 2
- ease: 6
- next: drop "Generated from the project's asset register" from the intro

### [ ] [1.2] /play: the result does not say who took the damage or their health after (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 2
- ease: 6
- next: name the player and their health after in the engagement result line

# Site audit — 2026-10-18 (pass 79, cloud tick)

Pass 78's / Combat step row shipped (ed01c82). Critique pass 20 filed four MED rows, so the external-critique MED bias (x1.5) applies again. The top row is the /play start panel reset at 6.0: "Reset to the standard rules" cleared the saved config and reloaded in one click, while /config asks first and calls it "Reset to defaults". The start panel button is now "Reset to defaults" and asks "Reset every value to the default?" with "Yes, reset every value" and "Keep my values", the same words as /config. A StartPanel test checks the confirm and the cancel; the /decisions proposal e2e now cancels once, then confirms. The /decisions design-work row scores higher on paper, but its fix edits a `[needs-user-call]` row, which only /oversight changes, so it waits.

## Top 5 findings (scored)

### [x] [6.0] /play: the start panel reset clears the config with no confirm (critique MED, pass 20, bias x1.5)
- category: external-critique (comprehension)
- impact: 5
- ease: 8
- next: give the start panel reset the /config confirm and label
- issue: #133
- fixed: b5e61e1

### [ ] [5.4] /: Prepare names Barricades and Towers without cost or effect (critique MED, pass 20, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: add `defenseText` to ruleText from defenses.json and show it in the Prepare step

### [ ] [5.4] /: "What you have" names the four Skills without faces or effects (critique MED, pass 20, bias x1.5)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: generate each Skill's face and effect from skills.json; say where guard comes from

### [ ] [6.8] /decisions: the Spec v2 design work item lists decided rows (critique MED, pass 20, bias x1.5; waits for /oversight)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: /oversight drops rows 7, 30, 49, 55 (decided 2026-10-11) from the durable design-work item

### [ ] [1.2] /credits: the intro describes how the page is built (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 2
- ease: 6
- next: drop "Generated from the project's asset register" from the intro

# Site audit — 2026-10-18 (pass 78, cloud tick)

Pass 77's /play move surcharge row shipped (4fdb8a5). No MED rows are left, so the bias does not apply; the top row is the / Combat step at 1.5. An earlier fix had already dropped "Exchanges, the Combat in the written rules", but the step still ran "Or choose Exchanges, the older Combat kept for playtests, on the start panel: in each exchange you roll, play cards, and fire Skills; then each enemy ...", naming the start panel before a visitor has seen it. The step now says "Before a run, you can choose Exchanges instead, the older Combat kept for playtests." in its own sentence, and the exchange rule text in ruleText splits at the semicolon into two sentences (the /play start panel reads it too). The HomePage test checks the new sentences and that no colon or semicolon joins them; the ruleText test pins the split text. Every row scores under 3.0 and the expand gate is closed (pass 13 ran yesterday), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [1.5] /: the Combat step is one long sentence chain (critique LOW, pass 8)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: split the Combat step into short sentences
- issue: #132
- fixed: (this commit)

### [ ] [1.2] /credits: the intro describes how the page is built (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 2
- ease: 6
- next: drop "Generated from the project's asset register" from the intro

### [ ] [1.2] /play: the result does not say who took the damage or their health after (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 4
- next: name each damaged enemy with its health left; mark a defeated enemy's dice

### [ ] [1.2] /play: "in range" counts differ from the engaged enemies (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 4
- next: count the same enemies in both places

### [ ] [1.0] all pages: one meta description and og:url for every route, no canonical (critique LOW, pass 9)
- category: external-critique (seo)
- impact: 2
- ease: 5
- next: set canonical and og:url per route in the route effect

# Site audit — 2026-10-18 (pass 77, cloud tick)

Pass 76's /tiles site legend row shipped (692486b). No MED rows are left, so the bias does not apply; the top row is the user-jotted /play move surcharge at 1.7. With `combat.moveCostNextToEnemy` above 1, a hex next to an enemy that costs more than the movement left was just not highlighted. The engine now exports `stepsOutOfReach` (the map steps that are legal but unaffordable), and the Move banner adds "A hex next to an enemy costs N, more than you have left" when any exist. The default (1) never shows it. An engine test covers the surcharge, Blink, and the default; a nextStep test checks both banner lines. Every row scores under 3.0 and the expand gate is closed (pass 13 ran yesterday), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [1.7] /play: a hex next to an enemy that costs too much is not offered, with no reason (critique LOW, user +0.5)
- category: external-critique (comprehension)
- impact: 3
- ease: 4
- next: when the move cost next to an enemy is above 1, say so in the Move banner
- issue: #131
- fixed: (this commit)

### [ ] [1.5] /: the Combat step is one long sentence chain (critique LOW, pass 8)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: split the Combat step into short sentences

### [ ] [1.2] /credits: the intro describes how the page is built (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 2
- ease: 6
- next: drop "Generated from the project's asset register" from the intro

### [ ] [1.2] /play: the result does not say who took the damage or their health after (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 4
- next: name each damaged enemy with its health left; mark a defeated enemy's dice

### [ ] [1.2] /play: "in range" counts differ from the engaged enemies (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 4
- next: count the same enemies in both places

# Site audit — 2026-10-17 (pass 76, cloud tick)

Pass 75's /credits textures row shipped (ad64856). No MED rows are left, so the bias does not apply; the top LOW row is the /tiles site legend at 1.8. The legend named Base, Gathering node, Spawn node and Elite spawn node with nothing after them, while each terrain row says what it does to moves. Each site now carries its Table 1 function in brackets, built by a new `siteText` in ruleText from config, so the spawn options (rows 64, 66, 68, 70) and the Gather node ruling change the wording with them. A ruleText test covers the default and a varied spawn config; the TileSheet unit test and the tiles e2e check the legend text. Every row scores under 3.0 and the expand gate is closed (pass 13 ran this morning), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [1.8] /tiles: the site legend names the sites but not what they do (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: a short effect after each site name, from ruleText
- issue: #130
- fixed: (this commit)

### [ ] [1.7] /play: a hex next to an enemy that costs too much is not offered, with no reason (critique LOW, user +0.5)
- category: external-critique (comprehension)
- impact: 3
- ease: 4
- next: when the move cost next to an enemy is above 1, say so in the Move banner

### [ ] [1.5] /: the Combat step is one long sentence chain (critique LOW, pass 8)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: split the Combat step into short sentences

### [ ] [1.2] /credits: the intro describes how the page is built (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 2
- ease: 6
- next: drop "Generated from the project's asset register" from the intro

### [ ] [1.2] /play: the result does not say who took the damage or their health after (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 3
- ease: 4
- next: name each damaged enemy with its health left; mark a defeated enemy's dice

# Site audit — 2026-10-17 (pass 75, cloud tick)

Pass 74's /debug intro row shipped (8fc13ac). No MED rows are left, so the bias does not apply; two pass-19 LOW rows tie at 1.8 and the cheapest wins: the /credits textures. The five CC0 ambientCG textures sat in the Icons list, right after "every icon is under CC BY 3.0". The page now splits the register by path: icons under Icons, textures under their own Textures heading, each list stating its shared license once. A unit test checks no asset is lost in the split; the credits e2e checks the textures are out of the icon list. Every row scores under 3.0 and the expand gate is closed (pass 13 ran this morning), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [1.8] /credits: the ambientCG textures are listed under the "Icons" heading (critique LOW, pass 19)
- category: external-critique (content)
- impact: 2
- ease: 9
- next: split the list by path; textures under a Textures heading
- issue: #129
- fixed: (this commit)

### [ ] [1.8] /tiles: the site legend names the sites but not what they do (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: a short effect after each site name, from ruleText

### [ ] [1.7] /play: a hex next to an enemy that costs too much is not offered, with no reason (critique LOW, user +0.5)
- category: external-critique (comprehension)
- impact: 3
- ease: 4
- next: when the move cost next to an enemy is above 1, say so in the Move banner

### [ ] [1.5] /: the Combat step is one long sentence chain (critique LOW, pass 8)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: split the Combat step into short sentences

### [ ] [1.2] /credits: the intro describes how the page is built (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 2
- ease: 6
- next: drop "Generated from the project's asset register" from the intro

# Site audit — 2026-10-17 (pass 74, cloud tick)

Pass 73's /config deck preset row shipped (0426919). No MED rows are left, so the bias does not apply; three pass-19 LOW rows tie at 1.8 and the cheapest wins: the /debug intro. /play starts a run from the config saved on /config, but the Engine console always plays the standard rules and did not say so. The intro now says it plays the standard rules, not a config saved on Config, and links there. The debug e2e checks the sentence. Every row scores under 3.0 and the expand gate is closed (19 commits, under 48h since pass 12), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [1.8] /debug: the Engine console ignores the saved config and does not say so (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 2
- ease: 9
- next: one intro sentence that the console plays the standard rules
- issue: #128
- fixed: (this commit)

### [ ] [1.8] /tiles: the site legend names the sites but not what they do (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: a short effect after each site name, from ruleText

### [ ] [1.8] /credits: the ambientCG textures are listed under the "Icons" heading (critique LOW, pass 19)
- category: external-critique (content)
- impact: 2
- ease: 9
- next: move the texture rows under their own heading

### [ ] [1.7] /play: a hex next to an enemy that costs too much is not offered, with no reason (critique LOW, user +0.5)
- category: external-critique (comprehension)
- impact: 3
- ease: 4
- next: when the move cost next to an enemy is above 1, say so in the Move banner

### [ ] [1.5] /: the Combat step is one long sentence chain (critique LOW, pass 19)
- category: external-critique (voice)
- impact: 2
- ease: 7
- next: split the Combat step into short sentences

# Site audit — 2026-10-17 (pass 73, cloud tick)

Pass 72's /decisions row 7 wording shipped (bbef6b5). No MED rows are left, so the bias does not apply; four LOW rows tie at 1.8 and the oldest wins: the /config deck preset label (discovery 1). Each preset put "Hand size" and its box right before "10 cards", so a 10-card deck read as a hand of 10. The deck total now comes first as "Deck: 10 cards", and the hand box is labelled "Cards in hand". The config e2e checks both labels.

## Top 5 findings (scored)

### [x] [1.8] /config: a deck preset's "Hand size" reads as the deck total (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: deck total first as "Deck: N cards", the hand box labelled "Cards in hand"
- issue: #127
- fixed: (this commit)

### [ ] [1.8] /tiles: the site legend names the sites but not what they do (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: a short effect after each site name, from ruleText

### [ ] [1.8] /debug: the Engine console ignores the saved config and does not say so (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 2
- ease: 9
- next: one intro sentence that the console plays the default rules

### [ ] [1.8] /credits: the ambientCG textures are listed under the "Icons" heading (critique LOW, pass 19)
- category: external-critique (content)
- impact: 2
- ease: 9
- next: move the texture rows under their own heading

### [ ] [1.7] /play: a hex next to an enemy that costs too much is not offered, with no reason (critique LOW, user +0.5)
- category: external-critique (comprehension)
- impact: 3
- ease: 4
- next: when the move cost next to an enemy is above 1, say so in the Move banner

# Site audit — 2026-10-17 (pass 72, cloud tick)

Pass 71's bundle row shipped (fc1a82e). No MED rows are left, so the bias does not apply; the top pending row is the /decisions row 7 wording at 2.0. Its Spec v2 note used the data word "enemy record" and pointed at "row 73" without saying what that row is. The note now says what happens in play: when Combat ends, each enemy next to a structure hits one structure next to it, a grunt for 1 damage and an elite for 3. The reading itself does not change. `docs/DECISIONS.md` is regenerated from the table.

## Top 5 findings (scored)

### [x] [2.0] /decisions: decided row 7 says "enemy record" and points at an unexplained "row 73" (critique LOW, pass 19)
- category: external-critique (voice)
- impact: 2
- ease: 10
- next: reword row 7's reading in `OPEN-QUESTIONS.md`
- issue: #126
- fixed: (this commit)

### [ ] [1.8] /config: a deck preset's "Hand size" reads as the deck total (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: relabel the preset field and say what it counts

### [ ] [1.8] /tiles: the site legend names the sites but not what they do (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: a short effect after each site name, from ruleText

### [ ] [1.8] /debug: the Engine console ignores the saved config and does not say so (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 2
- ease: 9
- next: one intro sentence that the console plays the default rules

### [ ] [1.8] /credits: the ambientCG textures are listed under the "Icons" heading (critique LOW, pass 19)
- category: external-critique (content)
- impact: 2
- ease: 9
- next: move the texture rows under their own heading

# Site audit — 2026-10-17 (pass 71, cloud tick)

Pass 70's home page row shipped (5c2763d). No MED rows are left, so the bias does not apply; every pending row is LOW and the top two tie at 2.0. The older one wins the tie: the main script had grown to 727 kB, over the build's own 600 kB warning, because every page was imported eagerly. Each page but home and not-found is now its own chunk through a small `lazyPage` helper; the client loads the route's chunk before it hydrates, and the prerender loads every page before it renders, so the served HTML and the first render still match. The CSS stays one stylesheet in the head, so a prerendered page is styled before its chunk arrives. The main script is now 277 kB and the build has no size warning.

## Top 5 findings (scored)

### [x] [2.0] all pages: the main script is 727 kB, over the build's own 600 kB warning (critique LOW)
- category: external-critique (perf)
- impact: 4
- ease: 5
- next: each page but home its own chunk, loaded before the first render
- issue: #125
- fixed: (this commit)

### [ ] [2.0] /decisions: decided row 7 says "enemy record" and points at an unexplained "row 73" (critique LOW, pass 19)
- category: external-critique (voice)
- impact: 2
- ease: 10
- next: reword row 7's reading in `OPEN-QUESTIONS.md`

### [ ] [1.8] /config: a deck preset's "Hand size" reads as the deck total (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: relabel the preset field and say what it counts

### [ ] [1.8] /tiles: the site legend names the sites but not what they do (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: a short effect after each site name, from ruleText

### [ ] [1.8] /debug: the Engine console ignores the saved config and does not say so (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 2
- ease: 9
- next: one intro sentence that the console plays the default rules

# Site audit — 2026-10-17 (pass 70, cloud tick)

Pass 69's Checks row shipped (b19439e). The MED bias still applies to the last pass 19 MED row, which tops the list: the home page used Skills, action dice and card halves without saying what a player starts with or how a round turns over. Two new ruleText phrases fill the gap from config and content: `startText` (health, action dice, the starter Skills by name, the starter deck by card, hand size, and what each card half is for) and `roundText` (Prepare then Combat, one pass through the deck each, and the co-op turn order from `rulings.coopPrepareOrder`). The home page shows them under a new "What you have" heading and at the top of "How a run goes".

## Top 5 findings (scored)

### [x] [6.8] /: a stranger cannot learn what they start with or how a round turns over (critique MED, pass 19)
- category: external-critique (comprehension)
- impact: 6
- ease: 7.5
- next: `startText` and `roundText` in ruleText, shown on /
- issue: #124
- fixed: (this commit)

### [ ] [2.0] all pages: the main script is 727 kB, over the build's own 600 kB warning (critique LOW)
- category: external-critique (perf)
- impact: 4
- ease: 5
- next: split the /config, /decisions, /debug, /tiles routes into lazy chunks

### [ ] [2.0] /decisions: decided row 7 says "enemy record" and points at an unexplained "row 73" (critique LOW, pass 19)
- category: external-critique (voice)
- impact: 2
- ease: 10
- next: reword row 7's reading in `OPEN-QUESTIONS.md`

### [ ] [1.8] /config: a deck preset's "Hand size" reads as the deck total (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: relabel the preset field and say what it counts

### [ ] [1.8] /tiles: the site legend names the sites but not what they do (critique LOW, pass 19)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: a short effect after each site name, from ruleText

# Site audit — 2026-10-17 (pass 69, cloud tick)

Critique pass 19 (396b79e) filed two MED rows, so the MED bias applies again. The top row is the /decisions Checks list (5.3): its needs-user-call rows still named test files, phase numbers, slash commands and the repo README. Each check row in this file is reworded in player words, keeping what the designer has to do; the tiles check drops "proposed" and the phase 7 deadline, and the source-of-truth sync is tagged `[ops]`, which keeps it here for the operator and off the public list (14 checks become 13). A new test keeps file names, phase numbers and slash commands off the public checks.

## Top 5 findings (scored)

### [x] [5.3] /decisions: the Checks list still shows developer to-do notes (critique MED, pass 19)
- category: external-critique (voice)
- impact: 5
- ease: 7
- next: reword the needs-user-call rows; `[ops]` tag keeps operator rows off the public list
- issue: #123
- fixed: (this commit)

### [ ] [4.5] /: a stranger cannot learn what they start with or how a round turns over (critique MED, pass 19)
- category: external-critique (comprehension)
- impact: 6
- ease: 5
- next: a short "What you have" list from ruleText before "How a run goes"

### [ ] [2.0] all pages: the main script is 727 kB, over the build's own 600 kB warning (critique LOW)
- category: external-critique (perf)
- impact: 4
- ease: 5
- next: split the /config, /decisions, /debug, /tiles routes into lazy chunks

### [ ] [2.0] /decisions: decided row 7 says "enemy record" and points at an unexplained "row 73" (critique LOW, pass 19)
- category: external-critique (voice)
- impact: 2
- ease: 10
- next: reword row 7's reading in `OPEN-QUESTIONS.md`

### [ ] [1.8] /config: a deck preset's "Hand size" reads as the deck total (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: relabel the preset field and say what it counts

# Site audit — 2026-10-17 (pass 68, cloud tick)

Pass 67's milestone row shipped (5658bb3). No MED rows remain, so the MED bias applies to nothing. The top row is the /tiles terrain legend (2.1). Terrain only matters for entering a hex (rule 3.4; nothing in the engine reads Forest, Hills or Wasteland), so each legend item now says "no effect on moves" or "impassable", read from the content's IMPASSABLE list. Every row scores under 3.0 and the expand gate is closed (12 commits, under 48h since pass 12), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [2.1] /tiles: the legend says only which terrains are impassable, not what the others do (critique LOW, pass 12)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: each legend item says "no effect on moves" or "impassable", from `IMPASSABLE`
- issue: #122
- fixed: (this commit)

### [ ] [2.0] all pages: the main script is 727 kB, over the build's own 600 kB warning (critique LOW)
- category: external-critique (perf)
- impact: 4
- ease: 5
- next: split the /config, /decisions, /debug, /tiles routes into lazy chunks

### [ ] [1.8] /config: a deck preset's "Hand size" reads as the deck total (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: relabel the preset field and say what it counts

### [ ] [1.8] /play: a hex next to an enemy that costs too much just isn't offered, with no reason (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: name the reason in the move hint

### [ ] [1.8] /play: the "reveal 10 tiles" milestone may be unreachable (critique LOW)
- category: external-critique (rules)
- impact: 3
- ease: 6
- next: trace the revealable count; mark the milestone out of reach as pass 67 did for upgrades

# Site audit — 2026-10-16 (pass 67, cloud tick)

Pass 66's /config baseline row shipped (90858d8). No MED rows remain, so the MED bias applies to nothing. The top row is the run summary's "Buy 3 base upgrades" milestone (2.4), which default rules cannot reach (row 78). A new content helper counts the upgrades the Build cards can buy, and the run summary and /config mark the milestone out of reach. Every row scores under 3.0 and the expand gate is closed (11 commits, under 48h since pass 12), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [2.4] /play: the run summary lists "Buy 3 base upgrades", which default rules cannot reach (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: `upgradesReachable` and `milestoneOutOfReach` in `ruleText.ts`; run summary and /config milestone line show the reason
- issue: #121
- fixed: 5658bb3

### [ ] [2.1] /tiles: the legend says only which terrains are impassable, not what the others do (critique LOW, pass 12)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: add each terrain's effect after its name in the legend, from config

### [ ] [2.0] all pages: the main script is 727 kB, over the build's own 600 kB warning (critique LOW)
- category: external-critique (perf)
- impact: 4
- ease: 5
- next: split the /config, /decisions, /debug, /tiles routes into lazy chunks

### [ ] [1.8] /config: a deck preset's "Hand size" reads as the deck total (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: relabel the preset field and say what it counts

### [ ] [1.8] /play: a hex next to an enemy that costs too much just isn't offered, with no reason (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: name the reason in the move hint

# Site audit — 2026-10-16 (pass 66, cloud tick)

Pass 65's level-step row shipped (431fb35). No MED rows remain, so the MED bias applies to nothing. Two LOW rows tie at 2.4; the tie-break picks the oldest-filed, the /config baseline wording (pass 13). The "(6.9)" and siege "until" clauses were already gone; nine help texts still said "Off: the current rule", one promised a later Special, and the face names were cased two ways. Every row scores under 3.0 and the expand gate is closed (10 commits, 24h since pass 12), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [2.4] /config: help texts name the baseline three ways and carry roadmap wording (critique LOW, pass 13)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: one baseline pattern in `config.meta.json`; drop the "until ..." clause; one casing for face names
- issue: #120
- fixed: 90858d8

### [ ] [2.4] /play: the run summary lists "Buy 3 base upgrades", which default rules cannot reach (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: mark milestones the config cannot reach in the run summary and on /config

### [ ] [2.1] /tiles: the legend says only which terrains are impassable, not what the others do (critique LOW, pass 12)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: add each terrain's effect after its name in the legend, from config

### [ ] [2.0] all pages: the main script is 650 kB, over the build's own 600 kB warning (critique LOW)
- category: external-critique (perf)
- impact: 4
- ease: 5
- next: split the /play and /config routes into lazy chunks

### [ ] [1.8] /config: a deck preset's "Hand size" reads as the deck total (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 6
- next: relabel the preset field and say what it counts

# Site audit — 2026-10-16 (pass 65, cloud tick)

Pass 64's "Also" line row shipped (4a1c111). No MED rows remain, so the MED bias applies to nothing. Three LOW rows tie at 2.4; the tie-break picks the oldest-filed, the level-step wording and per-enemy experience. Every row scores under 3.0 and the expand gate is closed (9 commits, 23h since pass 12), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [2.4] / and /config: the level steps are worded three ways, and no page gives each enemy's experience (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: return levelText from ruleLineFor for experience fields; add per-enemy amounts to levelText
- issue: #119
- fixed: 431fb35

### [ ] [2.4] /config: help texts name the baseline three ways and carry roadmap wording (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: one baseline pattern in `config.meta.json`; drop "(6.9)" and the "until ..." clauses

### [ ] [2.4] /play: the run summary lists "Buy 3 base upgrades", which default rules cannot reach (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: mark milestones the config cannot reach in the run summary and on /config

### [ ] [2.1] /tiles: the legend says only which terrains are impassable, not what the others do (critique LOW, pass 12)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: add each terrain's effect after its name in the legend, from config

### [ ] [2.0] all pages: the main script is 650 kB, over the build's own 600 kB warning (critique LOW)
- category: external-critique (perf)
- impact: 4
- ease: 5
- next: split the /play and /config routes into lazy chunks

# Site audit — 2026-10-16 (pass 64, cloud tick)

Pass 63's /config citations row shipped (ed27a5c). No MED rows remain, so the MED bias applies to nothing. Three LOW rows tie at 2.4; the tie-break picks the cheapest, the "Also" line wording on /. Every row scores under 3.0 and the expand gate is closed (8 commits, 22h since pass 12), so the loop keeps draining LOW critique rows.

## Top 5 findings (scored)

### [x] [2.4] / : the "Also" line calls the tiles "proposed" and says rules questions "wait on you" (critique LOW, pass 18)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: change the link texts in `HomePage.tsx` to "the map tiles" and "the open rules questions"
- issue: #118
- fixed: 4a1c111

### [ ] [2.4] / and /config: the level steps are worded three ways, and no page gives each enemy's experience (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: return levelText from ruleLineFor for experience fields; add per-enemy amounts to levelText

### [ ] [2.4] /config: help texts name the baseline three ways and carry roadmap wording (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: one baseline pattern in `config.meta.json`; drop "(6.9)" and the "until ..." clauses

### [ ] [2.4] /play: the run summary lists "Buy 3 base upgrades", which default rules cannot reach (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: mark milestones the config cannot reach in the run summary and on /config

### [ ] [2.1] /tiles: the legend says only which terrains are impassable, not what the others do (critique LOW, pass 12)
- category: external-critique (comprehension)
- impact: 3
- ease: 7
- next: add each terrain's effect after its name in the legend, from config

# Site audit — 2026-10-16 (pass 63, cloud tick)

Pass 62's knockout log row shipped (3378e0c). No MED rows remain, so the MED bias applies to nothing. The /config citations row is the top LOW at 2.6; every remaining row scores under 3.0, and the loop keeps draining LOW critique rows while the expand gate is closed.

## Top 5 findings (scored)

### [x] [2.6] /config: "(open question N)" citations are plain text and name a list /decisions does not show (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6.5
- next: name open rows "rule reading N" and link them to /decisions; leave decided rows out
- issue: #117
- fixed: ed27a5c

### [ ] [2.4] / and /config: the level steps are worded three ways, and no page gives each enemy's experience (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: return levelText from ruleLineFor for experience fields; add per-enemy amounts to levelText

### [ ] [2.4] / : the "Also" line calls the tiles "proposed" and says rules questions "wait on you" (critique LOW, pass 18)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: change the link texts in `HomePage.tsx` to "the map tiles" and "the open rules questions"

### [ ] [2.4] /config: help texts name the baseline three ways and carry roadmap wording (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: one baseline pattern in `config.meta.json`; drop "(6.9)" and the "until ..." clauses

### [ ] [2.4] /play: the run summary lists "Buy 3 base upgrades", which default rules cannot reach (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: mark milestones the config cannot reach in the run summary and on /config

# Site audit — 2026-10-16 (pass 62, cloud tick)

Pass 61's GitHub link mark shipped (5fc7a03). No MED rows remain, so the MED bias applies to nothing. The knockout log row is now the top LOW at 2.7.

## Top 5 findings (scored)

### [x] [2.7] /play: the knockout log names only lost materials and prints "1 materials" (critique LOW, pass 18)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: name both losses with correct plurals in `describeEvent.ts`; pin in `knockoutLog.test.ts`
- issue: #116
- fixed: (this commit)

### [ ] [2.6] /config: "(open question N)" citations are plain text and name a list /decisions does not show (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6.5
- next: link the citations to /decisions, or show every row there

### [ ] [2.4] / and /config: the level steps are worded three ways, and no page gives each enemy's experience (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: return levelText from ruleLineFor for experience fields; add per-enemy amounts to levelText

### [ ] [2.4] / : the "Also" line calls the tiles "proposed" and says rules questions "wait on you" (critique LOW, pass 18)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: change the link texts in `HomePage.tsx` to "the map tiles" and "the open rules questions"

### [ ] [2.4] /config: help texts name the baseline three ways and carry roadmap wording (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: one baseline pattern in `config.meta.json`; drop "(6.9)" and the "until ..." clauses

# Site audit — 2026-10-16 (pass 61, cloud tick)

Pass 60's start panel fix shipped (a740b4e); no MED rows remain, so the MED bias applies to nothing. Two LOW rows tie at 2.7; the tie-break takes the older one, the home page's GitHub link from discovery 1.

## Top 5 findings (scored)

### [x] [2.7] /: the "written rules" link leaves the site with no sign (critique LOW, discovery 1)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: "(on GitHub)" after the link text; update `HomePage.test.tsx`
- issue: #115
- fixed: (this commit)

### [ ] [2.7] /play: the knockout log names only lost materials and prints "1 materials" (critique LOW, pass 18)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: name both losses with correct plurals in `describeEvent.ts`

### [ ] [2.6] /config: "(open question N)" citations are plain text and name a list /decisions does not show (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6.5
- next: link the citations to /decisions, or show every row there

### [ ] [2.4] / and /config: the level steps are worded three ways, and no page gives each enemy's experience (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: return levelText from ruleLineFor for experience fields; add per-enemy amounts to levelText

### [ ] [2.4] /config: help texts name the baseline three ways and carry roadmap wording (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: one name for the baseline across the /config help texts; drop roadmap wording

# Site audit — 2026-10-16 (pass 60, cloud tick)

Pass 59's / Engage wording fix shipped (9ed6514). The start panel row is the last MED in the queue, so the external-critique MED bias (x1.5) applies to it and it leads at 5.3. With it done no MED rows remain; the next tick's LOW leaders are the GitHub link mark and the knockout log plurals, both at 2.7.

## Top 5 findings (scored)

### [x] [5.3] /play: the start panel shows rule text from the default config, not the saved one (critique MED, pass 18)
- category: external-critique (comprehension)
- impact: 5
- ease: 7
- next: the Combat hint and knockout line read the saved config; the Players select lists the config's player range and starts at its fewest
- issue: #114
- fixed: (this commit)

### [ ] [2.7] /: the "written rules" link leaves the site with no sign (critique LOW, discovery 1)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: "(on GitHub)" after the link text; update `HomePage.test.tsx`

### [ ] [2.7] /play: the knockout log names only lost materials and prints "1 materials" (critique LOW, pass 18)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: name both losses with correct plurals in `describeEvent.ts`

### [ ] [2.6] /config: "(open question N)" citations are plain text and name a list /decisions does not show (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6.5
- next: link the citations to /decisions, or show every row there

### [ ] [2.4] / and /config: the level steps are worded three ways, and no page gives each enemy's experience (critique LOW, pass 18)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: return levelText from ruleLineFor for experience fields; add per-enemy amounts to levelText

# Site audit — 2026-10-16 (pass 59, cloud tick)

Pass 58's Roll again fix shipped, and critique pass 18 (9420b62) filed 2 MED rows, so the external-critique MED bias (x1.5) applies again. The / Engage wording row is a one-phrase change in the shared rule text (the card names come from the config's starter deck), so it leads at 8.1; the start panel row needs the saved config threaded through four helpers and the player range, so it follows.

## Top 5 findings (scored)

### [x] [8.1] /: the Combat step says "Play an Engage card"; Engage is an option on Move and Gather (critique MED, pass 18)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: combatText says "Play a card's Engage option (on Move and Gather)", the names read from the config's starter deck
- issue: #113
- fixed: (this commit)

### [ ] [5.3] /play: the start panel shows rule text from the default config, not the saved one (critique MED, pass 18)
- category: external-critique (comprehension)
- impact: 5
- ease: 7
- next: pass the `config` prop to combatText, siegeText and knockoutText; build the Players options from the config's player range

### [ ] [2.7] /: the "written rules" link leaves the site with no sign (critique LOW, discovery 1)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: "(on GitHub)" after the link text; update `HomePage.test.tsx`

### [ ] [2.7] /play: the knockout log names only lost materials and prints "1 materials" (critique LOW, pass 18)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: name both losses with correct plurals in `describeEvent.ts`

### [ ] [2.6] /config: "(open question N)" citations are plain text and name a list /decisions does not show (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6.5
- next: link the citations to /decisions, or show every row there

# Site audit — 2026-10-16 (pass 58, cloud tick)

Pass 57's /tiles casing fix shipped, and expand pass 12 (c80efff) found nothing new. No MED rows remain, so the bias does not apply. Re-scored the whole Pending queue, not only the pass 17 rows: the blind-round-4 Roll again row hits every engagement on /play (the main surface), and the fix is a disabled button with its reason plus a helper test, so it scores 3.2 and leads.

## Top 5 findings (scored)

### [x] [3.2] /play: Roll again stays on when every die is kept (critique LOW, blind round 4)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: disable Roll again when every die is kept and say so on the button ("Roll again: every die is kept")
- issue: #112
- fixed: (this commit)

### [ ] [2.7] /: the "written rules" link leaves the site with no sign (critique LOW, discovery 1)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: "(on GitHub)" after the link text; update `HomePage.test.tsx`

### [ ] [2.6] /config: "(open question N)" citations are plain text and name a list /decisions does not show (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6.5
- next: link the citations to /decisions, or show every row there

### [ ] [2.4] /config: help texts name the baseline three ways and carry roadmap wording (critique LOW)
- category: external-critique (voice)
- impact: 4
- ease: 6
- next: one word for the baseline; drop roadmap wording from help

### [ ] [2.4] /tiles: the legend says only which terrains are impassable, not what the others do (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6
- next: one line per terrain in the legend

# Site audit — 2026-10-15 (pass 57, cloud tick)

Pass 56's draft help fix shipped; no MED rows remain, so the bias does not apply. The two 2.6 rows tie; the /tiles casing row is the cheaper one (one shared helper, one CSS line, tests), so it leads.

## Top 5 findings (scored)

### [x] [2.6] /tiles: terrain names are lower case in the legend and capitalised in the hex lists (critique LOW, pass 17)
- category: external-critique (voice)
- impact: 3
- ease: 8.5
- next: legend and tile drawing labels through the capitalising helper the hex lists use; drop the CSS text-transform
- issue: #111
- fixed: (this commit)

### [ ] [2.6] /config: "(open question N)" citations are plain text and name a list /decisions does not show (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6.5
- next: link the citations to /decisions, or show every row there

### [ ] [2.4] /config: help texts name the baseline three ways and carry roadmap wording (critique LOW)
- category: external-critique (voice)
- impact: 4
- ease: 6
- next: one word for the baseline; drop roadmap wording from help

### [ ] [2.4] /tiles: the legend says only which terrains are impassable, not what the others do (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6
- next: one line per terrain in the legend

### [ ] [2.0] all pages: the main script is 650 kB, over the build's own 600 kB warning (critique LOW)
- category: external-critique (perf)
- impact: 4
- ease: 5
- next: split the 3D dice and /debug out of the main chunk

# Site audit — 2026-10-15 (pass 56, cloud tick)

Pass 55's /decisions row 17 fix shipped; no MED rows remain, so the bias does not apply. Re-scored the pass-17 draft help row: the fix is one help string in `config.meta.json` plus a test, the same cost as row 17 (ease 8), so it leads at 3.2.

## Top 5 findings (scored)

### [x] [3.2] /config: the draft help says "each round that this number divides" (critique LOW, pass 17)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "a draft happens every N rounds: at 2, in rounds 2, 4, and 6." in `config.meta.json`
- issue: #110
- fixed: (this commit)

### [ ] [2.6] /config: "(open question N)" citations are plain text and name a list /decisions does not show (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6.5
- next: link the citations to /decisions, or show every row there

### [ ] [2.6] /tiles: terrain names are lower case in the legend and capitalised in the hex lists (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8.5
- next: one casing for terrain names

### [ ] [2.4] /config: help texts name the baseline three ways and carry roadmap wording (critique LOW)
- category: external-critique (voice)
- impact: 4
- ease: 6
- next: one word for the baseline; drop roadmap wording from help

### [ ] [2.4] /tiles: the legend says only which terrains are impassable, not what the others do (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6
- next: one line per terrain in the legend

# Site audit — 2026-10-15 (pass 55, cloud tick)

Pass 54's /config rules note shipped; no MED rows remain, so the bias does not apply. Re-scored the pass-17 row 17 finding: the fix is one reading cell in `OPEN-QUESTIONS.md` plus a regenerated digest, the same cost as row 7 (ease 8), so it leads at 3.2.

## Top 5 findings (scored)

### [x] [3.2] /decisions: row 17 says "steps of 3" and prints `eliteBonus: 5` (critique LOW, pass 17)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: "each step grows by 3 (3, 9, 18, 30)"; "now the default"; "5 extra experience for an elite"
- issue: #109
- fixed: (this commit)

### [ ] [2.8] /config: the draft help says "each round that this number divides" (critique LOW, pass 17)
- category: external-critique (voice)
- impact: 4
- ease: 7
- next: "a draft happens every N rounds (2: rounds 2, 4, 6)" in `config.meta.json`

### [ ] [2.6] /config: "(open question N)" citations are plain text and name a list /decisions does not show (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6.5
- next: link the citations to /decisions, or show every row there

### [ ] [2.6] /tiles: terrain names are lower case in the legend and capitalised in the hex lists (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8.5
- next: one casing for terrain names

### [ ] [2.4] /config: help texts name the baseline three ways and carry roadmap wording (critique LOW)
- category: external-critique (voice)
- impact: 4
- ease: 6
- next: one word for the baseline; drop roadmap wording from help

# Site audit — 2026-10-15 (pass 54, cloud tick)

Pass 53's two rows shipped; no MED rows remain, so the bias does not apply. The pass-13 /config rules note is the top LOW row at 3.0.

## Top 5 findings (scored)

### [x] [3.0] /config: the rules note prints "Rules engagements." and "Rules core loop (open question 55)." (critique LOW, pass 13)
- category: external-critique (voice)
- impact: 4
- ease: 7.5
- next: `configRuleNote` drops design-document tags; a field with no section reads "Not in the written rules"
- issue: #108
- fixed: (this commit)

### [ ] [2.8] /decisions: row 17 says "steps of 3" and prints `eliteBonus: 5` (critique LOW, pass 17)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: "each step grows by 3 (3, 9, 18, 30)"; "5 extra experience for an elite"

### [ ] [2.8] /config: the draft help says "each round that this number divides" (critique LOW, pass 17)
- category: external-critique (voice)
- impact: 4
- ease: 7
- next: "a draft happens every N rounds (2: rounds 2, 4, 6)" in `config.meta.json`

### [ ] [2.6] /config: "(open question N)" citations are plain text and name a list /decisions does not show (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 6.5
- next: link the citations to /decisions, or show every row there

### [ ] [2.6] /tiles: terrain names are lower case in the legend and capitalised in the hex lists (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8.5
- next: one casing for terrain names

# Site audit — 2026-10-15 (pass 53, cloud tick)

Pass 52's Levels row shipped; no MED rows remain, so the bias does not apply. Two LOW rows tie at 3.2; the pass-16 Training line shipped first, then the pass-17 row 7 siege reading.

## Top 5 findings (scored)

### [x] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds
- issue: #106
- fixed: (this commit)

### [x] [3.2] /decisions: decided row 7 still states the v1 siege reading before the Spec v2 one (critique LOW, pass 17)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: drop the "Designer intends ... elite 6 dice." sentences from row 7
- issue: #107
- fixed: (this commit)

### [ ] [3.0] /config: the rules note prints "Rules engagements." and "Rules core loop (open question 55)." (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 7.5
- next: read the rule ids into plain words, or drop them from the note

### [ ] [2.8] /decisions: row 17 says "steps of 3" and prints `eliteBonus: 5` (critique LOW, pass 17)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: "each step grows by 3 (3, 9, 18, 30)"; "5 extra experience for an elite"

### [ ] [2.8] /config: the draft help says "each round that this number divides" (critique LOW, pass 17)
- category: external-critique (voice)
- impact: 4
- ease: 7
- next: "a draft happens every N rounds (2: rounds 2, 4, 6)" in `config.meta.json`

# Site audit — 2026-10-15 (pass 52, cloud tick)

Pass 51's MED row shipped; no MED rows remain, so the bias does not apply. Three LOW rows tie at 3.2; the two pass-16 rows are older, and the Levels line is the cheaper of them.

## Top 5 findings (scored)

### [x] [3.2] /: the Levels line says "3 more than the step before" with no step defined (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: give the first thresholds from config in `ruleText`
- issue: #105
- fixed: (this commit)

### [ ] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds

### [ ] [3.2] /decisions: decided row 7 still states the v1 siege reading before the Spec v2 one (critique LOW, pass 17)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: drop the "Designer intends ... elite 6 dice." sentences from row 7

### [ ] [3.0] /config: the rules note prints "Rules engagements." and "Rules core loop (open question 55)." (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 7.5
- next: read the rule ids into plain words, or drop them from the note

### [ ] [2.8] /decisions: row 17 says "steps of 3" and prints `eliteBonus: 5` (critique LOW, pass 17)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: "each step grows by 3 (3, 9, 18, 30)"; "5 extra experience for an elite"

# Site audit — 2026-10-15 (pass 51, cloud tick)

Critique pass 17 filed one MED row; the oversight bias (external-critique MED, x1.5) lifts it to the top.

## Top 5 findings (scored)

### [x] [6.3] /decisions: rule reading 4 gives three tile counts and calls itself "Superseded" while still pending (critique MED, pass 17)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: one count from the content (8 tiles can be revealed), drop the "Superseded" sentence, regenerate `docs/DECISIONS.md`
- issue: #104
- fixed: (this commit)

### [ ] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds

### [ ] [3.2] /: the Levels line says "3 more than the step before" with no step defined (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: give the first thresholds from config in `ruleText`

### [ ] [3.2] /decisions: decided row 7 still states the v1 siege reading before the Spec v2 one (critique LOW, pass 17)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: drop the "Designer intends ... elite 6 dice." sentences from row 7

### [ ] [3.0] /config: the rules note prints "Rules engagements." and "Rules core loop (open question 55)." (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 7.5
- next: read the rule ids into plain words, or drop them from the note

# Site audit — 2026-10-15 (pass 50, cloud tick)

Pass 49's top row shipped; no MED rows remain, so the bias does not apply. Four LOW rows tie at 3.2; the oldest (pass 9) wins the tie-break: the /config save message.

## Top 5 findings (scored)

### [x] [3.2] /config: the save message names a URL path, not the page (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Saved. New runs on the Play page use this config."
- issue: #103
- fixed: (this commit)

### [ ] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds

### [ ] [3.2] /: the Levels line says "3 more than the step before" with no step defined (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: give the first thresholds from config in `ruleText`

### [ ] [3.0] /config: the rules note prints "Rules engagements." and "Rules core loop (open question 55)." (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 7.5
- next: read the rule ids into plain words, or drop them from the note

### [ ] [2.8] /decisions: the "Try this on /play" button names a URL path, not the page (iterate audit)
- category: voice
- impact: 4
- ease: 7
- next: "Try this on the Play page"; update the unit and e2e tests that pin the label

# Site audit — 2026-10-14 (pass 49, cloud tick)

Pass 48's top row shipped; no MED rows remain, so the bias does not apply. Four LOW rows tie at 3.2; the Combat-step row is the cheapest of the pass 16 ties and fixes the line a new player reads first on /, on the /play start panel, and in the playtest kit.

## Top 5 findings (scored)

### [x] [3.2] /: the Combat step says "Play Engage" and "each enemy record gives its dice" (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Play an Engage card"; name grunt and elite dice from the enemy content
- issue: #102
- fixed: (this commit)

### [ ] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds

### [ ] [3.2] /: the Levels line says "3 more than the step before" with no step defined (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: give the first thresholds from config in `ruleText`

### [ ] [3.2] /config: the save message names a URL path, not the page (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Saved. New runs on the Play page use this config."

### [ ] [3.0] /config: the rules note prints "Rules engagements." and "Rules core loop (open question 55)." (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 7.5
- next: read the rule ids into plain words, or drop them from the note

# Site audit — 2026-10-14 (pass 48, cloud tick)

Pass 47's top row shipped; no MED rows remain, so the bias does not apply. Re-scoring the older LOW rows, the pass 8 home-page row is still live and the cheapest navigation fix in the queue (impact 4, ease 9); it outranks the 3.2 ties.

## Top 5 findings (scored)

### [x] [3.6] /: the home page does not link the Decisions page (critique LOW, pass 8)
- category: external-critique (navigation)
- impact: 4
- ease: 9
- next: add "the rules questions that wait on you" linked to /decisions to the "Also:" line
- issue: #101
- fixed: (this commit)

### [ ] [3.2] /: the Combat step says "Play Engage" and "each enemy record gives its dice" (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Play an Engage card"; name grunt and elite dice from the enemy content

### [ ] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds

### [ ] [3.2] /: the Levels line says "3 more than the step before" with no step defined (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: give the first thresholds from config in `ruleText`

### [ ] [3.2] /config: the save message names a URL path, not the page (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Saved. New runs on the Play page use this config."

# Site audit — 2026-10-14 (pass 47, cloud tick)

Pass 46's top row shipped; no MED rows remain, so the bias does not apply. Four LOW rows tie at 3.2; the oldest (pass 14) wins the tie-break: the /play phase bar.

## Top 5 findings (scored)

### [x] [3.2] /play: the phase bar arrow is read aloud and the enemy cap is unexplained (critique LOW, pass 14)
- category: external-critique (a11y)
- impact: 4
- ease: 8
- next: hide the arrow from screen readers; say the 20 is the miniature limit
- issue: #100
- fixed: (this commit)

### [ ] [3.2] /: the Combat step says "Play Engage" and "each enemy record gives its dice" (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Play an Engage card"; name grunt and elite dice from the enemy content

### [ ] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds

### [ ] [3.2] /: the Levels line says "3 more than the step before" with no step defined (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: give the first thresholds from config in `ruleText`

### [ ] [3.2] /config: the rules note prints "Rules engagements." for fields with no written-rules section (critique LOW, pass 13)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: print "Not in the written rules (open question N)" or nothing

# Site audit — 2026-10-14 (pass 46, cloud tick)

Pass 45's top row shipped; no MED rows remain, so the bias does not apply. Four LOW rows tie at 3.2; the oldest (pass 14) wins the tie-break: the /tiles intro.

## Top 5 findings (scored)

### [x] [3.2] /tiles: "Proposed layouts for review" does not say if /play uses them (critique LOW, pass 14)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: say on /tiles that /play builds its map from these tiles; match the headings' capitals
- issue: #99
- fixed: (this commit)

### [ ] [3.2] /play: the phase bar arrow is read aloud and the enemy cap is unexplained (critique LOW, pass 14)
- category: external-critique (a11y)
- impact: 4
- ease: 8
- next: hide the arrow from screen readers; say the 20 is the miniature limit

### [ ] [3.2] /: the Combat step says "Play Engage" and "each enemy record gives its dice" (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Play an Engage card"; name grunt and elite dice from the enemy content

### [ ] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds

### [ ] [3.2] /: the Levels line says "3 more than the step before" with no step defined (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: give the first thresholds from config in `ruleText`

# Site audit — 2026-10-14 (pass 45, cloud tick)

Pass 44's top row shipped; no MED rows remain, so the bias does not apply. Four LOW rows tie at 3.2; the oldest (pass 14) wins the tie-break: the /play start panel Combat hint.

## Top 5 findings (scored)

### [x] [3.2] /play: the start panel Combat hint repeats its label (critique LOW, pass 14)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: drop the "Combat:" prefix in `StartPanel.tsx`
- issue: #98
- fixed: (this commit)

### [ ] [3.2] /: the Combat step says "Play Engage" and "each enemy record gives its dice" (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Play an Engage card"; name grunt and elite dice from the enemy content

### [ ] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds

### [ ] [3.2] /: the Levels line says "3 more than the step before" with no step defined (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: give the first thresholds from config in `ruleText`

### [ ] [3.2] /tiles: "Proposed layouts for review" does not say if /play uses them (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: say on /tiles which layout /play uses

# Site audit — 2026-10-14 (pass 44, cloud tick)

Pass 43's top row shipped. The one MED row left leads under the MED bias: the /decisions setting lines in config keys and code values (pass 14).

## Top 5 findings (scored)

### [x] [4.5] /decisions: each "Setting:" line shows raw config keys and code values (critique MED, pass 14)
- category: external-critique (voice)
- impact: 6
- ease: 5
- next: lead with the plain label and value from `config.meta.json`
- issue: #97
- fixed: (this commit)

### [ ] [3.2] /play: the start panel Combat hint repeats its label (critique LOW, pass 14)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: drop the "Combat:" prefix in `StartPanel.tsx`

### [ ] [3.2] /: the Combat step says "Play Engage" and "each enemy record gives its dice" (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Play an Engage card"; name grunt and elite dice from the enemy content

### [ ] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds

### [ ] [3.2] /: the Levels line says "3 more than the step before" with no step defined (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: give the first thresholds from config in `ruleText`

# Site audit — 2026-10-14 (pass 43, cloud tick)

Pass 42's top row shipped. Two MED rows lead under the MED bias; the older one, the enemy target rule stated two ways (pass 13), goes first.

## Top 5 findings (scored)

### [x] [4.5] / and /config: the enemy target rule is stated two ways (critique MED, pass 13)
- category: external-critique (voice)
- impact: 5
- ease: 6
- next: drop the targeting clause from `spawnText`; show a short `targetText` on / and in the PROTOCOL teach list
- issue: #96
- fixed: (this commit)

### [ ] [4.5] /decisions: each "Setting:" line shows raw config keys and code values (critique MED, pass 14)
- category: external-critique (voice)
- impact: 6
- ease: 5
- next: lead with the plain label and value from `config.meta.json`

### [ ] [3.2] /play: the start panel Combat hint repeats its label (critique LOW, pass 14)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: drop the "Combat:" prefix in `StartPanel.tsx`

### [ ] [3.2] /: the Combat step says "Play Engage" and "each enemy record gives its dice" (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Play an Engage card"; name grunt and elite dice from the enemy content

### [ ] [3.2] /: the Training line omits the Build card and when the draft happens (critique LOW, pass 16)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: build `trainingText` like `shopText`; name the draft rounds

# Site audit — 2026-10-14 (pass 42, cloud tick)

Pass 41's top row shipped. Critique pass 16 filed a MED on /decisions: decided rows 7, 55, 65, 69 and 72 still give pre-Spec-v2 readings that contradict /. One fix also closes the pass 15 LOW on rows 74 and 75, so it scores highest under the MED bias.

## Top 5 findings (scored)

### [x] [5.4] /decisions: decided rows give pre-Spec-v2 readings that contradict / (critique MED, pass 16; closes pass 15 LOW rows 74/75)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: a `**Spec v2:**` note in each superseded Reading cell, split off by `splitReading` onto its own line; regenerate `docs/DECISIONS.md`
- issue: #95
- fixed: (this commit)

### [ ] [4.5] / and /config: the enemy target rule is stated two ways (critique MED, pass 13)
- category: external-critique (voice)
- impact: 5
- ease: 6
- next: drop the targeting clause from `spawnText`; show a short `targetOrderText` on /

### [ ] [4.5] /decisions: each "Setting:" line shows raw config keys and code values (critique MED, pass 14)
- category: external-critique (voice)
- impact: 6
- ease: 5
- next: lead with the plain label and value from `config.meta.json`

### [ ] [3.2] /play: the start panel Combat hint repeats its label (critique LOW, pass 14)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: drop the "Combat:" prefix in `StartPanel.tsx`

### [ ] [3.2] /: the Combat step says "Play Engage" and "each enemy record gives its dice" (critique LOW, pass 16)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Play an Engage card"; name grunt and elite dice from the enemy content

# Site audit — 2026-10-14 (pass 41, cloud tick)

Pass 40's top row shipped. Three MED rows tie at 4.5 under the MED bias; the oldest goes first: /decisions shows every visitor the repo's `.env` and token notes.

## Top 5 findings (scored)

### [x] [4.5] /decisions: the public page lists repo housekeeping (critique MED, discovery 1)
- category: external-critique (comprehension)
- impact: 5
- ease: 6
- next: `parseUserCalls` skips needs-user-call lines naming `.env`, a token, or the local checkout; regenerate `docs/DECISIONS.md`
- issue: #94
- fixed: (this commit)

### [ ] [4.5] / and /config: the enemy target rule is stated two ways (critique MED, pass 13)
- category: external-critique (voice)
- impact: 5
- ease: 6
- next: drop the targeting clause from `spawnText`; show a short `targetOrderText` on /

### [ ] [4.5] /decisions: each "Setting:" line shows raw config keys and code values (critique MED, pass 14)
- category: external-critique (voice)
- impact: 6
- ease: 5
- next: lead with the plain label and value from `config.meta.json`

### [ ] [3.6] /decisions: rows 74 and 75 describe options phase 41 removed (critique LOW, pass 15)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: mark both "Option removed in Spec v2"

### [ ] [3.2] /play: the start panel Combat hint repeats its label (critique LOW, pass 14)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: drop the "Combat:" prefix in `StartPanel.tsx`

# Site audit — 2026-10-13 (pass 40, cloud tick)

Pass 39's top row shipped. The siege row is next: / says the run ends when the base falls but never says how the base takes damage, and the start panel's "Enemies hit structures at the end of Combat" was typed by hand with no numbers.

## Top 5 findings (scored)

### [x] [5.4] /: the home page never says how the base takes damage under engagements (critique MED, pass 13)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: `siegeText(content)` in `ruleText`, from each enemy record's siege damage, used on /, the start panel and /config
- issue: #93
- fixed: (this commit)

### [ ] [4.5] /decisions: each "Setting:" line shows raw config keys and code values (critique MED, pass 14)
- category: external-critique (voice)
- impact: 6
- ease: 5
- next: lead with the plain label and value from `config.meta.json`

### [ ] [4.5] / and /config: the enemy target rule is stated two ways (critique MED, pass 13)
- category: external-critique (voice)
- impact: 5
- ease: 6
- next: drop the targeting clause from `spawnText`; show a short `targetOrderText` on /

### [ ] [4.5] /decisions: the public page lists repo housekeeping (critique MED)
- category: external-critique (comprehension)
- impact: 5
- ease: 6
- next: see the CRITIQUE.md row

### [ ] [3.6] /decisions: rows 74 and 75 describe options phase 41 removed (critique LOW, pass 15)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: mark both "Option removed in Spec v2"

# Site audit — 2026-10-13 (pass 39, cloud tick)

Pass 38's top row shipped. The pass 13 MED rows stay on top under the MED bias (x1.5). The enemy dice timing comes first: the banner and the modal now agree, but / and /config still told it two other ways, and "after your guard" read as if guard acted first.

## Top 5 findings (scored)

### [x] [5.4] /play, / and /config: four accounts of when the enemy dice hit in an engagement (critique MED, pass 13)
- category: external-critique (voice)
- impact: 6
- ease: 6
- next: one `enemyHitText(config)` in `ruleText`, read by `combatText` (/ and the start panel), the modal's assign line (and so the banner), and /config help for hit damage and defeated dice
- issue: #92
- fixed: (this commit)

### [ ] [5.4] /: the home page never says how the base takes damage under engagements (critique MED, pass 13)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: `siegeText(config)` in `ruleText`, used on /, the start panel and /config

### [ ] [4.5] /decisions: each "Setting:" line shows raw config keys and code values (critique MED, pass 14)
- category: external-critique (voice)
- impact: 6
- ease: 5
- next: lead with the plain label and value from `config.meta.json`

### [ ] [4.5] / and /config: the enemy target rule is stated two ways (critique MED, pass 13)
- category: external-critique (voice)
- impact: 5
- ease: 6
- next: drop the targeting clause from `spawnText`; show a short `targetOrderText` on /

### [ ] [3.6] /decisions: rows 74 and 75 describe options phase 41 removed (critique LOW, pass 15)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: mark both "Option removed in Spec v2"

# Site audit — 2026-10-13 (pass 38, cloud tick)

Pass 37's top row shipped. Re-scoring the whole critique queue with the MED bias (x1.5) lifts the pass 13 MED rows above the pass 37 list: the engagement banner tells the player to click the map while the modal in front of it picks targets with no map. A wrong instruction on the main play surface, and a cheap fix.

## Top 5 findings (scored)

### [x] [6.3] /play: during an engagement the banner says click the map; the modal says choose in the modal (critique MED, pass 13)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: the banner reads `engageInstruction`; drop the `ENGAGE` table
- issue: #91
- fixed: (this commit)

### [ ] [5.4] /play, / and /config: four accounts of when the enemy dice hit in an engagement (critique MED, pass 13)
- category: external-critique (voice)
- impact: 6
- ease: 6
- next: one `ruleText` phrase read by the modal, /, and /config help

### [ ] [5.4] /: the home page never says how the base takes damage under engagements (critique MED, pass 13)
- category: external-critique (comprehension)
- impact: 6
- ease: 6
- next: `siegeText(config)` in `ruleText`, used on /, the start panel and /config

### [ ] [4.5] /decisions: each "Setting:" line shows raw config keys and code values (critique MED, pass 14)
- category: external-critique (voice)
- impact: 6
- ease: 5
- next: lead with the plain label and value from `config.meta.json`

### [ ] [4.5] / and /config: the enemy target rule is stated two ways (critique MED, pass 13)
- category: external-critique (voice)
- impact: 5
- ease: 6
- next: drop the targeting clause from `spawnText`; show a short `targetOrderText` on /

# Site audit — 2026-10-13 (pass 37, cloud tick)

Pass 36's top row shipped. The home page growth line is next: it gave no when or how, and it said levels bring Skill drafts, which Spec v2 8.4 does not (a level gives a die; the Training Ground drafts).

## Top 5 findings (scored)

### [x] [6.3] /: "Level up, buy cards in the Shop, and draft Skills" gives no when or how (critique MED, pass 14)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: `levelText`, `shopText`, `trainingText` in `ruleText`, read by / under "How you grow"
- issue: #90
- fixed: (this commit)

### [ ] [4.5] /decisions: each "Setting:" line shows raw config keys and code values (critique MED, pass 14)
- category: external-critique (voice)
- impact: 6
- ease: 5
- next: lead with the plain label and value from `config.meta.json`

### [ ] [3.6] /decisions: rows 74 and 75 describe options phase 41 removed (critique LOW, pass 15)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: mark both "Option removed in Spec v2"

### [ ] [3.6] /play: the start panel Combat hint repeats its label (critique LOW, pass 14)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: drop the "Combat:" prefix on the hint

### [ ] [3.6] /play: the phase bar arrow is read aloud and the enemy cap is unexplained (critique LOW, pass 14)
- category: external-critique (a11y)
- impact: 4
- ease: 9
- next: `aria-hidden` on the arrow; say 20 is the miniature limit

# Site audit — 2026-10-13 (pass 36, cloud tick)

Pass 15's MED rows are shipped. The queue still holds pass 13 and 14 MED rows, which the MED bias (x1.5) lifts above the pass 15 LOW row. The cheapest is the /decisions Combat model line, which names only the Config page although /play picks the Combat model per run.

## Top 5 findings (scored)

### [x] [6.8] /decisions: the Combat model line names only the Config page (critique MED, pass 14)
- category: external-critique (comprehension)
- impact: 5
- ease: 9
- next: name the Play start panel (one run) and the Config page (every new run) in `combatModelLine`
- issue: #89
- fixed: (this commit)

### [x] [6.3] /: "Level up, buy cards in the Shop, and draft Skills" gives no when or how (critique MED, pass 14)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: one `ruleText` line each for the Shop and for levels, numbers from config

### [ ] [4.5] /decisions: each "Setting:" line shows raw config keys and code values (critique MED, pass 14)
- category: external-critique (voice)
- impact: 6
- ease: 5
- next: lead with the plain label and value from `config.meta.json`

### [ ] [3.6] /decisions: rows 74 and 75 describe options phase 41 removed (critique LOW, pass 15)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: mark both "Option removed in Spec v2"

### [ ] [3.6] /play: the start panel Combat hint repeats its label (critique LOW, pass 14)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: drop the "Combat:" prefix on the hint

# Site audit — 2026-10-13 (pass 35, cloud tick)

Critique pass 15 filed six rows after phase 41 moved the engine to Spec v2. The HIGH row leads: / and /play called Exchanges "the Combat in the written rules", while Spec v2 6.10 makes Engage the only Combat. The MED rows on the same drift (config.meta.json help, /decisions rows 17 and 60) score 7.2 with the MED bias and follow.

## Top 5 findings (scored)

### [x] [7.2] / and /play: Exchanges is called the Combat in the written rules (critique HIGH, pass 15)
- category: external-critique (comprehension)
- impact: 9
- ease: 8
- next: link the written rules from the Engagements text; Exchanges is "the older Combat kept for playtests"
- issue: #85
- fixed: f0ad808

### [x] [7.2] /config: two help texts call the Spec v1 option "the written rule" (critique MED, pass 15)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: swap the "written rule" marks in `config.meta.json` for 6.9 and 11.7
- issue: #86
- fixed: 7dfe010

### [x] [7.2] /config: "Rolls per exchange" names the old Combat and the wrong step (critique MED, pass 15)
- category: external-critique (voice)
- impact: 6
- ease: 8
- next: "Rolls per engagement", rule 7.8 step 3
- issue: #87
- fixed: 091c25e

### [x] [6.3] /decisions: rows 17 and 60 give Spec v1 numbers (critique MED, pass 15)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: update `OPEN-QUESTIONS.md` rows 17 and 60, regenerate `docs/DECISIONS.md`
- issue: #88
- fixed: (this commit)

### [ ] [3.6] /decisions: rows 74 and 75 describe options phase 41 removed (critique LOW, pass 15)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: mark both "Option removed in Spec v2"

# Site audit — 2026-10-10 (pass 34, cloud tick)

The queue is unchanged since pass 33 apart from its shipped top row. The draft pool row now leads. The line shows only while `draft.unpicked` is `"pool"` (the default); with `"supply"` unkept Skills leave, so the dialog says nothing.

## Top 5 findings (scored)

### [x] [3.0] /play: the Skill draft does not say unkept Skills go to the pool (critique LOW, pass 11)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: a muted line under the draft title
- issue: #70
- fixed: (this commit)

### [ ] [2.4] /play: a hex next to an enemy that costs too much is not offered, with no reason (session residue LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: when `combat.moveCostNextToEnemy` is above 1, say it in the Move banner

### [ ] [2.4] /play: Roll again stays on when every die is kept (blind round 4 LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: disable Roll again when no die is unkept

# Site audit — 2026-10-10 (pass 33, cloud tick)

The queue is unchanged since pass 32 apart from its shipped top row. The voice row from critique pass 11 now leads. Besides the three places the row names, two more /config help lines carried "designer, 2026-10-09" (defeated enemies' dice, Skill uses); they say "(default)" too. Rule tags and code comments keep their dates; only visitor copy changes.

## Top 5 findings (scored)

### [x] [3.2] /play and /config: copy says "the designer's playtest Combat", "designer 2026-10-09", and "Combat v3" (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Engagements: play Engage ..." in the hint; "(default)" in help notes; group "Engagement numbers"
- issue: #69
- fixed: (this commit)

### [ ] [3.0] /play: the Skill draft does not say unkept Skills go to the pool (critique LOW, pass 11)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: a muted line under the draft title

### [ ] [2.4] /play: a hex next to an enemy that costs too much is not offered, with no reason (session residue LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: when `combat.moveCostNextToEnemy` is above 1, say it in the Move banner

# Site audit — 2026-10-10 (pass 32, cloud tick)

The queue is unchanged since pass 31 apart from its shipped top row. The engagement log row now leads. The engine already tags an engagement's end with the Combat v3 rule and an exchange's with 7.8, so the log reads that tag; no engine event changes, so the golden replays keep their hashes.

## Top 5 findings (scored)

### [x] [3.6] /play: the engagement log ends with "The exchange ends." (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: print "The engagement ends." for an engagement
- issue: #68
- fixed: (this commit)

### [ ] [3.2] /play and /config: copy says "the designer's playtest Combat", "designer 2026-10-09", and "Combat v3" (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Engagements: play Engage ..." in the hint; "(default)" in help notes; group "Engagement numbers"

### [ ] [3.0] /play: the Skill draft does not say unkept Skills go to the pool (critique LOW, pass 11)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: a muted line under the draft title

### [ ] [2.4] /play: a hex next to an enemy that costs too much is not offered, with no reason (session residue LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: when `combat.moveCostNextToEnemy` is above 1, say it in the Move banner

# Site audit — 2026-10-10 (pass 31, cloud tick)

The queue is unchanged since pass 30 apart from its shipped top row. The two LOW voice rows from critique pass 11 tie at 3.6; the banner row is older in the file, so it goes first. The Skill board under the modal said "Finish engagement" too, so it now uses the modal's words.

## Top 5 findings (scored)

### [x] [3.6] /play: the engagement banner names a "Finish engagement" button that does not exist (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: "Repeat, or choose End engagement"
- issue: #67
- fixed: (this commit)

### [ ] [3.6] /play: the engagement log ends with "The exchange ends." (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: print "The engagement ends." for an engagement

### [ ] [3.2] /play and /config: copy says "the designer's playtest Combat", "designer 2026-10-09", and "Combat v3" (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Engagements: play Engage ..." in the hint; "(default)" in help notes; group "Engagement numbers"

### [ ] [3.0] /play: the Skill draft does not say unkept Skills go to the pool (critique LOW, pass 11)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: a muted line under the draft title

### [ ] [2.4] /play: a hex next to an enemy that costs too much is not offered, with no reason (session residue LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 8
- next: when `combat.moveCostNextToEnemy` is above 1, say it in the Move banner

# Site audit — 2026-10-10 (pass 30, cloud tick)

The queue is unchanged since pass 29 apart from its shipped top row. The last blind-round-4 MED row now leads: a Skill with more slots than the player has dice says how many it needs.

## Top 5 findings (scored)

### [x] [4.2] /play: a Skill needing more dice than the player has gives no hint (blind round 4 MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: mark a Skill whose slots outnumber the player's dice ("needs 2 dice")
- issue: #66
- fixed: (this commit)

### [ ] [3.6] /play: the engagement banner names a "Finish engagement" button that does not exist (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: "Repeat, or choose End engagement"

### [ ] [3.6] /play: the engagement log ends with "The exchange ends." (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: print "The engagement ends." for an engagement

### [ ] [3.2] /play and /config: copy says "the designer's playtest Combat", "designer 2026-10-09", and "Combat v3" (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Engagements: play Engage ..." in the hint; "(default)" in help notes; group "Engagement numbers"

### [ ] [3.0] /play: the Skill draft does not say unkept Skills go to the pool (critique LOW, pass 11)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: a muted line under the draft title

# Site audit — 2026-10-10 (pass 29, cloud tick)

The queue is unchanged since pass 28 apart from its shipped top row. The two blind-round-4 MED rows tie; the step-aside row is copy and one board caption, so it goes first. The board now says what comes next while the modal steps aside, which keeps the damage number on the board that phase 24 asked for.

## Top 5 findings (scored)

### [x] [4.2] /play: the result after a target pick can read as skipped (blind round 4 MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: a caption on the board during the step-aside: "Engagement over. The result comes next." or "Back to the engagement in a moment."
- issue: #65
- fixed: (this commit)

### [ ] [4.2] /play: a Skill needing more dice than the player has gives no hint (blind round 4 MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: mark a Skill whose slots outnumber the player's dice ("needs 2 dice")

### [ ] [3.6] /play: the engagement banner names a "Finish engagement" button that does not exist (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: "Repeat, or choose End engagement"

### [ ] [3.6] /play: the engagement log ends with "The exchange ends." (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: print "The engagement ends." for an engagement

### [ ] [3.2] /play and /config: copy says "the designer's playtest Combat", "designer 2026-10-09", and "Combat v3" (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 8
- next: "Engagements: play Engage ..." in the hint; "(default)" in help notes; group "Engagement numbers"

# Site audit — 2026-10-10 (pass 28, cloud tick)

The queue is unchanged since pass 27 apart from its shipped top row. The /decisions MED row now leads. Of its three rows, only 65 and 69 set exchange-only options (the engine reads them only in `finishExchange`); row 66's tile delay applies under both models, so it is not tagged.

## Top 5 findings (scored)

### [x] [4.9] /decisions: open rows 65, 66, 69 speak of exchanges with no note that engagements are the default (critique MED, pass 11)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: a `combatModel` field in the config metadata; the page and docs/DECISIONS.md tag rows whose proposed option is exchange-only, and say the default model
- issue: #64
- fixed: (this commit)

### [ ] [4.2] /play: the result after a target pick can read as skipped (blind round 4 MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: skip the step-aside when the pick ended the engagement, or say what comes next on the board

### [ ] [4.2] /play: a Skill needing more dice than the player has gives no hint (blind round 4 MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: mark a Skill whose slots outnumber the player's dice ("needs 2 dice")

### [ ] [3.6] /play: the engagement banner names a "Finish engagement" button that does not exist (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: "Repeat, or choose End engagement"

### [ ] [3.6] /play: the engagement log ends with "The exchange ends." (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: print "The engagement ends." for an engagement

# Site audit — 2026-10-10 (pass 27, cloud tick)

Critique pass 11 refilled the queue with 2 MED and 4 LOW rows. The two MED comprehension rows from pass 11 tie on impact; the unplayed-cards line is copy only and touches every Combat, so it wins.

## Top 5 findings (scored)

### [x] [5.4] /play: nothing says unplayed cards stay in hand or when Combat ends (critique MED, pass 11)
- category: external-critique (comprehension)
- impact: 6 (every engagement Combat; the default model)
- ease: 9
- next: one line in the start panel hint, the home Combat step, and the engagement result
- issue: #63
- fixed: (this commit)

### [ ] [4.9] /decisions: open rows 65, 66, 69 speak of exchanges with no note that engagements are the default (critique MED, pass 11)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: an "Exchanges only" tag on those rows and one intro line

### [ ] [4.2] /play: the result after a target pick can read as skipped (blind round 4 MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: skip the step-aside when the pick ended the engagement, or say what comes next on the board

### [ ] [4.2] /play: a Skill needing more dice than the player has gives no hint (blind round 4 MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: mark a Skill whose slots outnumber the player's dice ("needs 2 dice")

### [ ] [3.6] /play: the engagement banner names a "Finish engagement" button that does not exist (critique LOW, pass 11)
- category: external-critique (voice)
- impact: 4
- ease: 9
- next: "Repeat, or choose End engagement"

# Site audit — 2026-10-09 (pass 26, cloud tick)

Critique pass 10 and the user's jot of 2026-10-09 refilled the queue. The two MED a11y rows tie; the enemy-dice label is the one-line fix.

## Top 5 findings (scored)

### [x] [5.4] /play: screen readers hear enemy dice as "hit" or "special" with no damage (critique MED, pass 10)
- category: external-critique (a11y)
- impact: 6 (every engagement; the damage is the point of the die)
- ease: 9
- next: aria-label from `enemyFaceText(...).label`
- issue: #62
- fixed: (this commit)

### [ ] [5.4] /play: the engagement result is not announced to screen readers (critique MED, pass 10)
- category: external-critique (a11y)
- impact: 6
- ease: 9
- next: `role="status"` on the result headline

### [ ] [4.7] /play: no pre-selected die in the engagement modal (user jot MED, call recorded)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: drop the `firstFit` auto-pick; nothing is selected until the player taps dice (+0.5 user)

### [ ] [4.2] /config: Start run always starts an engagement run (critique MED, pass 10)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: name it on the button, or follow the saved Combat model

### [ ] [3.5] /play: a defeated enemy's die still hits, and nothing says so (user jot MED, call recorded)
- category: external-critique (comprehension)
- impact: 6
- ease: 5
- next: keep the rule and say so in the modal; add a default-off config toggle that cancels a defeated enemy's dice (+0.5 user)

# Site audit — 2026-10-09 (pass 25, cloud tick)

No finding scores 3.0 or more: no actionable iterate work, handed to `/expand` (pass 8, bold posture). Re-checked this pass: the 4 open critique pass 9 rows are still true in source (`ConfigPage.tsx:616`, `CreditsPage.tsx:60`, `index.html:6,16`, `App.tsx:13-21`).

## Top 5 findings (scored)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: waits on the "Player names for every map piece" candidate (re-evidenced in expand pass 8)

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3 (Decisions is already in the nav on every page)
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.7] all pages: one meta description and og:url for every route, no canonical (critique LOW, pass 9)
- category: seo
- impact: 3
- ease: 9
- next: covered by the "Static HTML for each page" candidate (re-evidenced in expand pass 8); a script-set canonical does not reach unfurlers that skip JavaScript

### [ ] [2.7] /config: the save message names "/play", not the Play page (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: "Saved. New runs on the Play page use this config."

### [ ] [2.4] all pages: design tools sit in the nav as equals of Play (critique LOW, pass 9)
- category: external-critique (navigation)
- impact: 3
- ease: 8
- next: a labelled "Design tools" group in the nav; filed as Considered in expand pass 8

# Site audit — 2026-10-09 (pass 24, cloud tick)

## Top 5 findings (scored)

### [x] [3.6] all pages: nav labels "Tiles" and "Debug" do not match the page headings (critique LOW, pass 9)
- category: external-critique (navigation)
- impact: 4 (the nav is on every page; two of its seven links land on a page with another name)
- ease: 9
- next: nav labels "Tile sheet" and "Engine console"; e2e checks each nav label is its page heading
- issue: #61
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: waits on the "Player names for every map piece" candidate

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.7] all pages: one meta description and og:url for every route, no canonical (critique LOW, pass 9)
- category: seo
- impact: 3
- ease: 9
- next: covered by the "Static HTML for each page" candidate, or set canonical and og:url in the route effect

### [ ] [2.7] /config: the save message names "/play", not the Play page (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: "Saved. New runs on the Play page use this config."

# Site audit — 2026-10-09 (pass 23, cloud tick)

## Top 5 findings (scored)

### [x] [4.8] all pages: rules sections are cited but the rules are never linked (critique MED, pass 9)
- category: external-critique (comprehension)
- impact: 6 (Home, /config and /debug all point at "the written rules" or rule numbers with no way to read them)
- ease: 8
- next: export `rulesUrl` from `decisions/Inline.tsx`; link "written rules" on Home, /config, /debug; unit test in HomePage.test.tsx
- issue: #60
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: waits on the "Player names for every map piece" candidate

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.7] all pages: one meta description and og:url for every route, no canonical (critique LOW, pass 9)
- category: seo
- impact: 3
- ease: 9
- next: covered by the "Static HTML for each page" candidate, or set canonical and og:url in the route effect

### [ ] [2.7] /config: the save message names "/play", not the Play page (critique LOW, pass 9)
- category: external-critique (voice)
- impact: 3
- ease: 9
- next: "Saved. New runs on the Play page use this config."

# Site audit — 2026-10-09 (pass 22, cloud tick)

No finding scores 3.0 or more: no actionable iterate work, handed to `/expand` (pass 7, bold posture). Checked this pass and clean: every internal link resolves to a route, every repository file named on /decisions exists, each route sets its own tab title, and the shell has a favicon, sitemap, robots.txt, and preview card.

## Top 5 findings (scored)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: waits on the "Player names for every map piece" candidate (re-evidenced in expand pass 7); the ids also reach map titles and the log, so a button-only fix would leave them mixed

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3 (Decisions is already in the nav on every page)
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.7] all pages: no canonical link in the served shell (critique pass 8 reader note, seo)
- category: seo
- impact: 3
- ease: 9
- next: covered by the "Static HTML for each page" candidate (re-evidenced in expand pass 7)

### [ ] [2.4] /: the Combat step is one long sentence chain (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: split into short sentences; Exchanges in its own sentence

### [ ] [2.1] /config: pick lists show ids next to names; presets show only ids (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 7
- next: covered by the "Player names for every map piece" candidate (its /config half)

# Site audit — 2026-10-09 (pass 21, cloud tick)

## Top 5 findings (scored)

### [x] [3.6] /play: the log says "you" for every co-op skirmish result and names a repaired defense by bare id (audit, voice)
- category: content-gaps (log voice)
- impact: 4 (every co-op skirmish reads "Skirmish won: you move into the hex." whoever fought; every defense repair reads "You repair d2", while every other defense line says "Tower d2")
- ease: 9
- next: skirmishEnded names the seat with verb agreement, repaired uses the defense label; unit test in exportRun.test.ts
- issue: #59
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: waits on the "Player names for every map piece" candidate; the ids also reach map titles and the log, so a button-only fix would leave them mixed

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.7] all pages: no canonical link in the served shell (critique pass 8 reader note, seo)
- category: seo
- impact: 3
- ease: 9
- next: covered by the "Static HTML for each page" candidate (expand pass 6)

### [ ] [2.4] /: the Combat step is one long sentence chain (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: split into short sentences; Exchanges in its own sentence

# Site audit — 2026-10-09 (pass 20, cloud tick)

## Top 5 findings (scored)

### [x] [3.6] all pages: no sitemap; /sitemap.xml serves the HTML shell (audit, seo)
- category: seo
- impact: 4 (crawlers find no sitemap and robots.txt names none; the /sitemap.xml request gets 200 text/html, the same shape as the pass 19 favicon finding)
- ease: 9
- next: apps/web/public/sitemap.xml lists the seven nav pages, robots.txt names it, and the smoke e2e checks the XML type and that the sitemap matches the nav
- issue: #58
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: waits on the "Player names for every map piece" candidate; the ids also reach map titles and the log, so a button-only fix would leave them mixed

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.7] all pages: no canonical link in the served shell (critique pass 8 reader note, seo)
- category: seo
- impact: 3
- ease: 9
- next: covered by the "Static HTML for each page" candidate (expand pass 6)

### [ ] [2.4] /: the Combat step is one long sentence chain (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: split into short sentences; Exchanges in its own sentence

# Site audit — 2026-10-09 (pass 19, cloud tick)

## Top 5 findings (scored)

### [x] [3.6] all pages: no favicon; /favicon.ico serves the HTML shell (audit, seo)
- category: seo
- impact: 4 (every tab, bookmark and history entry shows the blank default icon; the automatic /favicon.ico request gets 200 text/html)
- ease: 9
- next: a project-owned SVG favicon (a die on a hex, palette colours) linked from index.html; the smoke e2e checks the link and the served file
- issue: #57
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: waits on the "Player names for every map piece" candidate; the ids also reach map titles and the log, so a button-only fix would leave them mixed

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.7] all pages: no canonical link in the served shell (critique pass 8 reader note, seo)
- category: seo
- impact: 3
- ease: 9
- next: covered by the "Static HTML for each page" candidate (expand pass 6)

### [ ] [2.4] /: the Combat step is one long sentence chain (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: split into short sentences; Exchanges in its own sentence

# Site audit — 2026-10-09 (pass 18, cloud tick)

## Top 5 findings (scored)

### [x] [3.2] /tiles: one flat grid with no headings (critique LOW)
- category: external-critique (a11y)
- impact: 4 (rescored from 3: the tile names look like headings but are not marked up as headings, which fails WCAG 1.3.1 Info and Relationships, level A; same basis as the pass 15 skip-link rescore)
- ease: 8
- next: an H2 per tile kind, an H3 per tile name; unit and e2e tests check the outline
- issue: #56
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: waits on the "Player names for every map piece" candidate; the ids also reach map titles and the log, so a button-only fix would leave them mixed

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.7] all pages: no canonical link in the served shell (critique pass 8 reader note, seo)
- category: seo
- impact: 3
- ease: 9
- next: covered by the "Static HTML for each page" candidate (expand pass 6)

### [ ] [2.4] /: the Combat step is one long sentence chain (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: split into short sentences; Exchanges in its own sentence

# Site audit — 2026-10-09 (pass 17, cloud tick)

No finding scores 3.0 or more: no actionable iterate work, handed to `/expand` (pass 6, bold posture).

## Top 5 findings (scored)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: waits on the "Player names for every map piece" candidate (re-evidenced in expand pass 6); the ids also reach map titles and the log, so a button-only fix would leave them mixed

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.7] all pages: no canonical link in the served shell (critique pass 8 reader note, seo)
- category: seo
- impact: 3
- ease: 9
- next: covered by the "Static HTML for each page" candidate (expand pass 6), which gives each route its own canonical

### [ ] [2.4] /tiles: one flat grid with no headings (critique LOW)
- category: external-critique (a11y)
- impact: 3
- ease: 8
- next: an H2 per tile kind, an H3 per tile name

### [ ] [2.4] /: the Combat step is one long sentence chain (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: split into short sentences; Exchanges in its own sentence

# Site audit — 2026-10-08 (pass 16, cloud tick)

## Top 5 findings (scored)

### [x] [3.2] all pages: no Open Graph or Twitter card tags in the served shell (audit, seo)
- category: seo
- impact: 4 (every shared link, including links sent to playtesters; unfurlers read the static HTML and run no JavaScript)
- ease: 8
- next: og:type, og:site_name, og:title, og:description, og:url and twitter:card in index.html; the smoke e2e checks the served shell
- issue: #55
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: name enemies by kind and place in describeAction.ts (or the pending "Player names for every map piece" candidate)

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.4] /tiles: one flat grid with no headings (critique LOW)
- category: external-critique (a11y)
- impact: 3
- ease: 8
- next: an H2 per tile kind, an H3 per tile name

### [ ] [2.4] /: the Combat step is one long sentence chain (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: split into short sentences; Exchanges in its own sentence

# Site audit — 2026-10-08 (pass 15, cloud tick)

## Top 5 findings (scored)

### [x] [3.6] all pages: nav inside <main>, no skip link (critique LOW)
- category: external-critique (a11y)
- impact: 4 (rescored from 3: it fails WCAG 2.4.1 Bypass Blocks, level A, on every page)
- ease: 9
- next: nav moves into a header before main; "Skip to content" is the first Tab stop and focuses main
- issue: #54
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: name enemies by kind and place in describeAction.ts (or the pending "Player names for every map piece" candidate)

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.4] /tiles: one flat grid with no headings (critique LOW)
- category: external-critique (a11y)
- impact: 3
- ease: 8
- next: an H2 per tile kind, an H3 per tile name

### [ ] [2.4] /: the Combat step is one long sentence chain (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: split into short sentences; Exchanges in its own sentence

# Site audit — 2026-10-08 (pass 14, cloud tick)

## Top 5 findings (scored)

### [x] [4.2] /decisions: status lines use build-process words and point at hidden rows (critique MED)
- category: external-critique (voice)
- impact: 6
- ease: 7
- next: each status reads as a plain label (`statusLabel`, no dates or phase numbers); each "row N" links to the listed reading, or to `OPEN-QUESTIONS.md` when the row is settled and hidden
- issue: #53
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: name enemies by kind and place in describeAction.ts (or the pending "Player names for every map piece" candidate)

### [ ] [2.7] all pages: nav inside <main>, no skip link (critique LOW)
- category: external-critique (a11y)
- impact: 3
- ease: 9
- next: move nav into a header before main; add "Skip to content"

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

### [ ] [2.4] /tiles: one flat grid with no headings (critique LOW)
- category: external-critique (a11y)
- impact: 3
- ease: 8
- next: an H2 per tile kind, an H3 per tile name

# Site audit — 2026-10-08 (pass 13, cloud tick)

## Top 5 findings (scored)

### [x] [4.5] /decisions: names repository files it does not link (critique MED)
- category: external-critique (navigation)
- impact: 5
- ease: 9
- next: every full repository path in a `code` span links to its GitHub page; the lede says the designer confirms a reading
- issue: #52
- fixed: (this commit)

### [ ] [4.2] /decisions: status lines use build-process words and point at hidden rows (critique MED)
- category: external-critique (voice)
- impact: 6
- ease: 7
- next: map each status to a plain label with no phase numbers; drop or inline references to hidden rows

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: name enemies by kind and place in describeAction.ts (or the pending "Player names for every map piece" candidate)

### [ ] [2.7] all pages: nav inside <main>, no skip link (critique LOW)
- category: external-critique (a11y)
- impact: 3
- ease: 9
- next: move nav into a header before main; add "Skip to content"

### [ ] [2.7] /: home page does not link /decisions (critique LOW)
- category: external-critique (navigation)
- impact: 3
- ease: 9
- next: add the Decisions link to the "Also:" line

# Site audit — 2026-10-08 (pass 12, cloud tick)

## Top 5 findings (scored)

### [x] [3.0] /play: enemy dice faces use three different cases (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 10 (re-scored: copy in effectText.ts and DiceTray.tsx plus one unit test, no layout change)
- next: faces read "Hit 1", "Special 2", "Miss"; the aria label names the face; heading "Enemy dice (locked): they hit you after your Skills"
- issue: #51
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: name enemies by kind and place in describeAction.ts (or the pending "Player names for every map piece" candidate)

### [ ] [2.4] /config: pick lists show internal ids next to names (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: names only in options; presets as "Preset 1", "Preset 2" (also in the "Player names" candidate)

# Site audit — 2026-10-08 (pass 11, cloud tick)

## Top 5 findings (scored)

### [x] [3.0] any unknown path: "Page not found" served with HTTP 200, no noindex (critique LOW)
- category: external-critique (seo)
- impact: 3
- ease: 10 (re-scored: one robots meta tag from the notFound route, as the pass 9 noscript line)
- next: notFound route adds a robots noindex meta tag
- issue: #50
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: name enemies by kind and place in describeAction.ts (or the pending "Player names for every map piece" candidate)

### [ ] [2.4] /play: enemy dice faces use three different cases (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: one case for faces in effectText.ts; shorter DiceTray heading

### [ ] [2.4] /config: pick lists show internal ids next to names (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: names only in options; presets as "Preset 1", "Preset 2"

# Site audit — 2026-10-08 (pass 10, cloud tick)

## Top 5 findings (scored)

### [x] [3.6] /config: optional-limit toggles are always named "...: on" (critique LOW)
- category: external-critique (a11y)
- impact: 4 (re-scored: the name contradicts the checked state, so a screen reader announces the wrong setting)
- ease: 9
- next: name the checkbox "<label>: use a limit" in ConfigPage.tsx
- issue: #49
- fixed: (this commit)

### [ ] [2.8] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: name enemies by kind and place in describeAction.ts

### [ ] [2.7] any unknown path: "Page not found" served with HTTP 200, no noindex (critique LOW)
- category: external-critique (seo)
- impact: 3
- ease: 9
- next: notFound route adds a robots noindex meta tag

### [ ] [2.4] /play: enemy dice faces use three different cases (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: one case for faces in effectText.ts; shorter DiceTray heading

### [ ] [2.4] /config: pick lists show internal ids next to names (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: names only in options; presets as "Preset 1", "Preset 2"

# Site audit — 2026-10-08 (pass 9, cloud tick)

## Top 5 findings (scored)

### [x] [3.0] all pages: with JavaScript off the page is blank (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: one noscript line in apps/web/index.html
- issue: #48
- fixed: (this commit)

### [ ] [2.7] /config: optional-limit toggles are always named "...: on" (critique LOW)
- category: external-critique (a11y)
- impact: 3
- ease: 9
- next: name the checkbox "<label>: use a limit" in ConfigPage.tsx

### [ ] [2.7] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: name enemies by kind and place in describeAction.ts

### [ ] [2.4] /play: enemy dice faces use three different cases (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: one case for faces in effectText.ts; shorter DiceTray heading

### [ ] [2.4] /config: pick lists show internal ids next to names (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: names only in options; presets as "Preset 1", "Preset 2"

# Site audit — 2026-10-08 (pass 8, cloud tick)

## Top 5 findings (scored)

### [x] [3.2] /: "How a run goes" describes only Engagements Combat (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: one sentence in HomePage.tsx naming Exchanges
- issue: #47
- fixed: (this commit)

### [ ] [3.0] all pages: with JavaScript off the page is blank (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: one noscript line in apps/web/index.html

### [ ] [2.7] /config: optional-limit toggles are always named "...: on" (critique LOW)
- category: external-critique (a11y)
- impact: 3
- ease: 9
- next: name the checkbox "<label>: use a limit" in ConfigPage.tsx

### [ ] [2.7] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: name enemies by kind and place in describeAction.ts

### [ ] [2.4] /play: enemy dice faces use three different cases (critique LOW)
- category: external-critique (voice)
- impact: 3
- ease: 8
- next: one case for faces in effectText.ts; shorter DiceTray heading

# Site audit — 2026-10-08 (pass 7, cloud tick)

## Top 5 findings (scored)

### [x] [3.6] /play: run summary milestone labels are hard-coded (critique MED)
- category: external-critique (voice)
- impact: 6
- ease: 6
- next: build the labels from config.milestones; reuse them in the log
- issue: #46
- fixed: (this commit)

### [ ] [3.2] /: "How a run goes" describes only Engagements Combat (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: one sentence in HomePage.tsx naming Exchanges

### [ ] [3.0] all pages: with JavaScript off the page is blank (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: one noscript line in apps/web/index.html

### [ ] [2.7] /config: optional-limit toggles are always named "...: on" (critique LOW)
- category: external-critique (a11y)
- impact: 3
- ease: 9
- next: name the checkbox "<label>: use a limit" in ConfigPage.tsx

### [ ] [2.7] /play: enemy choice buttons name enemies by engine id (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 7
- next: name enemies by kind and place in describeAction.ts

# Site audit — 2026-10-07 (pass 6, from critique pass 7)

## Top 5 findings (scored)

### [x] [5.4] /play: the starter return buttons show card ids and no card text (critique MED)
- category: external-critique (voice)
- impact: 6
- ease: 9
- next: one button per starter kind with its card text, a why line, no ids (DecisionDialog.tsx, starterChoices.ts)
- issue: #44
- fixed: (this commit)

### [x] [4.0] /config: the Combat model setting uses internal labels and repeats itself (critique MED)
- category: external-critique (voice)
- impact: 5
- ease: 8
- next: reuse the start panel labels and hint lines in config.meta.json
- issue: #45
- fixed: (this commit)

### [ ] [3.6] /play: run summary milestone labels are hard-coded (critique MED)
- category: external-critique (voice)
- impact: 6
- ease: 6
- next: build the labels from config.milestones; reuse them in the log

### [ ] [3.2] /: "How a run goes" describes only Engagements Combat (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 8
- next: one sentence in HomePage.tsx naming Exchanges

### [ ] [3.0] all pages: with JavaScript off the page is blank (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: one noscript line in apps/web/index.html

# Site audit — 2026-10-07 (pass 5, cloud tick)

## Top 5 findings (scored)

### [x] [4.8] any unknown path: a mistyped URL shows the home page with no notice (critique MED)
- category: external-critique (navigation)
- impact: 6
- ease: 8
- next: a not-found route in matchRoute naming the path, links to Home and Play; public/robots.txt
- issue: #42
- fixed: (this commit)

### [x] [4.2] /play: the Tower-tie choice names the Tower by its internal id (critique MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 7
- next: name the Tower by its hex and terrain in nextStep.ts and describeAction.ts
- issue: #43
- fixed: (this commit)

### [ ] [3.6] /play: run summary milestone labels are hard-coded (critique MED)
- category: external-critique (voice)
- impact: 6
- ease: 6
- next: build the labels from config.milestones; reuse them in the log

### [ ] [3.0] all pages: with JavaScript off the page is blank (critique LOW)
- category: external-critique (comprehension)
- impact: 3
- ease: 10
- next: one noscript line in apps/web/index.html

### [ ] [2.7] /config: optional-limit toggles are always named "...: on" (critique LOW)
- category: external-critique (a11y)
- impact: 3
- ease: 9
- next: name the checkbox "<label>: use a limit" in ConfigPage.tsx

# Site audit — 2026-10-07 (pass 4, from critique pass 6)

## Top 5 findings (scored)

### [x] [8.1] /play: the Exchanges next-step banner describes controls that no longer exist (critique HIGH)
- category: external-critique (comprehension)
- impact: 9
- ease: 9
- next: reword EXCHANGE.roll and EXCHANGE.assign in nextStep.ts; a unit test pins both lines
- issue: #37
- fixed: f85de8f

### [x] [4.8] /play: when the selected dice fit no Skill, the board goes quiet with no reason (critique MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: a "fit no Skill" line above the Skill list in SkillBoard.tsx
- issue: #38
- fixed: e55ad36

### [x] [4.8] /play: enemy dice show "SPECIAL" with no damage (critique MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: "HIT 1" / "SPECIAL 2" from config in DiceTray.tsx
- issue: #39
- fixed: d8bfcfa

### [x] [4.2] /play: the start panel's Combat choice ignores the saved config (critique MED)
- category: external-critique (comprehension)
- impact: 7
- ease: 6
- next: seed the select from config.combat.model, add hints, drop the docs/ path
- issue: #41
- fixed: (this commit) — hints and plain option names shipped; the default choice is a user call (see below)

### [x] [4.2] / and /play: nothing says that exploring adds enemies (critique MED)
- category: external-critique (comprehension)
- impact: 7
- ease: 6
- next: one home step and the reveal button text
- issue: #40
- fixed: 2d3def3

# Site audit — 2026-10-06 (pass 3, from critique pass 5)

## Top 5 findings (scored)

### [x] [6.3] /config: inert rulings look live; miniature limit help is the v1 rule (critique HIGH)
- category: external-critique (comprehension)
- impact: 9
- ease: 7
- next: an `unused` mark in config.meta.json for every field the engine never reads, shown in the field help; an engine test checks the marks against the engine source
- issue: #33
- fixed: 7906caa

### [x] [4.9] /play: the start panel gives the v1 lose condition (critique MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 9
- next: one copy line in StartPanel.tsx
- issue: #34
- fixed: d37e59e

### [x] [4.5] /play: the Gather card does not say it needs an unspent gathering node (critique MED)
- category: external-critique (comprehension)
- impact: 6
- ease: 8
- next: Gather effect text in CardView
- issue: #35
- fixed: e1cf396

### [ ] [4.2] / and /play: nothing says that exploring adds enemies (critique MED)
- category: external-critique (comprehension)
- impact: 7
- ease: 6
- next: one home step and the reveal button text

### [ ] [3.6] /play: run summary milestone labels are hard-coded (critique MED)
- category: external-critique (voice)
- impact: 6
- ease: 6
- next: build the labels from config.milestones; reuse them in the log

# Site audit — 2026-10-03 (pass 2, from critique pass 3)

## Top 5 findings (scored)

### [x] [6.3] /play: Skills, draft options, and Shop offers never say what they do (critique HIGH)
- category: external-critique (comprehension)
- impact: 9
- ease: 7
- next: one effect-text function per effect kind (Skill, Prepare, Combat), shown under each Skill, in each draft option, and on each Shop offer
- issue: #23
- fixed: 4206ea0

### [x] [4.2] /play: log and labels use enemy ids, capitalise grunt and elite, and slip on grammar (critique MED)
- category: external-critique (voice)
- impact: 6
- ease: 7
- next: lowercase kinds and place names in describeEvent and describeAction, "an elite", "1 upgrade", "3 hexes"
- issue: #24
- fixed: 6828627

### [x] [3.6] /debug: the event log prints [object Object]; stray glyph letters in State (critique LOW)
- category: external-critique (comprehension)
- impact: 4
- ease: 9
- next: format {q,r} payloads in EventLog; aria-hidden on the map glyph text
- issue: #25
- fixed: 6546545

### [x] [3.0] /play: at 375px the controls for the current step sit far below the map (critique MED)
- category: external-critique (mobile)
- impact: 6
- ease: 5
- next: order the active panel under the round header at narrow widths; larger map labels
- issue: #26
- fixed: a46ca82

### [ ] [2.5] /config: raw schema errors, unsaved edits lost, Reset unconfirmed (critique MED)
- category: external-critique (a11y)
- impact: 5
- ease: 5
- next: covered by the /config candidate in PHASE_CANDIDATES.md (expand pass 2); wait for oversight

The /config labels row (critique MED, impact 6, ease 3, score 1.8) is
outside the top 5 and is the core of that candidate.

## Needs user call (from adoption, 2026-10-02)

- [needs-user-call] **Write the Event Calendar experiment (2026-10-11).** The designer's planned experiment for more consistent runs; it may replace the spawn cadence (Spec v2 ruling 14) and the gathering-node rule (ruling 9).
- [needs-user-call] **Replace `GH_TOKEN` and add `GH_REPO` to the main checkout's `.env` (2026-10-09).** GitHub rejects the current token (401 Bad credentials), and `GH_REPO` is missing (`GH_REPO=no-trbl-2-u/survival-dice-builder`). Until then `/triage` and the phase mirror cannot run; the phase 23 and 24 mirror issues were never opened (ship commits f4ebbce and 09780d9). Worktrees now read the main checkout's `.env` (a9a44fe), so one fix covers every worktree.
- [needs-user-call] **Try card drag on a real phone.** Open https://survival-dice-builder.pages.dev/play on a phone, start an engagement and drag a card up onto the felt; also swipe the hand sideways. The automated tests only emulate touch, so note anything odd.
- [needs-user-call] **Reset /config once (2026-10-09).** Saved configs are not updated: a config saved before 2026-10-09 can still set Combat to Exchanges and a move cost of 2 next to an enemy. Reset picks up engagements and a cost of 1. (The draft pool applies to old configs anyway.)
- [resolved 2026-10-09, phase 23: (c)] **/play start panel Combat default (critique pass 6, 2026-10-07).** The start panel always starts on Engagements (673198c, the designer's playtest choice), while `combat.model` defaults to "exchange" and /config's setting only reaches `?seed=` runs. Following the saved config would make Exchanges the panel default; keeping Engagements means /config's choice is ignored there. Decide which: (a) keep Engagements as the panel default, (b) follow `combat.model`, or (c) make "engage" the config default and follow it. The hints and plain option names shipped (issue #41).
- [needs-user-call] **Local `.env` keys.** Add `DEPLOY_PROVIDER=cloudflare-pages` and `CF_PAGES_PROJECT=survival-dice-builder` to `.env` (both are also defaulted in `scripts/deploy-check.mjs`, so this is optional). Optional: `NOTIFY_NTFY_TOPIC` for the pager before any unattended run.
- [needs-user-call] **Designer reviews (never blocking):** the tile layouts at /tiles, the bot batch results, the glance check and the playtest sessions. The game keeps being built around them. Every open reading and check is listed at /decisions.
- [needs-user-call] **Review the 9 tiles** at https://survival-dice-builder.pages.dev/tiles (2026-10-03). The Play page builds its map from them; a layout change goes in as a rule reading.
- [needs-user-call] **Bot batch results (2026-10-03).** 200 bot runs on the default rules: median end round 14 (band 8-14, top edge), middle half 10-17, no run before round 9 (first wave), 0 runs reached level 5. Inside the band, so nothing is filed against the rules; read the bot batch report when convenient.
- [needs-user-call] **Art direction glance check (2026-10-03).** Show the Play page to 2 people: can each name card orientation, enemy type and health at a glance? Record the answers in the art guide. Not blocking.
- [needs-user-call] [ops] **Source of truth sync.** `spec/README.md` says the canonical spec is the Claude design doc (tabs "Spec v1 — Rules", "Build brief", "Build plan"). The loop treats `spec/` in this repo as authoritative; re-export to `spec/` when the doc changes.
- [needs-user-call] **Visual polish feel check (2026-10-03).** On a mid-range laptop, open /play, turn on "3D dice" and play a few engagements. Check that the frame rate feels smooth (about 17 ms per frame in automated tests) and that the sounds are pleasant at their low volume. Recorded sounds (free Kenney packs) can replace them later if wanted. Not blocking.
- [needs-user-call] **Spec v2 design work (2026-10-04).** The core loop is settled and in the written rules. Still to design: the new tiles (row 57), knockout values (row 55), the elite structure-damage rule (row 7), per-card heal targets (row 12), the real Skills with upgraded tiers (rows 9, 46, 50), Build versus Repair levels (rows 30, 49), the milestone set (row 4), and later scenarios (row 58). The experience curve waits on the experiments report (row 17). Each is listed at /decisions.
- [needs-user-call] **Interim balance (2026-10-04).** Under that day's first rule set the 200-run bot batch ended at a median of round 5 (middle half 4-6), against round 14 before. 199 of 200 runs ended when the player fell: the bot walked onto new tiles, and their enemies appeared around it at the next Combat. The next rule set replaced the run end at 0 health with knockout and changed spawning and targeting. Not blocking.
- [needs-user-call] **Balance under core loop v2 (2026-10-04).** With no wave track, every node spawning at every Combat, structure-first targeting and knockout, the 200-run bot batch ends at a median of round 6 (middle half 6-8, range 5-12), against the 8-14 band. All 200 runs end when the base falls; median level 2; 57 runs buy 3 upgrades, 35 defeat an elite, 22 survive to round 10. The bot is weak (it builds few defenses and never defends the base on purpose), so this is a floor, not a verdict. **Experiments (2026-10-05):** the default batch is unchanged (median 6), Gather off a node for 1 (row 67) alone gives median 9, and the combined proposed set gives median 8 (middle half 8-9). Not blocking.
- [needs-user-call] **Structural v2 questions (2026-10-05).** Rule readings 63-70 record issues no card, Skill, elite or structure can fix: no clock (63), map-state difficulty (64), exchange count coupled to deck size (65), the explorer pinned by same-round spawns (66), the fixed material budget (67), co-op pressure (68), the Base tile as a safe firing position (69), and table upkeep (70). Each has a proposed reading as an option on /config (all off by default), measured by the bot: the experiments report recommends turning on 63, 65, 66 and 67, keeping 68 off and playtesting 64, 69 and 70. **The designer decides each row** (set the option on /config to try it, then mark the row decided). Not blocking.
- [needs-user-call] **Run the playtests (2026-10-03).** The kit is ready: a one-page script, a survey and a report template. Target: 5 solo runs and 3 co-op sessions; the script says how to file each run. The filled report feeds the scenarios decision (rules section 19). Only people can playtest.
