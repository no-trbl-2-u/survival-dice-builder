# Critique log

> Last pass: 2027-01-02 at commit 373f118
> Pass count: 98

> External-observer feedback for Survival Dice-Builder. Populated by
> `/critique`, drained by `/iterate`. See `skills/critique.md`
> for the contract.

## Pending

## Done

### [x] [LOW] /decisions — the 6 "Proposed:" labels do not match their /config option labels
- pass: 97 (commit e57aa54)
- viewport: desktop
- category: voice
- observation: The bold proposal labels are capitalised two ways, and two use other words than the /config option they name. A reader who moves between /decisions and /config sees two names for one proposal.
- evidence: /decisions: "Proposed: forced reveal", "Proposed: spawn ramp", "Proposed: new tiles wait one round", "Proposed: spawn range" against "Proposed: Gather off a node gives 1", "Proposed: Spawns scale with players". /config labels (`packages/content/data/proposals.json`): "Forced reveal", "Spawn ramp", "New tile waits", "Gather off a node", "Spawns scale with players", "Spawn range". Source: `OPEN-QUESTIONS.md` rows 63, 64, 66, 67, 68, 70 and `docs/DECISIONS.md:72-102`.
- suggested fix: Write each label as "Proposed: <the /config label exactly>" (for example "Proposed: Spawn ramp", "Proposed: New tile waits") and keep the detail in the next sentence; a DecisionsPage test can check each label against proposals.json.
- source: web-fetch
- issue: #863
- shipped: pass 808

### [x] [LOW] /play — the New run panel puts about 150 words of rules before the Players field
- pass: 96 (commit 4c458cb)
- viewport: desktop
- category: comprehension
- observation: The panel opens with the goal, the round steps, all 8 milestones and the knockout rule. A first-time player reads terms they do not know yet before they reach the controls that start a run.
- evidence: `apps/web/src/play/StartPanel.tsx:95-98` `{goalText()} {roundText(config)} {milestoneText(config, defaultContent)} {knockoutText(config)}` comes before "New here? The home page explains..." and the Players / Seed / Combat form.
- suggested fix: Keep the goal sentence above the form and move the round, milestone and knockout text into a closed `<details>`, as the panel already does for "How Combat plays with this choice".
- source: web-fetch
- issue: #857
- shipped: pass 802

### [x] [LOW] /decisions — reading 56's "row 15" link leaves the site with no "(on GitHub)" marker
- pass: 96 (commit 4c458cb)
- viewport: desktop
- category: navigation
- observation: Other "row N" links on the page jump to rows on the page. "row 15" opens OPEN-QUESTIONS.md on GitHub, and nothing says so. The intro marks its GitHub links "(both on GitHub)".
- evidence: Reading 56 "...since a player comes first when targets tie (row 15)."; the link goes to `repoFileUrl('OPEN-QUESTIONS.md')` (`apps/web/src/decisions/DecisionsPage.test.tsx:259-260`), while "row 9" goes to `#q-9`.
- suggested fix: Drop the "(row 15)" citation, since the sentence already says the tie rule, or write "(row 15, on GitHub)".
- source: web-fetch
- issue: #855
- shipped: pass 801

### [x] [LOW] / — the knockout rule is at the end of the goal and milestone paragraph, with no label
- pass: 96 (commit 4c458cb)
- viewport: desktop
- category: comprehension
- observation: A reader who wants to know what happens at 0 health must read past the goal, 8 milestones and the 3 that cannot be reached. Nothing points to the knockout rule.
- evidence: `apps/web/src/home/HomePage.tsx:95-97` puts `goalText`, `milestoneText` and `knockoutText` in one `<p>`.
- suggested fix: Give the knockout rule its own paragraph or labelled item ("Knockout:"), apart from the goal and milestones.
- source: web-fetch
- issue: #854
- shipped: pass 799

### [x] [MED] / — "What you have" is one paragraph of about 200 words and uses Prepare and Combat before they are explained
- pass: 96 (commit 4c458cb)
- viewport: desktop
- category: comprehension
- observation: The block gives start health, the action die, all 6 die faces, guard, the deck, the draw rule and what each card half does in Prepare and Combat, all in one paragraph. It names Prepare and Combat before "How a run goes" says what they are.
- evidence: `apps/web/src/home/HomePage.tsx:50` renders `startText` as a single `<p>`, from "You start on a free base hex of your choice, with 15 health, 1 action die and 4 Skills..." to "...Rest heals you 2 health or rerolls all your dice."
- suggested fix: Split "What you have" into a short list (health, dice and faces, Skills, deck), and move the per-card Prepare and Combat actions below the round steps that define those phases.
- source: web-fetch
- issue: #853
- shipped: pass 798

### [x] [LOW] /play — the board and the engagement modal use different phone breakpoints
- pass: 95 (commit 84e6006)
- viewport: mobile
- category: mobile
- observation: The board grid goes to one column at 720px, but the engagement modal switches to its full-screen phone layout at 760px. From 721px to 760px (small tablets, split-screen windows) the board keeps two columns while the modal uses the phone layout.
- evidence: `apps/web/src/play/Play.module.css:12` `@media (max-width: 720px)`; `:1557`, `:1629`, `:1931`, `:2117` `@media (max-width: 760px)`.
- suggested fix: Use one breakpoint for the /play layout and the modal (for example 760px for both), held in one place.
- source: web-fetch
- issue: #846
- shipped: pass 792

### [x] [LOW] /debug — the Seed field has no hint and two names
- pass: 95 (commit 84e6006)
- viewport: desktop
- category: comprehension
- observation: On /play the Seed field says what a seed does. On /debug the same field is a bare "Seed" box next to New run. The input is also named twice: by its wrapping label and by an aria-label with the same word.
- evidence: `apps/web/src/debug/DebugPage.tsx:149-158` `<label>Seed <input ... aria-label="Seed" aria-describedby={seedValue === null ? 'debug-seed-error' : undefined}>`. Compare `apps/web/src/play/StartPanel.tsx` "The same seed and the same choices give the same game."
- suggested fix: Remove the extra aria-label. Show the /play seed hint (read from content) under the /debug form and point aria-describedby at it.
- source: web-fetch
- issue: #845
- shipped: pass 791

### [x] [LOW] /play — the run footer mixes run actions and settings in one unnamed group
- pass: 95 (commit 84e6006)
- viewport: desktop
- category: a11y
- observation: The footer holds the run summary, Save run file, New run and the Sound, 3D dice and Allow undo checkboxes in one div with no lead-in. A screen reader user on "Sound" is not told it is a setting.
- evidence: `apps/web/src/play/PlayPage.tsx:322-353` `<div className={styles.footer}>` with three `<label><input type="checkbox"/> ...</label>` and no fieldset, role=group or heading.
- suggested fix: Wrap the three checkboxes in a fieldset with a visible legend ("Settings", from content), apart from the run buttons.
- source: web-fetch
- issue: #844
- shipped: pass 790

### [x] [MED] /play — five panels keep a fixed aria-label that does not match their visible heading
- pass: 95 (commit 84e6006)
- viewport: desktop
- category: a11y
- observation: The log region now takes its name from its heading. Five other /play panels still use a fixed aria-label. In the landmark list a solo player hears "Players" over a heading that says "You", "Hand" over "Your hand", "Skills" over "Your Skills", "Base" over the Base health heading and "Dice" over "Your dice — roll 1 of 3".
- evidence: `apps/web/src/play/PlayerPanel.tsx:33` aria-label="Players"; `Hand.tsx:29` aria-label="Hand"; `SkillBoard.tsx:45` aria-label="Skills"; `BasePanel.tsx:49` aria-label="Base"; `DiceTray.tsx:125` aria-label="Dice". Pattern that fixed the log: `PlayLog.tsx` aria-labelledby="play-log-heading".
- suggested fix: Give each panel's h2 an id and use aria-labelledby, as PlayLog does. Keep the `section[aria-label="Dice"]` selector in `EngagementModal.tsx:156` working (for example with a data attribute).
- source: web-fetch
- issue: #843
- shipped: pass 789

### [x] [LOW] /credits — Font and Software roles mix noun labels, a verb phrase and the typesetting term "display"
- pass: 94 (commit 3bf8248)
- viewport: desktop
- category: voice
- observation: The bracketed roles are written three ways: noun labels ("page interface"), a verb phrase ("checks rules data and saved configs"), and "display", a typesetting term a player may not read as "headings".
- evidence: `apps/web/src/credits/credits.ts:114` 'page interface', `:121` '3D dice', `:128` 'checks rules data and saved configs'; `ASSETS.md:72` "| Alfa Slab One | display |".
- suggested fix: Use one noun form for every role: "Alfa Slab One (headings)", "Bitter (body text and numbers)", "Zod (rules data and saved config checks)".
- source: web-fetch
- issue: #839
- shipped: pass 785

### [x] [LOW] /tiles — the Base tile caption still says "All 7 hexes" twice in a row
- pass: 94 (commit 3bf8248)
- viewport: desktop
- category: a11y
- observation: The pass-91 fix (Done row "the Base tile says all 7 hexes are the base, then lists the same line 7 times") put the list in one row, but the summary line above it stayed. Broken Village now reads two lines that start the same way and say the same thing.
- evidence: `apps/web/src/tiles/TileSheet.tsx:64` "All ${tile.hexes.length} hexes are the base", then `:140-141` "All {tile.hexes.length} hexes:" + sharedHexLabel -> "All 7 hexes: Plains, base".
- suggested fix: When `sharedHexLabel` is not null, leave out the `tileSummary` line and keep only "All 7 hexes: Plains, base".
- source: web-fetch
- issue: #838
- shipped: pass 784

### [x] [LOW] /config — the Map tiles help names the Tile sheet without a link and joins two statements with a semicolon
- pass: 94 (commit 3bf8248)
- viewport: desktop
- category: navigation
- observation: The Map tiles section help says the tiles are "the ones on the Tile sheet", but the name is plain text. Other pages link the pages they name.
- evidence: `packages/content/data/config.meta.json:389` "The tiles and their counts are the ones on the Tile sheet; they are fixed in this build and have no field here." Rendered as plain text at `apps/web/src/config/ConfigPage.tsx:290-293`.
- suggested fix: Write "The tiles and their counts are on the Tile sheet. They are fixed in this build and have no field here." and link "Tile sheet" to /tiles.
- source: web-fetch
- note: the semicolon half shipped with the MED row above (pass 780). The link half is left.
- issue: #837
- shipped: pass 783

### [x] [LOW] /config — Fewest and Most players both end with the fragment "With these values: For 1 to 4 players."
- pass: 94 (commit 3bf8248)
- viewport: desktop
- category: voice
- observation: Both Players fields show the same summary line. It has no verb, and under Most players it repeats the help just before it, which already says the written rules are for 1 to 4. Not covered by the pass-fixed Experience/Knockout/Base/Spawn rows.
- evidence: `packages/content/src/ruleText.ts:1788` `if (group === 'players') return \`For ${playersText(config)}.\``.
- suggested fix: Write a full sentence ("A new run has 1 to 4 players.") and show it on one field only, as done for the Experience and Knockout fields.
- source: web-fetch
- issue: #836
- shipped: pass 782 (one full sentence on Fewest players only, Most players shows none)

### [x] [LOW] /config — the Survive to rounds help asks for commas, but its summary line lists the milestones with semicolons
- pass: 94 (commit 3bf8248)
- viewport: desktop
- category: comprehension
- observation: The help tells the reader to separate round numbers with commas. The "With these values" line right after it joins the milestones with semicolons, so a first-time reader may think semicolons are the separator to type.
- evidence: `packages/content/data/config.meta.json:402-403` "Round numbers that each give a milestone, separated by commas."; `packages/content/src/ruleText.ts:1802` `labels.join('; ')` renders "Survive to round 5; Survive to round 10; Survive to round 15."
- suggested fix: Join the labels with the site's list helper ("Survive to round 5, Survive to round 10 and Survive to round 15.").
- source: web-fetch
- issue: #835
- shipped: pass 781 (milestones joined with the list helper, test bans a semicolon)

### [x] [MED] /config — six help texts still join two statements with a semicolon
- pass: 94 (commit 3bf8248)
- viewport: desktop
- category: voice
- observation: Earlier passes split the semicolons in the shared rule lines and in the Skills draft, base-upgrade and Build levels lines. Six /config help texts still join two statements with "; ". The threat-dice help has three of them and runs to about 130 words, and a screen reader reads all of it each time the select gets focus.
- evidence: `packages/content/data/config.meta.json:192` "An Event Calendar replaces only \"Spawn ramp every\"; \"New tile waits\", ... still apply."; `:197` "Not used while an Event Calendar is on; the calendar's own settings set how spawns grow."; `:210` "(1 for 1-2 players, 2 for 3-4, 3 for 5-6); ..."; `:225` "... Feast and Blood Moon; each lap adds 1 ...; each new rung gives a Respite."; `:280` "... at each elite spawn node; with no Raid, no spawn node or elite spawn node spawns)"; `:553` "Only breaks ties between equally near targets, top to bottom; see Player pull distance."
- suggested fix: Split each "; " into two sentences. Extend the existing no-semicolon test to every `config.meta.json` help string.
- source: web-fetch
- issue: #834
- shipped: pass 780 (all seven help texts split, test over every help string)

### [x] [LOW] /decisions — reading 56 joins a statement and a question with a semicolon
- pass: 93 (commit cf99b10)
- viewport: desktop
- category: voice
- observation: Past passes removed this pattern elsewhere; this heading keeps it.
- evidence: "56. Enemies prefer a Barricade, a Tower or the base; how much nearer must a player be to draw an enemy instead?" (`OPEN-QUESTIONS.md:71`).
- suggested fix: Split into two sentences: "Enemies prefer a Barricade, a Tower or the base. How much nearer must a player be to draw an enemy instead?"
- source: web-fetch
- issue: #830
- shipped: this commit (audit pass 776)

### [x] [LOW] /decisions — reading 78 opens with "Spec v2 levels the Build card"
- pass: 93 (commit cf99b10)
- viewport: desktop
- category: voice
- observation: "Spec v2" is an internal document name; the rest of the site says "the written rules". "levels" is used as a verb.
- evidence: "78. Spec v2 levels the Build card, and every Build card is Build I ..." (`OPEN-QUESTIONS.md:93`).
- suggested fix: "In the written rules each Build card has a level, and every Build card is Build I ..." Regenerate docs/DECISIONS.md.
- source: web-fetch
- issue: #829
- shipped: this commit (audit pass 775)

### [x] [LOW] /decisions — reading 9's heading "Skill capacity." asks nothing
- pass: 93 (commit cf99b10)
- viewport: desktop
- category: comprehension
- observation: Every other reading heading states the question or the problem; reading 9 is a two-word fragment.
- evidence: "9. Skill capacity. (rule 2.1)" (`OPEN-QUESTIONS.md:24`).
- suggested fix: "How many Skills can a player hold?" Regenerate docs/DECISIONS.md.
- source: web-fetch
- issue: #828
- shipped: this commit (audit pass 774)

### [x] [LOW] /decisions — the real-phone check prints the full /play URL and says "the felt"
- pass: 93 (commit cf99b10)
- viewport: desktop
- category: navigation
- observation: The check prints the site URL as plain text instead of linking the Play page, and "the felt" is not defined on any page.
- evidence: "Open https://survival-dice-builder.pages.dev/play on a phone, start an engagement and drag a card up onto the felt; also swipe the hand sideways." (`plan/AUDIT.md:17159`).
- suggested fix: "Open the Play page on a phone, start an engagement and drag a card up onto the dice area. Then swipe the hand sideways." with "Play page" linked to /play.
- source: web-fetch
- issue: #827
- shipped: this commit (audit pass 773)

### [x] [LOW] /decisions — the Reset check's aside uses "draft pool" and misnames the button
- pass: 93 (commit cf99b10)
- viewport: desktop
- category: comprehension
- observation: The bracketed aside does not say what "applies anyway" means, and "Reset" is not the button's name ("Reset to the standard rules").
- evidence: "Reset picks up engagements and a cost of 1. (The draft pool applies to old configs anyway.)" (`plan/AUDIT.md:17160`).
- suggested fix: "Choose Reset to the standard rules to get engagements and a move cost of 1. Old configs already send unkept Skills to the draft pool."
- source: web-fetch
- issue: #826
- shipped: 0268964 (audit pass 772)

### [x] [MED] /decisions — the Bot batch check says "band", "top edge", "middle half" and "first wave"
- pass: 93 (commit cf99b10)
- viewport: desktop
- category: voice
- observation: The Bot batch check uses four terms no page defines. The /config proposals already dropped "middle half", so the site describes bot results two ways.
- evidence: "median end round 14 (band 8-14, top edge), middle half 10-17, no run before round 9 (first wave)" (`plan/AUDIT.md:17165`, shown on /decisions).
- suggested fix: "Half the runs end between round 10 and 17. The median is round 14, the top of the expected range (round 8 to 14). No run ends before round 9." Regenerate docs/DECISIONS.md.
- source: web-fetch
- issue: #825
- shipped: this commit (audit pass 771)

### [x] [LOW] /decisions — readings 70 and 67 say an enemy "spills" and starter Gather cards go "dead"
- pass: 92 (commit c72342e)
- viewport: desktop
- category: voice
- observation: The project glossary maps "spill, spill-over, spills to" to "is placed on the nearest empty hex", and nothing on /decisions defines "spill" for a first-time reader. Reading 67 uses the metaphor "dead" where a plain statement would do.
- evidence: Reading 70: "each spills to the nearest empty hex" (`OPEN-QUESTIONS.md:85`); reading 67: "Spent nodes leave the 4 starter Gather cards dead in Prepare" (`OPEN-QUESTIONS.md:82`); glossary `design/one-pagers/v2/FACTS.md:34`.
- suggested fix: Reading 70: "each is placed on the nearest empty hex"; reading 67: "When every node is spent, the 4 starter Gather cards do nothing in Prepare." Regenerate docs/DECISIONS.md.
- source: web-fetch
- issue: #818
- fixed: this commit (reading 70 says "each is placed on the nearest empty hex"; row 67 says "When every node is spent, the 4 starter Gather cards do nothing in Prepare."; a test pins both and bars "spills" and "dead")

### [x] [LOW] / and /config — the Skills draft line, the base-upgrade line and the Build levels help still join two statements with a semicolon
- pass: 92 (commit c72342e)
- viewport: desktop
- category: voice
- observation: Pass 89 split the shared rule lines that joined two statements with a semicolon; these three were not covered and still break the short-sentence STE voice.
- evidence: "With all 6 full, it replaces one of your drafted Skills, your choice; the replaced Skill goes to the bottom of its supply, not to your pool." (`ruleText.ts:284`); "The base upgrades are the Shop and Training tiers; each adds 5 to the base's maximum health and to its health." (/config Base); "(the numeral after Build on the card in play, not the card level; the starter Build card is Build I)" (`ruleText.ts:1429`).
- suggested fix: Split each into two sentences ("... one of your drafted Skills. You choose which. The replaced Skill goes to the bottom of its supply.") and extend the pass-89 no-semicolon test to these three texts.
- source: web-fetch
- issue: #817
- fixed: this commit (the three lines and the Build levels help on /config are split into sentences; a test checks the four texts carry no semicolon)

### [x] [MED] /config — the Base, Spawn, player-start and enemy-die fields still repeat their section's "With these values:" line
- pass: 92 (commit c72342e), split off at audit pass 761
- viewport: desktop
- category: a11y
- observation: Pass 761 gave the Experience and Knockout fields one sentence each. `ruleLineFor` still returns one shared section line per field for the base, spawn and player-start groups and the 3 enemy-die fields, so a screen reader hears the same block once per field there.
- evidence: `ruleLineFor` in `packages/content/src/ruleText.ts`: `group === 'base'` -> `baseText`, `group === 'spawn'` -> `spawnText`, the 4 player-start paths -> `startText`, the 3 `combat.engage.*` die paths -> `enemyDieText` + `enemyHitText`.
- suggested fix: As `levelFieldText` and `knockoutFieldText` do: the section line on the first field, the field's own sentence on each other field.
- source: web-fetch
- issue: #816
- fixed: this commit (baseFieldText, spawnFieldText, startFieldText and enemyDieFieldText give each field after the first its own sentence)

### [x] [MED] /config — every Experience and Knockout field repeats the whole section's "With these values:" paragraph
- pass: 92 (commit c72342e)
- viewport: desktop
- category: a11y
- observation: Each field's help under Experience (4 fields) and Knockout (3 fields) ends with the same multi-sentence section line, so a screen reader reading each field's description hears the same block 4 times, then 3 times. Pass 83 fixed this for the Event Calendar fields only; `ruleLineFor` still returns one shared section line per field for the experience, knockout, base, spawn and player-start groups and the 3 enemy-die fields.
- evidence: Under "Experience for level 2", "Step increase", "Extra experience for an elite" and "Level up when an elite spawns", each help ends "With these values: The players share one level. Each defeated enemy gives experience to all players (a grunt 1, an elite 4). ..." (`packages/content/src/ruleText.ts:1604`, `levelText`); the 3 Knockout fields each end "With these values: A player at 0 health is knocked out ..." (`ruleText.ts:1605`, `knockoutText`).
- suggested fix: Do what `calendarFieldText` does: show the section line once (first field of the section) and give each other field only the sentence about its own value.
- source: web-fetch
- issue: #815
- fixed: this commit (levelFieldText and knockoutFieldText give each field after the first its own sentence; the other groups split off as a new Pending row)

### [x] [LOW] /decisions — reading 61 says "(not in the written rules)" and then cites rule 3.4
- pass: 91 (commit 3215c83)
- viewport: desktop
- category: comprehension
- observation: The question is marked not in the written rules, then the reading cites (3.4). A stranger cannot tell whether 3.4 covers this case.
- evidence: "61. A step off the map edge reveals a tile whose hex under the step is Lake or Mountain. (not in the written rules)" then "The tile is placed and the step's cost is paid; the figure stays where it was (3.4) and may keep moving." (OPEN-QUESTIONS.md:76)
- suggested fix: Say what 3.4 covers, e.g. "(3.4 covers the reveal, not this case)", or drop the citation from the reading.
- source: web-fetch
- issue: #809
- fixed: this commit (reading 61 says what 3.4 covers)

### [x] [LOW] /decisions — ruling 72 writes "engagements" and "exchanges" in lower case; the intro writes "Engagements"
- pass: 91 (commit 3215c83)
- viewport: desktop
- category: voice
- observation: The intro says "Combat uses Engagements by default." Row 72's heading and note write "engagements" and "exchanges", and its last sentence writes "Exchanges". One page, two casings for the same term.
- evidence: `packages/content/data/rulings.json:32` "Combat is engagements, not exchanges"; the intro "Combat uses Engagements by default."
- suggested fix: Use one casing on the page. The written rules write "engagement" in running text (9 of 12 uses in spec/01-spec-v2-rules.md), so prefer lower case in the intro and the row's last sentence; pin it in DecisionsPage.test.tsx.
- source: web-fetch
- issue: #808
- fixed: the /decisions intro reads "Combat uses engagements by default.", lower case as ruling 72 writes it; DecisionsPage.test.tsx and decisions.test.ts pin it

### [x] [LOW] /tiles — the Base tile says all 7 hexes are the base, then lists the same line 7 times
- pass: 91 (commit 3215c83)
- viewport: desktop
- category: a11y
- observation: Broken Village's hex list repeats "Plains, base" for Center and all six directions right after the summary "All 7 hexes are the base". A screen-reader user hears seven identical rows.
- evidence: "All 7 hexes are the base" then "Center: Plains, base", "North: Plains, base", ... "North-west: Plains, base". Summary pinned at `apps/web/src/tiles/TileView.test.tsx:107`.
- suggested fix: When all 7 hexes are the same, print one line ("All 7 hexes: Plains, base") instead of the 7-row list.
- source: web-fetch
- issue: #807
- fixed: a tile whose 7 hexes read the same lists them in one row, "All 7 hexes: Plains, base"; TileView.test.tsx and tiles.spec.ts pin the one row

### [x] [LOW] /decisions — the note by each Try button, "no default changes", is a noun stack joined by a semicolon
- pass: 91 (commit 3215c83)
- viewport: desktop
- category: voice
- observation: "no default changes" reads as "no changes to the defaults" or "there are no default changes". The semicolon join is the pattern earlier passes removed from shared rule lines.
- evidence: "Saved in this browser only; no default changes." (`apps/web/src/decisions/ProposalTry.tsx:42`)
- suggested fix: "Saved in this browser only. The default rules do not change."
- source: web-fetch
- issue: #806
- fixed: the note reads "Saved in this browser only. The default rules do not change."; ProposalTry.test.tsx pins it and that the block has no semicolon

### [x] [MED] /decisions — the six "Try this on the Play page" buttons have the same accessible name
- pass: 91 (commit 3215c83)
- viewport: desktop
- category: a11y
- observation: Each measured proposal ends with the same button, "Try this on the Play page". In a screen-reader button list the six cannot be told apart, and no button says which proposal it saves.
- evidence: `apps/web/src/decisions/ProposalTry.tsx:39-41` renders the same text for every proposal; rows 63 and 70 both end "Try this on the Play page Saved in this browser only; no default changes."
- suggested fix: Put the proposal name in each button's accessible name (visible text or aria-label, e.g. "Try Forced reveal on the Play page"); add a test that the names are unique.
- source: web-fetch
- issue: #805
- fixed: each button reads "Try <label> on the Play page"; DecisionsPage.test.tsx pins the six names unique (commit pending)

### [x] [LOW] /config — the proposal Apply line reads "Apply sets Forced reveal every to 3."
- pass: 90 (commit 76deccf)
- viewport: desktop
- category: voice
- observation: `proposalSetsText` drops the field label straight into "<label> to <value>". Labels that end in "every" read wrong and lose the unit; the Spawn ramp proposal has the same problem.
- evidence: `packages/content/src/proposals.ts:150`; labels "Forced reveal every" and "Spawn ramp every" at `packages/content/data/config.meta.json:183` and `:194`.
- suggested fix: Give these fields a sentence form for the Apply line, e.g. "Apply sets Forced reveal to every 3 rounds.", and pin it in the proposals test.
- source: web-fetch
- issue: #800

### [x] [LOW] /decisions — ruling 72's body joins five clauses with semicolons and ends on a fragment
- pass: 90 (commit 76deccf)
- viewport: desktop
- category: voice
- observation: "Each Engage card option starts an engagement from anywhere; every adjacent enemy rolls enemy dice; each fired Skill picks its own target in range; enemy dice (2 Hit, 3 Miss, 1 Special) are never rerolled; a siege step at the end of Combat." Pass 89 split the semicolon lines elsewhere; this one is left.
- evidence: `docs/DECISIONS.md:158`, from `OPEN-QUESTIONS.md` row 72.
- suggested fix: Split into full sentences, ending "Combat ends with a siege step."
- source: web-fetch
- issue: #799
- fixed: pass 745 (see git log); row 72 now reads in full sentences and ends "Combat ends with a siege step."

### [x] [LOW] /decisions — the headings of rulings 69 and 74 start "The option is gone" and "Neither applies" without naming the option
- pass: 90 (commit 76deccf)
- viewport: desktop
- category: voice
- observation: A reader who scans the ruling headings cannot tell which option is gone or which two things do not apply; only the question line underneath says.
- evidence: `packages/content/data/rulings.json:30` "The option is gone: in an engagement every enemy next to the player rolls its enemy dice"; `:39` "Neither applies to engagements: ...".
- suggested fix: Name the subject: "The only-the-target-attacks option is gone: ..." and "Rows 65 and 69 do not apply to engagements: ...".
- source: web-fetch
- issue: #798
- fixed: pass 744 (see git log); row 69 names its option as "every-adjacent-enemy" (row 74's own wording), not the suggested "only-the-target-attacks", which was the rule before the option

### [x] [LOW] /decisions — rulings 65 and 69 cite one rule section in the heading and another in the "Now in the written rules" line
- pass: 90 (commit 76deccf)
- viewport: desktop
- category: comprehension
- observation: Row 65 is tagged "(rule 7.8 step 8)" but its body cites "(9.5)"; row 69 is tagged "(rule 9.3)" but its body cites "(7.8 step 2)". A reader who checks the rules finds two places for one statement.
- evidence: `docs/DECISIONS.md:142-147`.
- suggested fix: Make the heading tag and the body line cite the same section, and add a decisions test that the cited sections agree.
- source: web-fetch
- issue: #797
- fixed: pass 743 (see git log)

### [x] [LOW] /decisions — ruling 74 answers "No, exchanges only" and then says both options are removed
- pass: 90 (commit 76deccf)
- viewport: desktop
- category: comprehension
- observation: Row 74's answer reads "No, exchanges only (as shipped)", which says rows 65 and 69 still apply under Exchanges. The next line says "both options are removed (rows 65 and 69)". A reader cannot tell whether Exchanges still uses them.
- evidence: `docs/DECISIONS.md:150-152`.
- suggested fix: Keep one answer: "Both options are removed (rows 65 and 69)." and drop "exchanges only".
- source: web-fetch
- issue: #796
- fixed: pass 742 (see git log)

### [x] [MED] /decisions — ruling 72 says Exchanges are only on the Config page, but / and the /decisions intro offer them on the Play start panel too
- pass: 90 (commit 76deccf)
- viewport: desktop
- category: comprehension
- observation: Row 72 ends "Exchanges stay only as a playtest option on the Config page." The home page Exchanges item says "Choose it instead on the Play start panel (one run) or on the Config page (every new run)", the /decisions intro says the same, and the Play start panel does offer Exchanges. A first-time player gets two answers on where Exchanges can be picked.
- evidence: `docs/DECISIONS.md:158` (from `OPEN-QUESTIONS.md` row 72); `apps/web/src/home/HomePage.tsx:71-74`; `apps/web/src/play/StartPanel.tsx`.
- suggested fix: Change the row 72 line to "Exchanges stay as a playtest option on the Play start panel and the Config page." and regenerate `docs/DECISIONS.md` (`pnpm sim -- decisions --out docs/DECISIONS.md`).
- source: web-fetch
- issue: #795
- fixed: row 72 now says "Exchanges stay as a playtest option on the Play start panel and the Config page.", matching the home page, the /decisions intro and the start panel. docs/DECISIONS.md is regenerated, and decisions.test.ts pins the line.


### [x] [LOW] /, /tiles, /credits and /config — shared rule lines still join two statements with a semicolon
- pass: 89 (commit 96a575d)
- viewport: desktop
- category: voice
- observation: Pass 87 split the reveal rule, the Tile sheet lede and the Credits lead into separate sentences. Other lines a first-time reader meets still join two statements with "; ", against the short-sentence voice: the map, Enemies, Shop, Materials, Repair and step-block rule lines on / (Materials also in the /tiles Gathering node legend), the Credits Sound line, and the /config enemy-move help.
- evidence: `packages/content/src/ruleText.ts:90` "...brings ...; each Core tile, drawn after them, brings ..."; `:101` "A spawn node ...; an elite spawn node ..."; `:211` "...(a grunt 1, an elite 4); buy ..."; `:390` "...to get its materials...; each node gives its materials once..."; `:452` "...when you stand on the Base tile; anywhere else it goes to..."; `:750` "...(on the base too); you can step onto a Barricade or a Tower."; `apps/web/src/credits/CreditsPage.tsx:149` "Every sound is synthesized in the browser; there are no sound files."; `packages/content/data/config.meta.json:98` "...elite spawn nodes spawn; it stops next to its target."
- suggested fix: Split each into two sentences as pass 87 did for revealText ("Every sound is made in the browser. There are no sound files."), and add a ruleText test that bans "; " in the sentence-joining helpers.
- source: web-fetch
- issue: #789
- fixed: the map, Enemies, Shop, Materials, Repair and step-block rule lines, the Credits Sound line and the /config enemy-move help now say each statement in its own sentence ("Every sound is made in the browser. There are no sound files."). A ruleText test bans "; " in those helpers; CreditsPage.test.tsx and a configMeta check pin the other two.

### [x] [LOW] /config — the meta description "Saved in this browser only; new runs use it." has no subject
- pass: 89 (commit 96a575d)
- viewport: desktop
- category: seo
- observation: A link preview shows the description alone. "Saved in this browser only; new runs use it." has no subject, "it" has no referent, and the semicolon goes against the voice. The description says "for a playtest"; the on-page lede says "for playtests".
- evidence: `apps/web/src/routes.tsx:62` "Change most rule values and options for a playtest. Saved in this browser only; new runs use it."; lede at `apps/web/src/config/ConfigPage.tsx:902` "Change most rule values and options for playtests."
- suggested fix: "Change most rule values and options for playtests. Your config is saved in this browser only, and new runs use it."
- source: web-fetch
- issue: #788
- fixed: the description now reads "Change most rule values and options for playtests. Your config is saved in this browser only, and new runs use it."; routes.test.ts pins it.

### [x] [LOW] / — "How you grow" says "more Skills from Training"; every other line names the Training Ground
- pass: 89 (commit 96a575d)
- viewport: desktop
- category: comprehension
- observation: The How you grow lead names the Skill source as "Training". The Skills item under it, the /tiles Base legend and /config call it "the Training Ground", and the upgrade is "Training I". A stranger cannot tell if "Training" is the upgrade or a third place.
- evidence: `apps/web/src/home/HomePage.tsx:101` "more cards from the Shop and more Skills from Training"; `packages/content/src/ruleText.ts:262` "... to open the Training Ground"; `ruleText.ts:153` "Training I opens the Training Ground's Skill draft."
- suggested fix: Change the line to "more Skills from the Training Ground".
- source: web-fetch
- issue: #787
- fixed: the How you grow lead now reads "more Skills from the Training Ground"; HomePage.test.tsx pins the whole line.

### [x] [LOW] /config — the Proposals intro and the Apply message say "save to play with it"; the button is "Save config" and nothing is played on /config
- pass: 89 (commit 96a575d)
- viewport: desktop
- category: voice
- observation: Pass 88 moved the /config changes line to "New runs use". The Proposals intro (prerendered) and the message after Apply still say "save to play with it", in lower case, and do not name the real button, "Save config".
- evidence: `apps/web/src/config/ProposalList.tsx:34` "Apply sets its values below; save to play with it."; `apps/web/src/config/ConfigPage.tsx:896` "Applied the proposal ${proposal.label}. Save to play with it."; button label at `ConfigPage.tsx:959` "Save config".
- suggested fix: "Apply sets its values below. Choose Save config, and new runs use them." and "Applied the proposal X. Choose Save config to use it in new runs."
- source: web-fetch
- issue: #786
- fixed: the Proposals intro now reads "Apply sets its values below. Choose Save config, and new runs use them." and the Apply message "Applied the proposal X. Choose Save config to use it in new runs."; ProposalList.test.tsx and the /config e2e pin both.

### [x] [LOW] /config — "Playing with the standard rules." on a page where nothing is played
- pass: 88 (commit 318b231)
- viewport: desktop
- category: comprehension
- observation: With no saved changes, Config's second line reads "Playing with the standard rules." The line describes the saved config that new runs will use, and the intro just above says "A run keeps the config it started with", so a visitor may think a run is in progress.
- evidence: `apps/web/src/config/ConfigChanges.tsx:139` `<p>Playing with the standard rules.</p>`, shown at `apps/web/src/config/ConfigPage.tsx:892`.
- suggested fix: On /config, say "New runs use the standard rules." (and "New runs use N changes from the standard rules:"); keep "Playing with" on the /play start panel.
- source: web-fetch

### [LOW] /credits — no page says who made the game (waits for /oversight)
- pass: 84 (commit 53821b1)
- viewport: desktop
- category: comprehension
- observation: Credits lists every icon, texture, font and library, but nothing on it or elsewhere names the game's designer or makers. The footer shows only a version and a build hash. The names must come from the designer, so this is a `[needs-user-call]` item.
- evidence: `apps/web/src/credits/CreditsPage.tsx:114-117` lede "This page lists every asset in the game and its license."; `apps/web/src/App.tsx:51` footer "Survival Dice-Builder v0.1.0 · build 53821b1".
- suggested fix: /oversight supplies a credit line (designer, builder) for the top of Credits, with a link to the repository.
- source: web-fetch

### [LOW] /decisions — the tile review check prints the site's full URL instead of linking the Tile sheet (waits for /oversight)
- pass: 75 (commit 1f9cf15)
- viewport: desktop
- category: navigation
- observation: The check prints the site's own full URL as plain text, with a bare date in the sentence. Other pages call it "the Tile sheet" and link it. Different from the pass 71 "Designer reviews" row. It is a `[needs-user-call]` item, so only /oversight edits it.
- evidence: /decisions "Review the 9 tiles at https://survival-dice-builder.pages.dev/tiles (2026-10-03)." (`plan/AUDIT.md:14108`); / "Also: the Tile sheet (every map tile, hex by hex)".
- suggested fix: Reword to "Review the 9 tiles on the Tile sheet (2026-10-03)." with "Tile sheet" linked to /tiles.
- source: web-fetch

### [LOW] /decisions — designer checks send the reader to documents the page does not link (waits for /oversight)
- pass: 71 (commit 1313132)
- viewport: desktop
- category: navigation
- observation: Several designer checks name a bot batch report, an art guide and a playtest kit that the page does not link and no public page shows. The checks come from `[needs-user-call]` items in `plan/AUDIT.md`, so /oversight edits them.
- evidence: "read the bot batch report when convenient." "Record the answers in the art guide." "The kit is ready: a one-page script, a survey and a report template" ... "the script says how to file each run."
- suggested fix: Link each named document to its GitHub file (marked as GitHub), or drop the reference.
- source: web-fetch

### [LOW] /decisions — the "Designer reviews" check names pages by path, points to itself and uses an undefined "glance check" (waits for /oversight)
- pass: 65 (commit a387a17)
- viewport: desktop
- category: voice
- observation: Rows 59 and 66 now name pages instead of paths, but this check still uses paths, including the page it is on. It also uses "the glance check", which no page defines. This is a different check from the pass 21 "Reset /config once" row.
- evidence: /decisions: "Designer reviews (never blocking): the tile layouts at /tiles, the bot batch results, the glance check and the playtest sessions." "Every open reading and check is listed at /decisions." (`plan/AUDIT.md`, `[needs-user-call]` item)
- suggested fix: Write "the tile layouts on the Tile sheet", drop the line that points to /decisions, and name the glance check in words. The item is `[needs-user-call]`, so /oversight edits it.
- source: web-fetch

### [LOW] /summary — the bearings URL contract still lists /summary; the route returns 404 (waits for /oversight)
- pass: 63 (commit 46dd7c1)
- viewport: desktop
- category: infra
- observation: The run summary now lives inside /play and `apps/web/src/routes.tsx` has no /summary route, so the path serves the 404 page. No link on the site points to it, so visitors are not affected; the drift is in the locked URL contract.
- evidence: WebFetch of /summary: HTTP 404. `plan/bearings.md` URL contract: "/summary          Run summary + JSON export (also reachable from /play when the run ends)".
- suggested fix: /oversight edits the locked URL contract to drop /summary (or note that the summary lives in /play).
- source: web-fetch

### [LOW] /decisions — the "Write the Event Calendar experiment" check is done; reading 79 says it shipped (waits for /oversight)
- pass: 46 (commit cf41877)
- viewport: desktop
- category: comprehension
- observation: The check still asks the designer to write the experiment, while reading 79 on the same page says 3 calendars ship behind one option, and /config offers Threat dice, Sundial and Notoriety ladder. Different from the pass 25 row (ruling numbers in the same check).
- evidence: Check: "Write the Event Calendar experiment (2026-10-11)." vs reading 79: "Proposed: 3 calendars behind one option from 10 modelled systems" (`plan/AUDIT.md`, `[needs-user-call]` item).
- suggested fix: Turn the item into "Playtest the 3 Event Calendars on /config and pick one", or close it; the item is `[needs-user-call]`, so /oversight edits it.
- source: web-fetch

### [LOW] /decisions — the Event Calendar check still cites ruling numbers the visitor cannot look up (waits for /oversight)
- pass: 25 (commit 690f48e)
- viewport: desktop
- category: comprehension
- observation: The pass 21 fix dropped ruling numbers from the headings, but the Event Calendar check still cites "Spec v2 ruling N". The reading-status half of this row shipped for #186.
- evidence: "it may replace the spawn cadence (Spec v2 ruling 14) and the gathering-node rule (ruling 9)." (`plan/AUDIT.md`, "[needs-user-call] **Write the Event Calendar experiment (2026-10-11).**")
- suggested fix: Name the rules in words and drop the ruling numbers; the item is `[needs-user-call]`, so /oversight edits it.
- source: web-fetch

### [MED] /decisions — three balance checks give three different bot results
- pass: 21 (commit a6dc51f)
- viewport: desktop
- category: comprehension
- observation: "Bot batch results" gives a median end round of 14 and says nothing is filed; "Interim balance" gives round 5; "Balance under core loop v2" gives round 6 against the 8-14 band and says 57 runs buy 3 upgrades, while /play and /config mark "Buy 3 base upgrades" as out of reach under the default rules. None says which result is current.
- evidence: `plan/AUDIT.md:3223`, `:3228`, `:3229` (rendered on /decisions as checks)
- suggested fix: Close the 2026-10-03 and the first 2026-10-04 balance items in `plan/AUDIT.md` and keep one item with the latest batch under the current rules.
- source: web-fetch

### [MED] /decisions — the "Structural v2 questions" check names rows already decided
- pass: 21 (commit a6dc51f)
- viewport: desktop
- category: comprehension
- observation: The check says rule readings 63-70 each have an option on /config, all off by default, and asks the designer to try them. The same page lists rows 65 and 69 under "Decided recently", and their notes say those options were removed. Same problem as the pending "Spec v2 design work" row, in a different AUDIT item.
- evidence: `plan/AUDIT.md:3230`; `OPEN-QUESTIONS.md` rows 65, 69 "decided 2026-10-11"
- suggested fix: In that `plan/AUDIT.md` item, drop rows 65 and 69 and any advice to turn on options that no longer exist.
- source: web-fetch

### [LOW] /decisions — the "Reset /config once" check names a URL path and an unknowable date
- pass: 21 (commit a6dc51f)
- viewport: desktop
- category: voice
- observation: The heading names the page by its path, while both pages label the button "Reset to defaults". It asks every visitor to reset a config saved before 2026-10-09, a date they cannot check. The /config save message had the same path-naming problem and was fixed.
- evidence: `plan/AUDIT.md:3218`; `apps/web/src/config/ConfigPage.tsx:795`, `apps/web/src/play/StartPanel.tsx:153` "Reset to defaults"
- suggested fix: Reword to "If your config is from before 9 October, choose Reset to defaults on the Config page once", or close the item.
- source: web-fetch

### [MED] /decisions — the "Spec v2 design work" check lists rows already decided
- pass: 20 (commit ed01c82)
- viewport: desktop
- category: comprehension
- observation: The check says rows 7, 55, 30 and 49 are still to be designed, but the same page lists row 7 under "Decided recently" and / gives the elite's siege damage. Their row links go to GitHub because the rows are no longer open.
- evidence: `plan/AUDIT.md` "[needs-user-call] **Spec v2 design work (2026-10-04).**" item (rendered via `apps/web/src/decisions/DecisionsPage.tsx:93`); `OPEN-QUESTIONS.md` rows 7, 30, 49, 55 "decided 2026-10-11"
- suggested fix: Drop the decided rows from that `[needs-user-call]` item in `plan/AUDIT.md` so it names only open rows.
- source: web-fetch
- issue: #781
- fixed: /config now opens its changes lines with "New runs use" ("New runs use the standard rules.", "New runs use N changes from the standard rules:", "New runs use the proposal: ..."); the /play start panel and run summary keep "Playing with".

### [x] [LOW] /tiles — each tile figure takes a 40-50 word accessible name from its figcaption
- pass: 88 (commit 318b231)
- viewport: desktop
- category: a11y
- observation: Each tile `<figure>` has a figcaption that holds the H3 name, the site summary and the 7-row hex list, so each of the 9 figures gets a long name. The SVG already has a short name. This is not the Tile sheet region-name row in Done.
- evidence: `apps/web/src/tiles/TileSheet.tsx:114-130` figcaption holds `<h3>`, tileSummary and the hex `<ul>`; `apps/web/src/tiles/TileView.tsx:87` svg aria-label "{name}, {Kind} tile".
- suggested fix: Keep only the name and summary in the figcaption and move the hex list after it inside the figure, or give each figure aria-labelledby the H3 id.
- source: web-fetch
- issue: #780
- fixed: each tile figure now takes aria-labelledby its H3 id, so its name is the tile name alone; the summary and hex list stay in the caption as visible text.

### [x] [LOW] /play — the "Load a run file" label also wraps its help text
- pass: 88 (commit 318b231)
- viewport: desktop
- category: a11y
- observation: The label wraps the file input and the help span, so the input's accessible name is "Load a run file Use Save run file during a run, or on its summary, to make one." The help also runs the button name into the sentence, which is hard to read.
- evidence: `apps/web/src/play/StartPanel.tsx:197-202` `<label>Load a run file <input type="file" .../> <span>Use Save run file during a run, or on its summary, to make one.</span></label>`.
- suggested fix: Move the hint out of the label into a `<p id>` referenced by aria-describedby, and reword it: "To make one, choose Save run file during a run or on its summary."
- source: web-fetch
- issue: #779
- fixed: the label now holds only "Load a run file" and the input; the hint is a separate paragraph the input names with aria-describedby, reworded to "To make one, choose Save run file during a run or on its summary."

### [x] [LOW] /, /config and /play — the same actions have different button labels
- pass: 88 (commit 318b231)
- viewport: desktop
- category: voice
- observation: / and /config say "Start a run"; the /play start panel says "Start run". Resume reads "Resume run (round N)" on /config and "Resume saved run (round N, P players)" on /play.
- evidence: `apps/web/src/home/HomePage.tsx:47` "Start a run"; `apps/web/src/config/ConfigPage.tsx:942` "Resume run (round {round})", `:948` "Start a run"; `apps/web/src/play/StartPanel.tsx:139` "Start run", `:191` "Resume saved run (...)".
- suggested fix: Use one label per action on every page (for example "Start a run" and "Resume saved run (round N)"); update the e2e and unit selectors with it.
- source: web-fetch
- issue: #778
- fixed: the /play start panel now says "Start a run" like / and /config, and /config's resume button says "Resume saved run (round N)" like /play.

### [x] [LOW] /config and /play — the changes summary says "enemy" for grunts and names deck presets by raw id
- pass: 88 (commit 318b231)
- viewport: desktop
- category: voice
- observation: The "Playing with N changes" list shows a changed Sundial day as "Raid: 1 enemy, 1 elite", but every Config help says grunt. It shows a changed deck preset by its id, for example "deck-10-hand-5: hand of 5, 4 Move, 4 Gather", though the Config input labels no longer show the raw id.
- evidence: `apps/web/src/config/ConfigChanges.tsx:71` count(d.grunts, 'enemy', 'enemies'); `:80-84` presetText returns `${p.id}: hand of ...`; shown at `ConfigPage.tsx:892` and `play/StartPanel.tsx:163`.
- suggested fix: Write "grunt"/"grunts" in dayText and name presets the way the input labels do, not by id.
- source: web-fetch
- issue: #777
- fixed: the changes list now says grunt/grunts for a Sundial day's grunts and names each deck preset "Preset N" as the /config editor does, not by its stored id.

### [x] [MED] /config — the longest page has no list of its sections
- pass: 88 (commit 318b231)
- viewport: desktop
- category: navigation
- observation: Config has 18 H2 sections (Players through Designer rulings) and more H3s, but no section list or jump links. A visitor who wants one setting, such as Knockout or Shop, must scroll past every field above it. The only in-page links are in the error box, which shows only after a failed save.
- evidence: `apps/web/src/config/ConfigPage.tsx:886-919` renders the intro, ConfigChanges, ProposalList, then the form, with no section list; the only in-page links are at `:904`, inside the error box.
- suggested fix: Add a short "On this page" list of links to each H2 section between the intro and the form; pin it with a test.
- source: web-fetch
- issue: #776
- fixed: /config now opens with an "On this page:" list that links each of its sections, Players through Designer rulings, in page order; each section is the link target.

### [x] [LOW] /credits — the meta description is the lede word for word and starts "This page"
- pass: 87 (commit d79bd7b)
- viewport: desktop
- category: seo
- observation: The search and share description repeats the lede. Out of context "This page" says nothing, and "asset" leaves out the fonts and libraries the page also credits. Other routes have descriptions written for search.
- evidence: `apps/web/src/routes.tsx:95` description "This page lists every asset in the game and its license."
- suggested fix: Set the description to "Every icon, texture, font and library in Survival Dice-Builder, with its author and license."
- source: web-fetch
- issue: #772
- fixed: the /credits description now reads "Every icon, texture, font and library in Survival Dice-Builder, with its author and license."

### [x] [LOW] /tiles, / and /credits — the reveal rule, the Tile sheet lede and the Credits lead join sentences with semicolons
- pass: 87 (commit d79bd7b)
- viewport: desktop
- category: voice
- observation: The STE voice wants short separate sentences, and earlier passes removed semicolons elsewhere. Three sentences a first-time reader meets still join two statements with one; the reveal rule is shared, so it shows on /tiles and the home page.
- evidence: `packages/content/src/ruleText.ts:60` "Step off the edge of the map to reveal a new tile; the step costs 1 movement."; `apps/web/src/tiles/TileSheet.tsx:81-82` "The Base tile starts in the center; the Countryside tiles are drawn before the Core tiles."; `apps/web/src/credits/CreditsPage.tsx:79-88` "Every icon by a named artist is under CC BY 3.0; the icons drawn for this game ..."
- suggested fix: Split each into two sentences.
- source: web-fetch
- issue: #771
- fixed: the reveal rule, the Tile sheet draw order and the Credits icon lead are now two sentences each.

### [x] [LOW] /tiles — the whole Tile sheet region takes its accessible name from the 80-word lede
- pass: 87 (commit d79bd7b)
- viewport: desktop
- category: a11y
- observation: The outer section is aria-labelledby the lede paragraph (5 sentences on tile counts, draw order, the reveal rule and the hex lists). A screen reader reads all of it as the region name on entry or in a landmark list.
- evidence: `apps/web/src/tiles/TileSheet.tsx:78-79` `<section aria-labelledby="tiles-intro"><p id="tiles-intro">`.
- suggested fix: Drop aria-labelledby from the outer section, or point it at the page h1.
- source: web-fetch
- issue: #770
- fixed: the outer section no longer takes its name from the lede; the page H1 names the page.

### [x] [LOW] /tiles — the terrain and site legends have no visible label
- pass: 87 (commit d79bd7b)
- viewport: desktop
- category: comprehension
- observation: Two lists follow the lede before the Base tile heading: 6 terrains, then 4 sites with long rule text. Only screen readers get their names; a sighted reader sees no lead-in and cannot tell where one list ends and the next begins.
- evidence: `apps/web/src/tiles/TileSheet.tsx:85` `<ul aria-label="Terrain legend">`, `:94` `<ul aria-label="Site legend">`.
- suggested fix: Add visible lead-ins ("Terrain" and "Sites") before each list and point aria-labelledby at them.
- source: web-fetch
- issue: #769
- fixed: visible "Terrain" and "Sites" H2s now name the two legend lists (aria-labelledby).

### [x] [LOW] / — the Exchanges item names the Play start panel and the Config page but links neither
- pass: 87 (commit d79bd7b)
- viewport: desktop
- category: navigation
- observation: Under More on Combat, the Exchanges item says where to choose the older Combat, but both places are plain text. The rest of the home page links the pages it names, and /tiles now links "the Play page".
- evidence: `apps/web/src/home/HomePage.tsx:71-72` "Choose it instead on the Play start panel (one run) or on the Config page (every new run)."
- suggested fix: Link "the Play start panel" to /play and "the Config page" to /config.
- source: web-fetch
- issue: #768
- fixed: (this commit); "Play start panel" links to /play and "Config page" links to /config in the Exchanges item. HomePage.test.tsx pins both links

### [x] [MED] /play — the run footer's New run button drops the current run at once, with no confirm
- pass: 87 (commit d79bd7b)
- viewport: desktop
- category: comprehension
- observation: During a run, New run sits next to Save run file. One click resets to the start panel without asking. The run comes back only through Resume saved run, nothing at the button says so, and the first action of a new run overwrites that autosave. The config reset on the start panel does ask first.
- evidence: `apps/web/src/play/PlayPage.tsx:329-331` `<button onClick={() => dispatch({ kind: 'reset' })}>New run</button>`; confirm pattern for the config reset in `apps/web/src/play/StartPanel.tsx:166-181`.
- suggested fix: Ask before leaving a run in progress ("Leave this run? You can resume it from the start panel." with Yes / Keep playing), with the same pattern as the config reset.
- source: web-fetch
- issue: #767
- fixed: (this commit); during a run with at least one action, New run asks "Leave this run? You can resume it from the start panel." with Yes, leave this run / Keep playing, the pattern of the config reset. An ended run or a run with no actions still goes at once. NewRunButton.test.tsx pins the ask, Keep playing and the no-run case

### [x] [LOW] /config — Fewest and Most players go up to 6, but the help does not say the written rules stop at 4 or what spawns at 5-6
- pass: 86 (commit 3d9a452)
- viewport: desktop
- category: comprehension
- observation: The player range sliders allow 1 to 6 and /play then offers 5 and 6 players. The help does not say rule 1.5 is 1 to 4 players, and "Spawns scale with players" gives counts only up to 4 players, though the engine spawns 3 at 5-6.
- evidence: `config.meta.json` "players.max" help "The largest player count a new run allows.", range [1, 6]; `spec/01-spec-v2-rules.md` "1.5 The game is for 1 to 4 players."; "Spawns scale with players" help "(1 for 1-2 players, 2 for 3-4)"; `packages/engine/src/enemies/spawning.ts:79` `Math.ceil(state.players.length / 2)`.
- suggested fix: Add "4 (default): as in the written rules." to the Most players help and "3 for 5-6" to both count lists in the spawn scaling help.
- source: web-fetch
- issue: #763
- fixed: (this commit); the Most players help adds "4 (default): as in the written rules, which are for 1 to 4. 5 and 6 go past the written rules, as an experiment.", and both count lists in the spawn scaling help add "3 for 5-6". configMetaText.test.ts pins both

### [x] [LOW] /debug — Autoplay that stops at the 5000-action limit looks the same as a finished step
- pass: 86 (commit 3d9a452)
- viewport: desktop
- category: comprehension
- observation: Autoplay stops after 5000 actions, but the status line has no branch for the limit, so a stalled bot run gives no sign that it was cut off.
- evidence: `apps/web/src/debug/DebugPage.tsx:33` `AUTOPLAY_LIMIT = 5000`; `apps/web/src/debug/stepStatus.ts:29` `Autoplay: ${plural(step.actions, 'action')}. ${where}` with no limit-reached branch.
- suggested fix: When Autoplay applied the full limit and the run has not ended, add "Stopped at the 5000-action limit." to the status line.
- source: web-fetch
- issue: #762
- fixed: (this commit); the status line adds "Stopped at the 5000-action limit." when Autoplay used the whole limit and the run has not ended. stepStatus.test.ts pins the sentence

### [x] [LOW] /config — "Sundial lap" counts rounds apart from the 8-day ring the Event Calendar help describes
- pass: 86 (commit 3d9a452)
- viewport: desktop
- category: comprehension
- observation: The Event Calendar help calls the Sundial "a ring of 8 days" where "each lap adds 1", so a lap reads as one trip round the ring. But "Sundial lap" is its own field (2 to 16 rounds) and the engine counts laps from it alone, so at any value other than 8 a lap ends partway round the ring.
- evidence: `config.meta.json` Event Calendar help "Sundial: a ring of 8 days ... each lap adds 1 to every grunt or elite count above 0"; "Sundial lap" help "One lap of the Sundial lasts this many rounds.", range [2, 16]; `packages/engine/src/enemies/calendar.ts:62-63` two separate counters.
- suggested fix: Say in the "Sundial lap" help that it counts rounds separately from the ring of days (8 by default: one trip round the ring).
- source: web-fetch
- issue: #761
- fixed: (this commit); the Sundial lap help now ends "The lap counts rounds on its own, apart from the ring of days: 8 (default) is one trip round the ring of 8 days, and any other value ends a lap partway round it." configMetaText.test.ts pins the sentence against the default lap and the number of days

### [x] [LOW] /config — Health on return help writes "one third" and "one quarter"; the rule line writes "1/3" and "1/4"
- pass: 86 (commit 3d9a452)
- viewport: desktop
- category: voice
- observation: The knockout return-health help spells the shares as words. With those values saved, the rule line under the field and the /play New run panel print "1/3" and "1/4", so one setting reads two ways.
- evidence: `config.meta.json` "knockout.returnHealthDivisor" help "1: full health. 3: one third. 4: one quarter."; `packages/content/src/ruleText.ts:16` share() returns `` `1/${divisor}` ``.
- suggested fix: Use one form in both places, for example "1/3" and "1/4" in the help.
- source: web-fetch
- issue: #760
- fixed: (this commit); the help keeps "one third" and "one quarter" (help text writes no formula, critique pass 30), and the rule line now writes the same words: share() in ruleText.ts names 3 and 4 as "one third" and "one quarter", so /config's rule line and the /play New run panel match the help. configMetaText.test.ts pins help and rule line together

### [x] [MED] /debug — Copy replay says to paste into a bug report, but nothing on the site loads that replay back
- pass: 86 (commit 3d9a452)
- viewport: desktop
- category: comprehension
- observation: The Engine console copies `{ seed, actions }` for a bug report. The console has no load control, and /play's Load a run file rejects the copied JSON (no version, no config), so a reported replay cannot be reproduced on the site.
- evidence: `apps/web/src/debug/DebugPage.tsx:114` `JSON.stringify({ seed: run.seed, actions: run.actions })`; intro "Copy replay copies the seed and every action, to paste into a bug report"; `apps/web/src/play/exportRun.ts:73` importRun accepts only `version` 3 or 4.
- suggested fix: Copy the replay in the /play run-file format (version, config, seed, actions) and say in the intro that it loads through Load a run file on /play.
- source: web-fetch
- issue: #759
- fixed: (this commit); Copy replay now copies a /play run file (version 4, the standard config, seed, 1 player and every action), and the intro says that saved as a .json file it replays through Load a run file on the Play page. DebugPage.test.tsx loads the copied text through importRun; debug.spec.ts pins the version and the intro

### [x] [MED] /config — the Sundial days number boxes have no visible labels, and their screen-reader labels call grunts "enemies"
- pass: 86 (commit 3d9a452)
- viewport: desktop
- category: a11y
- observation: Each Sundial day shows a caption, a name box, three bare number boxes and a boon select. Nothing on screen says what the three numbers are; only the aria-labels name them. Those labels and the field help say "enemies" for grunts, while the elite box and the rest of /config say grunt and elite.
- evidence: `apps/web/src/config/ConfigPage.tsx:614-618` `['grunts', 'enemies at each spawn node'], ['elites', 'elites at each elite spawn node'], ['extraElites', 'extra elites']`, used only as `aria-label` (line 637); `packages/content/data/config.meta.json` "Sundial days" help "The days of the Sundial in order: enemies at each spawn node and elite spawn node, extra elites and a boon (Respite or Harvest)."
- suggested fix: Give the three number boxes a visible label or column header ("Grunts at each spawn node", "Elites at each elite spawn node", "Extra elites") and say "grunts" instead of "enemies" in the labels and the help.
- source: web-fetch
- issue: #758
- fixed: (this commit); each Sundial day field now sits under a visible label (Name, Grunts at each spawn node, Elites at each elite spawn node, Extra elites, Boon), the screen-reader labels say grunts, and the Sundial days help reads "grunts at each spawn node, elites at each elite spawn node, extra elites and a boon". ConfigPage.test.ts pins the labels; ruleText.test.ts follows the help

### [x] [LOW] /play — the default Combat banner ends its first sentence with a full stop and its second without, and says Engage "rolls to attack"
- pass: 85 (commit fc891db)
- viewport: desktop
- category: voice
- observation: Every other banner line has no full stop; this one has two sentences, the first stopped. "Engage rolls to attack" also differs from the home page, where Engage starts an engagement "even with no enemy near".
- evidence: `packages/content/src/ruleText.ts:572` `${discard ? 'Play or discard each card' : 'Play each card'}. Engage rolls to attack from where you stand`; `:413` "to start an engagement, even with no enemy near".
- suggested fix: One line with the home page's verb: "Play or discard each card; Engage starts an engagement where you stand".
- source: web-fetch
- issue: #753
- fixed: (this commit); the engagement Combat banner now reads "Play or discard each card; Engage starts an engagement where you stand" (or "Play each card; ..." under mandatory plays): one line with no full stop, and the home page's verb. ruleText.test.ts pins no full stop and the shared verb; nextStep.test.ts follows

### [x] [LOW] / and /play — the siege and first Engage sentences run to 44 and 42 words
- pass: 85 (commit fc891db)
- viewport: desktop
- category: voice
- observation: The bearings voice is ASD-STE100 (20 words per instruction, 25 per description). The siege sentence and the first Engage sentence each pack a bracket and a colon list into one sentence. Both show on the home page and in the /play start panel hint.
- evidence: `packages/content/src/ruleText.ts:520` "When Combat ends, each enemy next to a Barricade, a Tower or the base hits one of them (a Barricade first, then a Tower, then the base), even when it is next to a player too: a grunt deals 1 damage, an elite 3."; `:413` "Play a card's Engage option (on Move and Gather) to start an engagement, even with no enemy near: roll your dice from where you stand, and each enemy next to you rolls its enemy dice (a grunt rolls 1, an elite 2)."
- suggested fix: Split each at the bracket and the colon into 2-3 short sentences, keeping the words the rest of the site uses.
- source: web-fetch
- issue: #752
- fixed: (this commit); siege now reads "...hits one of them, even when next to a player. It hits a Barricade first, then a Tower, then the base. A grunt deals 1 damage, an elite 3." (24, 10 and 7 words); Engage reads "...even with no enemy near. You roll your dice from where you stand, and each enemy next to you rolls its enemy dice. A grunt rolls 1, an elite 2." ruleText.test.ts pins each sentence at 25 words or fewer

### [x] [LOW] / — the Repair and Exchanges list after the round steps has no lead-in
- pass: 85 (commit fc891db)
- viewport: desktop
- category: comprehension
- observation: Right after the Prepare and Combat steps comes a two-item list ("Repair:", "Exchanges:") with no lead-in. Repair is a Combat card option and Exchanges is a second Combat model, but the list reads as more round steps or as the start of the next list, which has its own lead-in ("On the board, every round:").
- evidence: `apps/web/src/home/HomePage.tsx:65-75` `<ul className={styles.board}>` with no label; `:76` `<p id="home-board">On the board, every round:</p>`.
- suggested fix: Move the Repair sentence into the Combat step and give the Exchanges note its own lead-in (for example "Another Combat, for playtests:").
- source: web-fetch
- issue: #751
- fixed: (this commit); Repair stays in its own item (critique pass 45, 55), so the list gets the lead-in "More on Combat:" instead of a move into the Combat step

### [x] [LOW] /play — the first screen's banner says "Setup", but the phase bar names only Prepare and Combat
- pass: 85 (commit fc891db)
- viewport: desktop
- category: comprehension
- observation: At the start of a run the next-step banner opens "Setup:", while the phase bar lists only Prepare and Combat and marks neither. The home page's round steps also name only Prepare and Combat. A new player cannot match the banner to the bar.
- evidence: `apps/web/src/play/nextStep.ts:45-47` step 'Setup', "Click a highlighted base hex to place your figure"; `apps/web/src/play/PhaseBar.tsx:5-8` PHASES = Prepare, Combat.
- suggested fix: Show a Setup entry in the phase bar while the phase is setup (or mark Prepare as next), so bar and banner name the same step.
- source: web-fetch
- issue: #750
- fixed: (this commit)

### [x] [MED] /play — the New run panel's Combat select is described by a hint of about 270 words
- pass: 85 (commit fc891db)
- viewport: desktop
- category: a11y
- observation: The Combat select's aria-describedby points at a hint that joins the full engagement rules, the enemy move rule and the siege rule. A screen reader reads all of it each time the select gets focus, and on screen it is one long grey block under the form.
- evidence: `apps/web/src/play/StartPanel.tsx:38` `${COMBAT_LEAD[combat]} ${combatText(config, combat, defaultContent)} ${enemyMoveText(config)} ${siegeText(defaultContent)}`; the select has `aria-describedby="combat-hint"`, the paragraph `<p id="combat-hint">`.
- suggested fix: Describe the select with one short sentence per choice, and put the full rules behind a details element or the home page link the panel already has.
- source: web-fetch
- issue: #749
- fixed: (this commit)

### [x] [MED] /play — the hand panel's h2 holds the whole status line (halves up, deck and discard counts) and changes on every card played
- pass: 85 (commit fc891db)
- viewport: desktop
- category: a11y
- observation: Heading navigation reads a long string joined by a dash and middle dots, and it changes each time a card is played. The Base and Players headings were cut down for the same reason. The phase bar's "Tiles left 7 ·" also keeps its middle dot in the text, so a screen reader reads it.
- evidence: `apps/web/src/play/Hand.tsx:28-32` `{whose(state)} hand —{' '}{up === 'top' ? 'top halves up (Prepare)' : 'bottom halves up (Combat)'} · deck{' '}{p.deck.length} · discard {p.discard.length}`; `apps/web/src/play/PhaseBar.tsx:44` `<span>Tiles left {state.tileDeck.length} ·</span>`.
- suggested fix: Make the h2 "Your hand" / "Player 2's hand", move the halves and counts into a paragraph under it, and mark the phase bar separator aria-hidden.
- source: web-fetch
- issue: #748
- fixed: (this commit)

### [x] [LOW] /play — Base health shows in two panel headings, written two ways, and the Players heading packs five numbers into one h2
- pass: 84 (commit 53821b1)
- viewport: desktop
- category: a11y
- observation: The Players heading reads level, experience, the next-level target and base health in one h2, so a screen reader's heading list reads a line of numbers. The Base panel heading gives the same base health as "Base — 25 / 25 health".
- evidence: `apps/web/src/play/PlayerPanel.tsx:33-42` h2 "You · level 1 · experience 0 (level 2 at 3) · base 25 / 25"; `apps/web/src/play/BasePanel.tsx:50-54` h2 "Base — 25 / 25 health".
- suggested fix: Drop base health from the Players heading (the Base panel owns it) and move level and experience into the panel body under a short "You" / "Players" heading.
- source: web-fetch
- issue: #743
- fixed: (this commit)

### [x] [LOW] /debug — the intro never says the console always plays 1 player, and "It" reads as the log line
- pass: 84 (commit 53821b1)
- viewport: desktop
- category: comprehension
- observation: The Engine console has no Players control and always starts a 1-player run, while the home page says "1 to 4 players". The intro does not say so. "It always plays the standard rules" follows a sentence about log lines, so "It" reads as the log line.
- evidence: `apps/web/src/debug/DebugPage.tsx:40` createGame(defaultContent.config, msg.seed) with no setup (engine default 1 player); `DebugPage.tsx:113-115` "... in [brackets]. It always plays the standard rules, not a config saved on Config."
- suggested fix: Reword to "The console always plays 1 player under the standard rules, not a config saved on the Config page."
- source: web-fetch
- issue: #742
- fixed: (this commit)

### [x] [LOW] /play — the miniature limit counter explains its rule only in a title tooltip
- pass: 84 (commit 53821b1)
- viewport: mobile
- category: a11y
- observation: "Enemies 3 of 20 (miniature limit)" says what happens past the limit (a grunt becomes an elite) only in a title attribute. Touch and keyboard users cannot open it, and screen readers do not reliably read it. Keep the label: the rules term was chosen on purpose (pass fixing "(map limit)").
- evidence: `apps/web/src/play/PhaseBar.tsx:43-44` `<span data-testid="enemy-count" title={miniatureLimitText(state.config)}>`; `packages/content/src/ruleText.ts:1059` "At most 20 enemies stand on the map. Past that, a new grunt or elite turns the grunt nearest the base into an elite instead."
- suggested fix: Keep the label and expose the same sentence as visible text (a details toggle or a line in the log when it first applies) or via aria-describedby, not only a title.
- source: web-fetch
- issue: #741
- fixed: (this commit)

### [x] [LOW] /play — the next-step banner still puts two colons in one line during a Move, a Build and every Combat turn
- pass: 84 (commit 53821b1)
- viewport: desktop
- category: voice
- observation: The banner prints the phase with a colon, then a step text that starts with its own label and colon. The pass fixing "Player 2:" (issue #443) removed the co-op case only.
- evidence: `apps/web/src/play/NextStepBanner.tsx:27` "<strong>{phase}:</strong> {step}"; `apps/web/src/play/nextStep.ts:71` gives "Prepare: Move: click a highlighted hex (3 movement left), or stop moving"; `nextStep.ts:86` "Prepare: Build: click a highlighted hex ..."; `packages/content/src/ruleText.ts:572` gives "Combat: Play each card: Engage (roll to attack from where you stand) ...".
- suggested fix: Drop the inner label from the step texts ("Prepare: Click a highlighted hex to move (3 movement left), or stop moving"; "Combat: Play each card. Engage rolls to attack from where you stand ...") and pin them in the nextStep test.
- source: web-fetch
- issue: #740
- fixed: (this commit)

### [x] [MED] /play — the New run panel and the game screen never link the home page, where the round and the cards are explained
- pass: 84 (commit 53821b1)
- viewport: desktop
- category: comprehension
- observation: A visitor who opens Play from the nav gets the goal in one paragraph and the Players, Seed and Combat choices. The only link on the panel goes to the Config page, and the game screen has no link to the rules either. What a player starts with, how a round goes and what each card does are only on the home page.
- evidence: `apps/web/src/play/StartPanel.tsx:155` the only link is "Change the config"; `apps/web/src/play/PlayPage.tsx` game screen has no link to the home page.
- suggested fix: Add one line under the New run paragraph, "New here? The home page explains what you start with and how a round goes.", with "home page" linked to /.
- source: web-fetch
- issue: #739
- fixed: (this commit)

### [x] [LOW] /config — each Threat dice and Notoriety field repeats the whole calendar line, so one paragraph shows three times in a row
- pass: 83 (commit 829630c)
- viewport: desktop
- category: comprehension
- observation: calendarFieldText returns the full system line (ending with the Respite sentence) for every field of that system. The same paragraph shows under Threat dice at the start, Add a threat die every and Threat die faces, and again under the Notoriety fields. Starting base health had the same pattern and was fixed to show only its own sentence.
- evidence: Each of the three Threat dice fields: "Threat dice: ... The faces are ... A Respite gives each player who is not knocked out 3 health and the base 3 health, never above the maximum. Not in play: the Event Calendar is Off." (`packages/content/src/ruleText.ts:879`).
- suggested fix: Show the full system line once (under the Event Calendar field) and give each sub-field only the sentence about its own value.
- source: web-fetch
- issue: #733
- fixed: (this commit)

### [x] [LOW] /tiles — the lede names the Play page but does not link it
- pass: 83 (commit 829630c)
- viewport: desktop
- category: navigation
- observation: The Tile sheet's first sentence names the Play page, and the body has no links. A visitor who lands on /tiles first reaches the game only through the nav. The home page links every page it names.
- evidence: "The game on the Play page builds its map from these 9 tiles: 1 Base tile, 3 Countryside tiles and 5 Core tiles." (`apps/web/src/tiles/TileSheet.tsx:79`).
- suggested fix: Link "the Play page" to /play in the /tiles lede.
- source: web-fetch
- issue: #732
- fixed: (this commit)

### [x] [LOW] / — the Combat step and the enemy-move line say only "the spawn nodes spawn"; elite spawn nodes go unnamed
- pass: 83 (commit 829630c)
- viewport: desktop
- category: comprehension
- observation: The home page Combat step and enemy-move rule name only spawn nodes. The same page's Enemies line, /tiles and the rewritten /config helps name elite spawn nodes too (the /config wording was fixed in an earlier pass; these two builders were not).
- evidence: "First the enemies move, then the spawn nodes spawn and each Tower shoots." and "At each Combat, before the spawn nodes spawn, each enemy, oldest first, moves up to 2 hexes toward its target and stops next to it." vs "A spawn node gets 1 grunt at each Combat; an elite spawn node gets 1 elite at each Combat." (`packages/content/src/ruleText.ts:432`, `:657`).
- suggested fix: Write "the spawn nodes and elite spawn nodes spawn" in combatOpenText and enemyMoveText, and update their tests.
- source: web-fetch
- issue: #731
- fixed: (this commit)

### [x] [LOW] /config — calendar sub-fields write "the Event Calendar is Off" with a capital, while the Event Calendar line says "off"
- pass: 83 (commit 829630c)
- viewport: desktop
- category: voice
- observation: The off state of the Event Calendar is written two ways on one page. The Event Calendar line says "off"; the 10 calendar sub-fields say "Off" mid-sentence, which reads as a proper noun. Under another calendar the same template gives "the Event Calendar is Sundial".
- evidence: "The Event Calendar is off: every spawn node and elite spawn node spawns at each Combat"; Respite heal, Sundial lap, Threat dice at the start and others: "Not in play: the Event Calendar is Off." (`packages/content/src/ruleText.ts:874`, `${CALENDAR_NAMES[calendar.system]}`).
- suggested fix: Write "Not in play: the Event Calendar is off." when off, and "Not in play: the Event Calendar is set to Sundial." for the other calendars.
- source: web-fetch
- issue: #730
- fixed: (this commit)

### [x] [LOW] /credits — the enemy die face rows put two colons in one line
- pass: 82 (commit 00311bb)
- viewport: desktop
- category: voice
- observation: Each enemy die face row reads "Enemy die face: Hit (claw marks): drawn for this game", so the face name reads as a second label. The action die rows use one colon ("Blank die face (empty): drawn for this game"). Different from the Done row that capitalised the face names.
- evidence: "Enemy die face: Hit (claw marks): drawn for this game"; "Enemy die face: Miss (empty): ..."; "Enemy die face: Special (skull): ..." (`ASSETS.md:24-26`).
- suggested fix: Rename the ASSETS.md rows to "Hit enemy die face (claw marks)", "Miss enemy die face (empty)" and "Special enemy die face (skull)", and update the CreditsPage test.
- source: web-fetch
- issue: #723
- fixed: (this commit)

### [x] [LOW] /decisions — readings 11 and 14 still say "each node" spawns "enemy"; /config names both node kinds and says grunt and elite
- pass: 82 (commit 00311bb)
- viewport: desktop
- category: voice
- observation: The /config helps for the same two options now say "each spawn node ... 1 more grunt, and each elite spawn node 1 more elite" and "each spawn node and elite spawn node". The /decisions readings for those options still say "Each node" and "enemy", so the two pages describe the same option in different words.
- evidence: /decisions reading 11: "Each node spawns 1 more enemy per Combat every 4 rounds, with the usual spill-over and miniature limit." (`OPEN-QUESTIONS.md:79`, row 64); reading 14: "Each node spawns 1 enemy per 2 players, rounded up." (`OPEN-QUESTIONS.md:83`, row 68); /config Spawn ramp every: "Each spawn node spawns 1 more grunt, and each elite spawn node 1 more elite, every this many rounds."
- suggested fix: In OPEN-QUESTIONS.md rows 64 and 68 write "Each spawn node spawns 1 more grunt, and each elite spawn node 1 more elite, per Combat every 4 rounds, ..." and "Each spawn node and elite spawn node spawns 1 enemy per 2 players, rounded up."
- source: web-fetch
- issue: #722
- fixed: (this commit)

### [x] [LOW] /config — the Notoriety helps say "the threat climbs" while the label and the next help say "Notoriety climbs"
- pass: 82 (commit 00311bb)
- viewport: desktop
- category: voice
- observation: The field label names Notoriety as the thing that climbs, but its help and the Event Calendar help say "the threat" climbs. A first-time reader can take "the threat" for a second track. The "Rungs per elite near the base" help in the same section says "Notoriety climbs". Different from the Done row that renamed the option to "Notoriety ladder".
- evidence: Label "Notoriety climbs every"; help "The threat climbs 1 rung every this many rounds." (`config.meta.json:286`); Event Calendar help "Notoriety ladder: the threat climbs 1 rung every so many rounds" (`config.meta.json:223`); rule line "Notoriety ladder: the threat climbs 1 rung ..." (`packages/content/src/ruleText.ts:856`); "Rungs per elite near the base" help "Each time Notoriety climbs this many rungs, ...".
- suggested fix: Write "Notoriety climbs 1 rung ..." in the field help, the Event Calendar help and the rule line, and update the pinned tests.
- source: web-fetch
- issue: #721
- fixed: (this commit)

### [x] [MED] /config — the "Spawns scale with players" help says "calendar day", says "that number" for a count it never names, and does not say the extra elite stays at 1
- pass: 82 (commit 00311bb)
- viewport: desktop
- category: comprehension
- observation: The new Event Calendar sentence says "the calendar day", but only the Sundial has days; Threat dice have rolls and the Notoriety ladder has rungs. "that number" points back to a count the sentence never names. The sentence also leaves out that the extra elite at the node nearest the base is not multiplied: the engine multiplies only the per-node grunt and elite counts.
- evidence: "With an Event Calendar on, each count the calendar day gives a spawn node or elite spawn node is multiplied by that number instead." (`packages/content/data/config.meta.json:208`); engine `packages/engine/src/enemies/spawning.ts:121` `(node.kind === 'grunt' ? day.grunts : day.elites) * count`, `:129` `n < day.extraElites` (not scaled).
- suggested fix: Reword to "With an Event Calendar on, the calendar's count for each spawn node and elite spawn node is multiplied by this (1 for 1-2 players, 2 for 3-4); the extra elite nearest the base is not." and pin it in the config meta test.
- source: web-fetch
- issue: #720
- fixed: (this commit) — the help now says "the calendar's count for each spawn node and elite spawn node is multiplied by this (1 for 1-2 players, 2 for 3-4); the extra elite nearest the base is not."; `configMetaText.test.ts` pins it and bars "calendar day" and "that number".

### [x] [LOW] /config — the label "Rungs per nearest-base elite" does not read as a phrase
- pass: 81 (commit 2fc5c84)
- viewport: desktop
- category: voice
- observation: The Notoriety field label uses a hyphenated compound modifier that the plain rules style avoids; it only makes sense after reading the help.
- evidence: Label "Rungs per nearest-base elite" (`config.meta.json:297`); help "Each time Notoriety climbs this many rungs, 1 elite comes at the spawn node or elite spawn node nearest the base."
- suggested fix: Rename to "Rungs per elite near the base"; update any test that pins the label.
- source: web-fetch
- issue: #714
- fixed: (this commit) — the label now reads "Rungs per elite near the base"; `configMetaText.test.ts` pins it.

### [x] [LOW] /config — the Threat die faces help says "1 enemy" per Raid where the rewritten helps say grunt
- pass: 81 (commit 2fc5c84)
- viewport: desktop
- category: voice
- observation: The Threat die faces help says a spawn node spawns "1 enemy" per Raid, while the Notoriety and Spawn ramp helps now say "grunt" for the same thing. It ends "the spawn nodes spawn nothing" without saying whether elite spawn nodes are included, while the other rewritten helps name both kinds.
- evidence: "Raid (each spawn node spawns 1 enemy per Raid, and any Raid also brings 1 elite at each elite spawn node; with no Raid, the spawn nodes spawn nothing)" (`config.meta.json:278`) vs "Each spawn node spawns 1 more grunt, and each elite spawn node 1 more elite" (`config.meta.json:195`).
- suggested fix: Write "each spawn node spawns 1 grunt per Raid ... with no Raid, no spawn node or elite spawn node spawns".
- source: web-fetch
- issue: #713
- fixed: (this commit) — the Raid face now reads "each spawn node spawns 1 grunt per Raid ... with no Raid, no spawn node or elite spawn node spawns"; `configMetaText.test.ts` pins it.

### [x] [LOW] /config — the Spawn pressure section line names fields without quotes and shortens "Spawn ramp every"
- pass: 81 (commit 2fc5c84)
- viewport: desktop
- category: voice
- observation: The new section line names four fields without quote marks, so it reads as a run-on list of nouns, and it calls the "Spawn ramp every" field "the Spawn ramp". The Event Calendar help puts field labels in quotes, so the two lines follow different conventions.
- evidence: "An Event Calendar replaces only the Spawn ramp; New tile waits, Spawns scale with players and Spawn range still apply." (`config.meta.json:191`) vs Event Calendar help "(set in \"Add a threat die every\")".
- suggested fix: Reword to: An Event Calendar replaces only "Spawn ramp every"; "New tile waits", "Spawns scale with players" and "Spawn range" still apply.
- source: web-fetch
- issue: #712
- fixed: (this commit)

### [x] [LOW] /config — the Spawn ramp help says a calendar "sets its own ramp", a word no calendar help uses
- pass: 81 (commit 2fc5c84)
- viewport: desktop
- category: comprehension
- observation: None of the three calendar helps uses the word "ramp"; each describes its growth differently (a die every so many rounds, laps, rungs). A stranger cannot tell which calendar setting stands in for the ramp.
- evidence: "Not used while an Event Calendar is on; the calendar sets its own ramp." (`config.meta.json:195`); calendar helps "1 more threat die every this many rounds." / "After each lap, each number of grunts or elites a day spawns rises by 1, unless it is 0." / "The threat climbs 1 rung every this many rounds."
- suggested fix: Reword to "Not used while an Event Calendar is on; the calendar's own settings set how spawns grow."
- source: web-fetch
- issue: #711
- fixed: (this commit)

### [x] [MED] /config — the "Spawns scale with players" help gives a fixed count that is wrong under an Event Calendar
- pass: 81 (commit 2fc5c84)
- viewport: desktop
- category: comprehension
- observation: The Spawn pressure section line says "Spawns scale with players" still applies under an Event Calendar. The field help gives only a fixed count, 1 enemy per 2 players. Under a calendar the engine multiplies the calendar day's count instead, so a day of 2 grunts with 3 players gives 4 grunts per spawn node. A reader who follows the help gets the wrong number.
- evidence: Field help "When ticked, each spawn node and elite spawn node spawns 1 enemy per 2 players, rounded up (1 for 1-2 players, 2 for 3-4)." (`packages/content/data/config.meta.json:208`); `packages/engine/src/enemies/spawning.ts:121` `const perNode = (node.kind === 'grunt' ? day.grunts : day.elites) * count`.
- suggested fix: Add to the field help: "With an Event Calendar on, each count the calendar gives is multiplied by this (2 for 3-4 players)."; update the help test.
- source: web-fetch
- issue: #710
- fixed: (this commit)

### [x] [LOW] /config — only the Spawn ramp says what an Event Calendar does to it; the other Spawn pressure fields stay silent
- pass: 80 (commit 51346df)
- viewport: desktop
- category: comprehension
- observation: Spawn ramp says "Not used while an Event Calendar is on". Spawns scale with players, New tile waits and Spawn range say nothing, though the engine still applies all three under a calendar. A reader can take the whole section as switched off by a calendar.
- evidence: `config.meta.json:194-215`; `spawning.ts:118-121` "perNode = (node.kind === 'grunt' ? day.grunts : day.elites) * count" over `activeSpawnNodes`.
- suggested fix: Add one section line under Spawn pressure: "An Event Calendar replaces only the ramp; the other three fields still apply."
- source: web-fetch
- issue: #704
- fixed: (this commit)

### [x] [LOW] /config — the Supplies line says Build cards reach only Shop I and Training I but not what that means for the supplies
- pass: 80 (commit 51346df)
- viewport: desktop
- category: comprehension
- observation: The line describes 3 supplies (28 cards) drawn "from the highest level opened", then adds the Build-card note. The reader must work out that levels 2 and 3 never open under the defaults. Follow-on to the pass 79 row that added the note.
- evidence: "... Each draws from the highest level opened, or from a lower level when that one runs out. Build cards can buy only Shop I and Training I." (`packages/content/src/ruleText.ts:1411`, `suppliesText` + `upgradesReachNote`)
- suggested fix: End with "Build cards can buy only Shop I and Training I, so only the level 1 supplies open."
- source: web-fetch
- issue: #703
- fixed: (this commit)


### [x] [LOW] /config — the Spawn ramp help says an elite spawn node "spawns 1 more enemy"
- pass: 80 (commit 51346df)
- viewport: desktop
- category: voice
- observation: An elite spawn node only spawns elites. The Notoriety field on the same page already uses the exact wording.
- evidence: Spawn ramp every "Each spawn node and elite spawn node spawns 1 more enemy every this many rounds." vs Rungs per extra enemy "Each spawn node spawns 1 more grunt, and each elite spawn node 1 more elite, for every this many rungs." (`config.meta.json:194`, `:291`)
- suggested fix: "Each spawn node spawns 1 more grunt, and each elite spawn node 1 more elite, every this many rounds."
- source: web-fetch
- issue: #702
- fixed: (this commit). The help reads "Each spawn node spawns 1 more grunt, and each elite spawn node 1 more elite, every this many rounds."; `configMetaText.test.ts` pins it and bars "1 more enemy".

### [x] [MED] /config — the Event Calendar helps put the extra elite at "the spawn node nearest the base"; the engine picks either kind
- pass: 80 (commit 51346df)
- viewport: desktop
- category: comprehension
- observation: The page now treats spawn node and elite spawn node as two kinds, so "the spawn node nearest the base" reads as grunt spawn nodes only. The engine takes the nearest active node of either kind.
- evidence: Threat die faces "Elite (an elite at the spawn node nearest the base)"; Rungs per nearest-base elite "1 elite comes at the spawn node nearest the base." (`config.meta.json:277`, `:297`); `nodeNearestBase(state, nodes)` over `activeSpawnNodes` (`spawning.ts:128`).
- suggested fix: Write "at the spawn node or elite spawn node nearest the base" in both helps and in the matching calendar text in `ruleText.ts`.
- source: web-fetch
- issue: #701
- fixed: (this commit)

### [x] [MED] /config — two Spawn pressure helps and the Event Calendar "Off" text name only spawn nodes; the engine counts elite spawn nodes too
- pass: 80 (commit 51346df)
- viewport: desktop
- category: comprehension
- observation: Spawn ramp and Spawn range now name "spawn node and elite spawn node", but Spawns scale with players, New tile waits and the Event Calendar "Off" text still say only "spawn node". Read side by side, these three seem to leave elite spawn nodes out. The engine applies all three to both kinds (`spawnCount` multiplies both, `activeSpawnNodes` filters both by the delay).
- evidence: "each spawn node spawns 1 enemy per 2 players" and "before its spawn nodes spawn" (`packages/content/data/config.meta.json:207`, `:201`); "Off (default): every spawn node spawns at each Combat" (`config.meta.json:222`, `packages/content/src/ruleText.ts:841`); `packages/engine/src/enemies/spawning.ts:64-68`, `:118-121`.
- suggested fix: Write "each spawn node and elite spawn node spawns 1 enemy per 2 players", "before its spawn nodes and elite spawn nodes spawn" and "every spawn node and elite spawn node spawns at each Combat".
- source: web-fetch
- issue: #700
- fixed: (this commit)

### [x] [LOW] /config — Countryside tiles and Core tiles are number fields that only one value can save
- pass: 79 (commit 06318c5)
- viewport: desktop
- category: comprehension
- observation: Both fields accept 1 to 10, but the help says any value other than the Tile sheet count blocks saving, so only 3 and 5 can be saved. They are fixed values shown as settings; the Base group already lists its fixed values as having "no field here".
- evidence: /config Countryside tiles "The game has this many Countryside tiles. Rule 2.2." ... "These numbers must match the tile set on the Tile sheet, or the config cannot be saved."; /tiles "1 Base tile, 3 Countryside tiles and 5 Core tiles".
- suggested fix: Drop the two fields and add the tile counts to the "fixed in this build and have no field here" note, or show them read-only.
- source: web-fetch
- issue: #694
- fixed: (this commit)

### [x] [LOW] /config — the Supplies line describes level 2 and 3 supplies without the note that only Shop I and Training I can be bought
- pass: 79 (commit 06318c5)
- viewport: desktop
- category: comprehension
- observation: The Copies of each card line describes 3 supplies, one per level, each drawing from "the highest level opened". It does not add the note that the Base fields and the Skills revealed help already end with: Build cards can buy only Shop I and Training I, so levels 2 and 3 never open under the default rules.
- evidence: /config Copies of each card "The Shop offers cards from 3 supplies, one for each level from 1 to 3, with 2 copies of each card (28 cards in all)," ... "Each draws from the highest level opened, or from a lower level when that one runs out."; /config Base "Build cards can buy only Shop I and Training I."
- suggested fix: End the Supplies line with the same "Build cards can buy only Shop I and Training I." note when tiers II and III are out of reach.
- source: web-fetch
- issue: #693
- fixed: (this commit)

### [x] [LOW] /config — the Forced reveal every help leaves out "the tile deck is not empty"
- pass: 79 (commit 06318c5)
- viewport: desktop
- category: comprehension
- observation: Reading 63 and the engine place a tile only while the tile deck is not empty. Read alone, the /config help says a tile is placed every N quiet rounds with no end.
- evidence: /config "At round end, if no tile was revealed in this many rounds, the top tile of the tile deck is placed next to the map, in the free tile space nearest the base." (`packages/content/data/config.meta.json:184`); /decisions 63 "if no tile was revealed in the last 3 rounds and the tile deck is not empty"; `packages/engine/src/explore/explore.ts:54`.
- suggested fix: Add "and the tile deck is not empty" after "in this many rounds".
- source: web-fetch
- issue: #692
- fixed: (this commit)
- resolution: The Forced reveal every help now says "if no tile was revealed in this many rounds and the tile deck is not empty". A content test pins the sentence.

### [x] [LOW] /config — the Spawn ramp every help does not say it does nothing while an Event Calendar is on
- pass: 79 (commit 06318c5)
- viewport: desktop
- category: comprehension
- observation: The engine ignores `spawn.rampEvery` while an Event Calendar is on, because the calendar has its own ramp. Neither the Spawn ramp help nor the Event Calendar help says so, so a playtester who sets both cannot tell which one sets the spawns.
- evidence: /config Spawn ramp every "Each spawn node spawns 1 more enemy every this many rounds. Off (default): as in the written rules." (`packages/content/data/config.meta.json:194`); `packages/engine/src/enemies/spawning.ts` "The Event Calendar has its own ramp (laps, dice, rungs), so `spawn.rampEvery` does not stack."
- suggested fix: Add to the Spawn ramp help: "Not used while an Event Calendar is on; the calendar sets its own ramp."
- source: web-fetch
- issue: #691
- fixed: (this commit)
- resolution: The Spawn ramp every help now says "Not used while an Event Calendar is on; the calendar sets its own ramp." A content test pins the sentence.

### [x] [MED] /config — the Spawn ramp and Spawn range helps say "spawn node", but both options also act on elite spawn nodes
- pass: 79 (commit 06318c5)
- viewport: desktop
- category: comprehension
- observation: / and /tiles treat a spawn node (grunts) and an elite spawn node (elites) as two kinds of site. The Spawn ramp every and Spawn range helps name only "spawn node", while readings 64 and 70 say "each node" and the engine applies both options to elite spawn nodes too. A reader of /config will think elites are not affected.
- evidence: /config Spawn ramp every "Each spawn node spawns 1 more enemy every this many rounds."; Spawn range "A spawn node spawns only when a player figure, a Barricade, a Tower or any hex of the Base tile is within this many hexes." (`packages/content/data/config.meta.json:194`, `:212`); /tiles "Elite spawn node: It gets 1 elite at each Combat."; `packages/engine/src/enemies/spawning.ts` applies the count to both kinds.
- suggested fix: Write "Each spawn node and elite spawn node" in both helps.
- source: web-fetch
- issue: #690
- fixed: (this commit)
- resolution: The Spawn ramp every help now says "Each spawn node and elite spawn node spawns 1 more enemy" and the Spawn range help says "A spawn node or elite spawn node spawns only when". A content test pins both helps.

### [x] [LOW] /decisions — reading 70 says "the nearest grunt promotes" and "a Base tile hex", unlike rule 10.5 and /config
- pass: 78 (commit 0ef68d0)
- viewport: desktop
- category: voice
- observation: Rule 10.5 promotes "the grunt nearest to the base"; row 70 says only "the nearest grunt", nearest to nothing named. The same row anchors spawn range on "a Base tile hex", while /config and the ruleText clause say "any hex of the Base tile" (settled in an earlier pass).
- evidence: /decisions row 70: "each spills to the nearest empty hex, and the nearest grunt promotes at the miniature limit (20), every round." and "... a Barricade, a Tower or a Base tile hex spawn." (`OPEN-QUESTIONS.md:85`); `spec/01-spec-v2-rules.md` 10.5: "the grunt nearest to the base becomes an elite".
- suggested fix: Reword to "at the miniature limit (20) the grunt nearest the base becomes an elite" and "or any hex of the Base tile".
- source: web-fetch
- issue: #682
- fixed: (this commit)
- resolution: Reading 70 now says "at the miniature limit (20) the grunt nearest the base becomes an elite" and "any hex of the Base tile". A decisions test pins both wordings. docs/DECISIONS.md is regenerated.

### [x] [MED] /decisions — readings 64 and 70 still propose "every N rounds" and "within N hexes" with no value
- pass: 78 (commit 0ef68d0)
- viewport: desktop
- category: comprehension
- observation: The proposal lines on /decisions keep a placeholder N, and the Setting line shows only the default ("off"). The bot results under each reading never say which value was measured, so a reader cannot tell what "with the proposal 9" means. /config already says "Apply sets <label> to <value>" for the same proposals (pass 74).
- evidence: Row 64: "Each node spawns 1 more enemy per Combat every N rounds" then "Setting: Spawn ramp every: off" then "standard rules 10, with the proposal 9." Row 70: "Only nodes within N hexes of a player figure, ..." then "Setting: Spawn range: off". Source text: `OPEN-QUESTIONS.md:79` and `OPEN-QUESTIONS.md:85` (experiment values 4 and 4).
- suggested fix: Put the experiment value in the proposal text ("every 4 rounds", "within 4 hexes"), or render it from the same helper /config uses, so no N is left on the page.
- source: web-fetch
- issue: #681
- fixed: 2abf86a
- resolution: Readings 63, 64 and 70 now give the experiment value the bot measured: "in the last 3 rounds", "every 4 rounds", "within 4 hexes". A decisions test bars a placeholder "N rounds" or "N hexes" from every open reading. docs/DECISIONS.md is regenerated.

### [x] [LOW] /config — the "Rungs per extra enemy" help leaves out the extra elite
- pass: 77 (commit cdf3e8d)
- viewport: desktop
- category: comprehension
- observation: The field help says each spawn node spawns 1 more enemy for every so many rungs. The engine also gives each elite spawn node 1 more elite for the same rungs. The Notoriety rule line covers both; the field help does not.
- evidence: `packages/content/data/config.meta.json:289-292` "Each spawn node spawns 1 more enemy for every this many rungs."; `packages/engine/src/enemies/calendar.ts:137-138` `grunts: 1 + extra, elites: 1 + extra`.
- suggested fix: Help: "Each spawn node spawns 1 more grunt, and each elite spawn node 1 more elite, for every this many rungs."
- source: web-fetch
- issue: #675
- fixed: (this commit)

### [x] [LOW] / — no page says the player picks the base hex where their figure starts or comes back
- pass: 77 (commit cdf3e8d)
- viewport: desktop
- category: comprehension
- observation: /play opens with "Click a highlighted base hex to place your figure" and asks the same after a knockout. The "What you have" block on / gives health, dice, Skills and deck but no start position, and the knockout line says the player "comes back ... on a free base hex", which reads as automatic.
- evidence: `apps/web/src/play/nextStep.ts:44-47`; `packages/content/src/ruleText.ts:39` "A player at 0 health is knocked out and comes back at the start of the next round on a free base hex, with ..."
- suggested fix: Add "Each player places their figure on a free base hex." to "What you have", and make the knockout line read "on a free base hex of their choice".
- source: web-fetch
- issue: #674
- fixed: (this commit)

### [x] [LOW] /play — the next-step banner calls the Skill draft, the Skill swap and the starter return a "Reward" phase
- pass: 77 (commit cdf3e8d)
- viewport: desktop
- category: voice
- observation: The banner labels three steps "Reward". No other page uses that word: / and the draft dialog say "Skill draft", and the phase bar shows only Prepare and Combat. Returning a starter card after a Shop buy is a cost, not a reward.
- evidence: `apps/web/src/play/nextStep.ts:41-43` `step('Reward', 'Choose a Skill to keep')`, `step('Reward', 'Choose a Skill to replace')`, `step('Reward', 'Choose a starter card to return')`; draft dialog title "Skill draft: keep a Skill" (`packages/content/src/ruleText.ts`).
- suggested fix: Label the draft and swap steps "Skill draft" and the starter-return step "Shop".
- source: web-fetch
- issue: #673
- fixed: (this commit)

### [x] [LOW] /config — the target order line says the tie goes to a player first, but a player at equal distance never wins
- pass: 77 (commit cdf3e8d)
- viewport: desktop
- category: comprehension
- observation: The Enemy target order line first says an enemy turns to a player only when the player is at least 2 hexes nearer, then says that between equally near targets an enemy picks a player first. Read literally, the two sentences conflict. The engine adds the 2-hex pull to the player's distance before the tie-break, and the line does not say so.
- evidence: `packages/content/src/ruleText.ts:619-624` "Enemies head for the nearest Barricade, Tower or base hex and turn to a player only when the player is at least 2 hexes nearer. Between equally near targets they pick a player, then a Tower, then a Barricade, then the base."; `packages/engine/src/enemies/targets.ts:51-53` (`rankDistance` adds `playerPullDistance` for a player).
- suggested fix: Say "A player exactly 2 hexes nearer ties with the structure and wins the tie. Other ties go to a Tower, then a Barricade, then the base."
- source: web-fetch
- issue: #672
- fixed: (this commit)
- resolution: with a pull above 0 the line now adds "A player exactly 2 hexes nearer ties with a structure." and the tie-break sentence reads "Between tied targets they pick ...". With no pull the old sentence stays. A content unit test pins the default line and a 1-hex pull.

### [x] [MED] /config — the Event Calendar help says each Sundial lap makes every day harder; the Sundial lap help and the engine leave 0-enemy days at 0
- pass: 77 (commit cdf3e8d)
- viewport: desktop
- category: voice
- observation: The Event Calendar help says each lap of the Sundial makes every day harder. The Sundial lap help on the same page says a grunt or elite count rises only "unless it is 0", and the engine agrees, so Dawn (0 grunts, 0 elites) never gets harder. Two help texts on one page disagree.
- evidence: `packages/content/data/config.meta.json:222` "Sundial: a ring of 8 days, among them Dawn (no enemies), Harvest, Feast and Blood Moon; each lap makes every day harder."; `config.meta.json:251` "After each lap, each number of grunts or elites a day spawns rises by 1, unless it is 0."; `packages/engine/src/enemies/calendar.ts:64` `const up = (n) => (n > 0 ? n + era : 0)`.
- suggested fix: Change "each lap makes every day harder" to "each lap adds 1 grunt or elite to every day that spawns them".
- source: web-fetch
- issue: #671
- fixed: (this commit)
- resolution: the Event Calendar help now reads "each lap adds 1 to every grunt or elite count above 0, so Dawn stays empty.", which agrees with the Sundial lap help and the engine. A content unit test pins both help texts.

### [x] [LOW] /decisions — the meta description leaves out the "Decided recently" section
- pass: 76 (commit d0f63ae)
- viewport: desktop
- category: seo
- observation: The search and share description names the open readings, their settings and the open checks, but not the recent rulings. The page shows a "Decided recently" section, and the home page link text for /decisions already names "recent rulings".
- evidence: `apps/web/src/routes.tsx:80` "The rule readings the game plays with while they wait on the designer, the setting each one uses and the open checks."; `apps/web/src/decisions/DecisionsPage.tsx:153` "Decided recently"; `apps/web/src/home/HomePage.tsx:116-117` "(open rule readings, open checks and recent rulings)".
- suggested fix: Change the description to "Open rule readings, the setting each one uses, open checks and recent rulings."
- source: web-fetch
- issue: #662
- fixed: (this commit)
- resolution: the /decisions description now reads "Open rule readings, the setting each one uses, open checks and recent rulings.", the same parts the home page link names. A routes unit test pins it.

### [x] [LOW] /config — the Base note on fixed values leaves out the upgrade prices and the Tower range, and "Shop prices" is ambiguous
- pass: 76 (commit d0f63ae)
- viewport: desktop
- category: comprehension
- observation: The Base note says which values have no field, but it does not name the base upgrade prices (Shop I 4, Training I 3 materials) or the Tower range (2), which also have no field. "Shop prices" can mean the Shop I price in materials or the Shop card price in currency. The note sits in the Base section, away from the Shop section that states the card price.
- evidence: `packages/content/data/config.meta.json:66` "Barricade and Tower costs, health and damage, Shop prices and the currency each enemy gives are fixed in this build and have no field here."; upgrade costs only in `packages/content/data/upgrades.json:8,32`; Tower range only in `packages/content/data/defenses.json:21`.
- suggested fix: Reword to "Barricade and Tower costs, health, damage and range, the base upgrade prices, the Shop card price and the currency each enemy gives are fixed in this build and have no field here."
- source: web-fetch
- issue: #661
- fixed: (this commit)
- resolution: the Base group note now reads "Barricade and Tower costs, health, damage and range, the base upgrade prices, the Shop card prices and the currency each enemy gives are fixed in this build and have no field here." Shop card prices is plural because cards cost 3, 5 or 8. The config e2e pins the new note.

### [x] [MED] /config — the intro says any rule value can be changed, but defense and Shop prices have no field
- pass: 75 (commit 1f9cf15)
- viewport: desktop
- category: comprehension
- observation: The intro says every rule value can be changed. The Barricade cost and health, the Tower cost, health, damage and range, the Shop card price and the currency per enemy have no field on the page; they live in `packages/content/data/defenses.json`, not in the config. No note says these values are fixed. A playtester who wants to tune defenses cannot tell whether the page supports it.
- evidence: /config "Change any rule value or option for playtests." (`apps/web/src/config/ConfigPage.tsx:879`; route description `apps/web/src/routes.tsx:62` "Change any rule value or option for a playtest."); / "A Barricade costs 2 materials and has 4 health."; `packages/content/data/config.meta.json` has no Barricade, Tower or card-price key.
- suggested fix: Say "Change most rule values and options for playtests." in both places, and add a Base section note: "Barricade, Tower and Shop prices are fixed in this build."
- source: web-fetch
- issue: #650
- fixed: (this commit)
- resolution: the /config intro and the route description now say "Change most rule values and options"; the Base group carries the note "Barricade and Tower costs, health and damage, Shop prices and the currency each enemy gives are fixed in this build and have no field here." The config e2e pins the intro and the Base group description.

### [x] [LOW] / — the tagline says "build your dice", but no page says how to build a die
- pass: 74 (commit 81ddd5b)
- viewport: desktop
- category: comprehension
- observation: The tagline promises building dice. The home page says every action die has the same 6 fixed faces and the only die growth is 1 more die at each level. What the player builds is the deck (Shop cards) and the Skills (Training drafts).
- evidence: "Defend the base together, build your dice, survive one more round." vs "An action die has 6 faces: Sword, Wand, Bow, Shield, Star (fits any Skill slot) and Blank (no effect)." and "At each new level, every player gets 1 more action die."
- suggested fix: Change the tagline to name what grows (for example "gain dice, cards and Skills"), or add one line on / that says what building your dice means.
- source: web-fetch
- issue: #644
- fixed: (this commit)
- resolution: the tagline stays (it is the project line in plan/bearings.md and on the og-card); / now opens "How you grow" with "Building your dice means growing what you roll and what you roll for: more action dice as you level, more cards from the Shop and more Skills from Training. The faces on each die stay the same." A HomePage test pins the line and its place.

### [x] [LOW] / and /config — the link to /play has three different labels
- pass: 74 (commit 81ddd5b)
- viewport: desktop
- category: voice
- observation: The one action of going to /play to start a run is "Start a run" on the home page, "Play" in the nav and "Set up a run" in the /config footer.
- evidence: /: "Start a run"; nav: "Play"; /config footer: "Save config", "Reset to the standard rules", "Set up a run"
- suggested fix: Use one call-to-action label on / and /config (for example "Start a run" on both); the nav can stay "Play".
- source: web-fetch
- issue: #643
- fixed: (this commit)

### [x] [LOW] / and /config — the Gather condition leaves out "no enemy on the node"
- pass: 74 (commit 81ddd5b)
- viewport: desktop
- category: comprehension
- observation: The /tiles legend and the /play log say Gather needs a node with no enemy on it. The home page's Prepare card line and the /config "Gather needs a node" help give the node condition but not the enemy condition.
- evidence: /tiles: "Play a card's Gather option on a gathering node with no enemy on it to get its materials"; /: "In Prepare, Move gives 2 movement (1 per step), Gather gathers 2 materials on a gathering node"; /config: "When ticked (default), Gather gives the card's materials only on an unspent gathering node, and spends it."
- suggested fix: Add "with no enemy on it" to the Gather sentence on / and to the "Gather needs a node" help on /config.
- source: web-fetch
- issue: #642
- fixed: (this commit)

### [x] [MED] /config — the proposals never say what value Apply sets
- pass: 74 (commit 81ddd5b)
- viewport: desktop
- category: comprehension
- observation: None of the 6 proposals on /config gives the value its Apply button sets. The text uses vague amounts ("for a while", "more enemies", "near"). /decisions gives the value for only some readings (reading 67 gives 1; reading 70 still says "N hexes"), so a playtester cannot tell what the measured bot results were run with.
- evidence: "When no tile was revealed for a while, the top tile is placed next to the map"; "Each spawn node spawns more enemies as the run goes on."; "Only nodes near a player figure, a Barricade, a Tower or any hex of the Base tile spawn"; /decisions reading 70: "Only nodes within N hexes of a player figure..."
- suggested fix: Put the exact value from each proposal's config change into its line (for example "within 2 hexes", "every 3 rounds"), generated from the proposal data, not hand-typed.
- source: web-fetch
- issue: #641
- fixed: (this commit) - each proposal on /config now says "Apply sets <label> to <value>. With it: <rule line>", generated from the proposal options by `proposalSetsText`

### [x] [LOW] /decisions — "Decided recently" headings still ask the open question; the ruling is only in the text below
- pass: 73 (commit ef967e7)
- viewport: desktop
- category: comprehension
- observation: Most items under "Decided recently" keep the question as their heading. A reader scanning the headings cannot see what was decided without reading each body. Rows 30, 55, 73, 74, 75, 76 and 77 read this way.
- evidence: "76. What does a step onto a hex next to an enemy cost? (rule 6.9, decided 2026-10-09)" then "1, like any step, as in the written rules (6.9)."; "75. How many times may a Skill fire in one exchange or engagement? ..." then "Any number of times".
- suggested fix: Lead each Decided recently item with a one-line ruling (for example "76. A step next to an enemy costs 1, like any step") and put the original question in the text below it.
- source: web-fetch
- issue: #633
- fixed: (this commit) — each "Decided recently" item leads with a one-line ruling from `packages/content/data/rulings.json` (for example "76. A step next to an enemy costs 1, like any step"); the question it answered is on a "Question:" line below; a decided row with no ruling keeps its question as the heading

### [x] [LOW] /decisions — "Decided recently" sorts by decision date, but no date heading shows it, so row 72 comes after row 74
- pass: 73 (commit ef967e7)
- viewport: desktop
- category: navigation
- observation: The list runs 7, 30, 49 ... 73, 74, then 72, 75, 76, 77. The break is the change from rows decided 2026-10-11 to rows decided 2026-10-09, but the date shows only at the end of each long heading. A reader looking for a row by number sees an unexplained jump.
- evidence: Item order: "73. Under engagements, does siege follow ..." -> "74. Do rows 65 ... and 69 ... apply under engagements? ..." -> "72. Combat as engagements instead of exchanges (designer playtest). (rule 7.7-7.13, decided 2026-10-09)" -> "75. ...".
- suggested fix: Group the items under one subheading per decision date (newest first), with rows in number order inside each group.
- source: web-fetch
- issue: #632
- fixed: (this commit) — "Decided recently" has one subheading per decision date, newest first ("Decided on 2026-10-11", "Decided on 2026-10-09"), rows in number order inside each; item headings no longer repeat the date

### [x] [LOW] / — the lede repeats the tagline's "defend the base" and does not say what a player does
- pass: 73 (commit ef967e7)
- viewport: desktop
- category: voice
- observation: The tagline and the lede under it both say to defend the base. Neither says what a player does on a turn (move, gather and build on a hex map, then fight enemies with dice and cards). The first sentence that says so is in "What you have".
- evidence: "Defend the base together, build your dice, survive one more round." followed by "A co-op survival dice-builder for 1 to 4 players on one screen: all players defend one base."
- suggested fix: Replace the lede's second clause with the core actions, for example "move, gather and build on a hex map, then fight the enemies with your cards and dice", built from ruleText if it names rule terms.
- source: web-fetch
- issue: #631
- fixed: (this commit) — the / pitch now reads "A co-op survival dice-builder for 1 to 4 players on one screen: each round you move, gather materials and build on a hex map, then fight the enemies with your cards and dice."; a unit test pins it and checks "defend" appears once

### [x] [LOW] /decisions — the headings of readings 64, 70 and 73 run to 40-50 words with stacked bracket tags
- pass: 72 (commit e0f1a8b)
- viewport: desktop
- category: voice
- observation: Each of these headings holds a full reading plus a stack of bracketed tags; 73 nests brackets inside brackets. The list of readings is hard to scan and breaks the short, plain voice. Reading 68's heading also holds a row link and the tag "core loop", which no page explains.
- evidence: 73: "a Tower or the base? (rule 7.11, 7.12, engagements (siege), decided 2026-10-11)"; 70: "miniature limit (20), every round. (not in the written rules, physical edition)"; 68: "materials per player fall with players ([row 67](#q-67)). (rule 16, core loop)"
- suggested fix: Cut each heading to a short question of 20 words or fewer; move the explanation, the row link and the rule/status tags into the reading body.
- source: web-fetch
- issue: #624
- fixed: (this commit) — the 4 questions are 13 words or fewer; the context and the row link moved into each reading; heading tags drop "core loop" and "engagements (siege)"

### [x] [LOW] /decisions and /config — readings say "the sim", which no page explains
- pass: 72 (commit e0f1a8b)
- viewport: desktop
- category: voice
- observation: Readings 64 and 68 explain results with "the sim" and "Defender bot". /config describes both bots but also says "the sim"; /decisions describes neither.
- evidence: /decisions 68: "More than half the runs were stopped, so that median is the round the sim stopped a run, not the round the base fell."; /config: "the round the sim stopped a run."
- suggested fix: Say "the bot" instead of "the sim" on both pages, and give /decisions the same one-line bot descriptions /config uses.
- source: web-fetch
- issue: #623
- fixed: (this commit) — the note says "the round a run was stopped"; /decisions shows the bot descriptions

### [x] [LOW] /decisions — bot results use "X, now Y" without saying which number is the proposal
- pass: 72 (commit e0f1a8b)
- viewport: desktop
- category: comprehension
- observation: In the measured blocks, "now" does not say which number is the standard rules and which is the proposal, and the two lines of one result use two shapes (a clause, then a label and colon).
- evidence: 68: "Defender bot: the median run reaches round 24, now 23."; 64: "Runs stopped with the base still standing: 26, now 1."
- suggested fix: Name both numbers, for example "Standard rules: 26. With the proposal: 1.", in one pattern for every result line.
- source: web-fetch
- issue: #622
- fixed: (this commit)
- resolution: Every result line now names both numbers in one shape: "Default bot, median end round: standard rules 6, with the proposal 8." and "Runs stopped with the base still standing: standard rules 26, with the proposal 1." An unchanged number reads "10 with or without the proposal". A proposals test bans ", now " in every measured line.

### [x] [LOW] /decisions — reading 9 calls a stronger Skill both a "tier" and a "level 3 version"
- pass: 72 (commit e0f1a8b)
- viewport: desktop
- category: comprehension
- observation: Reworded reading 9 uses "tier" and "level" for the same idea in one sentence, and reading 46 points back to "tiers". Elsewhere on the site, levels belong to players and Build cards, not Skills.
- evidence: 9: "add upgraded Skill tiers (for example a level 3 version of a Skill) so a late draft is never wasted."; 46: "see [row 9](#q-9) (Skill caps experiment and upgraded Skill tiers)."
- suggested fix: Use one plain phrase, for example "a stronger version of a Skill", in both readings, and drop "level 3".
- source: web-fetch
- issue: #621
- fixed: (this commit)

### [x] [LOW] /decisions — readings 9 and 46 use a Skill name no page introduces, bot jargon, and a verbless answer
- pass: 71 (commit 1313132)
- viewport: desktop
- category: voice
- observation: Reading 9 names "Fireball III", which no public page introduces, and gives a bot report in engine terms. Reading 46 gives its whole answer as a fragment with no verb.
- evidence: Reading 9: "add upgraded Skill tiers (for example Fireball III)" ... "Bot report: caps of 4, 6 and 8 give identical batches; runs are too short for a cap to bind (keep 6, re-run with longer runs)." Reading 46: "Must (11.9) in the current engine."
- suggested fix: Write "for example a level 3 version of a Skill", "Bot runs give the same results with 4, 6 or 8 slots; runs end before the slots fill", and "The game makes the kept Skill replace one (rule 11.9)."
- source: web-fetch
- issue: #615
- fixed: (this commit) — reading 9 says "a level 3 version of a Skill" and gives the bot report in slots; reading 46 opens "The game makes the kept Skill replace one (rule 11.9)."; docs/DECISIONS.md regenerated

### [x] [LOW] /decisions — reading 68 still counts "seats"; /config labels the option "Spawns scale with players"
- pass: 71 (commit 1313132)
- viewport: desktop
- category: voice
- observation: Reading 68 uses "seats" and "seat scaling". /config names the same option "Spawns scale with players" and counts players, so a visitor who follows the setting meets a different word.
- evidence: Reading 68: "regardless of seats, player damage scales with seats" ... "Proposed: seat scaling. Each node spawns 1 enemy per 2 seats, rounded up." /config: "When ticked, each spawn node spawns 1 enemy per 2 players, rounded up (1 for 1-2 players, 2 for 3-4)."
- suggested fix: Change "seats" to "players" in reading 68, and "seat scaling" to the /config name "Spawns scale with players".
- source: web-fetch
- issue: #614
- fixed: (this commit) — reading 68 now says "players" and names the proposal "Spawns scale with players", as /config does; docs/DECISIONS.md regenerated

### [x] [LOW] /decisions — decided row 75 cites "7.8 step 6" in its heading and "7.8 step 5" in its body for the same rule
- pass: 71 (commit 1313132)
- viewport: desktop
- category: comprehension
- observation: The heading and the body of row 75 give different step numbers of rule 7.8 for the same rule.
- evidence: Heading: "How many times may a Skill fire in one exchange or engagement? (rule 18.1, 7.8 step 6, decided 2026-10-09)". Body: "Now in the written rules: a Skill fires again each time dice fill it again (7.8 step 5)". Source: `OPEN-QUESTIONS.md` row 75 rule column "18.1, 7.8 step 6".
- suggested fix: Check Spec v2 7.8 and use the one correct step number in both the rule column and the reading.
- source: web-fetch
- issue: #613
- fixed: (this commit) — row 75's rule column now reads "18.1, 7.8 step 5", the Spec v2 step where a Skill fires again; docs/DECISIONS.md regenerated

### [x] [MED] /decisions — readings 64 and 70 count "0 to 13" spawn nodes; / and /tiles split them into 8 spawn nodes and 5 elite spawn nodes
- pass: 71 (commit 1313132)
- viewport: desktop
- category: comprehension
- observation: Reading 64 says spawns per Combat equal revealed spawn nodes, 0 to 13 with 8 tiles. /tiles gives 8 spawn nodes (1 grunt each) and 5 elite spawn nodes (1 elite each); the 13 only works if both kinds count under one name.
- evidence: Reading 64: "spawns per Combat equal revealed spawn nodes (0 to 13 with 8 tiles)". /tiles: each Countryside tile has "1 spawn node", each of the 5 Core tiles "1 spawn node and 1 elite spawn node". /: "A spawn node gets 1 grunt at each Combat; an elite spawn node gets 1 elite at each Combat."
- suggested fix: Write "spawns per Combat equal revealed spawn nodes and elite spawn nodes (0 to 13: 8 spawn nodes, 5 elite spawn nodes)".
- source: web-fetch
- issue: #612
- fixed: (this commit) — reading 64 counts "revealed spawn nodes and elite spawn nodes (0 to 13 with 8 tiles: 8 spawn nodes, 5 elite spawn nodes)"; reading 70 splits its 13 the same way.

### [x] [MED] /decisions — decided row 73 calls rule 7.11 the rule where an enemy next to a player does not attack a defense; row 7 cites 7.11 as the siege rule
- pass: 71 (commit 1313132)
- viewport: desktop
- category: comprehension
- observation: Row 73 asks about "rule 7.11, where an enemy next to a player does not attack a Barricade, a Tower or the base" and says both rules apply to exchanges only. Row 7 on the same page cites 7.11 as the written end-of-Combat siege rule, which / describes under the default Engagements Combat. One rule number names two opposite rules.
- evidence: Row 73: "and rule 7.11, where an enemy next to a player does not attack a Barricade, a Tower or the base?" ... "Both rules apply to exchanges only." Row 7: "Now in the written rules: when Combat ends, each enemy next to a Barricade, a Tower or the base hits one of them (7.11, Table 5)". /: "When Combat ends, each enemy next to a Barricade, a Tower or the base hits one of them ... even when it is next to a player too".
- suggested fix: Drop "rule 7.11" from row 73's question, or name the older Exchanges rule it means, so 7.11 always names the siege step.
- source: web-fetch
- issue: #611
- fixed: (this commit) — row 73's question names "the Spec v1 rule (old 7.11)"; its answer cites Spec v2 rule 7.11 for the siege.

### [x] [LOW] /decisions — reading 4's setting note "(This row names 8; the game uses 10.)" does not say which is the proposal
- pass: 70 (commit 1077884)
- viewport: desktop
- category: voice
- observation: The setting line gives two numbers in a bracketed aside. A visitor cannot tell that 10 is the current value and 8 the proposal, or what "this row" means on a page that calls its items readings.
- evidence: /decisions reading 4: "Tiles revealed: 10 (This row names 8; the game uses 10.)"; `OPEN-QUESTIONS.md:19` setting `milestones.tilesRevealed: 8`.
- suggested fix: Render the note as two sentences: "The game uses 10. This reading proposes 8."
- source: web-fetch
- issue: #604
- fixed: (this commit) — every setting note on /decisions reads "(The game uses 10. This reading proposes 8.)"

### [x] [LOW] /decisions — decided reading 65 still asks its question with pre-Spec-v2 numbers (hand 3, a grunt deals 8 per round)
- pass: 70 (commit 1077884)
- viewport: desktop
- category: comprehension
- observation: The pass 17-era fix put the Spec v2 answer into reading 65, but its question still states the old numbers in the present tense. / says draws of 5 and a grunt deals 1 damage, so a visitor who reads the question first gets the wrong numbers.
- evidence: `OPEN-QUESTIONS.md:80` "deck 10 with hand 3 gives 4 exchanges per Combat (deck 6 gave 2) ... One adjacent grunt deals 8 per round against 15 health"; /config "draws of 5"; / "a grunt deals 1 damage, an elite 3".
- suggested fix: Put the question in the past tense and mark it as the old rules ("Under Spec v1, with a hand of 3, ..."), leaving the decided answer unchanged.
- source: web-fetch
- issue: #603
- fixed: (this commit). Reading 65's question now reads "Under Spec v1, exchange count was coupled to deck size ... One adjacent grunt dealt 8 per round ... The Spec v1 question: should each enemy attack only once per Combat?" The decided answer is unchanged. A DecisionsPage test pins the Spec v1 framing and the past tense. docs/DECISIONS.md regenerated.

### [x] [LOW] /decisions — reading 63 cites row 62, which the page does not show, for a claim row 62 itself says no longer holds
- pass: 70 (commit 1077884)
- viewport: desktop
- category: comprehension
- observation: Reading 63 says "A run where nobody steps off the Base tile never ends (row 62)." Row 62 is superseded, so it is in neither the open list nor "Decided recently", and the visitor cannot follow the reference. Row 62 says phase 21 removed the wave track and every spawn node spawns at every Combat.
- evidence: `OPEN-QUESTIONS.md:78` "never ends (row 62)"; `OPEN-QUESTIONS.md:77` status "superseded 2026-10-04 (phase 21: there is no wave track; every spawn node spawns at every Combat)"; /decisions open list: 4, 9, 12, 17, 46, 56, 57, 58, 61, 63, 64, 66, 67, 68, 70, 78, 79.
- suggested fix: Drop "(row 62)" from reading 63 and say the reason in place (spawns happen only on revealed tiles), with a test that every "row N" reference on /decisions points to a row the page lists.
- source: web-fetch
- issue: #602
- fixed: (this commit). Reading 63 drops "(row 62)" and says the reason in place: "So a run where nobody steps off the Base tile meets no enemies and never ends." A DecisionsPage test pins the wording and that row 63 cites no row 62; the hidden-row link example moves to row 56's "row 15". docs/DECISIONS.md regenerated.

### [x] [MED] /decisions — reading 78 says 2 milestones are out of reach; / and /config say 3
- pass: 70 (commit 1077884)
- viewport: desktop
- category: comprehension
- observation: Reading 78 names 2 blocked milestones ("Buy 3 base upgrades" and "Fire Arcane Rain"). The home page says "With these rules 3 are out of reach", and /config marks three milestones out of reach (base upgrades, tiles revealed, Arcane Rain). Reading 78 does not say that the third, "Reveal 10 tiles", is reading 4, so the counts look like they contradict each other.
- evidence: `OPEN-QUESTIONS.md:93` "so 2 milestones are out of reach: \"Buy 3 base upgrades\" (0 of 200 bot runs) and \"Fire Arcane Rain\""; / "With these rules 3 are out of reach".
- suggested fix: In reading 78, add one sentence: "The third, Reveal 10 tiles, is reading 4." (link row 4).
- source: web-fetch
- issue: #601
- fixed: (this commit). Reading 78 adds: The third out-of-reach milestone, "Reveal 10 tiles", is row 4. On /decisions "row 4" links to that reading; a content test pins the sentence and a DecisionsPage test pins the #q-4 link. docs/DECISIONS.md regenerated.

### [x] [LOW] /config — "Enemy miniature limit" has no heading of its own, so in heading order it falls under Experience
- pass: 69 (commit 6ff71a4)
- viewport: desktop
- category: comprehension
- observation: The field is a top-level key, so it renders loose in the root Rules group, between the Experience box and the "Forced reveal (experiment)" box. On screen it sits outside both boxes with no label of its own. In the heading outline (screen reader, page text) it comes after the Experience h2 and before the next h2, so it reads as an experience setting.
- evidence: /config page text order: Experience > "Experience for level 2", "Step increase", "Extra experience for an elite", "Level up when an elite spawns", "Enemy miniature limit" ("The most enemies on the map. ..."), then "Forced reveal (experiment)". `packages/content/data/config.meta.json:146-177` (`miniatureLimit` is top level, between `experience.*` and `clock`).
- suggested fix: Give the root-level fields a heading of their own (for example "Enemies" or "General"), or render them before the first group, so no loose field sits between two sections; pin the order in the ConfigPage test.
- source: web-fetch
- issue: #591
- fixed: (this commit). The /config form renders a group's own fields before its nested groups, so the limit sits first, under the plain Rules legend and before the Players section; a ConfigPage test pins it and fails if any field follows a nested group.

### [x] [LOW] /config — the Knockout label "Health on return: 1 part in" is an unfinished phrase
- pass: 68 (commit 6816997)
- viewport: desktop
- category: comprehension
- observation: The label only makes sense after you read the help below it. The value is a divisor (2 = half), and the label does not say so in words.
- evidence: Label: "Health on return: 1 part in". Help: "2 (default): a knocked-out player comes back ... with half their maximum health ... 1: full health. 3: one third. 4: one quarter."
- suggested fix: Label it "Health on return (2 = half)", or show the options as Full, Half, One third and One quarter if the field renderer supports labelled choices for a number field.
- source: web-fetch
- issue: #586
- fixed: (this commit). The label now reads "Health on return (2 = half)", so the divisor reads in words before the help; a configMetaText test pins it and fails on "part in".

### [x] [LOW] /config — several field helps open on a unit noun with no main verb ("Movement a Move pays to enter ...")
- pass: 68 (commit 6816997)
- viewport: desktop
- category: voice
- observation: Some helps start with a bare noun and a relative clause, so the first sentence has no main verb. Read aloud, they sound broken, which is not the short, plain ASD-STE100 voice.
- evidence: "Movement a Move pays to enter a hex next to an enemy." "Movement a step off the map edge costs." "Materials a Gather gives on a spent node or off any node."
- suggested fix: Open each with a full sentence, for example "The movement that a step next to an enemy costs." and "The materials that a Gather gives on a spent node or off any node." Update the pinned tests in configMetaText.test.ts and e2e/config.spec.ts.
- source: web-fetch
- issue: #585
- fixed: (this commit). The five verbless helps now open on a full sentence: "A Move pays this much movement to enter a hex next to an enemy.", "A step off the map edge costs this much movement.", "A Gather gives this many materials on a spent node or off any node.", "A Hit face deals this much damage to the player." and the same for a Special face. A configMetaText test fails on any help that opens on a bare unit noun.

### [x] [LOW] /tiles — the Base legend price line "Shop I costs 4 materials, Training I 3." drops the verb and unit for Training I
- pass: 68 (commit 6816997)
- viewport: desktop
- category: voice
- observation: "Training I 3" reads as a name followed by a number. The same sentence is in ruleText, so the / page and the /tiles legend share it.
- evidence: /tiles Base legend: "Stand on the Base tile and play a Build card to buy an upgrade with materials: Shop I costs 4 materials, Training I 3."
- suggested fix: Write "Shop I costs 4 materials. Training I costs 3 materials." and update ruleText.test.ts and TileView.test.tsx.
- source: web-fetch
- issue: #584
- fixed: (this commit)

### [x] [LOW] /config — "Gather needs a node" is ticked, yet "Gather off a node" above 0 lets Gather give materials off a node; the tick box help does not say so
- pass: 68 (commit 6816997)
- viewport: desktop
- category: comprehension
- observation: The tick box help says Gather gives materials only on an unspent node. The Gather off a node field works only while that box is ticked, and then gives materials off a node. The two helps contradict each other unless you read both.
- evidence: Gather needs a node: "When ticked (default), Gather gives materials only on an unspent gathering node, and spends it." Gather off a node: "Materials a Gather gives on a spent node or off any node. Used only while the Gather needs a node field is ticked."
- suggested fix: Add to the Gather needs a node help: "If Gather off a node is above 0, Gather also gives that many materials on a spent node or off a node."
- source: web-fetch
- issue: #583
- fixed: (this commit)

### [x] [LOW] /decisions — decided row 30 says "Repair is its own card" and "the base hex"; / makes Repair a card option and /tiles makes the whole Base tile the base
- pass: 68 (commit 6816997)
- viewport: desktop
- category: comprehension
- observation: Row 30 says Repair is its own card. The home page lists Repair as an option on a card (the starter deck has no Repair card), and Spec v2 Table 4 puts Repair on the Combat half of the Build card. The row heading also says "On the base hex", while /tiles says all 7 hexes are the base and rows 56 and 69 say "the Base tile".
- evidence: /decisions row 30: "On the base hex, Build is always a base upgrade ...?" and "Repair is its own card: on the base it restores base health (12.5)." / : "A card's Repair option gives the base that much health when you stand on the Base tile;" /tiles: "All 7 hexes are the base".
- suggested fix: Write "Repair is a card option (the Combat half of a Build card): on the Base tile it gives the base health (12.5)." and change "On the base hex" to "On the Base tile".
- source: web-fetch
- issue: #582
- fixed: (this commit)

### [x] [MED] /decisions — decided row 76 calls the surcharge of 2 "written", but Spec v2 6.9 and /config say the written rule is no surcharge
- pass: 68 (commit 6816997)
- viewport: desktop
- category: comprehension
- observation: Row 76 says "The written surcharge of 2 stays an option." Spec v2 6.9 (Table: "No surcharge") and the /config help both say 1 is the written rule and 2 is the older rule. A reader cannot tell which is written. The row also keeps the "(designer 2026-10-09)" tag in its answer.
- evidence: /decisions row 76: "1, like any step (designer 2026-10-09). The written surcharge of 2 stays an option." /config Move cost next to an enemy: "1 (default): no extra cost, as in the written rules. 2: the older rule, kept for playtests."
- suggested fix: Rewrite the row 76 answer as "1, like any step, as in the written rules (6.9). The older cost of 2 stays an option on the Config page." Keep the decided date in the status column.
- source: web-fetch
- issue: #581
- fixed: (this commit); row 76 now reads "1, like any step, as in the written rules (6.9). The older cost of 2 stays an option on the Config page.", with the decided date only in the status column; the OPEN-QUESTIONS note and docs/DECISIONS.md match.

### [x] [LOW] /tiles — the Base and Gathering node legend entries are long bracketed clauses, and the node entry gives no amount
- pass: 67 (commit 77d0dbe)
- viewport: desktop
- category: voice
- observation: The Base legend puts three clauses joined by semicolons in one bracket. The Gathering node entry makes "a card's Gather option" the subject and gives no amount; / says the same rule as a short imperative with the amount.
- evidence: /tiles: "Gathering node (a card's Gather option played here with no enemy on the node gets its materials once; then the node is spent for the rest of the run)" (`packages/content/src/ruleText.ts:159`) vs /: "Play a card's Gather option on a gathering node with no enemy on it to get its materials (2 materials for the starter Gather card)"
- suggested fix: In siteText, write each legend entry as short sentences after the site name, and reuse the / gather sentence with its amount.
- source: web-fetch
- issue: #576
- fixed: (this commit); each /tiles site legend entry is short sentences after the site name, and the Gathering node entry is the / Materials sentence with the starter amount.

### [x] [LOW] /credits — the lede promises every asset with its license; the icons drawn for this game have none
- pass: 67 (commit 77d0dbe)
- viewport: desktop
- category: comprehension
- observation: The /credits lede and the / "Also:" line say every asset's license is listed. The Icons intro says the drawn icons are not CC BY 3.0 but does not say what they are under.
- evidence: /credits: "Every asset in the game, with its license." "Every icon by a named artist is under CC BY 3.0; the icons drawn for this game are not." "Blank die face (empty): drawn for this game"; /: "Credits (every asset and its license)"
- suggested fix: Name the license of the in-house icons (from ASSETS.md or the repo license) in the Icons intro.
- source: web-fetch
- issue: #575
- addressed: (this commit); the Icons intro says the icons drawn for this game are owned by the project and need no credit, as ASSETS.md records them.

### [x] [LOW] / — the multiplayer line says what a Prepare turn is but only "too" for Combat
- pass: 67 (commit 77d0dbe)
- viewport: desktop
- category: comprehension
- observation: The page names the Prepare turn unit (one hand at a time) but not the Combat one. A group cannot tell if a Combat turn is one engagement, one card or one hand.
- evidence: /: "When 2 or more play, you share one screen: in Prepare you take turns one hand at a time, and in Combat you take turns too." (`packages/content/src/ruleText.ts:1169`)
- suggested fix: In roundText, say what one Combat turn is, from the engine's rule.
- source: web-fetch
- issue: #574
- fixed: (this commit) — roundText names one hand (Engage) or one exchange (Exchanges) per Combat turn

### [x] [LOW] /config — fields that cite only a table read "Rule Table 4."
- pass: 67 (commit 77d0dbe)
- viewport: desktop
- category: voice
- observation: The rules note puts "Rule" or "Rules" before the citation. When the citation is only a table, the note reads like a rule named Table 4. Mixed citations read "Rules Table 6, 11.5."
- evidence: /config Enemy die faces and Hit damage: "Rule Table 4."; Shop offers: "Rules Table 6, 11.5." (`configRuleNote`, pinned at `packages/content/src/ruleText.test.ts:910`)
- suggested fix: When a citation starts with a table, write "Rules: Table 4." or "Rules: Table 6, section 11.5."; update the test.
- source: web-fetch
- issue: #573
- fixed: (this commit)

### [x] [LOW] /config — the Gather off a node help runs a field name into the sentence
- pass: 67 (commit 77d0dbe)
- viewport: desktop
- category: voice
- observation: Nothing marks "Gather needs a node" as a field name, so the sentence reads as broken grammar. The Smallest deck help already writes "the Bought cards field is set to ...".
- evidence: /config Gather off a node: "Materials a Gather gives on a spent node or off any node. Used only while Gather needs a node is ticked." (`packages/content/data/config.meta.json:305`)
- suggested fix: Write "Used only while the Gather needs a node field is ticked." and pin it in the config meta text test.
- source: web-fetch
- issue: #572
- fixed: (this commit)

### [x] [LOW] / — the Prepare card line says "Gather gathers 2 materials" with no node condition
- pass: 67 (commit 77d0dbe)
- viewport: desktop
- category: comprehension
- observation: The first Gather rule a visitor reads has no condition. Later the page says Gather needs a gathering node with no enemy on it. Under the defaults a Gather off a node gives 0.
- evidence: /: "In Prepare, Move gives 2 movement (1 per step), Gather gathers 2 materials, Build builds a Barricade or Tower" vs later "Play a card's Gather option on a gathering node with no enemy on it to get its materials"
- suggested fix: In startText, write "Gather gathers 2 materials on a gathering node" when gatherNeedsNode is on.
- source: web-fetch
- issue: #571
- fixed: (this commit)

### [x] [LOW] / — the upgrade brackets read as a price list, so the Build card looks paid away like the materials
- pass: 66 (commit f0b36f2)
- viewport: desktop
- category: voice
- observation: "(a Build card and 4 materials)" puts the card and the materials in one cost list. The /tiles Base legend says the card is played.
- evidence: /: "Stand on the Base tile and buy Shop I (a Build card and 4 materials)"; "buy Training I (a Build card and 3 materials)". /tiles Base legend: "stand on the Base tile and play a Build card to buy upgrades".
- suggested fix: In shopText and trainingText, write "(play a Build card and pay 4 materials)" and "(play a Build card and pay 3 materials)", if the engine plays the card rather than spending it; update tests.
- source: web-fetch
- issue: #567
- fixed: (this commit)

### [x] [LOW] / — the Exchanges item says "when the exchanges end" but not what ends them
- pass: 66 (commit f0b36f2)
- viewport: desktop
- category: comprehension
- observation: The Combat item gives its end condition; the Exchanges item places the siege at the end of the exchanges without saying when that is.
- evidence: / Exchanges item: "In each exchange you roll, play cards and fire Skills. Then each enemy next to you that targets you rolls its enemy dice at you. When the exchanges end, each enemy next to a Barricade, a Tower or the base hits one of them, as in the Combat step."
- suggested fix: Add the engine's real end condition to the item (for example "Exchanges go on until ..."), read from the engine rather than guessed.
- source: web-fetch
- issue: #566
- fixed: (this commit) — the exchange combatText now says each exchange draws a new hand and the exchanges go on until every deck is empty

### [x] [LOW] / — the Shop item says "no starter card leaves it" before the home page ever says one could
- pass: 66 (commit f0b36f2)
- viewport: desktop
- category: comprehension
- observation: The new last clause of the Shop item denies something / never raises: that buying a card can remove a starter card. That only happens under the /config "Replace a starter card" option. A first-time reader meets the denial before the idea, which raises a question.
- evidence: / Shop item: "A card you buy goes to your discard pile and adds to your deck; no starter card leaves it." (`packages/content/src/ruleText.ts` line 695)
- suggested fix: On /, end the line at "A card you buy goes to your discard pile and adds to your deck." Keep the starter-card point on /config beside Bought cards and Smallest deck.
- source: web-fetch
- issue: #565
- fixed: (this commit)

### [x] [LOW] / — the Skills line says a replaced Skill "goes back to the supply"; /config and /play say "to the bottom of its supply"
- pass: 66 (commit f0b36f2)
- viewport: desktop
- category: voice
- observation: The two pages use different words for one rule. "Back to the supply" is also the label of a non-default /config option for a different field (Skills you do not keep), so a reader comparing pages can think that option is on.
- evidence: /: "the replaced Skill goes back to the supply, not to your pool." (`ruleText.ts` line 277). /config Draft Skill slots: "a newly kept Skill replaces one of your drafted Skills, which goes to the bottom of its supply." /config option label: "Back to the supply (older rule)".
- suggested fix: In trainingText, write "the replaced Skill goes to the bottom of its supply, not to your pool" to match /config and the /play replace dialog.
- source: web-fetch
- issue: #564
- fixed: (this commit). trainingText now says "the replaced Skill goes to the bottom of its supply, not to your pool" on / (Skills line), matching /config Draft Skill slots and the /play replace dialog; the ruleText test pins the new wording.

### [x] [MED] / — the map item says you cannot step onto Lake or Mountain, then says what happens when the step you take is onto one
- pass: 66 (commit f0b36f2)
- viewport: desktop
- category: comprehension
- observation: The new "You cannot step onto a Lake or Mountain hex" sentence comes right before the reveal rule "If the hex you step onto is Lake or Mountain...". Read in order, the item forbids a step and then describes taking it. The reveal case is about the new tile putting Lake or Mountain under the step, but the wording does not say so.
- evidence: / map item: "You cannot step onto a Lake or Mountain hex, a hex with an enemy or a hex where another player stands (on the base too); you can step onto a Barricade or a Tower. Step off the edge of the map to reveal a new tile; the step costs 1 movement. If the hex you step onto is Lake or Mountain, the tile is still placed and the step still paid, but you stay where you were." (`packages/content/src/ruleText.ts` revealText)
- suggested fix: In revealText, write "If the new tile puts Lake or Mountain under that step, the tile is still placed and the movement spent, but you stay where you were." and update its tests.
- source: web-fetch
- issue: #563
- fixed: (this commit). revealText now reads "If the new tile puts Lake or Mountain under that step, the tile is still placed and the movement spent, but you stay where you were." on / (map item), /tiles and the playtest PROTOCOL.md (regenerated with pnpm sim -- kit); the ruleText test pins the new wording.

### [x] [LOW] /config — the Smallest deck help runs a field name and an option name into the sentence
- pass: 65 (commit a387a17)
- viewport: desktop
- category: voice
- observation: Nothing marks "Bought cards" as a field or "Replace a starter card" as one of its options, so the sentence reads as broken grammar.
- evidence: /config Smallest deck: "Used only while Bought cards is Replace a starter card."
- suggested fix: "Used only while the Bought cards field is set to "Replace a starter card"." (update the help in config.meta.json and its test).
- source: web-fetch
- issue: #558
- fixed: (this commit). The /config Smallest deck help now reads "Used only while the Bought cards field is set to \"Replace a starter card\"." in config.meta.json; the configMetaText test pins the new wording and forbids the old.

### [x] [LOW] / — the page gives the hand size but not when you draw
- pass: 65 (commit a387a17)
- viewport: desktop
- category: comprehension
- observation: "You draw 5 at a time" is the only draw rule on the page. It does not say when the next 5 come: at the start of a phase, when your hand is empty, or after each engagement. Each phase goes once through a 10-card deck and unplayed cards stay in hand, so a visitor cannot tell how the 10 cards split across a phase.
- evidence: /: "Your deck holds 10 cards: 4 Move, 4 Gather, 1 Build and 1 Rest. You draw 5 at a time." "Each round is Prepare, then Combat, and each phase goes once through your deck." "Cards you do not play yet stay in your hand between engagements."
- suggested fix: Add one sentence, from the engine's draw rule, that says when the next 5 cards are drawn.
- source: web-fetch
- issue: #557
- fixed: (this commit). The deck line on / (and the /play start panel) now reads "You draw 5 at a time, and the next 5 when your hand is empty.", rule 6.4 and the engine draw step in both phases; the hand size comes from the deck preset. Pinned in the ruleText test.

### [x] [LOW] / — the milestone line names "Fire Arcane Rain" as out of reach, but the home page never says what Arcane Rain is
- pass: 65 (commit a387a17)
- viewport: desktop
- category: comprehension
- observation: The home page names Arcane Rain only in this sentence. A visitor can work out why the other two milestones are out of reach from the page, but not this one.
- evidence: /: "With these rules 3 are out of reach: Fire Arcane Rain, Buy 3 base upgrades and Reveal 10 tiles." /config: "Fire Arcane Rain (out of reach: a level 3 Skill needs Training III, and Build cards can buy only Training I)."
- suggested fix: Gloss it on the home page as /config does, for example "Fire Arcane Rain (a level 3 Skill, which needs Training III)".
- source: web-fetch
- issue: #556
- fixed: (this commit). The out-of-reach sentence now reads "Fire Arcane Rain (a level 3 Skill, which needs Training III), Buy 3 base upgrades and Reveal 10 tiles." The level and the Training upgrade come from content, the same lookup milestoneOutOfReach uses; pinned in the ruleText, StartPanel and a11y e2e tests. The /play start panel shows the same line.

### [x] [MED] /decisions — row 67 blames the 10-card minimum and 6 upgrades that the default rules do not use
- pass: 65 (commit a387a17)
- viewport: desktop
- category: comprehension
- observation: Row 67 says the 10-card minimum stops players from thinning dead starter cards. /config says the Smallest deck limit is used only when Bought cards is "Replace a starter card", and the default is "Add to the deck", so the minimum does not apply under the default rules. The same row compares the 20-material budget with the cost of all 6 upgrades (33), but row 78 and the home page say only Shop I and Training I can be bought.
- evidence: /decisions row 67: "Spent nodes leave 4 of 10 starter cards dead in Prepare, and the 10-card minimum forbids thinning them." "10 single-use nodes give 20 materials per run with starter Gather, and the 6 upgrades cost 33." /config Smallest deck: "Used only while Bought cards is Replace a starter card." Row 78: "Then no card buys Shop II, Shop III, Training II or Training III".
- suggested fix: In `OPEN-QUESTIONS.md` row 67, say that under the default rules no starter card leaves the deck, so the 4 Gather cards stay. Compare the 20 materials with the 2 upgrades a run can buy (Shop I 4 + Training I 3), and point to row 78 for the other 4.
- source: web-fetch
- issue: #555
- fixed: (this commit). Row 67 now reads "the 2 upgrades a run can buy cost 7 (Shop I 4, Training I 3; row 78 says why the other 4 are out of reach)" and "with the default for Bought cards ("Add to the deck") no starter card ever leaves the deck". Pinned in decisions.test.ts; docs/DECISIONS.md regenerated.

### [x] [MED] / — the Skills line says a kept Skill can replace a drafted Skill, but not where the replaced Skill goes
- pass: 65 (commit a387a17)
- viewport: desktop
- category: comprehension
- observation: The rewritten Skills line says that with all 6 draft slots full, a kept Skill replaces one of your drafted Skills. It does not say where the replaced Skill goes. The next sentence sends Skills you do not keep to your pool, so a visitor will guess the replaced Skill goes there too. /config says it goes to the bottom of its supply, a word the home page never uses.
- evidence: /: "With all 6 full, it replaces one of your drafted Skills, your choice; a starter Skill is never replaced. The Skills you do not keep go to your pool." /config Draft Skill slots: "With all 6 draft slots full, a newly kept Skill replaces one of your drafted Skills, which goes to the bottom of its supply."
- suggested fix: In trainingText, say where the replaced Skill goes, in words the home page already uses (for example "it leaves your board and does not go to your pool"), so it matches /config.
- source: web-fetch
- issue: #554
- fixed: (this commit). The line now says "With all 6 full, it replaces one of your drafted Skills, your choice; the replaced Skill goes back to the supply, not to your pool. A starter Skill is never replaced." With unpicked Skills going to the supply, "not to your pool" drops out. Matches `replaceSkill`, which sends the old Skill to the bottom of its level's supply.

### [x] [LOW] / — the milestone line says 3 milestones are out of reach but not which
- pass: 64 (commit 990287d)
- viewport: desktop
- category: comprehension
- observation: Follow-up to the pass row "the home page counts 8 milestones but not that 3 are out of reach": the count now shows, but a first-time reader has to go to /config or /play to learn which goals cannot be met.
- evidence: "Along the way the run tracks 8 milestones (3 are out of reach with these rules), such as Survive to round 5 and Defeat an elite." (`packages/content/src/ruleText.ts:1136`, milestoneText).
- suggested fix: Name the out-of-reach milestones after the count, built from the same out-of-reach check /config uses.
- source: web-fetch
- issue: #550
- fixed: (this commit). The line now says "With these rules 3 are out of reach: Fire Arcane Rain, Buy 3 base upgrades and Reveal 10 tiles.", built from milestoneOutOfReach and milestoneLabel, the same check and labels /config and /play use.

### [x] [LOW] /config — the Smallest deck help says a starter card "is returned" but not where or how
- pass: 64 (commit 990287d)
- viewport: desktop
- category: comprehension
- observation: No page a visitor reads says a player can return starter cards. In the engine it is a Shop action on starter cards in the deck or discard pile.
- evidence: "A player never has fewer cards than this. A starter card is returned only while the player has more." (`config.meta.json`). Engine: "The starter cards a player may return (deck or discard pile, not hand or table)" (`packages/engine/src/progression/shop.ts:57`). The / Shop line only says "Pay for cards with currency ... buy at any time you stand on the Base tile."
- suggested fix: "In the Shop, a player can return a starter card from their deck or discard pile only while they have more cards than this."
- source: web-fetch
- issue: #549
- fixed: (this commit). The help now says it is used only while Bought cards is Replace a starter card, and that after each Shop buy the player returns a starter card from their deck or discard pile while they have more cards than this. Returning is not a free Shop action, so the suggested wording was adjusted.

### [x] [LOW] /config — the Forced reveal proposal says a run "cannot stall"; its measured line still shows a stopped run
- pass: 64 (commit 990287d)
- viewport: desktop
- category: comprehension
- observation: The about line uses "stall" for the map not growing; the measured line under it counts runs the sim stopped. Read together they contradict each other.
- evidence: About: "When no tile was revealed for a while, the top tile is placed next to the map, in the free tile space nearest the base, so a run cannot stall." Measured: "Defender bot: the median run ends in round 10 (no change). Runs stopped with the base still standing: 26, now 1." (`packages/content/data/proposals.json`).
- suggested fix: Reword the about line to its effect ("so the map keeps growing when nobody explores") and keep stall/stop for sim-stopped runs only.
- source: web-fetch
- issue: #548
- fixed: (this commit)

### [x] [LOW] /config — the Spawn range proposal says "the Base tile"; the field help says "the base"
- pass: 64 (commit 990287d)
- viewport: desktop
- category: voice
- observation: Two names for the same anchor on one page. A reader cannot tell if the range counts from the base centre or from any hex of the Base tile; the engine uses every Base tile hex.
- evidence: Proposal: "Only nodes near a player figure, a Barricade, a Tower or the Base tile spawn, so fewer enemies are on the map." (`packages/content/data/proposals.json`). Field help: "A spawn node spawns only when a player figure, a Barricade, a Tower or the base is within this many hexes." (`config.meta.json`). Engine: `...baseHexes(state)` (`packages/engine/src/enemies/spawning.ts:53`).
- suggested fix: Use one phrase ("any hex of the Base tile") in the proposal, the field help and the ruleText spawn-range clause.
- source: web-fetch
- issue: #547
- fixed: (this commit)
- resolution: The proposal, the Spawn range field help and the ruleText spawn-range clause now all say "any hex of the Base tile", which matches `nodeInRange` (every Base tile hex is an anchor). The ruleText test pins the clause.

### [x] [MED] /config — proposals give a "median run ends in round N" when most runs never ended
- pass: 64 (commit 990287d)
- viewport: desktop
- category: comprehension
- observation: When most of the 200 runs were stopped by the sim with the base standing, the median is the stop round, not an end round, and the lines never say at which round the sim stops a run. A reader takes "ends in round 23" as the base falling in round 23.
- evidence: `packages/content/src/proposals.ts:151` batchText: "the median run ends in round ${...}. Runs stopped with the base still standing: ${...}." Gather off a node renders "the median run ends in round 10, now 23. Runs stopped with the base still standing: 26, now 157." of "200 bot runs each" (`packages/content/data/proposals.json`).
- suggested fix: Name the sim's stop round once in the Proposals intro, and when more than half the runs stopped, say "most runs did not end by round N" instead of a median end round.
- source: web-fetch
- issue: #546
- fixed: (this commit)
- resolution: When more than half of either batch was stopped, the line says "the median run reaches round N" and adds that the median is the round the sim stopped a run, not the round the base fell. The sim stops a run by action count, not at a set round, so there is no stop round to name in an intro. Lines with few stopped runs keep "ends in round".

### [x] [MED] /config — "Gather off a node" does nothing while "Gather needs a node" is unticked; neither help says so
- pass: 64 (commit 990287d)
- viewport: desktop
- category: comprehension
- observation: Two fields control Gather off a node and neither help names the other. With "Gather needs a node" unticked every Gather gives the card's full amount, so the "Gather off a node" amount (and its proposal) has no effect, and the page gives no sign of it.
- evidence: "Gather off a node" help: "Materials a Gather gives on a spent node or off any node. Nodes stay single-use. Off (default): 0, as in the written rules." "Gather needs a node" help: "When not ticked, Gather also works off a node." (`packages/content/data/config.meta.json`); engine `const gained = allowed ? amount : offNode` (`packages/engine/src/gather/gather.ts:25`).
- suggested fix: Add "Used only while 'Gather needs a node' is ticked." to the "Gather off a node" help, and "When not ticked, 'Gather off a node' has no effect." to the "Gather needs a node" help.
- source: web-fetch
- issue: #545
- fixed: (this commit)

### [x] [LOW] /config — the Skills kept field changes nothing, and its note says "yet" where the Exchange range note does not
- pass: 61 (commit 968ac44)
- viewport: desktop
- category: comprehension
- observation: A visitor can edit Skills kept, but the help says nothing changes, while / says the draft keeps 1. The two do-nothing notes on the page are worded two ways.
- evidence: "Skills each player keeps from a draft. Not used by the engine yet: changing it changes nothing. Rule 11.7." vs Exchange range: "Not used by the engine: changing it changes nothing. Rule 7.9." (`apps/web/src/config/ConfigPage.tsx:307`)
- suggested fix: Word both notes the same way, or show Skills kept as fixed at 1 under the default rules.
- source: web-fetch
- issue: #541
- fixed: (this commit) — the retired note now reads "No longer used by the engine", beside "Not used by the engine yet", and the Skills kept help says the engine keeps only the picked Skill under every setting

### [x] [LOW] /config — some proposal names do not match the field they set
- pass: 62 (commit 538c199)
- viewport: desktop
- category: comprehension
- observation: Under "Proposals to try", Apply changes fields further down, but some proposals use a different name from their field, so a visitor cannot easily find what changed.
- evidence: Proposal "Player scaling" vs field "Spawns scale with players"; proposal "New tiles wait a round" vs field "New tile waits" (`packages/content/data/proposals.json`, `config.meta.json`).
- suggested fix: Use the field label as the proposal name, or add "Sets: <field label>" under each proposal.
- source: web-fetch
- issue: #540
- fixed: (this commit) — both proposals now use their field label; proposals.test.ts pins that each name starts its field's label

### [x] [LOW] / — the "Also:" line glosses the Decisions page as readings that wait on the designer; the page also lists recent rulings
- pass: 63 (commit 46dd7c1)
- viewport: desktop
- category: navigation
- observation: /decisions opens with open readings and checks, then a "Decided recently" section. The gloss on / covers only the open part.
- evidence: / : "the Decisions page (rule readings that wait on the designer)," /decisions: "17 rule readings and 13 checks wait on the designer." and heading "Decided recently".
- suggested fix: Change the gloss to "the Decisions page (open rule questions, checks and recent rulings)".
- source: web-fetch
- issue: #539
- fixed: (this commit)

### [x] [LOW] /config — "1 level for each elite that spawns" does not say whose level rises, and its label reads as a fragment
- pass: 63 (commit 46dd7c1)
- viewport: desktop
- category: comprehension
- observation: The help says "the level rises by 1" but not whether the players share one level or each has their own. / says "every player gets 1 more action die" at each new level, which does not settle it either.
- evidence: /config label "1 level for each elite that spawns"; help "When ticked, the level rises by 1 each time an elite spawns (also when the miniature limit turns a grunt into an elite), and experience no longer raises the level." / : "At each new level, every player gets 1 more action die."
- suggested fix: Rename the label to "Level up when an elite spawns" and name the level the engine uses (shared or per player) in the help and the Levels line on /.
- source: web-fetch
- issue: #538
- fixed: (this commit)

### [x] [MED] / — elites appear with no elite spawn node; / never names the enemy limit that makes them
- pass: 63 (commit 46dd7c1)
- viewport: desktop
- category: comprehension
- observation: The Enemies line on / says elites come from elite spawn nodes. It never names the default limit of 20 enemies, past which each new enemy turns the grunt nearest the base into an elite. A player who reads only / sees elites appear with no explanation.
- evidence: / : "A spawn node gets 1 grunt at each Combat; an elite spawn node gets 1 elite at each Combat." /config: "At most 20 enemies stand on the map." and "Past the limit, a new grunt or elite turns the grunt nearest the base into an elite instead."
- suggested fix: Add one config-driven sentence to the Enemies line on /: "At most 20 enemies stand on the map; past that, each new enemy turns the grunt nearest the base into an elite."
- source: web-fetch
- issue: #537
- fixed: (this commit)
### [x] [MED] /config — the Build levels help says a Build card "builds defenses only up to its Build level"; no page gives defenses a level
- pass: 63 (commit 46dd7c1)
- viewport: desktop
- category: comprehension
- observation: The Build levels help limits building defenses by Build level, but / gives each Barricade and Tower one cost and one health, with no tiers. The help also points to "the numeral after Build", while / and /tiles call the starter card just "Build".
- evidence: /config: "Levelled (default): a Build card buys upgrades and builds defenses only up to its Build level (the numeral after Build, not the card level), so Build I buys tier I upgrades only." / : "Your deck holds 10 cards: 4 Move, 4 Gather, 1 Build and 1 Rest." and "A Barricade costs 2 materials and has 4 health." (`packages/content/data/config.meta.json:571`)
- suggested fix: Cut "and builds defenses" from the help (or name the defense tiers it means if the engine has them), and say "the starter Build card is Build I" where the help relies on the numeral.
- source: web-fetch
- issue: #536
- fixed: (this commit)
### [x] [LOW] /decisions — rows 56, 69 and 73 still say "structure"; row 56 gives a ranking formula and cites row 15
- pass: 62 (commit 538c199)
- viewport: desktop
- category: voice
- observation: Other pages now say "a Barricade, a Tower or the base", but these rows still say "structure". Row 56 also gives a "distance + 2" formula and points at a row 15 the visitor must go find.
- evidence: 56: "Enemies prefer structures ... a player ranks at distance + 2, and ties go to the player (row 15)." 69: "Structure-first targeting makes the Base tile a safe firing position". 73: "does siege use the structure-damage ruling (row 7)".
- suggested fix: Say "a Barricade, a Tower or the base" in those rows, drop "ranks at distance + 2", and say what row 15 decided in place of the bare number.
- source: web-fetch
- issue: #535
- fixed: (this commit)
### [x] [LOW] /decisions — row 59 gives "the core loop v2 walkthrough" as its reason, a document the visitor cannot see
- pass: 62 (commit 538c199)
- viewport: desktop
- category: voice
- observation: The question and the answer both lean on an internal design document that no page links or explains.
- evidence: "the core loop v2 walkthrough says Gather takes N on a gathering node and spends it. Which wins?" ... "(the walkthrough, which makes nodes scarce)" (`OPEN-QUESTIONS.md` row 59)
- suggested fix: Give the reason in plain words ("so that gathering nodes stay scarce") and drop the walkthrough name.
- source: web-fetch
- issue: #534
- fixed: (this commit)
### [x] [LOW] /decisions — decided rows 73 and 74 still print a config key and a repo file path
- pass: 62 (commit 538c199)
- viewport: desktop
- category: voice
- observation: Row 73 ends with a code key and a "7.11 check" it does not explain. Row 74 cites a repo report path and denies an "enemy attack phase" no page names. Row 72 had the same problems fixed already.
- evidence: 73: "`rulings.structureDamage` and the 7.11 check apply to the exchange structure step only." 74: "there is no enemy attack phase ... (`docs/reports/phase-36-defender.md`)."
- suggested fix: Cut the key, the file path and the attack-phase clause; keep "Both options are removed (rows 65 and 69)." on 74.
- source: web-fetch
- issue: #533
- fixed: (this commit)
### [x] [MED] /decisions — decided row 49 opens with the pre-Spec-v2 answer and mixes "tier I", "level I" and "level 1"
- pass: 62 (commit 538c199)
- viewport: desktop
- category: comprehension
- observation: Row 49 gives the old answer first, then a designer note, then the current rule. In one row it says tier I, level I upgrades and level 1 or 2 structures; no page gives a Barricade or a Tower a level. It names Architect without saying what it is.
- evidence: "Before Spec v2: yes, each Build was a separate purchase." ... "Build II builds level 1 or 2 structures" ... "Now in the written rules: a Build card has a level, and Build I buys level I upgrades only (11.4)." (`OPEN-QUESTIONS.md` row 49)
- suggested fix: Start with the current rule, drop the pre-Spec-v2 line, say "tier" every time, and say Architect is a Shop card that builds 2 times.
- source: web-fetch
- issue: #532
- fixed: (this commit)
### [x] [MED] /decisions — decided rows 65 and 69 still read as open proposals with a bot report and a recommendation
- pass: 62 (commit 538c199)
- viewport: desktop
- category: comprehension
- observation: Under the decided rows, 65 and 69 still give "Proposed:", a bot report and "Recommendation:" for options Spec v2 removed. Only the last sentence says the option is gone. They also use bot words no page explains (phase 20 batch, tipped over, turtle bot, active bot, the row 63 clock).
- evidence: Row 65: "Proposed: each enemy attacks once per Combat ... Bot report: median end round 6 to 7. Recommendation: turn on. Spec v2: the option is removed." Row 69: "the turtle still outlasts the active bot (median 11 against 6, with the row 63 clock). Recommendation: needs a playtest." (`OPEN-QUESTIONS.md` rows 65, 69)
- suggested fix: Start each row with the decision ("Removed in Spec v2: ...") and cut the old proposal, bot report and recommendation.
- source: web-fetch
- issue: #531
- fixed: (this commit)
### [x] [LOW] /decisions — rows 7 and 73 say "structure", the word / and /config replaced with "a Barricade, a Tower or the base"
- pass: 61 (commit 968ac44)
- viewport: desktop
- category: voice
- observation: No player page defines "structure". Two siege readings on /decisions still use it, and row 73 writes the damage as "(1; an elite 3)" with no subject for the 1.
- evidence: Row 73: "at the end of Combat every enemy next to a structure, oldest first, deals the siege damage (1; an elite 3)"; row 7: "each enemy next to a structure hits one structure next to it" (`OPEN-QUESTIONS.md:22`, `:88`)
- suggested fix: Write "next to a Barricade, a Tower or the base" and "(a grunt 1, an elite 3)" in the reading text of rows 7 and 73; leave the decided ruling itself unchanged.
- source: web-fetch
- issue: #529
- fixed: (this commit) — rows 7 and 73 now say "next to a Barricade, a Tower or the base", and row 73 gives "(a grunt 1, an elite 3)"

### [x] [LOW] /decisions — row 63 still places the forced tile "in the open slot nearest the base (ties: slot order)"; /config now says "free tile space"
- pass: 61 (commit 968ac44)
- viewport: desktop
- category: comprehension
- observation: The pass 60 fix for the undefined word "slot" changed only the /config proposal and help. The rule reading for the same forced reveal still says "slot" and adds a "slot order" tie rule that no page defines.
- evidence: /decisions row 63: "the top tile is revealed in the open slot nearest the base (ties: slot order)" (`OPEN-QUESTIONS.md:78`); /config: "in the free tile space nearest the base, so a run cannot stall."
- suggested fix: Reword row 63 to the /config words ("in the free tile space nearest the base") and name the tie rule the engine uses, or drop it.
- source: web-fetch
- issue: #528
- fixed: (this commit) — row 63 now places the tile "next to the map, in the free tile space nearest the base" and names the tie rule the engine uses

### [x] [LOW] / — the Exchanges note says each enemy next to a defense "hits it"; the Combat step says it hits one of them, in an order
- pass: 61 (commit 968ac44)
- viewport: desktop
- category: comprehension
- observation: After a list of three defenses, "it" reads as the last one named, or all of them. The Combat step it points to says the enemy hits one of them, a Barricade first. The pass 60 fix wrote this ending.
- evidence: "When the exchanges end, each enemy next to a Barricade, a Tower or the base hits it, as in the Combat step." vs "When Combat ends, each enemy next to a Barricade, a Tower or the base hits one of them" (`apps/web/src/home/HomePage.tsx:67`)
- suggested fix: Write "... hits one of them, as in the Combat step." and update `HomePage.test.tsx:117`.
- source: web-fetch
- issue: #527
- fixed: (this commit) — the Exchanges note ends "hits one of them, as in the Combat step."

### [x] [MED] /config — the Skills revealed help names Training I, II and III as live tiers; Build cards buy only Training I
- pass: 61 (commit 968ac44)
- viewport: desktop
- category: comprehension
- observation: The Skills revealed help says each Training upgrade I, II and III opens a Skill supply and that the draft takes from "the highest open level". The Milestones section on the same page says Build cards buy only Shop I and Training I. On /, "the Shop and Training tiers" each add 5 base health, so a reader expects more than two upgrades. Different from the pass 27 row (the /play Base panel prices).
- evidence: /config: "Each Training upgrade (I, II, III) opens the Skill supply of its level. Rule 11.6." vs "Buy 3 base upgrades (out of reach: Build cards can buy only Shop I and Training I)." (`packages/content/data/config.meta.json:342`); /: "The base upgrades are the Shop and Training tiers; each adds 5 to the base's maximum health and to its health."
- suggested fix: End the Skills revealed help and the / base-upgrade line with the `upgradesReachNote` sentence ("Build cards can buy only Shop I and Training I").
- source: web-fetch
- issue: #526
- fixed: (this commit) — the Skills revealed help drops "(I, II, III)"; its live line and the base line (/ Defenses, /config Base fields) end with "Build cards can buy only Shop I and Training I.", dropped when every upgrade is in reach

### [x] [LOW] /tiles — the reveal rule does not say what happens when the step lands on Lake or Mountain
- pass: 60 (commit ae79ca3)
- viewport: desktop
- category: comprehension
- observation: The legend marks Lake and Mountain impassable and several tiles carry one on an edge hex, but the reveal line only gives the cost. The engine places the tile, pays the step and keeps the figure in place (row 61), and no public page says so.
- evidence: /tiles: "Step off the edge of the map to reveal a new tile; the step costs 1 movement." "Lake (impassable)". Row 61: "The tile is placed and the step's cost is paid; the figure stays where it was".
- suggested fix: Add to the reveal line: "If the hex you step onto is Lake or Mountain, the tile is still placed and the step still paid, but you stay where you were."
- source: web-fetch
- issue: #520
- fixed: (this commit) — `revealText` now ends "If the hex you step onto is Lake or Mountain, the tile is still placed and the step still paid, but you stay where you were." on /tiles, / and the playtest protocol; a ruleText test pins the sentence.

### [x] [LOW] /config — the Forced reveal proposal and help place the tile "in the open slot nearest the base"; no page defines a slot
- pass: 60 (commit ae79ca3)
- viewport: desktop
- category: comprehension
- observation: /tiles and / only say that stepping off the map edge reveals a tile. "Open slot" appears nowhere else, so a visitor cannot picture where the forced tile goes.
- evidence: `packages/content/data/proposals.json`: "the top tile is revealed in the open slot nearest the base, so a run cannot stall." `config.meta.json` help: "the top tile of the tile deck is revealed in the open slot nearest the base."
- suggested fix: Write "next to the map, in the free tile space nearest the base" in both strings.
- source: web-fetch
- issue: #519
- fixed: (this commit) — the Forced reveal proposal, its /config help and `forcedRevealText` now say the top tile "is placed next to the map, in the free tile space nearest the base"; the ruleText test pins the new sentence.

### [x] [LOW] / — the Exchanges note says enemies "that target you" before targeting is explained, and ends "the same way"
- pass: 60 (commit ae79ca3)
- viewport: desktop
- category: voice
- observation: The playtest-only Exchanges note sits among the core Combat rules, uses targeting before the Enemies item defines it, and ends with "the same way" without saying which way.
- evidence: "Then each enemy next to you that targets you rolls its enemy dice at you. The base and its defenses take damage the same way." (`apps/web/src/home/HomePage.tsx`, pinned in `HomePage.test.tsx`).
- suggested fix: Replace "the same way" with the concrete step (for example "in the siege step when Combat ends"), or cut the note to one line that points to /config.
- source: web-fetch
- issue: #518
- fixed: (this commit) — the Exchanges item on / now ends "When the exchanges end, each enemy next to a Barricade, a Tower or the base hits it, as in the Combat step.", the siege step `advance` runs after the last exchange.

### [x] [LOW] / — the Combat step opens with your Engage option; enemy moves, spawns and Tower shots come first but sit lower on the page
- pass: 60 (commit ae79ca3)
- viewport: desktop
- category: comprehension
- observation: Read in order, the numbered Combat step suggests Combat begins with the player's card. The move, spawn and Tower order is only under "On the board, every round" further down. Different from the pass rows that split the Combat item and moved board items out of Prepare.
- evidence: Combat: "Play a card's Engage option (on Move and Gather) to start an engagement". Enemies: "At each Combat, before the spawn nodes spawn, each enemy, oldest first, moves up to 2 hexes". Defenses: "at each Combat, after the enemies move and spawn, it deals 2 damage".
- suggested fix: Open the Combat step with one short sentence: "First the enemies move, the spawn nodes spawn and each Tower shoots."
- source: web-fetch
- issue: #517
- fixed: (this commit) — `combatOpenText` opens the Combat step on / with "First the enemies move, then the spawn nodes spawn and each Tower shoots.", in the order `startCombat` chains them.

### [x] [LOW] / — the Tower line says it hits "the nearest enemy"; /play asks the builder to choose when 2 are equally near
- pass: 60 (commit ae79ca3)
- viewport: desktop
- category: comprehension
- observation: The home page makes the Tower shot automatic. On a tie the engine pauses for a choice (12.3, decided row 35), and /play shows a banner no page has explained.
- evidence: /: "it deals 2 damage to the nearest enemy within 2 hexes." /play banner (`apps/web/src/play/nextStep.ts`): "Choose which enemy the ${defenseName} shoots". Engine: `legalActions.ts` "12.3, row 35: the Tower's builder chooses between equally near enemies."
- suggested fix: Add "(when 2 are equally near, the player who built it chooses)" to the Tower clause.
- source: web-fetch
- issue: #516
- fixed: (this commit) — `defenseText` adds "(when 2 are equally near, the player who built it chooses)" to each attacking defense's clause (the Defenses line on /).

### [x] [MED] / — "base upgrade" is never tied to Shop I and Training I, so the base health gain looks like a third purchase
- pass: 60 (commit ae79ca3)
- viewport: desktop
- category: comprehension
- observation: The home page says "buy base upgrades" in Prepare and "Each base upgrade adds 5 to its maximum health" under Defenses, but Shop I and Training I are only described as opening the Shop and the Training Ground. A visitor cannot tell that buying Shop I also raises base health; the engine adds base.healthPerUpgrade on every buyUpgrade (`packages/engine/src/progression/upgrades.ts`).
- evidence: Prepare: "build Barricades and Towers, buy base upgrades and heal." Defenses: "Each base upgrade adds 5 to its maximum health and to its health." Shop: "buy Shop I (a Build card and 4 materials) to open the Shop".
- suggested fix: Name the upgrades once: "The base upgrades are the Shop and Training tiers; each adds 5 to the base's maximum health and to its health."
- source: web-fetch
- issue: #515
- fixed: (this commit) — `baseText` names the tier-1 tracks: "The base upgrades are the Shop and Training tiers; each adds 5 to the base's maximum health and to its health." (the Defenses line on / and the /config Base fields' line).

### [x] [LOW] /decisions — reading 12 names the Renewal and Purify Skills, which no public page introduces, and leaves "N hexes" undefined
- pass: 59 (commit a81abd5)
- viewport: desktop
- category: comprehension
- observation: The heading lists Renewal and Purify next to Mend and Rest with no word that they are Skills; the home page names only Strike, Shot, Mend and Guard. The body's "within N hexes" never says what N is.
- evidence: "12. Heal targets in co-op (Mend, Rest, Renewal, Purify). (rule Table 3, 6.7)" / "each heal effect names its target: self, an ally within N hexes or an ally on the same tile."
- suggested fix: Write "the Renewal and Purify Skills" and replace "within N hexes" with the configured distance or "within a set number of hexes".
- source: web-fetch
- issue: #511
- fixed: (this commit) — the row 12 question names "the Mend, Renewal and Purify Skills and the Rest card"; the reading says "an ally within a set number of hexes" (no distance is assigned yet).


### [x] [LOW] /decisions — decided row 72 leads with "Playtest build:", a repo file path and an "enemy attack phase" no page names (addressed at (this commit))
- pass: 59 (commit a81abd5)
- viewport: desktop
- category: voice
- observation: Row 72 is decided and now in the written rules, but it opens as a playtest note, sends the visitor to a repo file, and names a phase that does not exist on any page.
- evidence: "Playtest build: each Engage card option starts an engagement from anywhere; ... no enemy attack phase; a siege step at the end of Combat. Readings for the open points: docs/design/combat-v3.md. Now in the written rules: Combat is engagements (7.7-7.13)."
- suggested fix: Lead row 72 with the "Now in the written rules" sentence; drop "Playtest build", the docs/design/combat-v3.md path and "no enemy attack phase".
- source: web-fetch
- issue: #510

### [x] [LOW] /decisions — decided row 55 opens with the old materials-only knockout loss, and only its last line adds currency (addressed at (this commit))
- pass: 59 (commit a81abd5)
- viewport: desktop
- category: comprehension
- observation: The row body first says only materials are lost, then its last line says the written rule takes currency too. The home page says both are lost. The heading also keeps "the next round start", wording a Done row fixed on /config.
- evidence: "55. A knocked-out player (0 health) returns to a free base hex at the next round start." / "Half health (rounded up), and the materials they carried are lost." / "Now in the written rules: a knocked-out player loses all their materials and all their currency (14.2)." Home: "They lose all their materials and currency."
- suggested fix: Open row 55 with the current rule (materials and currency lost, return at the start of the next round) and remove the materials-only sentence.
- source: web-fetch
- issue: #509

### [x] [LOW] /tiles — the terrain legend says "no effect on moves"; every other line on the site counts movement (addressed at (this commit))
- pass: 59 (commit a81abd5)
- viewport: desktop
- category: voice
- observation: "Moves" can mean Move cards, steps or movement points. The /tiles lede, the home page and /config all say "movement".
- evidence: /tiles legend: "Plains (no effect on moves)", "Forest (no effect on moves)" (4 lines). Lede: "the step costs 1 movement." Home: "Move gives 2 movement (1 per step)".
- suggested fix: Change the four legend lines to "(no effect on movement)".
- source: web-fetch
- issue: #508

### [x] [MED] /decisions — reading 66 says players do not move in Combat, but Combat uses Engagements by default and Move works there (addressed at (this commit))
- pass: 59 (commit a81abd5)
- viewport: desktop
- category: comprehension
- observation: The reading 66 heading describes the Exchanges Combat as today's game. The page intro says Engagements is the default, and the home page says Move gives 2 movement in Combat, so the heading states a false rule.
- evidence: /decisions: "66. A tile revealed in Prepare spawns at that same round's Combat, and players do not move in Combat. The explorer ends Prepare on a fresh tile and is pinned next to new spawns for every exchange." Intro: "Combat uses Engagements by default." Home: "In Combat, Move gives 2 movement or starts an engagement".
- suggested fix: Rewrite the reading 66 heading for Engagements Combat ("A tile revealed in Prepare spawns at that same round's Combat.") and drop "players do not move in Combat" and "every exchange".
- source: web-fetch
- issue: #507
- resolution: The reading 66 question in OPEN-QUESTIONS.md now reads "A tile revealed in Prepare spawns at that same round's Combat. The explorer ends Prepare on that fresh tile and starts Combat next to the new spawns." It no longer says players do not move in Combat or names exchanges; docs/DECISIONS.md is regenerated.

### [x] [MED] /decisions — readings with a "Try this" block state their proposal twice, as "Proposed:" and again as "Proposal:" (addressed at (this commit))
- pass: 59 (commit a81abd5)
- viewport: desktop
- category: voice
- observation: Each reading that has a ProposalTry block (63, 66 and others, 4 "Proposal:" lines on the page) gives the proposed reading once in bold "Proposed:" and again in bold "Proposal:" after the Setting line. The Done row for readings 63 and 64 covered this; the duplication is back, and it is generated for every such reading.
- evidence: Reading 66: "Proposed: new tiles wait one round. A tile's nodes first spawn at the Combat of the round after its reveal;" then "Proposal: New tiles wait a round. The nodes of a new tile first spawn at the Combat of the next round,". Reading 63: "Proposed: forced reveal. At round end, if no tile was revealed in the last N rounds..." then "Proposal: Forced reveal. When no tile was revealed for a while...". Source: `apps/web/src/decisions/ProposalTry.tsx:29`.
- suggested fix: Keep one statement per proposed reading: drop the "Proposal: <label>." lead-in from ProposalTry (or its `about` sentence) where the row already has a "Proposed:" line.
- source: web-fetch
- issue: #506
- resolution: ProposalTry drops its "Proposal: <label>. <about>" paragraph; each of the 6 proposal rows already says what it proposes in its "Proposed:" line, so the block now gives only the measured effect, the recommendation and the Try button. The `about` text stays on /config. A DecisionsPage test now fails when a proposal row lacks "Proposed:" or its block says "Proposal:" or repeats the `about` text.


### [x] [LOW] /config — the Knockout help says "the next round start"; the rule line says "the start of the next round"
- pass: 58 (commit 7821593)
- viewport: desktop
- category: voice
- observation: Two lines in the same Knockout section word the same moment differently. The rule line, which / shares, uses "the start of the next round".
- evidence: Help: "2 (default): a knocked-out player comes back at the next round start with half their maximum health, rounded up, as in the written rules." Rule line: "A player at 0 health is knocked out and comes back at the start of the next round on a free base hex".
- suggested fix: Change the help to "comes back at the start of the next round with half their maximum health, rounded up".
- source: web-fetch
- issue: #498
- fixed: (this commit)

### [x] [LOW] /config — the "Skills revealed" help says "highest open level Skill supply", but no page says Skills have levels or what opens one
- pass: 58 (commit 7821593)
- viewport: desktop
- category: comprehension
- observation: The help keeps the rule 11.6 wording (a fix from an earlier pass) but stacks three ideas the visitor has not met: a Skill level, an open level, and a Skill supply. The Arcane Rain milestone line on the same page then relies on "a level 3 Skill needs Training III".
- evidence: "New Skills each player looks at in a draft, from the top of the highest open level Skill supply. Rule 11.6."
- suggested fix: Keep the rule phrase and add one plain clause, e.g. "... Skill supply. Each Training Ground level opens the Skill supply of that level."
- source: web-fetch
- issue: #497
- fixed: (this commit)

### [x] [LOW] / — "the currency" appears twice before any line says what currency is
- pass: 58 (commit 7821593)
- viewport: desktop
- category: comprehension
- observation: Under "How a run goes", the Tower line and the knockout line both name currency with "the"; currency is first explained later, in the Shop line under "How you grow".
- evidence: "When a Tower defeats an enemy, the player who built it gets the currency." ... "They lose all their materials and currency." Defined later: "Pay for cards with currency, which you get for each enemy you defeat (a grunt 1, an elite 4)".
- suggested fix: Say "gets the currency for that enemy (a grunt 1, an elite 4)" in the Tower line, or name currency next to materials where the page first lists what a player has.
- source: web-fetch
- issue: #496
- fixed: (this commit) — the Tower line on / now reads "gets that enemy's currency (a grunt 1, an elite 4)", built from the enemy records by the same helper as the Shop line

### [x] [MED] / — the home page counts 8 milestones but not that 3 are out of reach under the default rules
- pass: 58 (commit 7821593)
- viewport: desktop
- category: comprehension
- observation: The home page gives the milestone count and two reachable examples. /config marks 3 of the 8 out of reach with the shipped values, so a first-time player on / expects 8 goals they can meet.
- evidence: /: "Along the way the run tracks 8 milestones, such as Survive to round 5 and Defeat an elite." /config: "Buy 3 base upgrades (out of reach: Build cards can buy only Shop I and Training I)", "Reveal 10 tiles (out of reach: the tile deck holds 8 tiles)", "Fire Arcane Rain (out of reach: a level 3 Skill needs Training III, and Build cards can buy only Training I)."
- suggested fix: Build the home line from the same out-of-reach check /config uses, e.g. "8 milestones (3 are out of reach with the standard rules), such as ...".
- source: web-fetch
- issue: #495
- fixed: (this commit)

### [x] [LOW] / — the "Also:" line describes every nav page except the Engine console
- pass: 57 (commit e6c7c76)
- viewport: desktop
- category: navigation
- observation: The nav lists "Design tools: Tile sheet, Decisions, Engine console", but the closing line on / names only the Tile sheet, Config, Decisions and Credits. The Engine console is the one page a visitor sees with no description.
- evidence: `apps/web/src/home/HomePage.tsx:100-103` "Also: the Tile sheet (every map tile, hex by hex), the Config page (...), the Decisions page (...) and Credits (every asset and its license)."; `routes.tsx` NAV.
- suggested fix: Add "the Engine console (play the rules engine one action at a time)" to the Also line.
- source: web-fetch
- issue: #490
- fixed: (this commit)

### [x] [LOW] /config — the spawn-scaling option counts "seats", a word no page defines
- pass: 57 (commit e6c7c76)
- viewport: desktop
- category: comprehension
- observation: / and the /play start panel count players ("1 to 4 players", "When 2 or more play"). /config switches to "seats" for the same count.
- evidence: `config.meta.json:205-206` label "Spawns scale with seats", help "each spawn node spawns 1 enemy per 2 seats, rounded up (1 for 1-2 seats, 2 for 3-4)"; `ruleText.ts` spawnSiteText "gets 1 grunt for each 2 seats, rounded up".
- suggested fix: Say players in the label, help and rule line: "Spawns scale with players", "1 enemy per 2 players, rounded up".
- source: web-fetch
- issue: #489
- fixed: (this commit)

### [x] [LOW] /tiles — the Base legend says Shop I is "built"; every other page says upgrades are bought
- pass: 57 (commit e6c7c76)
- viewport: desktop
- category: voice
- observation: "built" is the verb for Barricades and Towers. Used for Shop I, it reads as if Shop I were a defense.
- evidence: `ruleText.ts` siteText: "... play a Build card to buy upgrades, and buy cards once Shop I is built"; / shopText: "Stand on the Base tile and buy Shop I (a Build card and 4 materials) to open the Shop".
- suggested fix: "... and buy cards once Shop I is bought" (or "once the Shop is open").
- source: web-fetch
- issue: #488
- fixed: (this commit)

### [x] [LOW] / — the Defenses line gives the base's starting health but not that upgrades add to it
- pass: 57 (commit e6c7c76)
- viewport: desktop
- category: comprehension
- observation: / says "The base starts with 20 health." and tells you to buy base upgrades, but never says each upgrade adds 5 to the base's maximum health and health. /config states it through baseText, so the two pages tell the base's survival differently.
- evidence: / Defenses line via `defenseText` ends "The base starts with 20 health."; /config Health per upgrade: "Each base upgrade adds this much to the maximum base health and to the base health." (`config.meta.json` base.healthPerUpgrade, default 5); the earlier /config fix kept defenseText on / on purpose.
- suggested fix: Append the upgrade half of baseText to the / Defenses line: "Each base upgrade adds 5 to its maximum health and to its health."
- source: web-fetch
- issue: #487
- fixed: (this commit)

### [x] [LOW] / and /play — the Skill draft says "keep 1 for free", but no Skill has a price
- pass: 57 (commit e6c7c76)
- viewport: desktop
- category: voice
- observation: "for free" suggests a Skill can also be bought. The engine has no Skill purchase and no page names a Skill price.
- evidence: `packages/content/src/ruleText.ts:198` "`${when}, you look at ${shown} and keep 1 for free`" (draftWhenText, used by trainingText on / and trainingClosedText on /play); no Skill cost in `packages/engine/src` or `config.default.json`.
- suggested fix: Drop "for free": "... you look at 2 new Skills plus your pool and keep 1."
- source: web-fetch
- issue: #486
- fixed: (this commit)


### [x] [MED] /play and / — milestones appear on /play and /config, but no page says what one is (addressed at (this commit))
- pass: 57 (commit e6c7c76)
- viewport: desktop
- category: comprehension
- observation: The /play Base panel folds a milestone count and the run summary lists milestones; /config uses "each new milestone" as a trigger for Notoriety and Threat dice. The goal line on / and the /play start panel names only the base, so a stranger meets "milestone" as an undefined game term. The pass 18 fix left "name milestones in one start-panel line" for a later tick; it never shipped.
- evidence: `apps/web/src/play/BasePanel.tsx:158` "Milestones: {met} of {total} met"; `RunSummary.tsx:44` heading "Milestones"; goalText "Keep the base standing for as many rounds as you can. The run ends when the base falls."; `config.meta.json` calendar.system "... and 1 rung at each new milestone".
- suggested fix: Add one content-driven sentence after goalText on / and the /play start panel naming 2 milestones from config and saying the run summary lists them.
- source: web-fetch
- issue: #485
- resolution: New `milestoneText` in ruleText.ts follows goalText on / and the round line on the /play start panel: "Along the way the run tracks 8 milestones, such as Survive to round 5 and Defeat an elite. The run summary lists each one, met or not." Count and labels come from config.milestones; ruleText and StartPanel tests pin it.

### [x] [LOW] /decisions — decided row 59 says "The flag" and never names the /config option (addressed at (this commit))
- pass: 56 (commit 7240dd7)
- viewport: desktop
- category: voice
- observation: Row 59 refers to "the flag" without naming it, so a visitor cannot tell which setting it is or whether it is on by default.
- evidence: Row 59: "The flag restores that reading of Haul: off a node Gather also gives its amount and spends nothing..." (config key rulings.gatherNeedsNode: true).
- suggested fix: Name the option by its /config label and say what its default is.
- source: web-fetch
- issue: #480
- resolution: Row 59 now says: Unticking "Gather needs a node" on /config (ticked by default) restores that reading of Haul. A DecisionsPage test reads the label from config meta and fails when row 59 says "the flag".

### [x] [LOW] /config — the Sundial and Notoriety help say "enemy" where the site says grunt (addressed at (this commit))
- pass: 56 (commit 7240dd7)
- viewport: desktop
- category: voice
- observation: The Sundial line contrasts "enemies or elites", as if elites were not enemies. The Notoriety line says a spawn node spawns "1 enemy", while / and /tiles say a spawn node gets 1 grunt.
- evidence: "each number of enemies or elites a day spawns rises by 1"; "Each spawn node spawns 1 enemy and each elite spawn node 1 elite" (packages/content/src/ruleText.ts:705, :714); /tiles: "Spawn node (gets 1 grunt at each Combat)".
- suggested fix: Write "grunts or elites" in the Sundial line and "spawns 1 grunt" in the Notoriety line.
- source: web-fetch
- issue: #479
- resolution: The Sundial line and its lap help now say "each number of grunts or elites a day spawns rises by 1", and the Notoriety line says "Each spawn node spawns 1 grunt and each elite spawn node 1 elite". A ruleText test fails when either line says "enemies or elites" or "spawns 1 enemy".

### [x] [LOW] /decisions and /config — "the wave track as the clock" and "Clock (experiment)" use words no page defines (addressed at (this commit))
- pass: 56 (commit 7240dd7)
- viewport: desktop
- category: comprehension
- observation: Row 63 asks what replaces "the wave track as the clock". No page mentions a wave track or says what the clock is. /config uses "Clock (experiment)" as the heading over a single "Forced reveal every" field.
- evidence: /decisions row 63: "What replaces the wave track as the clock?"; /config group label "Clock (experiment)" (packages/content/data/config.meta.json:179).
- suggested fix: Reword row 63 to "What makes a run end if nobody steps off the Base tile?" and rename the /config group "Forced reveal (experiment)".
- source: web-fetch
- issue: #478
- resolution: Row 63 now asks "What makes a run end if nobody steps off the Base tile?" and drops "No clock:"; the /config group is renamed "Forced reveal (experiment)". docs/DECISIONS.md is regenerated. A DecisionsPage test fails when an open reading says "wave track" or "clock", and a config meta test fails when any label says "clock".

### [x] [LOW] /decisions — reading 79 names repo files and "ruling 9" in its heading and body (addressed at (this commit))
- pass: 56 (commit 7240dd7)
- viewport: desktop
- category: voice
- observation: Reading 79 came after the fix that took report paths out of open readings. Its heading cites an AUDIT date and its body cites two docs/ paths and a ruling number the visitor cannot look up. Different from the pending Checks-list rows about the Event Calendar.
- evidence: "79. The Event Calendar experiment (AUDIT 2026-10-11): ..." "(docs/design/event-calendar.md)", "against ruling 9", "Bot sweep in docs/reports/event-calendar/."
- suggested fix: Drop "(AUDIT 2026-10-11)" and the two docs/ paths from OPEN-QUESTIONS.md row 79, and say "spent nodes work again" without "against ruling 9".
- source: web-fetch
- issue: #477
- resolution: Row 79 drops "(AUDIT 2026-10-11)", both docs/ paths and "against ruling 9"; the bot sweep sentence now reads "A bot sweep compares the 3." docs/DECISIONS.md is regenerated. A DecisionsPage test now fails when any open reading names an AUDIT date, a docs/ path or a ruling number.

### [x] [MED] /decisions — readings 63 and 64 state their proposal and recommendation twice (addressed at (this commit))
- pass: 56 (commit 7240dd7)
- viewport: desktop
- category: comprehension
- observation: Rows 63 and 64 each show "Proposed: ..." and then a measured "Proposal: ...", with two recommendation lines. Row 64's first recommendation needs "the combined set", which no page defines. Row 67 had the same problem and was fixed.
- evidence: Row 63: "Proposed: forced reveal. At round end, if no tile was revealed..." "Recommendation: turn on." then "Proposal: Forced reveal..." "Recommendation from the bot batches: turn it on." Row 64: "Recommendation: needs a playtest with the combined set." then "Recommendation from the bot batches: it needs a playtest."
- suggested fix: Where a measured Proposal block exists, drop the reading's own "Proposed:/Recommendation:" text, as for row 67.
- source: web-fetch
- issue: #476
- resolution: Rows 63, 64, 66, 68 and 70 drop their own "Recommendation: ..." sentence (row 64's "the combined set" goes with it), so the measured proposal block gives the only recommendation, as for row 67. The reading keeps its "Proposed:" name and its rule detail, which the proposal block does not repeat. docs/DECISIONS.md is regenerated. A DecisionsPage test now fails when any reading with a proposal carries its own recommendation.

### [x] [MED] /decisions — decided rows 30 and 50 never say what was decided; row 50 still says "revisit"
- pass: 56 (commit 7240dd7)
- viewport: desktop
- category: comprehension
- observation: Rows 30 and 50 sit under "Decided recently" (decided 2026-10-11), but each shows only the current engine behaviour and a 2026-10-04 designer note. Row 50's note says the question is still to be revisited, so the row reads as open.
- evidence: Row 30: "Current engine: on the base hex Build means a base upgrade." / "Designer 2026-10-04: separate Build from Repair; see row 49." Row 50: "Designer 2026-10-04: the Skills are placeholders still to design; revisit with the Skill design." (status "decided 2026-10-11 (Spec v2, ruling 28)").
- suggested fix: Give each of rows 30 and 50 a one-line "Decided:" statement of the 2026-10-11 ruling taken from spec/01-spec-v2-rules.md, and drop the "revisit" wording from row 50.
- source: web-fetch
- issue: #475
- fixed: (this commit)

### [x] [LOW] /config — the Event Calendar help quotes field labels unmarked, so it reads as broken grammar
- pass: 55 (commit afad010)
- viewport: desktop
- category: voice
- observation: "as Add a threat die every sets" and "as Notoriety climbs every sets" read like typos rather than pointers to other fields.
- evidence: `packages/content/data/config.meta.json:221`; labels at `config.meta.json:269` and `:283`.
- suggested fix: Rewrite as "1 more die every few rounds (set in Add a threat die every)" or put the labels in quotes; same for Notoriety.
- source: web-fetch
- issue: #469
- fixed: (this commit) — both pointers now read (set in "Add a threat die every") and (set in "Notoriety climbs every"); configMetaText.test.ts pins the text.

### [x] [LOW] /config — the bad-save messages say "using the defaults" after the site settled on "the standard rules"
- pass: 55 (commit afad010)
- viewport: desktop
- category: voice
- observation: Buttons and status lines say "the standard rules"; the two messages shown when a saved config cannot be loaded still say "the defaults".
- evidence: `apps/web/src/config/configStore.ts:94` "The saved config is not valid; using the defaults." and `:105` "The saved config cannot be read; using the defaults."; compare ConfigPage.tsx "Reset to the standard rules".
- suggested fix: "...; playing with the standard rules."
- source: web-fetch
- issue: #468
- fixed: (this commit) — both messages end "playing with the standard rules."; configStore.test.ts pins the exact text.


### [x] [LOW] / — the Skill draft is "in rounds 2, 4, 6" on / but "at the end of round 2" on /play
- pass: 55 (commit afad010)
- viewport: desktop
- category: comprehension
- observation: A reader of / may expect the draft at the start of round 2; the /play Base panel says it comes at the end of the round.
- evidence: draftWhenText (`packages/content/src/ruleText.ts:190`) "in rounds ${n}, ${2 * n}, ${3 * n} and so on"; nextDraftText (`ruleText.ts:230-231`) "Next Skill draft: at the end of round ${next}."
- suggested fix: Change draftWhenText to "at the end of rounds 2, 4, 6 and so on".
- source: web-fetch
- issue: #467
- fixed: (this commit)
- addressed: draftWhenText now says "at the end of rounds 2, 4, 6 and so on" (and "at the end of every round" at 1), matching the /play Base panel's "Next Skill draft: at the end of round N." ruleText.test.ts and BasePanel.test.tsx pin it.

### [x] [LOW] / — the Prepare step leaves out Rest and base buying, which the starter-card line describes
- pass: 55 (commit afad010)
- viewport: desktop
- category: comprehension
- observation: The starter-card line says Rest heals in Prepare and Build can buy a base upgrade; the Prepare step below lists only move, gather and build.
- evidence: `apps/web/src/home/HomePage.tsx:50-51` "Play the top halves of your cards to move, gather materials and build Barricades and Towers." vs startText "Build builds a Barricade or Tower (or buys a base upgrade on the Base tile) and Rest heals you 2 health."
- suggested fix: "Play the top halves of your cards to move, gather materials, build Barricades and Towers, buy base upgrades and heal."
- source: web-fetch
- issue: #466
- fixed: (this commit)
- addressed: The Prepare step on / now reads "Play the top halves of your cards to move, gather materials, build Barricades and Towers, buy base upgrades and heal.", matching the starter-card line. HomePage.test.tsx pins it.

### [x] [MED] / — the Combat step is one list item of about 20 sentences again, and explains guard twice
- pass: 55 (commit afad010)
- viewport: desktop
- category: voice
- observation: The pass 8 fix split the Combat step into short sentences; it has grown back into one list item holding the engagement rules, roll limit, enemy die faces, hit timing, the Exchanges note with its own rules, siege damage and Repair. Guard is explained in "What you have" and again in this item. This does not match the short, plain voice in bearings.
- evidence: `apps/web/src/home/HomePage.tsx:53-59` puts combatText('engage'), the Exchanges sentences, combatText('exchange'), siegeText and repairText into one `<li>`; combatText (`packages/content/src/ruleText.ts:315-320`) says "Your guard takes the damage first, then your health" and "Any guard you have left is lost when the engagement ends", which startText (`ruleText.ts:929`) already says.
- suggested fix: Keep a short engagement summary in the Combat item, move the Exchanges note and the Repair rule into their own items, and drop the second guard explanation.
- source: web-fetch
- issue: #465
- fixed: (this commit)
- addressed: The Combat item on / now holds the engagement rules and the siege, then "This is the Combat in the written rules (on GitHub)." Repair and Exchanges get their own items in a list under the steps. combatText and enemyHitText take `guard: false`, which / passes, so guard is explained once, in What you have; /play and /config keep the guard sentences. HomePage.test.tsx and ruleText.test.ts pin it.

### [x] [MED] / — the Repair sentence says "that much health" but no sentence says which card repairs or how much
- pass: 55 (commit afad010)
- viewport: desktop
- category: comprehension
- observation: "What you have" gives only the Prepare half of each starter card. Nothing on / says Build's Combat half is Repair 2 or that Rest heals 2 or rerolls all dice in Combat, so "that much" points at nothing.
- evidence: repairText (`packages/content/src/ruleText.ts:332`): "A card's Repair option gives the base that much health when you stand on the Base tile..."; `packages/content/data/cards.json:67-72` starter-build combat repair 2; startText ends "In Prepare, Move gives 2 movement ... and Rest heals you 2 health." (`ruleText.ts:948`).
- suggested fix: Add an "In Combat, ..." clause to startText built from each starter card's Combat options (for example "Build repairs 2").
- source: web-fetch
- issue: #464
- addressed: startText now ends with "In Combat, Move gives 2 movement or starts an engagement, Gather starts an engagement or rerolls 1 die, Build repairs 2 health and Rest heals you 2 health or rerolls all your dice.", built from each preset card's Combat options under the engage model, so the Repair sentence on / has an amount to point at. ruleText.test.ts pins it.

### [x] [LOW] /credits — "Elite and Elite spawn node" capitalises elite mid-label
- pass: 54 (commit 9400314)
- viewport: desktop
- category: voice
- observation: The ogre credit line writes "Elite spawn node" after "and"; / writes "elite spawn node". The voice rule keeps elite lower case except at the start of a label.
- evidence: /credits: "Elite and Elite spawn node: Ogre icon by Delapouite, game-icons.net"; /: "an elite spawn node gets 1 elite at each Combat". Source: `ASSETS.md:36`, pinned in `apps/web/src/credits/CreditsPage.test.tsx:26`.
- suggested fix: Change the ASSETS.md label to "Elite and elite spawn node" and update the test.
- source: web-fetch
- issue: #458
- addressed: The ASSETS.md label for `elite.svg` now reads "Elite and elite spawn node", so /credits reads "Elite and elite spawn node: Ogre icon by Delapouite, game-icons.net", matching the lower-case "elite spawn node" on /. CreditsPage.test.tsx pins the new line.

### [x] [LOW] /config — the Copies rule line reads as one supply, the help says supplies
- pass: 54 (commit 9400314)
- viewport: desktop
- category: comprehension
- observation: The help for both Copies fields says "supplies" (one per level), but the rule line says "a supply of 2 copies of each level 1 to 3 card (28 cards)" and then "Each draws from the highest level opened", so the count of supplies is unclear.
- evidence: Help: "Copies of each card in the card supplies."; rule line: "The Shop offers cards from a supply of 2 copies of each level 1 to 3 card (28 cards), ... Each draws from the highest level opened".
- suggested fix: Reword the rule line to "from 3 supplies, one for each level, with 2 copies of each card (28 cards in all)", and the same for Skills.
- source: web-fetch
- issue: #457
- addressed: suppliesText now reads "The Shop offers cards from 3 supplies, one for each level from 1 to 3, with 2 copies of each card (28 cards in all), and the Training Ground draft offers Skills from 3 supplies, one for each level, with 1 copy of each Skill (14 Skills in all)." The supply count is read from the content levels. ruleText.test.ts pins it.

### [x] [LOW] /config — Enemy target order puts Tower above Barricade; the siege sentence says Barricade first
- pass: 54 (commit 9400314)
- viewport: desktop
- category: comprehension
- observation: The same page ranks the defenses in two orders and does not say they are separate rules (moving tie-break versus which defense is hit).
- evidence: Enemy target order: "1. Player, 2. Tower, 3. Barricade, 4. Base" (help: "Only breaks ties between equally near targets, top to bottom"); Combat help and /: "hits one of them (a Barricade first, then a Tower, then the base)".
- suggested fix: Add to the Enemy target order help: "This order is for moving only. At the end of Combat an enemy hits a Barricade first, then a Tower."
- source: web-fetch
- issue: #456
- addressed: the Enemy target order help in config.meta.json now adds "This order is for moving only: when Combat ends, an enemy hits a Barricade first, then a Tower, then the base." configMetaText.test.ts pins it.

### [x] [LOW] /tiles — the Base legend leaves out the Training Ground
- pass: 54 (commit 9400314)
- viewport: desktop
- category: comprehension
- observation: The Base legend names upgrades and the Shop, but not the Skill draft that Training I opens on the same tile.
- evidence: /tiles: "Base (the players defend it; stand on the Base tile and play a Build card to buy upgrades, and buy cards once Shop I is built)"; /: "Stand on the Base tile and buy Training I (a Build card and 3 materials) to open the Training Ground".
- suggested fix: Append "and draft Skills once Training I is built" to the Base legend text in ruleText.
- source: web-fetch
- issue: #455
- addressed: the Base legend from siteText now ends with "; Training I opens the Training Ground's Skill draft", the upgrade name read from content, so /tiles names the draft next to upgrades and the Shop.

### [x] [MED] / — the home page lists the starter deck but never says what Move, Gather, Build or Rest do in Prepare
- pass: 54 (commit 9400314)
- viewport: desktop
- category: comprehension
- observation: "What you have" names 4 Move, 4 Gather, 1 Build and 1 Rest, but no public page says how much movement a Move gives or what Rest does. /tiles prices a map-edge step in movement, so a stranger cannot work out how far one card goes.
- evidence: /: "Your deck holds 10 cards: 4 Move, 4 Gather, 1 Build and 1 Rest." / "Play the top halves of your cards to move, gather materials and build Barricades and Towers."; /tiles: "the step costs 1 movement".
- suggested fix: Add one line under "What you have" giving each starter card's Prepare half, built from the card content (e.g. "Move: N movement. Rest: heal N health.").
- source: web-fetch
- issue: #454
- addressed: startText now ends with "In Prepare, Move gives 2 movement (1 per step), Gather gathers 2 materials, Build builds a Barricade or Tower (or buys a base upgrade on the Base tile) and Rest heals you 2 health.", built from each preset card's top half, so / and the /config deck rule line both say it.

### [x] [LOW] /play — the Training line sits below all tracks, apart from the Training Ground track it explains
- pass: 53 (commit eb1fc60)
- viewport: desktop
- category: visual
- observation: At run start three muted paragraphs stack between the upgrade tracks and "Shop offers": the Training line, the out-of-reach line and the how-to-buy hint. The Training line is not next to its track, and the matching Shop line sits further down under "Shop offers".
- evidence: `apps/web/src/play/BasePanel.tsx:93-108` render training-closed, upgrade-reach and upgrade-hint in that order after the track list; `:119-122` render "The Shop opens when you buy the Shop I upgrade..." under the Shop offers heading.
- suggested fix: Render the training-closed line directly under the Training Ground track's tier list.
- source: web-fetch
- issue: #447
- addressed: the closed and open Training lines now render inside the Training Ground track, full width under its tiers (`.trackNote`), ahead of the Shop track and the panel notes.

### [x] [LOW] /play — the Base panel's Training line says "your pool" and never says what the pool is
- pass: 53 (commit eb1fc60)
- viewport: desktop
- category: comprehension
- observation: The line says "you look at 2 new Skills plus your pool and keep 1 for free". The home page follows the same sentence with what the pool is; the Base panel does not, and no /play panel shows a pool.
- evidence: "The Training Ground opens when you buy the Training I upgrade. Then, in rounds 2, 4, 6 and so on, you look at 2 new Skills plus your pool and keep 1 for free." (`packages/content/src/ruleText.ts` trainingClosedText); home adds draftPoolText "The Skills you do not keep go to your pool. Later drafts offer them again."
- suggested fix: Append draftPoolText(config) to the training-closed line, as the home page does.
- source: web-fetch
- issue: #445
- fixed: (this commit)

### [x] [LOW] /play — once Training I is bought, nothing on /play says when the next Skill draft is
- pass: 53 (commit eb1fc60)
- viewport: desktop
- category: comprehension
- observation: The draft-round line shows only while the Training Ground is closed. After Training I is bought it goes away and the tier reads "Training I: bought"; the player learns of the draft only when the Reward dialog opens.
- evidence: `apps/web/src/play/BasePanel.tsx:93-97` renders `training-closed` only when `openLevel(state, 'training') === 0`; no other draft-timing copy in `apps/web/src/play/` outside `DecisionDialog.tsx` and `describeEvent.ts`.
- suggested fix: When the Training Ground is open, show "Next Skill draft: round N." from draft.everyNRounds in place of the closed line.
- source: web-fetch
- issue: #444

### [x] [LOW] /play — the co-op banner reads "Prepare: Player 2: Play a card", two colons in a row
- pass: 53 (commit eb1fc60)
- viewport: desktop
- category: voice
- observation: In co-op the banner puts two labels with colons before the instruction, while the phase bar above already says "Player 2's turn".
- evidence: `apps/web/src/play/nextStep.ts:30-31` who = "Player ${n}: "; `apps/web/src/play/NextStepBanner.tsx:27` "<strong>{phase}:</strong> {step}".
- suggested fix: Write the co-op prefix as "Player 2, " with a lower-case verb: "Prepare: Player 2, play a card from your hand".
- source: web-fetch
- issue: #443

### [x] [MED] /play — the banner and the Base panel give the same upgrade two labels, and only one has the price
- pass: 53 (commit eb1fc60)
- viewport: desktop
- category: comprehension
- observation: During a Build on the Base tile, the banner offers "Buy upgrade Training I" with no price, and the Base panel offers "Buy Training I (3 materials)" for the same action. The price can be lower after a Mason or Engineer cut. A first-time player can think these are two purchases, or that the banner one is free.
- evidence: `apps/web/src/play/nextStep.ts:126-134` (bannerActions keeps buyUpgrade), labelled by `apps/web/src/debug/describeAction.ts:122-124` "Buy upgrade ${name}"; `apps/web/src/play/BasePanel.tsx:74-75` "Buy {u.name} ({materials(price)})".
- suggested fix: Label the banner buyUpgrade button like the Base panel, "Buy Training I (3 materials)", with the same engine price.
- source: web-fetch
- issue: #442
- fixed: (this commit)

### [x] [LOW] /play — the Base panel labels the track "Training", and says nothing about what Training I opens
- pass: 52 (commit 83b417f)
- viewport: desktop
- category: comprehension
- observation: The home page and /config call it "the Training Ground". The Base panel explains the closed Shop ("The Shop opens when you buy the Shop I upgrade...") but gives no matching line for Training I or when its Skill draft happens.
- evidence: `apps/web/src/play/BasePanel.tsx:60` `track === 'shop' ? 'Shop' : 'Training'`; Shop-only explanation at `BasePanel.tsx:113`; home: "buy Training I ... to open the Training Ground: in rounds 2, 4, 6 and so on ..." (`ruleText.ts:176-184`).
- suggested fix: Label the track "Training Ground" and, until Training I is bought, show "Training I opens the Training Ground: a Skill draft every other round." built from config.
- source: web-fetch
- issue: #439
- fixed: (this commit)

### [x] [LOW] /play — the Prepare banner says "buy at the base"; the Base panel below says "the Base tile"
- pass: 52 (commit 83b417f)
- viewport: desktop
- category: voice
- observation: Same base vs Base tile wording already fixed in the /config Shop timing help, still in the /play next-step banner.
- evidence: `apps/web/src/play/nextStep.ts:86` "', or buy at the base'"; `apps/web/src/play/BasePanel.tsx` "Buy a card while your figure is on the Base tile".
- suggested fix: Change the banner suffix to ", or buy on the Base tile".
- source: web-fetch
- issue: #438
- fixed: (this commit)

### [x] [LOW] /config — two help texts still say "structure", the word the home page dropped because no page defines it
- pass: 52 (commit 83b417f)
- viewport: desktop
- category: voice
- observation: The pass 51 fix replaced "the nearest structure" on the home page, but the Combat model help and the Player pull distance help on /config still use it.
- evidence: `packages/content/data/config.meta.json:109` "enemies hit structures in the siege step"; `config.meta.json:565` "turns from the nearest structure to the player".
- suggested fix: Write "enemies hit Barricades, Towers and the base in the siege step" and "turns from the nearest Barricade, Tower or base hex to the player".
- source: web-fetch

- issue: #437
- fixed: (this commit)

### [x] [MED] / — "one fight with the enemies next to you" hides that Engage works with no enemy near and Shot reaches 2 hexes
- pass: 52 (commit 83b417f)
- viewport: desktop
- category: comprehension
- observation: The definition reads as if an enemy must be next to you to engage. The engine lets a player engage anywhere, only adjacent enemies roll dice back, and Shot hits at 2 hexes, so shooting from range without taking enemy dice is a real choice the page never shows. Refines the pass where "engagement" got its definition.
- evidence: Home: "to start an engagement, one fight with the enemies next to you" (`ruleText.ts:266`); "Engage anywhere, even with no enemy near" (`packages/engine/src/api/legalActions.ts:179`); only adjacent enemies roll (`packages/engine/src/combat/engage.ts:113`).
- suggested fix: Reword to "to start an engagement: roll your dice, and each enemy next to you rolls its enemy dice. A Skill can hit any enemy in its range."
- source: web-fetch

- issue: #436
- fixed: (this commit)

### [x] [MED] / — no page before a run says which faces an action die has; Star and Blank are never introduced
- pass: 52 (commit 83b417f)
- viewport: desktop
- category: comprehension
- observation: The home page names Sword, Bow, Wand and Shield only inside the Skill list and never mentions Star or Blank. Star first appears inside the engagement dialog on /play; Blank only on /credits. The enemy die faces are listed on the home page, so the player's own die is the one left unexplained.
- evidence: Home "What you have": "4 Skills your dice can fire: Strike (Sword: ...), Shot (Bow: ...), Mend (Wand: ...) and Guard (Shield: ...)" (`packages/content/src/ruleText.ts:865`); "A Star fits any Skill slot." only in `apps/web/src/play/engageView.ts:47`; engine faces Sword, Wand, Bow, Shield, Star, Blank (`packages/engine/src/dice/dice.ts:6`).
- suggested fix: Add one sentence to "What you have", built from content: "An action die has 6 faces: Sword, Bow, Wand, Shield, Star (fits any Skill slot) and Blank (no effect)."
- source: web-fetch

- issue: #435
- fixed: (this commit)

### [x] [MED] / and /play — "roll your dice" never says you may keep dice and roll the rest again
- pass: 52 (commit 83b417f)
- viewport: desktop
- category: comprehension
- observation: The main dice mechanic (keep some dice, roll the rest, up to the roll limit) is stated only in the /config "Rolls per engagement" help and inside a running engagement on /play. The home Combat item and the /play start panel Combat hint stop at "roll your dice".
- evidence: `packages/content/src/ruleText.ts:266` "roll your dice from where you stand ... Put your dice on your Skills one at a time." (also used by `apps/web/src/play/StartPanel.tsx:37`); `rollsText` (`ruleText.ts:474`) appears only on /config; /play mid-engagement: "Keep the dice you like. Roll the rest again, or stop and use them." (`engageView.ts:43`).
- suggested fix: Add `rollsText(config)` after the "roll your dice" sentence in the home Combat item and the start panel Combat hint.
- source: web-fetch

- issue: #434
- fixed: (this commit)

### [x] [LOW] /credits — the elite spawn node uses the Elite ogre icon, but its credit line names only Elite
- pass: 51 (commit 799d694)
- viewport: desktop
- category: comprehension
- observation: The /tiles legend and the /play map draw the elite spawn node with the same ogre icon as an elite enemy. /credits has lines for Base, Gathering node and Spawn node, but the elite spawn node is not named; the ogre line says only "Elite".
- evidence: `apps/web/src/icons/gameIcons.ts:46` `'elite-spawn-node': 'elite'`; /credits "Elite: Ogre icon by Delapouite, game-icons.net"; `ASSETS.md:36`.
- suggested fix: Name both uses in the credit line ("Elite and Elite spawn node: Ogre icon..."). A distinct node icon is an art-direction call for /oversight.
- source: web-fetch

- issue: #429
- fixed: (this commit)

### [x] [LOW] /play — the start panel's Combat hint opens "Engagements:" for one choice but not "Exchanges" for the other
- pass: 51 (commit 799d694)
- viewport: desktop
- category: voice
- observation: The exchange hint reads "The older Combat, kept for playtests." with no name, while the select shows "Exchanges (older rule)". /config says "the earlier Combat" and / says "the older Combat", so one option has three wordings.
- evidence: Checked in source (/play is a JS shell): `apps/web/src/play/StartPanel.tsx:27-30` `COMBAT_LEAD`; `packages/content/data/config.meta.json:109` "Exchanges (older rule): the earlier Combat, kept for playtests."
- suggested fix: Make the exchange lead "Exchanges (older rule): the older Combat, kept for playtests." and use "older", not "earlier", in `config.meta.json:109`.
- source: web-fetch

- issue: #428
- fixed: (this commit)

### [x] [LOW] / — the Enemies line says enemies head for "the nearest structure", a word no page defines
- pass: 51 (commit 799d694)
- viewport: desktop
- category: comprehension
- observation: "Structure" appears nowhere else on the home page, so a reader cannot tell if the base counts. In the engine it does: the targets are Tower, Barricade and base.
- evidence: "Enemies head for the nearest structure, and turn to a player only when the player is at least 2 hexes nearer." (`packages/content/src/ruleText.ts:436` `targetText`; `TARGET_NAME` lists tower, barricade, base)
- suggested fix: "Enemies head for the nearest Barricade, Tower or base hex, and turn to a player only when..."
- source: web-fetch
- issue: #427
- fixed: (this commit)

### [x] [LOW] / — the Skills line switches from "each player" to "you" between two sentences
- pass: 51 (commit 799d694)
- viewport: desktop
- category: voice
- observation: The How you grow > Skills item says "each player" and "their own pool", then "you" and "your pool" for the same people and pool. The rest of the page uses the second person.
- evidence: "...each player looks at 2 new Skills plus their own pool and keeps 1 for free. The Skills you do not keep go to your pool." (`packages/content/src/ruleText.ts` `trainingText` + `draftPoolText`)
- suggested fix: "...you look at 2 new Skills plus your pool and keep 1 for free. The Skills you do not keep go to your pool." (keep the /config helps, which describe each player, as they are).
- source: web-fetch
- issue: #426
- fixed: (this commit)

### [x] [LOW] / — the Prepare step starts in lower case after its label; Combat and every other label use a capital
- pass: 51 (commit 799d694)
- viewport: desktop
- category: voice
- observation: "Prepare: play the top halves..." vs "Combat: Play a card's Engage option...". Materials, The map, Shop and Skills all start with a capital after the label.
- evidence: `apps/web/src/home/HomePage.tsx:50` "<strong>Prepare:</strong> play the top halves of your cards"; Combat from `combatText` (`packages/content/src/ruleText.ts`).
- suggested fix: "Prepare: Play the top halves of your cards to move, gather materials and build Barricades and Towers."
- source: web-fetch
- issue: #425
- fixed: (this commit)

### [x] [MED] /play — the run file has three names, and the start panel never says how to make one
- pass: 51 (commit 799d694)
- viewport: desktop
- category: navigation
- observation: The start panel offers "Load a run file" but does not say what a run file is or where one comes from. The button that makes one is "Save run (file)" during a run and "Download run (JSON)" on the run summary. A wrong file gives "This is not a version 3 or 4 run file." or a raw parse message.
- evidence: Checked in source (/play is a JS shell): `apps/web/src/play/StartPanel.tsx:186` "Load a run file"; `PlayPage.tsx:327` "Save run (file)"; `RunSummary.tsx:62` "Download run (JSON)"; `exportRun.ts:71`, `:81` (`e.message` in the error).
- suggested fix: Use one name ("Save run file" / "Load a run file"), add a hint "Use Save run file during a run to make one.", and replace the version and parse errors with "This file is not a run file from this game."
- source: web-fetch
- issue: #424
- fixed: (this commit)

### [x] [LOW] /debug — the Engine console says to paste a replay into a bug report but does not say where to file one
- pass: 50 (commit 1eaf2d7)
- viewport: desktop
- category: navigation
- observation: The intro says Copy replay is for a bug report; the page has no link to the issue tracker. Only /credits links to it, and only for credit errors. (/debug is a JS shell; confirmed from source.)
- evidence: "Copy replay copies the seed and every action, to paste into a bug report." (`apps/web/src/debug/DebugPage.tsx:117-118`); the only issues link: /credits "open an issue (on GitHub)" (`CreditsPage.tsx:105`).
- suggested fix: End the sentence with a link to the issues URL the credits page already uses: "...to paste into a bug report: open an issue (on GitHub)."
- source: web-fetch
- issue: #419
- fixed: (this commit)

### [x] [LOW] / — the "What you have" opening sentence moves from "each player" to "your"
- pass: 50 (commit 1eaf2d7)
- viewport: desktop
- category: voice
- observation: The sentence starts in the third person and ends in the second person; the next sentence stays in the second person.
- evidence: "Each player starts with 15 health, 1 action die and 4 Skills your dice can fire:" then "Your deck holds 10 cards: ..." (startText, `packages/content/src/ruleText.ts:865-866`)
- suggested fix: "You start with 15 health, 1 action die and 4 Skills your dice can fire:".
- source: web-fetch
- issue: #418
- fixed: (this commit)

### [x] [LOW] /config — the Map tiles line writes "countryside tiles" and "core tiles" in lower case
- pass: 50 (commit 1eaf2d7)
- viewport: desktop
- category: voice
- observation: The field labels and the /tiles headings capitalise Countryside and Core; the rule line under those fields does not. The line also says the numbers "must match the tile set" but not what happens if they do not.
- evidence: tileDeckText: "The tile deck is the 3 countryside tiles, shuffled, on top of the 5 core tiles, shuffled. These numbers must match the tile set on the Tile sheet." (`packages/content/src/ruleText.ts:57-61`); /tiles H2s "Countryside tiles", "Core tiles".
- suggested fix: Capitalise Countryside and Core in tileDeckText, and say in a few words what a mismatch does.
- source: web-fetch
- issue: #417
- fixed: (this commit)

### [x] [LOW] /config — the Notoriety field label "Elite every rungs" cannot be read as a phrase
- pass: 50 (commit 1eaf2d7)
- viewport: desktop
- category: voice
- observation: The label drops its number word. Its neighbours "Notoriety climbs every" and "Rungs per extra enemy" read as phrases; this one does not. The help "Every this many rungs" has the same gap. Different from the pass 47 Notoriety rows (two names, vague step).
- evidence: label "Elite every rungs"; help "Every this many rungs, 1 elite comes at the spawn node nearest the base." (`packages/content/data/config.meta.json:295-296`)
- suggested fix: Label "Rungs per nearest-base elite", help "After this many rungs, 1 elite comes at the spawn node nearest the base."
- source: web-fetch
- issue: #416
- addressed: label "Rungs per nearest-base elite"; help "Each time Notoriety climbs this many rungs, ..." (the engine repeats the elite every N rungs, so not "After")

### [x] [MED] / — "engagement" is used many times but no sentence says what one is
- pass: 50 (commit 1eaf2d7)
- viewport: desktop
- category: comprehension
- observation: The word appears first in "What you have", before Combat is described. The Combat step says to play an Engage option and roll, but never says this starts an engagement, or that one Combat can hold several engagements. The visitor then meets "the engagement ends", "End engagement" and "between engagements" with no definition. "no dice are left" is also unclear: left to roll, or left to place.
- evidence: "The Guard Skill gives you guard: points that take enemy damage before your health and are lost when the engagement ends." (What you have); "Play a card's Engage option (on Move and Gather) to roll your dice from where you stand..."; "When you choose End engagement or no dice are left, the enemy dice hit you at once..." (`packages/content/src/ruleText.ts`, combat text).
- suggested fix: Open the Combat step with one defining sentence (each Engage option you play starts an engagement: one fight with the enemies next to you), and write "no dice are left to place".
- source: web-fetch
- issue: #415
- addressed: (this commit) — the / Combat step now opens "Play a card's Engage option (on Move and Gather) to start an engagement, one fight with the enemies next to you: roll your dice...", and the hit line says "no dice are left to place".

### [x] [MED] /config — the Figures per hex line and the Knockout line give two accounts of a full base
- pass: 50 (commit 1eaf2d7)
- viewport: desktop
- category: comprehension
- observation: The Knockout line says a player who finds no free base hex stays out 1 more round. The Figures per hex line says the same player stays out "until the next round start". A knocked-out player already comes back at the next round start, so the second wording reads as if a full base costs nothing.
- evidence: figuresPerHexText: "...and a knocked-out player who finds no free base hex stays out until the next round start." (`packages/content/src/ruleText.ts:535-538`) vs knockoutText: "If no base hex is free, they stay out 1 more round." (`ruleText.ts:38`)
- suggested fix: End figuresPerHexText with "...stays out 1 more round.", the same words as knockoutText.
- source: web-fetch
- issue: #414
- addressed: (this commit) — the Figures per hex line now ends "...stays out 1 more round.", the same words as the Knockout line.

### [x] [LOW] /credits — "Each name links to its source", but each line has three names and only the work title links
- pass: 49 (commit ba1eb40)
- viewport: desktop
- category: comprehension
- observation: Icon and texture lines carry the asset label, the work title and the artist; only the title is a link, so "each name" is unclear.
- evidence: "Each name links to its source." (`apps/web/src/credits/CreditsPage.tsx:85`); line "Sword die face: Broadsword icon by Lorc, game-icons.net", only "Broadsword icon" links.
- suggested fix: Write "Each title links to its source."
- source: web-fetch
- issue: #410
- addressed: (this commit) — both /credits intros read "Each title links to its source."

### [x] [LOW] /debug — the In progress row prints "Build: 2 left, cost -0"
- pass: 49 (commit ba1eb40)
- viewport: desktop
- category: voice
- observation: During a Build card the State panel gives the count with no unit and prints "cost -0" for a card with no cost cut. /play says "builds left" for the same step. (/debug is JavaScript-only; read from source.)
- evidence: `apps/web/src/debug/StateView.tsx:111` `Build: ${active.buildsLeft} left, cost -${active.costReduction}` vs `apps/web/src/play/nextStep.ts:80` "(2 builds left)".
- suggested fix: Print "Build: 2 builds left" and add ", each costs N materials less" only when the cut is above 0.
- source: web-fetch
- issue: #409
- fixed: (this commit) — the row reads "Build: 2 builds left" ("1 build left" for one), and adds ", each costs N materials less" only when the card cuts the cost

### [x] [LOW] / — the Enemies line says spawn nodes "get enemies" with no count and no elite spawn nodes; /tiles gives both
- pass: 49 (commit ba1eb40)
- viewport: desktop
- category: comprehension
- observation: The home page does not say how many enemies a spawn node gets or that elite spawn nodes exist. The /tiles legend says 1 grunt per spawn node and 1 elite per elite spawn node at each Combat.
- evidence: / "Each new tile's spawn nodes get enemies at each Combat." (`packages/content/src/ruleText.ts:75`) vs /tiles "Spawn node (gets 1 grunt at each Combat)", "Elite spawn node (gets 1 elite at each Combat)".
- suggested fix: Build the home line from the same config the /tiles legend reads (spawn counts, ramp and seat scaling), so both pages give the same numbers.
- source: web-fetch
- issue: #408
- fixed: (this commit) — / reads "A spawn node gets 1 grunt at each Combat; an elite spawn node gets 1 elite at each Combat.", built from the helper the /tiles legend uses, so spawn options show on both

### [x] [LOW] /config — the Shop timing setting says "on the base"; / and the Shop help say "on the Base tile"
- pass: 49 (commit ba1eb40)
- viewport: desktop
- category: voice
- observation: The place a player stands to shop has more than one name. "The base" is also the structure with health that enemies attack, so "on the base" can read as the structure.
- evidence: / Shop: "buy at any time you stand on the Base tile". /config Shop timing help: "When a player on the base may buy cards."; option "At any time on the base (default)" (`packages/content/data/config.meta.json:511,514`).
- suggested fix: Write "on the Base tile" in the Shop timing help and option label.
- source: web-fetch
- issue: #407
- fixed: (this commit)

### [x] [MED] / and /config — guard is explained by its own Skill name, and no page says guard is lost when the engagement ends
- pass: 49 (commit ba1eb40)
- viewport: desktop
- category: comprehension
- observation: "Guard" is both a Skill and the points it gives, and the explaining sentence repeats the name. No page a player reads before a run says how long guard lasts; the engine sets it to 0 at the end of every engagement (`packages/engine/src/combat/engage.ts:334`) and after an Exchanges attack (`resolve.ts:327`).
- evidence: / "Guard (Shield: gain 2 guard)" ... "Guard comes from the Guard Skill; it takes enemy damage before your health." (`packages/content/src/ruleText.ts:847`). /config: "Your guard takes the damage first, then your health."
- suggested fix: In `ruleText.ts`, say guard takes enemy damage before your health and is lost when the engagement ends (Exchanges: after the attack), keyed off the Combat model.
- source: web-fetch
- issue: #406
- fixed: (this commit)

### [x] [LOW] /play — the noscript line describes the game in a third way and hard-codes the player count
- pass: 48 (commit ebd74ee)
- viewport: desktop
- category: voice
- observation: The no-JS line on the /play shell matches neither the tagline on / nor the meta description, and writes "1 to 4 players" where other pages take the count from config.
- evidence: `apps/web/index.html:18`: "a co-op survival dice-builder for 1 to 4 players: defend the base, build your dice and last as many rounds as you can." vs tagline "Defend the base together, build your dice, survive one more round".
- suggested fix: Build the noscript line from the tagline and the config player count at prerender time.
- source: web-fetch
- issue: #401
- fixed: (this commit)

### [x] [LOW] /config — the Enemy move help omits "up to", the order and the stop next to the target
- pass: 48 (commit ebd74ee)
- viewport: desktop
- category: comprehension
- observation: The help reads as if every enemy always moves the full number. The home rule line says each enemy, oldest first, moves up to that number before the spawn nodes spawn, and stops next to its target.
- evidence: /config: "Hexes each enemy moves toward its target at the start of Combat." (`config.meta.json:97`); /: "each enemy, oldest first, moves up to 2 hexes toward its target and stops next to it."
- suggested fix: "The most hexes each enemy moves toward its target at each Combat, before the spawn nodes spawn; it stops next to its target."
- source: web-fetch
- issue: #400
- fixed: (this commit)

### [x] [LOW] /config — the Knockout label "Return health divisor" is a math term
- pass: 48 (commit ebd74ee)
- viewport: desktop
- category: voice
- observation: The label is not plain STE. The home page says the same rule in plain words.
- evidence: /config: "Return health divisor" (`packages/content/data/config.meta.json:313`); /: "with half of their maximum health, rounded up."
- suggested fix: Rename to a plain label (for example "Health on return: 1 part in") and start the help with "2 (default): half their maximum health, rounded up."
- source: web-fetch
- issue: #399
- fixed: (this commit)

### [x] [LOW] / and /config — site names are lower case; /tiles and /play capitalise them
- pass: 48 (commit ebd74ee)
- viewport: desktop
- category: voice
- observation: /tiles and /play write "Spawn node" and "Gathering node"; the home rule lines and /config help write "spawn node" and "gathering node".
- evidence: /tiles: "2 Gathering nodes and 1 Spawn node"; /: "Each new tile's spawn nodes get enemies at each Combat." (`packages/content/src/ruleText.ts:75`); /config: "a defense may stand on a gathering node hex".
- suggested fix: Pick one case for the site names and use it in ruleText, config.meta.json and the site labels.
- source: web-fetch
- issue: #398
- fixed: (this commit)

### [x] [MED] /tiles and /play — the Tile sheet names hexes by screen position; /play names directions by compass
- pass: 48 (commit ebd74ee)
- viewport: desktop
- category: comprehension
- observation: The /tiles hex list uses Top, Upper right, Lower left; /play move choices and the log use north, north-east, south-west. A player who reads a tile on /tiles cannot match its hex list to a move choice on /play.
- evidence: /tiles: "Upper right: Forest", "Top: Hills, Spawn node" (`HEX_POSITION`, `apps/web/src/tiles/TileView.tsx:22`); /play: "2 hexes north-east" (`COMPASS`, `apps/web/src/map/places.ts:6`).
- suggested fix: Use one set of direction words on both pages, for example "North: Hills, Spawn node" on /tiles.
- source: web-fetch
- issue: #397
- fixed: (this commit)

### [x] [MED] /play — the player figure's map label reads raw coordinates, and defenses have no name
- pass: 48 (commit ebd74ee)
- viewport: desktop
- category: a11y
- observation: The figure's accessible name gives axial coordinates, which hex choices stopped using in an earlier pass. Its `<g>` has no role, so many screen readers skip the label (enemies have `role="img"`). Barricade and Tower icons have no name, so only their health number is read.
- evidence: `apps/web/src/play/PlayMap.tsx:261`: aria-label `... figure at ${p.hex.q},${p.hex.r}` on a `<g>` with no role; enemies at `:312` use `{ role: 'img', 'aria-label': name }`.
- suggested fix: Give the figure `role="img"` and a place label ("Your figure on Plains, 2 hexes north-east of the base"); give each defense `role="img"` and "Barricade, 3 health".
- source: web-fetch
- issue: #396
- fixed: 2b3c086

### [x] [LOW] /config — Event Calendar summaries write face and day names in lower case; the lists capitalise them
- pass: 47 (commit ec54070)
- viewport: desktop
- category: voice
- observation: Threat die faces and Sundial days are capitalised where listed (Calm, Raid, Elite, Boon; Dawn, Harvest, Feast). The Event Calendar help and the lap help write the same names in lower case, while Blood Moon keeps its capitals in the same sentence.
- evidence: "Threat dice: roll dice whose faces call raids, elites, calm days and boons" vs "Raid ..., Elite ..., Calm (nothing) or Boon"; "a calm dawn, harvest and feast days and a Blood Moon"; "every raid day spawns 1 more enemy" (`config.meta.json:221,250`)
- suggested fix: Capitalise face and day names wherever they name a face or day: Raid, Calm, Boon, Dawn, Harvest, Feast.
- source: web-fetch
- issue: #390
- fixed: (this commit)

### [x] [LOW] /config — the Sundial days help uses the serial comma
- pass: 47 (commit ec54070)
- viewport: desktop
- category: voice
- observation: Earlier passes removed the serial comma from /, /tiles, /decisions and /config. The Sundial days help still has one before its last list item.
- evidence: "The days of the Sundial in order: enemies at each spawn node and elite spawn node, extra elites, and a boon (Respite or Harvest)." (`config.meta.json:256`)
- suggested fix: Remove the comma before "and a boon".
- source: web-fetch
- issue: #389
- fixed: (this commit)

### [x] [LOW] /config — Notoriety has two names and a vague step length in the option help
- pass: 47 (commit ec54070)
- viewport: desktop
- category: voice
- observation: The Event Calendar help calls the option "Notoriety" and says the threat climbs "every few rounds"; the option label, section label and rule line say "Notoriety ladder" and "every 3 rounds". The Threat dice part of the same help also says "every few rounds" while its field gives the number.
- evidence: Help: "Notoriety: the threat climbs 1 rung every few rounds and 1 rung at each milestone" vs rule line: "Notoriety ladder: the threat climbs 1 rung every 3 rounds and 1 rung at each new milestone" (`config.meta.json:221,227,280`; `packages/content/src/ruleText.ts:580,626`)
- suggested fix: Use one name in all places and give the real step from config ("1 rung every 3 rounds", "1 more die every 3 rounds"), or point to the field that sets it.
- source: web-fetch
- issue: #388
- fixed: (this commit)

### [x] [MED] /config — the Sundial names Dawn, Feast and Blood Moon days but nothing says what they do
- pass: 47 (commit ec54070)
- viewport: desktop
- category: comprehension
- observation: The Sundial lists 8 named days. Respite and Harvest have help text and Raid days spawn enemies, but no copy says that Feast gives a Respite or that Blood Moon adds 1 extra elite. The Sundial days editor shows each day's numbers and boon picker but not its name, so a reader cannot link a name to its effect.
- evidence: "Sundial: 1 day each round, in a ring of 8 days (Dawn, Raid, Raid, Harvest, Raid, Feast, Blood Moon and Raid)." / help: "a ring of 8 days with a calm dawn, harvest and feast days and a Blood Moon" (`config.meta.json:221`; day data in `config.default.json` `calendar.sundial.days`)
- suggested fix: Gloss the special days in the rule line from the day data (for example "Feast (a Respite)", "Blood Moon (1 extra elite)") and label each Sundial days editor row with its day name.
- source: web-fetch
- issue: #387
- fixed: (this commit)

### [x] [MED] /config — the Sundial lap help says only raid days grow each lap; the engine grows every day's enemies and elites
- pass: 47 (commit ec54070)
- viewport: desktop
- category: comprehension
- observation: The Sundial rule line says each lap raises every non-zero enemy and elite count by 1, which is what the engine does (`packages/engine/src/enemies/calendar.ts:64` applies the era to grunts, elites and extra elites). The "Sundial lap" field help says only raid days get 1 more enemy at each spawn node, so a reader cannot tell that elites and the Blood Moon's extra elites grow too. The help also calls the lap length "days" while the engine counts rounds.
- evidence: Rule line: "After every 8 rounds, each number of enemies or elites a day spawns rises by 1, unless it is 0." vs `calendar.sundial.eraEvery` help: "Days in one lap of the Sundial. After each lap every raid day spawns 1 more enemy at each spawn node." (`packages/content/data/config.meta.json:250`)
- suggested fix: Make the help match the rule line: "Rounds in one lap of the Sundial. After each lap, each number of enemies or elites a day spawns rises by 1, unless it is 0."
- source: web-fetch
- issue: #386
- fixed: (this commit)

### [x] [LOW] /config — the Event Calendar help uses Respite and Harvest without saying what they do
- pass: 46 (commit cf41877)
- viewport: desktop
- category: comprehension
- observation: The main Event Calendar help and the Threat die faces help name Respite and Harvest as boons. Respite is explained only in its own two fields further down; Harvest only inside the Sundial day picker.
- evidence: "each new rung gives a Respite."; "Boon (a Respite; 2 Boons also give a Harvest)"; Harvest defined only as "Harvest (spent nodes work again)" in the Sundial day picker.
- suggested fix: Add one sentence to the Event Calendar help: "Respite: players heal and the base is repaired. Harvest: spent gathering nodes work again." (check the engine's Respite effect for the exact words).
- source: web-fetch
- issue: #379
- fixed: (this commit) — the Event Calendar help now says "Respite: each player who is not knocked out heals and the base is repaired. Harvest: every spent gathering node works again.", matching `applyBoons`; `configMetaText.test.ts` pins it.

### [x] [LOW] /play — the Event Calendar log line drops units, plurals, capitals and the elite-node count
- pass: 46 (commit cf41877)
- viewport: desktop
- category: comprehension
- observation: The line prints "Each spawn node spawns 2." with no unit, "2 extra elite" with no plural, and lower-case day, face and boon names that /config capitalises (Raid, Boon, Respite, Harvest). It never gives `event.elites`, so a player cannot tell from the log why an elite appeared at an elite spawn node.
- evidence: `apps/web/src/play/describeEvent.ts` `calendarDay`: `Event Calendar: ${event.day}.${faces} Each spawn node spawns ${event.grunts}.${elites}${boons}`; e.g. "Event Calendar: notoriety rung 3. Each spawn node spawns 2. 2 extra elite. Boon: respite."
- suggested fix: "Each spawn node spawns 2 enemies; each elite spawn node spawns 1 elite. 2 extra elites. Boon: Respite." with capitalised names and plurals.
- source: web-fetch
- issue: #378
- fixed: (this commit) — the line gives units and plurals, capitalises the day, faces and boons, adds the elite spawn node count, and says where extra elites come; `calendarLog.test.ts` pins it.

### [x] [MED] /decisions — reading 79 says Sundial and Notoriety have no config field; /config has fields for both
- pass: 46 (commit cf41877)
- viewport: desktop
- category: comprehension
- observation: The Setting line for the Event Calendar reading reads the option values `sundial` and `notoriety` as setting keys and prints "no config field" for each. /config shows Sundial lap, Sundial days, Notoriety climbs every, Rungs per extra enemy and Elite every rungs.
- evidence: "Setting: `calendar.system` = `\"off\"`; `sundial`: no config field; `notoriety`: no config field" (`docs/DECISIONS.md:115`, generated by `packages/content/src/decisions.ts`).
- suggested fix: Write the flag in OPEN-QUESTIONS.md row 79 as `calendar.system` only (or teach the parser to skip option values), so the Setting line names the real fields.
- source: web-fetch
- issue: #377
- fixed: (this commit) — the flag parser drops an `(experiment: ...)` note, so the Setting line reads `calendar.system` = `"off"` only; tests pin it and a later setting after the note still counts.

### [x] [MED] /config and /play — "up to its own level" reads as the card level, which card faces now print as a number
- pass: 46 (commit cf41877)
- viewport: desktop
- category: comprehension
- observation: Card faces print "Level 2" for Engineer and "Level 3" for Architect, but both carry Build I. The /config Build levels help says a Build card buys "only up to its own level", so a visitor expects a Level 2 card to reach tier 2.
- evidence: /config: "a Build card buys upgrades and builds defenses only up to its own level, so Build I buys tier I upgrades only." (`config.meta.json:571`); card face corner `Level ${level}` vs effect `Build ${LEVEL_NAMES[e.level]}` (`apps/web/src/play/CardView.tsx`).
- suggested fix: Reword to "only up to its Build level (the numeral after Build, not the card level), so Build I buys tier I upgrades only."
- source: web-fetch
- issue: #376
- fixed: (this commit) — the /config Build levels help and the rule line read "only up to its Build level (the numeral after Build, not the card level)"; a test pins it.

### [x] [MED] /config — the Threat die faces help says a Raid gives "another" enemy; each Raid is the whole spawn count
- pass: 46 (commit cf41877)
- viewport: desktop
- category: comprehension
- observation: "Another enemy" reads as one more on top of the usual spawn. The engine sets the spawn count per node to the number of Raid faces, so a roll with no Raid spawns nothing at the spawn nodes, and any Raid also brings 1 elite at each elite spawn node. The help says neither.
- evidence: "Raid (each spawn node gets another enemy), Elite (an elite at the spawn node nearest the base), Calm (nothing)" (`packages/content/data/config.meta.json:276`); engine `grunts: raids, elites: raids > 0 ? 1 : 0` (`packages/engine/src/enemies/calendar.ts:104-105`).
- suggested fix: "Raid (each spawn node spawns 1 enemy per Raid; any Raid also brings 1 elite at each elite spawn node). With no Raid, the spawn nodes spawn nothing."
- source: web-fetch
- issue: #375
- fixed: (this commit) — the help reads "Raid (each spawn node spawns 1 enemy per Raid, and any Raid also brings 1 elite at each elite spawn node; with no Raid, the spawn nodes spawn nothing)"; a test pins it.


### [x] [LOW] /play — card faces give a level as "Level II", while /config gives card and Skill levels as numbers
- pass: 45 (commit 551d569)
- viewport: desktop
- category: voice
- observation: A Shop card reads "Level II"; the /config supplies line says "each level 1 to 3 card" and the milestones line "a level 3 Skill". A reader cannot easily match the two.
- evidence: `apps/web/src/play/CardView.tsx:97` `Level ${'I'.repeat(def.level)}`; /config Supplies (`packages/content/src/ruleText.ts:875`), Milestones (`:904`).
- suggested fix: Print "Level 2" on card faces; keep Roman numerals for upgrade and Build names (Shop II, Build I).
- source: web-fetch
- issue: #374
- fixed: (this commit) — new `cardLevelText` prints "Level 1" to "Level 3" on card faces ("Starter" for level 0); Roman numerals stay on upgrade and Build names.

### [x] [LOW] /config — the Blocked enemy line writes "lakes and mountains" in lower case
- pass: 45 (commit 551d569)
- viewport: desktop
- category: voice
- observation: /tiles and the /play log capitalise Lake and Mountain (the log was fixed for this in an earlier pass); the /config Blocked enemy line does not.
- evidence: `packages/content/src/ruleText.ts:508` "Enemies, player figures, Barricades, Towers, lakes and mountains block an enemy."; `apps/web/src/tiles/TileSheet.tsx:88` "Lake (impassable)", "Mountain (impassable)".
- suggested fix: Change "lakes and mountains" to "Lake and Mountain hexes" in `blockedPathText`.
- source: web-fetch
- issue: #372
- fixed: (this commit) — `blockedPathText` now reads "Enemies, player figures, Barricades, Towers, Lake and Mountain hexes block an enemy."

### [x] [LOW] / — the Enemies line gives each enemy's dice, siege damage and rewards, but never its health
- pass: 45 (commit 551d569)
- viewport: desktop
- category: comprehension
- observation: A first-time reader cannot tell that a Strike defeats a grunt in one hit while an elite takes several, the main difference between the two.
- evidence: `packages/content/data/enemies.json:6` grunt `"health": 2`, `:15` elite `"health": 14`; neither number appears in `HomePage.tsx` or the `ruleText.ts` functions it calls.
- suggested fix: Add "A grunt has 2 health, an elite 14." to the Enemies line, built from `enemies.json`.
- source: web-fetch
- issue: #370
- fixed: (this commit) — `enemyHealthText`, built from `enemies.json`, ends the / Enemies line: "A grunt has 2 health, an elite 14."

### [x] [LOW] /play — the starter Build card's Combat option reads "Repair 2" and does not say what it repairs
- pass: 45 (commit 551d569)
- viewport: desktop
- category: comprehension
- observation: The only Combat option on the starter Build card is "Repair 2", with no target and no unit. No page a player reads before a run mentions repair.
- evidence: `apps/web/src/play/CardView.tsx:61-62` renders `Repair ${o.amount}`; the engine repairs the base, or the most damaged defense on or next to the player's hex (`packages/engine/src/combat/engage.ts:217-221`).
- suggested fix: Render the option as "Repair 2 health" and add one plain line to the Combat text on / that says what a repair heals, built from the engine's reading.
- source: web-fetch
- issue: #368
- fixed: (this commit) — the option reads "Repair 2 health", and the Combat step on / adds `repairText`: the base gets the health when you stand on the Base tile, otherwise the most damaged defense on or next to your hex, never above full health

### [x] [LOW] / — the Tower attack and the enemy move both happen "at the start of each Combat", with no order given
- pass: 45 (commit 551d569)
- viewport: desktop
- category: comprehension
- observation: The Enemies line says enemies move before the spawn nodes spawn; the Defenses line says a Tower fires "at the start of each Combat". The engine moves enemies, then spawns, then fires the Towers, so a Tower can hit a new enemy, but no page says so.
- evidence: / Defenses: "at the start of each Combat it deals 2 damage to the nearest enemy within 2 hexes" (`packages/content/src/ruleText.ts:340`); `packages/engine/src/phases/advance.ts:168-172` chains `moveEnemies`, `spawnAtNodes`, `towerAttacks`.
- suggested fix: Change the Tower clause to "at each Combat, after the enemies move and spawn, it deals 2 damage to the nearest enemy within 2 hexes".
- source: web-fetch
- issue: #367
- fixed: (this commit) — the Tower clause on / reads "at each Combat, after the enemies move and spawn, it deals 2 damage to the nearest enemy within 2 hexes", as `startCombat` chains `moveEnemies`, `spawnAtNodes`, `towerAttacks`

### [x] [MED] / — the Defenses line says only a Barricade stops enemies, but no enemy can enter a Tower hex either
- pass: 45 (commit 551d569)
- viewport: desktop
- category: comprehension
- observation: The / Defenses line gives "enemies cannot enter its hex" for the Barricade only. The /config Blocked enemy line says Towers block an enemy, and the engine lets no enemy enter any defense hex. A reader of / will think enemies can walk through a Tower.
- evidence: `packages/content/src/ruleText.ts:339` builds the clause from `blocksEnemies`, which is `true` for the Barricade and `false` for the Tower (`packages/content/data/defenses.json:9`, `:18`); `packages/engine/src/map/spawn.ts:20` `enemyCanEnter` returns false on any defense hex; /config: "Enemies, player figures, Barricades, Towers, lakes and mountains block an enemy." (`ruleText.ts:508`). In the engine `blocksEnemies` only picks the siege target kind (`packages/engine/src/enemies/targets.ts:16`).
- suggested fix: Make `defenseText` say that no enemy can enter a defense hex (one sentence for both defenses, not tied to `blocksEnemies`), and pin it in `ruleText.test.ts`.
- source: web-fetch
- issue: #366
- fixed: (this commit) — the Defenses line on / ends its defense list with "No enemy can enter a hex with a defense on it.", for every defense, as `enemyCanEnter` plays it

### [x] [LOW] /debug — "Copy replay" does not say what the copied replay is for
- pass: 44 (commit ea2b332)
- viewport: desktop
- category: comprehension
- observation: The button copies the run's seed and action list as JSON. No page can load it back, and the page does not say what to do with it.
- evidence: Button "Copy replay" (`apps/web/src/debug/DebugPage.tsx:164`); it copies `{ seed, actions }`; no replay import exists in `apps/web/src`.
- suggested fix: Add one intro line: "Copy replay copies the seed and every action, to paste into a bug report."
- source: web-fetch
- issue: #362
- fixed: (this commit) — the intro ends "Copy replay copies the seed and every action, to paste into a bug report."; the debug e2e intro test pins it

### [x] [LOW] /debug — the intro does not explain Bot step or Autoplay, and the heading says "Legal actions"
- pass: 44 (commit ea2b332)
- viewport: desktop
- category: voice
- observation: The intro explains the log tags but not the controls. It does not say Bot step plays one bot action or that Autoplay plays up to 5000 actions (usually to the end of the run). "Legal" is an engine word.
- evidence: "Play the rules engine one action at a time. Each log line starts with the section of the written rules (on GitHub) it follows, in [brackets]." Buttons "Bot step", "Autoplay"; heading "Legal actions ({n})" (`DebugPage.tsx:176`); `AUTOPLAY_LIMIT = 5000` (`:33`).
- suggested fix: Add to the intro: "Bot step lets the bot choose the next action. Autoplay lets the bot play up to 5000 actions." Rename the heading to "Actions you can take ({n})".
- source: web-fetch
- issue: #361
- fixed: (this commit) — the intro adds "Bot step lets the bot choose the next action. Autoplay lets the bot play up to 5000 actions, usually to the end of the run." (the number comes from AUTOPLAY_LIMIT), and the heading reads "Actions you can take (n)"; a debug e2e test pins both

### [x] [LOW] /credits — the enemy die face names are lower case; the action die faces and every other page capitalise them
- pass: 44 (commit ea2b332)
- viewport: desktop
- category: voice
- observation: Play, Config and the home page write Hit, Miss and Special. The action die faces on this same page (Sword, Wand, Bow, Shield, Star, Blank) are capitalised. The enemy faces are not.
- evidence: "Enemy die face: hit (claw marks)"; "Enemy die face: miss (empty)"; "Enemy die face: special (skull)" (`ASSETS.md:24-26`)
- suggested fix: Rename the ASSETS.md rows to "Enemy die face: Hit (claw marks)", "Enemy die face: Miss (empty)" and "Enemy die face: Special (skull)".
- source: web-fetch
- issue: #360
- addressed: 00f4b35; the three ASSETS.md rows read "Enemy die face: Hit (claw marks)", "Enemy die face: Miss (empty)" and "Enemy die face: Special (skull)". A CreditsPage test pins the capitals.

### [x] [LOW] /credits — the Software and Fonts lists repeat the same link text and give no source or role
- pass: 44 (commit ea2b332)
- viewport: desktop
- category: a11y
- observation: Three Software links are all named "MIT" and two Fonts links are both "SIL OFL 1.1", each to a different file; a screen-reader links list cannot tell them apart. Only three.js says what it does. The Icons and Textures lists link each name to its source and name the artist; fonts and software do not.
- evidence: "React: MIT"; "three.js (3D dice): MIT"; "Zod: MIT"; "Alfa Slab One (display): SIL OFL 1.1"; "Bitter (body and numbers): SIL OFL 1.1"
- suggested fix: Link each library and font name to its source, give each library a role ("React (page interface)", "Zod (checks rules data and saved configs)"), name the font designers, and make each licence link text unique (e.g. "React licence (MIT)").
- source: web-fetch
- issue: #359
- fixed: 5242a2e — each font and library name links to its source, each library names its role, and each license link reads "<name> license (<license>)"; font designers not added (not verified this tick)

### [x] [LOW] / — the closing "Also:" line glosses only the Decisions page
- pass: 44 (commit ea2b332)
- viewport: desktop
- category: comprehension
- observation: In the closing "Also:" line only the Decisions page says what it is. A new visitor is not told that Config changes the rules for new runs, or what the Tile sheet shows.
- evidence: "Also: the Tile sheet, the Config page, the Decisions page (rule readings that wait on the designer) and Credits." (`apps/web/src/home/HomePage.tsx:91`)
- suggested fix: Give each link a short gloss from its route description, e.g. "the Config page (change a rule for your next runs)" and "the Tile sheet (every map tile, hex by hex)".
- source: web-fetch
- issue: #358
- fixed: (this commit)

### [x] [MED] / — the knockout line does not say where a knocked-out player comes back, or that a full base delays it
- pass: 44 (commit ea2b332)
- viewport: desktop
- category: comprehension
- observation: The home page says a knocked-out player comes back next round with half health. It does not say the figure comes back on an empty base hex, or that the player stays out 1 more round when no base hex is empty (Spec v2 14.4). The engine does both.
- evidence: "A player at 0 health is knocked out and comes back next round with half of their maximum health, rounded up." against Spec v2 14.4: "At the start of the next round, put the figure on an empty base hex. ... If no base hex is empty, the player stays out for 1 more round."
- suggested fix: Extend the knockout text: "...comes back at the start of the next round on an empty base hex, with half of their maximum health, rounded up. If no base hex is empty, they stay out 1 more round."
- source: web-fetch
- issue: #357
- fixed: (this commit)

### [x] [LOW] /tiles — the lede says tiles are "drawn", but not when a tile joins the map
- pass: 43 (commit add46fe)
- viewport: desktop
- category: comprehension
- observation: A newcomer cannot connect the sheet to play: a player steps off the map edge to reveal a tile, and that step costs movement. (Seen live.)
- evidence: "The game on the Play page builds its map from these 9 tiles: 1 Base tile, 3 Countryside tiles and 5 Core tiles. The Base tile starts in the center; the Countryside tiles are drawn before the Core tiles."
- suggested fix: Add the existing reveal rule line after the lede, from the rule text, not hardcoded.
- source: web-fetch
- issue: #352
- fixed: (this commit)

### [x] [LOW] /play — the game footer shows a "Developer: allow undo" tick box next to the player options
- pass: 43 (commit add46fe)
- viewport: desktop
- category: comprehension
- observation: The production footer puts a developer-labelled control beside Sound and 3D dice. A first-time player cannot tell if undo is meant for them. (Read from source.)
- evidence: Footer: "Save run (file)", "New run", "Sound", "3D dice", "Developer: allow undo" (`PlayPage.tsx`).
- suggested fix: Label it "Allow undo", or show it only with the other dev tools.
- source: web-fetch
- issue: #351
- fixed: (this commit)

### [x] [LOW] /play — Shop offers and card faces show "Cost 3" with no unit, next to upgrade prices that say "materials"
- pass: 43 (commit add46fe)
- viewport: desktop
- category: voice
- observation: The game has two resources. In the Base panel, upgrades name their unit but Shop offers do not. (Read from source.)
- evidence: Shop offer "Haul" / "Cost 3" (`BasePanel.tsx`, `CardView.tsx`); upgrade "Buy Shop I (2 materials)"; Shop note "Its cards cost currency, which you get for defeating enemies, not materials."
- suggested fix: Show Shop offer and card prices as "Cost 3 currency".
- source: web-fetch
- issue: #350
- fixed: (this commit) — Shop offers and card faces read "Cost 3 currency"

### [x] [MED] /play — under the default Engagements Combat, the player cannot see their Skills or their ranges before choosing where to engage
- pass: 43 (commit add46fe)
- viewport: desktop
- category: comprehension
- observation: The Skill board renders only for Exchanges or inside the engagement window. In Prepare and Combat the player panel lists Health, Guard, Action dice, Materials and Currency, but no Skills. The Combat banner asks the player to engage "from where you stand", but how far a Skill reaches shows only after the dice are rolled. (Read from source; /play is a client-rendered shell.)
- evidence: Combat banner "Play each card: Engage (roll to attack from where you stand), another option or discard it"; Skill effect text such as "2 damage to 1 enemy within 1 hex" appears only on the Skill board (`apps/web/src/play/PlayPage.tsx`, `apps/web/src/play/PlayerPanel.tsx`).
- suggested fix: Add a read-only list of the current player's Skills (face, effect, range) to the player panel in both phases.
- source: web-fetch
- issue: #349
- fixed: (this commit) — the player panel lists each player's Skills read-only (name, faces, effect with its range) in every phase

### [x] [MED] /play — the page says when Combat ends, but never when Prepare ends
- pass: 43 (commit add46fe)
- viewport: desktop
- category: comprehension
- observation: The Prepare banner gives only the next action, and the start panel's Combat hint ends with when Combat ends. The home page line that explains it ("each phase goes once through your deck") is not on /play. (Read from source.)
- evidence: Prepare banner "Prepare: Play a card from your hand" (or "..., or buy at the base"); start panel "...Combat ends when every hand and deck is empty."
- suggested fix: Add the round line ("Each round is Prepare, then Combat, and each phase goes once through your deck.") to the /play start panel.
- source: web-fetch
- issue: #348
- fixed: (this commit) — the /play start panel intro adds `roundText` from config, between the goal and the knockout line


### [x] [MED] /play and / — no page a player reads before a run says that enemies move at each Combat, or how far
- pass: 43 (commit add46fe)
- viewport: desktop
- category: comprehension
- observation: The /play start panel gives the goal, knockout, Combat and siege, but not enemy movement. The home page "Enemies:" item says where enemies appear and what they head for, but not when they move or how far. The enemy-move line exists in the rule text, but only /config prints it.
- evidence: Home: "Enemies: Each new tile's spawn nodes get enemies at each Combat. Enemies head for the nearest structure, and turn to a player only when the player is at least N hexes nearer." Rule text shown only on /config: "At each Combat, before the spawn nodes spawn, each enemy, oldest first, moves up to 2 hexes toward its target and stops next to it."
- suggested fix: Add the existing enemy-move sentence to the /play start panel (next to the Combat hint) and to the home page Enemies item.
- source: web-fetch
- issue: #347
- fixed: (this commit) — the /play start panel Combat hint and the home Enemies item add `enemyMoveText` from config


### [x] [LOW] /config — the Spawn pressure fields give one behaviour three verbs, and the Spawn range help is hard to parse
- pass: 42 (commit 23d4b52)
- viewport: desktop
- category: voice
- observation: New tile waits uses "add enemies at every Combat". The other three spawn fields, /tiles and Spec v2 7.3 use "gets 1 grunt at each Combat". The helps say "spawns". The Spawn range help puts a four-item list between its subject and its verb, and its rule line calls the same list "a figure or structure".
- evidence: `spawnText`: "Each new tile's spawn nodes add enemies at every Combat." `siteText`: "A spawn node gets 1 grunt at each Combat". Spawn range help: "Only spawn nodes within this many hexes of a player figure, a Barricade, a Tower or the base spawn." Rule line: ", if a figure or structure is within N hexes".
- suggested fix: Make `spawnText` say "get enemies at each Combat"; rewrite the help to "A spawn node spawns only when a player figure, a Barricade, a Tower or the base is within this many hexes." and use the same list in `siteText`.
- source: web-fetch
- issue: #343
- fixed: (this commit) — New tile waits reads "Each new tile's spawn nodes get enemies at each Combat."; the Spawn range help reads "A spawn node spawns only when a player figure, a Barricade, a Tower or the base is within this many hexes."; the rule line names the same list.

### [x] [LOW] /config — the Skills revealed help says "the supply", but there is one Skill supply for each level
- pass: 42 (commit 23d4b52)
- viewport: desktop
- category: comprehension
- observation: The help does not say which Skill supply the draft draws from.
- evidence: Help (`config.meta.json:258`): "New Skills each player looks at in a draft, from the top of the supply." Spec v2 11.6: "Each player looks at the top 2 Skills of the highest open level Skill supply."
- suggested fix: "New Skills each player looks at in a draft, from the top of the highest open level Skill supply."
- source: web-fetch
- issue: #342
- fixed: (this commit) — the help reads "New Skills each player looks at in a draft, from the top of the highest open level Skill supply."

### [x] [LOW] /config — Starting base health shows the whole Defenses line; Health per upgrade shows none
- pass: 42 (commit 23d4b52)
- viewport: desktop
- category: comprehension
- observation: The Starting base health field shows the Barricade and Tower costs, health and attack, and the base health comes last. Health per upgrade, the next field in the Base group, shows no rule line.
- evidence: line opens "A Barricade costs 2 materials and has 4 health; ..." and ends "The base starts with 20 health." (`ruleText.ts:770` `if (path === 'base.startingHealth') return defenseText(...)`; no `base.healthPerUpgrade` branch)
- suggested fix: Give both Base fields a base-only line: "The base starts with 20 health. Each base upgrade adds 5 to its maximum health and to its health."
- source: web-fetch
- issue: #341
- fixed: (this commit) — the new `baseText` reads "The base starts with 20 health. Each base upgrade adds 5 to its maximum health and to its health." (Spec v2 8.2, 11.3) from config, and `ruleLineFor` maps both Base fields to it; the / Defenses line keeps `defenseText`; `ruleText.test.ts` pins both fields at default and changed values

### [x] [LOW] /config — the enemy die line says a Miss does no damage, then says every enemy die hits you
- pass: 42 (commit 23d4b52)
- viewport: desktop
- category: voice
- observation: The Enemy die faces, Hit damage and Special damage fields show one line where a Miss face both hits and does not hit.
- evidence: "A Hit deals 1 damage, a Special 2, a Miss none. When you choose End engagement or no dice are left, every enemy die hits you at once, even the dice of an enemy you defeated." (`ruleText.ts:259`)
- suggested fix: Use the rules' words in `enemyHitText`: "the enemy dice hit you at once" (Spec v2 7.8 step 7).
- source: web-fetch
- issue: #340
- fixed: (this commit) — `enemyHitText` now says "the enemy dice hit you at once" (Spec v2 7.8 step 7), so the /config enemy die line, the Engage Combat line and the playtest protocol no longer say every die hits right after a Miss does none; `ruleText.test.ts` and `engageLabels.test.ts` pin it

### [x] [MED] /config — the spawn fields' rule line says only "grunts" when the ramp or seat scaling is on
- pass: 42 (commit 23d4b52)
- viewport: desktop
- category: comprehension
- observation: Spawn ramp every, Spawns scale with seats and Spawn range share one rule line built by `siteText`. When the ramp or seat scaling is on, the line drops the count and says only "grunts". It never says how fast the ramp grows or how many seats add 1 enemy, so with those options on, the line says less than the help.
- evidence: `packages/content/src/ruleText.ts:88` `const who = one ? \`1 ${enemy}\` : \`${enemy}s\`` gives "A spawn node gets grunts at each Combat"; help (`config.meta.json:193`): "Each spawn node spawns 1 more enemy every this many rounds."
- suggested fix: Give `siteText` the ramp and seat values, e.g. "gets 1 grunt at each Combat, and 1 more every 3 rounds" and "gets 1 grunt for each 2 seats, rounded up".
- source: web-fetch
- issue: #339
- fixed: (this commit) — `siteText` now names the seat scaling ("gets 1 grunt for each 2 seats, rounded up, at each Combat") and the spawn ramp (", and 1 more for every 3 rounds after round 1"), so the /config spawn fields and /tiles say what `spawnCount` does; `ruleText.test.ts` pins ramp, seats and both

### [x] [MED] / — the home page says every enemy die hits you, but never names the die faces or their damage
- pass: 42 (commit 23d4b52)
- viewport: desktop
- category: comprehension
- observation: The Combat line on / says every enemy die hits you. It does not say that 3 of the 6 faces are Miss and do no damage. /config now shows this in `enemyDieText`, but no page in `apps/web` uses it.
- evidence: / : "every enemy die hits you at once, even the dice of an enemy you defeated." /config: "An enemy die has 2 Hit faces, 3 Miss faces and 1 Special face. A Hit deals 1 damage, a Special 2, a Miss none." (no `enemyDieText` use in `apps/web/src`)
- suggested fix: Put `enemyDieText` after the Combat sentence on /, the same as the /config Enemy die faces field.
- source: web-fetch
- issue: #338
- fixed: (this commit) — `combatText`'s Engage line now puts `enemyDieText` before `enemyHitText`, so / and the /play start panel name the 2 Hit, 3 Miss and 1 Special faces and their damage before saying the dice hit; `ruleText.test.ts` pins the order

### [x] [LOW] /config — the "Draft every N rounds" help example reads as if drafts stop at round 6
- pass: 41 (commit 8e8b4a3)
- viewport: desktop
- category: comprehension
- observation: The help says "at 2, in rounds 2, 4 and 6"; the home page says "2, 4, 6 and so on". The field also has no "With these values" line, unlike its neighbours.
- evidence: `packages/content/data/config.meta.json:271`; home `packages/content/src/ruleText.ts:156`; `ruleLineFor` (`ruleText.ts:702-741`) has no `draft.everyNRounds` branch.
- suggested fix: Help: "With the Training Ground open, a draft happens every N rounds. At 2: rounds 2, 4, 6 and so on."; add a `ruleLineFor` branch that prints `trainingText`.
- source: web-fetch
- issue: #333
- fixed: (this commit) — the help reads "With the Training Ground open, a draft happens every N rounds. At 2: rounds 2, 4, 6 and so on."; `ruleLineFor` gains a `draft.everyNRounds` branch, so the field shows the `trainingText` line under "With these values"; `ruleText.test.ts` and `configMetaText.test.ts` pin both

### [x] [LOW] /play — two Skill draft log lines do not name the player
- pass: 41 (commit 8e8b4a3)
- viewport: desktop
- category: voice
- observation: In co-op, the draft opening line and the skip line have no subject; the lines next to them name the player.
- evidence: `apps/web/src/play/describeEvent.ts:212` "Skill draft: <a> or <b>." and `:216` "No Skills left to draft."; `:214` "Player 2 keeps Mend.", `:218` "Shot goes to Player 2's draft pool."
- suggested fix: "Player 2's Skill draft: Strike or Shot." and "No Skills left for Player 2 to draft." (solo: "Your Skill draft: ...").
- source: web-fetch
- issue: #332
- fixed: (this commit) — the draft opening line reads "Player 2's Skill draft: <a> or <b>." in co-op and "Your Skill draft: ..." solo; the skip line reads "No Skills left for Player 2 to draft." ("... for you to draft." solo); `draftLog.test.ts` pins both voices

### [x] [LOW] /play — the event log drops lines past 60 without saying so, and numbers the newest line 1
- pass: 41 (commit 8e8b4a3)
- viewport: desktop
- category: a11y
- observation: The log shows the 60 newest lines, newest first, in a plain `<ol>`. Nothing says older lines are hidden, and a screen reader numbers the newest line 1. The /debug log shows a count in its heading.
- evidence: `apps/web/src/play/PlayLog.tsx:6` `const SHOWN = 60`, `:22` `slice(-SHOWN).reverse()`, `:25` "What happened (newest first)", `:26` `<ol>` with no `reversed`; `apps/web/src/debug/EventLog.tsx:41` "Event log (N)".
- suggested fix: Add `reversed` to the `<ol>` and, past 60 lines, a muted "Showing the 60 newest of N lines" under the heading.
- source: web-fetch
- issue: #330
- fixed: (this commit) — the /play log `<ol>` is `reversed`, so the newest line carries the highest number; past 60 lines a muted line under the heading reads "Showing the 60 newest of N lines."; PlayLog component tests pin the attribute, the note at 75 lines and no note at 60

### [x] [LOW] /play — in co-op, the Skill draft and Return a starter card help says "you" under a dialog that names the seat
- pass: 41 (commit 8e8b4a3)
- viewport: desktop
- category: voice
- observation: The dialog names the seat ("Player 2") and its buttons say "(from Player 2's pool)" and "(Player 2 has 2)", but the help paragraph under the title says "you" and "your".
- evidence: `apps/web/src/play/DecisionDialog.tsx:57` draftPoolText "The Skills you do not keep go to your pool. Later drafts offer them again."; `:58` returnStarterText "You bought a card, so a starter card leaves your deck for good." (`packages/content/src/ruleText.ts:379`); `:66`, `:83` name the seat.
- suggested fix: Pass the seat name to `draftPoolText` and `returnStarterText` in co-op, so the help reads "The Skills Player 2 does not keep go to Player 2's pool."
- source: web-fetch
- issue: #331
- fixed: (this commit) — `draftPoolText`, `replaceSkillText`, `returnStarterText` and `draftFullText` take an optional seat name; in co-op the /play dialog passes it, so the title and help name the seat ("The Skills Player 2 does not keep go to Player 2's pool.", "Player 2 bought a card, so a starter card leaves Player 2's deck for good."); solo and the /config, / and playtest-kit lines keep "you"; ruleText and DecisionDialog tests pin both

### [x] [MED] /config — the Draft Skill slots line states a game moment, and does not say which Skill is replaced or where it goes
- pass: 41 (commit 8e8b4a3)
- viewport: desktop
- category: comprehension
- observation: Under Draft Skill slots, the "With these values" line reads "Your 6 draft slots are full: the new Skill replaces a Skill.", a game moment, not a rule. Only a drafted Skill can be replaced (not a starter Skill), and the replaced Skill goes to the bottom of its supply even under the pool default. The /play replace dialog uses the same text and does not say where the old Skill goes.
- evidence: `packages/content/src/ruleText.ts:715` calls `draftFullText(config, 'the new Skill')` (`:453`); `packages/engine/src/api/legalActions.ts:37` offers `replaceSkill` only for `draftedSkills(...)`; `packages/engine/src/progression/draft.ts:169` sends the old Skill `toBottom` of its supply.
- suggested fix: For the /config line, write the rule: "With all 6 draft slots full, a newly kept Skill replaces one of your drafted Skills, which goes to the bottom of its supply."; add "it goes to the bottom of its supply" to the /play dialog text.
- source: web-fetch
- issue: #329
- fixed: (this commit) — the /config Draft Skill slots line (and the Draft with full slots line) now states the rule: "With all 6 draft slots full, a newly kept Skill replaces one of your drafted Skills, which goes to the bottom of its supply." ("a player has no Skill draft" under skip; "no player drafts a Skill" at 0 slots); the /play replace dialog adds "The Skill you replace goes to the bottom of its supply."; ruleText and DecisionDialog tests pin both

### [x] [MED] / — the Skills line says a draft shows 2 Skills, but later drafts add the player's whole pool
- pass: 41 (commit 8e8b4a3)
- viewport: desktop
- category: comprehension
- observation: The home page says "each player looks at 2 Skills and keeps 1 for free". Under the default `draft.unpicked: "pool"`, each later draft offers the 2 new Skills plus that player's whole pool, so after the first draft a player sees more than 2. The /config "Skills revealed" help says "Skills each player looks at in a draft", with the same gap. The /config "Skills you do not keep" help already says "the new Skills plus your whole pool".
- evidence: "in rounds 2, 4, 6 and so on, each player looks at 2 Skills and keeps 1 for free." (`packages/content/src/ruleText.ts:157`, live /); engine `packages/engine/src/progression/draft.ts:82` `const options = [...fresh, ...pool]`; `packages/content/data/config.meta.json:258` (Skills revealed help), `:277` (pool help).
- suggested fix: In `trainingText`, say "each player looks at 2 new Skills plus their own pool and keeps 1 for free"; make the "Skills revealed" help "New Skills each player looks at in a draft".
- source: web-fetch
- issue: #328
- fixed: (this commit) — under the pool rule `trainingText` now says each player "looks at 2 new Skills plus their own pool and keeps 1 for free" (the supply rule keeps "looks at 2 Skills"); the /config "Skills revealed" help reads "New Skills each player looks at in a draft, from the top of the supply."; the ruleText training test pins both rules

### [x] [LOW] /config — the "Skills you do not keep" help does not start each choice with its list label
- pass: 40 (commit 0094d97)
- viewport: desktop
- category: voice
- observation: The help writes "Your pool (default):" and "Back to the supply:" and puts "the older rule" at the end; the list says "Your pool (default, written rules)" and "Back to the supply (older rule)". The Combat model and Defeated enemies' dice helps already start each choice with its exact label.
- evidence: `packages/content/data/config.meta.json:277` (help), `:280-281` (option labels).
- suggested fix: "Your pool (default, written rules): they go to your own pool, ... Back to the supply (older rule): they go to the bottom of their supply, kept for playtests."
- source: web-fetch
- issue: #324
- fixed: (this commit) — the help now opens each choice with its exact list label, "Your pool (default, written rules):" and "Back to the supply (older rule):", as the Combat model and Defeated enemies' dice helps do; the configMetaText 11.7 test pins both labels

### [x] [LOW] /play — the Skill draft buttons say "Draft" under a banner and title that say "keep"
- pass: 40 (commit 0094d97)
- viewport: desktop
- category: voice
- observation: Banner "Choose a Skill to keep" and dialog title "Skill draft: keep a Skill"; the buttons say "Draft <name>" and the log says "draft".
- evidence: `apps/web/src/play/nextStep.ts:28`; `packages/content/src/ruleText.ts:439`; `apps/web/src/play/DecisionDialog.tsx:63`; `describeEvent.ts:214`.
- suggested fix: Label the buttons "Keep <name> (<faces>)" and the log line "<who> keep(s) <Skill>"; keep "Skill draft" as the event name.
- source: web-fetch
- issue: #323
- fixed: (this commit) — the draft buttons read "Keep <Skill> (<faces>)" and the log line reads "<who> keep(s) <Skill>", as the banner and title say; "Skill draft" stays the event name; a DecisionDialog test and the tenseLog test pin the words

### [x] [LOW] /tiles — the Base legend does not say a Build card is needed to buy upgrades
- pass: 40 (commit 0094d97)
- viewport: desktop
- category: comprehension
- observation: The legend says "stand on the Base tile to buy upgrades"; / and the /play Base panel both say to stand there and play a Build card, then pay its materials.
- evidence: `packages/content/src/ruleText.ts:79` (legend); `:133` (home); `apps/web/src/play/BasePanel.tsx:97`.
- suggested fix: "the players defend it; stand on the Base tile and play a Build card to buy upgrades, and buy cards once Shop I is built".
- source: web-fetch
- issue: #322
- fixed: (this commit) — the /tiles Base legend reads "the players defend it; stand on the Base tile and play a Build card to buy upgrades, and buy cards once Shop I is built", as / and the /play Base panel say; the ruleText and TileView tests pin the text

### [x] [LOW] /play — the Gather card text never says an enemy on the node blocks it
- pass: 40 (commit 0094d97)
- viewport: desktop
- category: comprehension
- observation: A Gather on a node with an enemy on it gives nothing, and only the log line after the card is spent says so. The card text, the /tiles node legend and the / Materials line all say an unspent node is enough.
- evidence: `packages/engine/src/gather/gather.ts:22-25` (`blocked` gives 0); log "gather on an unspent gathering node with no enemy on it" (`apps/web/src/play/describeEvent.ts:165`); card "Gather 2 on an unspent gathering node (the node is spent)" (`packages/content/src/ruleText.ts:171`); legend `:83`.
- suggested fix: Add "with no enemy on it" to the Gather card text, the node legend and the Materials line, as the log line says.
- source: web-fetch
- issue: #321
- fixed: (this commit) — the card reads "Gather 2 on an unspent gathering node with no enemy on it (the node is spent)", the /tiles node legend "a card's Gather option played here with no enemy on the node gets its materials once; ...", and the / Materials line "on a gathering node with no enemy on it"; the off-node and anywhere readings say the same; a ruleText test checks every reading names the enemy

### [x] [MED] /play — the Build banner says "not enough materials" when the only upgrades left are out of reach for a Build card
- pass: 40 (commit 0094d97)
- viewport: desktop
- category: comprehension
- observation: On the Base tile, once Shop I and Training I are bought, no upgrade is legal for a Build card, and the banner says "not enough materials for anything here" however many materials the player has. The Base panel below says the next tiers are out of reach.
- evidence: `apps/web/src/play/nextStep.ts:63-64` shows that line whenever no `build` or `buyUpgrade` action is legal; on the base, `legalActions.ts:102-109` offers only `stopBuilding` plus `legalUpgrades`, which drops tiers the Build level does not reach (`packages/engine/src/progression/upgrades.ts:42`); `BasePanel.tsx:92` "Out of reach: Build cards can buy only Shop I and Training I."
- suggested fix: On the Base tile with no upgrade in reach, say "Build: no upgrade here that a Build card can buy, so stop building"; keep "not enough materials" for an upgrade in reach that costs more than the player has.
- source: web-fetch
- issue: #320
- fixed: (this commit) — on the Base tile with no next tier in reach of the Build card (new engine `upgradesInReach`), the banner says "Build: no upgrade left here that this Build card can buy, so stop building"; "not enough materials" stays for a tier in reach the player cannot pay; nextStep and engine tests pin both

### [x] [MED] /play — Shop offers and the Return a starter card dialog show a card's Exchanges Combat half, not its default Combat options
- pass: 40 (commit 0094d97)
- viewport: desktop
- category: comprehension
- observation: Under the default Engagements Combat, the Hand shows a card's Combat options (a Haul reads "Engage / Reroll 2 dice"), but the same card as a Shop offer or in the Return a starter card dialog reads "Combat: +2 damage.", the older Exchanges bottom half the engine does not use under the default.
- evidence: `apps/web/src/play/effectText.ts:15` `Combat: ${def.bottom.map(bottomText).join(', ')}` (used at `BasePanel.tsx:131`, `DecisionDialog.tsx:84`); the Hand uses `combatSideText(def, engage)` (`CardView.tsx:67-70`); default `combat.model: "engage"` (`packages/content/config.default.json`).
- suggested fix: Make `cardText` use `combatSideText(def, config.combat.model === 'engage')` for the Combat half, as the Hand does; pin a Shop-offer line under the default config in a test.
- source: web-fetch
- issue: #319
- fixed: (this commit) — `cardText` prints the Combat half with `combatSideText(def, config.combat.model === 'engage')`, the Hand's words, so a Shop offer and the Return a starter card dialog read a Haul's "Engage / Reroll 2 dice" under the default; an effectText test pins both models

### [x] [LOW] /play — the description says "at one screen" and "together" for a page that also starts solo runs
- pass: 39 (commit 0bc9e92)
- viewport: desktop
- category: voice
- observation: The /play meta description says "at one screen"; the home page says "on one screen". "Together" does not fit a solo run, which /play allows.
- evidence: "Start a run in the browser: defend the base together at one screen, build your dice and last as many rounds as you can." (`apps/web/src/routes.tsx:53`). Home: "for 1 to 4 players on one screen" (`HomePage.tsx:35`).
- suggested fix: "Start a run in the browser: 1 to 4 players on one screen defend the base, build their dice and last as many rounds as they can."
- source: web-fetch
- issue: #313
- fixed: (this commit) — the description reads "Start a run in the browser: 1 to 4 players on one screen defend the base, build their dice and last as many rounds as they can.", the player count from `playersText` as on the home page; a routes test bars "together" and "at one screen"

### [x] [LOW] / — the pitch and the description give the tagline two ways
- pass: 39 (commit 0bc9e92)
- viewport: desktop
- category: voice
- observation: The visible pitch on / leaves out "together". The meta description, og:description, JSON-LD description, manifest description and og-card image all say "Defend the base together".
- evidence: Page: "Defend the base, build your dice, survive one more round." (`apps/web/src/home/HomePage.tsx:34`). Head: "Defend the base together, build your dice, survive one more round: a co-op survival dice-builder." (`apps/web/src/routes.tsx:44`).
- suggested fix: Use one wording in the pitch and the descriptions, from one constant (the og-card image text fixes the "together" form unless it is redrawn).
- source: web-fetch
- issue: #312
- fixed: (this commit) — `TAGLINE` in `apps/web/src/router.tsx` is the one wording: the / pitch now says "Defend the base together", as the home description, the manifest, the preview-image alt and the og-card do; a HomePage test ties them all to it

### [x] [LOW] /sitemap.xml — the sitemap lists /debug, a design-tool shell with no content without JavaScript
- pass: 39 (commit 0bc9e92)
- viewport: desktop
- category: seo
- observation: The sitemap asks crawlers to index /debug. The nav groups it under "Design tools", and it is served as an empty shell, so a search result would land on a page with only a title.
- evidence: Sitemap: "<loc>https://survival-dice-builder.pages.dev/debug</loc>". `apps/web/src/routes.tsx` puts /debug in group 'tool' with served: 'shell'.
- suggested fix: Drop shell-served tool routes from sitemap.xml (or mark them noindex), with a test that the sitemap lists only prerendered routes.
- source: web-fetch
- issue: #311
- fixed: (this commit) — /debug left out of sitemap.xml; `SITEMAP_PATHS` in routes.tsx names the listed routes and a unit test ties the file to it

### [x] [LOW] / (shell) — the iOS home-screen label is not set, so it falls back to the page title
- pass: 39 (commit 0bc9e92)
- viewport: mobile
- category: seo
- observation: The manifest gives a 12-character short_name for the home-screen label, but the shell has no apple-mobile-web-app-title. iOS uses the page title instead, and the title changes per page ("Play - Survival Dice-Builder"), so the label depends on the page the visitor adds.
- evidence: Live /manifest.webmanifest: "short_name": "Dice-Builder". `apps/web/index.html` has no `apple-mobile-web-app-title` meta.
- suggested fix: Add `<meta name="apple-mobile-web-app-title">` with the manifest short_name, and a test that the two match.
- source: web-fetch
- issue: #310
- fixed: (this commit)

### [x] [MED] /decisions — decided row 49 still says the engine lets one Build card buy tier I and tier II
- pass: 38 (commit 3f71c3b)
- viewport: desktop
- category: comprehension
- observation: Decided row 49 opens with "Current engine: yes, each Build is a separate purchase" and ends "To write into Spec v2.", but it is decided as Spec v2 ruling 25 and the engine plays `rulings.buildLevels: "levelled"`: a Build I card buys level 1 structures only. Open row 78 on the same page says every Build card is Build I. The row has no "Now in the written rules:" line, so the #95 test (decided rows whose setting Spec v2 removed) missed it.
- evidence: "Current engine: yes, each Build is a separate purchase. ... To write into Spec v2." (`OPEN-QUESTIONS.md` row 49); `packages/engine/src/progression/upgrades.ts` (`required <= level` unless `buildLevels` is "any")
- suggested fix: Drop "To write into Spec v2." from row 49 and add a `**Spec v2:**` note saying a Build I card builds level 1 structures only (ruling 25), then regenerate `docs/DECISIONS.md`.
- source: web-fetch
- issue: #301
- fixed: (this commit) — row 49 drops "To write into Spec v2." and the stale "Current engine" sentence, and carries a Spec v2 note (11.4: Build I buys level I upgrades only, so "Build I 2 times" never buys tier I and tier II of one track); docs/DECISIONS.md is regenerated; a decisions test fails when a decided row still says "To write into Spec v2"

### [x] [MED] /decisions — row 68 gives two different 4-seat bot results for seat scaling
- pass: 38 (commit 3f71c3b)
- viewport: desktop
- category: comprehension
- observation: Row 68's reading says the 4-seat median end round goes from 5 to 4; the measured block under the same row says 5 to 3. A visitor cannot tell which result is current. Row 67 had the same problem and was fixed by cutting its old bot report; row 68 still carries its old one.
- evidence: "Bot report: same as the default at 2 seats (by construction); at 4 seats median 5 to 4." then "Measured with Engagements Combat, 200 bot runs each, 4 seats. Default bot: the median run ends in round 5, now 3." (`OPEN-QUESTIONS.md` row 68, rendered on /decisions)
- suggested fix: Cut the old "Bot report: ..." sentence from row 68's reading so only the measured block gives numbers, regenerate `docs/DECISIONS.md`, and have a test fail when a proposed row's reading still carries a "Bot report:" sentence next to a measured block.
- source: web-fetch
- issue: #300
- fixed: (this commit) — the "Bot report:" sentences are cut from rows 63, 64, 66, 68 and 70, so each measured proposal row gives only the measured block's numbers (row 70 keeps its physical-edition note as its own sentence); docs/DECISIONS.md is regenerated; a DecisionsPage test fails when a measured proposal's reading carries a "Bot report"

### [x] [LOW] /config — the Combat model help names the second option "Exchanges:", the list says "Exchanges (older rules)"
- pass: 37 (commit cbaf8a6)
- viewport: desktop
- category: voice
- observation: The help names the first option exactly as the list does ("Engagements (default):") but the second one only "Exchanges:". On the same page the older-rule tag is written two ways: "(older rules)" on Combat model, "(older rule)" on the Skill draft choice.
- evidence: "Exchanges: the older Combat, kept for playtests." against the option "Exchanges (older rules)" (`packages/content/data/config.meta.json:109`, `:112-113`); "Back to the supply (older rule)" (`:281`).
- suggested fix: Start the second clause with the list label, and use one form of the tag ("older rule") in every option label.
- source: web-fetch
- issue: #298
- fixed: (this commit) — the help reads "Exchanges (older rule): the earlier Combat, kept for playtests." and the option reads "Exchanges (older rule)", the same tag as "Back to the supply (older rule)"; a configMetaText test bars "(older rules)" in every option label


### [x] [LOW] /config — the model-only note writes "Exchanges only" then "Combat is set to exchanges"
- pass: 37 (commit cbaf8a6)
- viewport: desktop
- category: voice
- observation: When the Combat model is switched, the note under a model-only field capitalises the model in its tag and lower-cases it in the next sentence. Pass 32 fixed the same case drift on /decisions.
- evidence: "Engagements only. Combat is set to exchanges, so changing it changes nothing." (`packages/content/src/decisions.ts:321-322`, `playing = current === 'engage' ? 'engagements' : 'exchanges'`)
- suggested fix: Use the capitalised names: "Combat is set to Exchanges, so changing it changes nothing."
- source: web-fetch
- issue: #297
- fixed: (this commit) — the note reads "Combat is set to Exchanges, so changing it changes nothing." (or "Engagements")


### [x] [LOW] /tiles — the gathering-node legend still says "a Gather card ... once"
- pass: 37 (commit cbaf8a6)
- viewport: desktop
- category: comprehension
- observation: The / Materials line now says any card's Gather option works on a node and that a spent node stays spent for the run. The /tiles legend still names only "a Gather card" and ends on a bare "once". Shop cards Haul, Forage, Excavate and Quarry also gather.
- evidence: /tiles "Gathering node (a Gather card here gets its materials, once)" (`packages/content/src/ruleText.ts:83`); / "Play a card's Gather option on a gathering node to get its materials ... each node gives its materials once, then it is spent for the rest of the run." (`ruleText.ts:208`)
- suggested fix: Legend: "a card's Gather option here gets its materials once; then the node is spent for the rest of the run".
- source: web-fetch
- issue: #296
- fixed: (this commit) — the legend reads "a card's Gather option here gets its materials once; then the node is spent for the rest of the run"; with the node ruling off, "the first Gather option played here spends it"


### [x] [LOW] / — the Skills line never says the unkept Skills go to your pool
- pass: 37 (commit cbaf8a6)
- viewport: desktop
- category: comprehension
- observation: The Skills line says each player looks at 2 Skills and keeps 1. Under the default rules (11.6-11.7, `draft.unpicked: "pool"`) the others go to the player's draft pool and later drafts offer the pool too, so "looks at 2 Skills" is wrong from the second draft on.
- evidence: "... in rounds 2, 4, 6 and so on, each player looks at 2 Skills and keeps 1 for free." (`packages/content/src/ruleText.ts:157`, `trainingText`); spec 11.6 "Each player also looks at the Skills in their draft pool."
- suggested fix: When `draft.unpicked` is "pool", add to `trainingText`: "The others go to your pool, and each later draft offers them again."
- source: web-fetch
- issue: #295
- fixed: (this commit)

### [x] [MED] /decisions — row 77 calls "back to the supply" the written 11.7, but the written 11.7 is the draft pool
- pass: 37 (commit cbaf8a6)
- viewport: desktop
- category: comprehension
- observation: Row 77 says the bottom of the supply is "the written 11.7". Spec v2 11.7 sends unkept Skills to the draft pool, and /config labels the pool "written rules" and the supply "older rule". The two pages contradict each other on which choice the rules make.
- evidence: `OPEN-QUESTIONS.md:92` "The bottom of the supply (the written 11.7) stays an option."; `OPEN-QUESTIONS.md:165` "`\"supply\"` (the written 11.7)"; `spec/01-spec-v2-rules.md:245` "11.7 Keep 1 Skill. It is free. Put the other Skills in your draft pool."; /config "Your pool (default, written rules)" / "Back to the supply (older rule)".
- suggested fix: In `OPEN-QUESTIONS.md` row 77 and line 165, write "(the older rule)" instead of "(the written 11.7)", then regenerate the decisions page source. Wording only; the decided reading does not change.
- source: web-fetch
- issue: #294
- fixed: (this commit)
- resolution: Row 77 and the structural note now call the bottom of the supply "the older rule", as /config does; the written 11.7 is the pool. docs/DECISIONS.md is regenerated. A decisions test pins the row 77 sentence, that no "(the written 11.7)" remains, and that /config still labels the supply the older rule.

### [x] [MED] /config — the Exchange range help says "not used by the engine yet" for a range Exchanges never reads
- pass: 37 (commit cbaf8a6)
- viewport: desktop
- category: comprehension
- observation: The help describes the older Exchanges Combat in the past tense, then the unused mark says "Not used by the engine yet", which suggests the engine will read it later. The Combat model list offers "Exchanges (older rules)", so a visitor who picks Exchanges expects this range to apply; the engine never reads the field. Other model-only fields carry an "Engagements only" note; this one has no "Exchanges only" note.
- evidence: "The older rules: if no enemy was within this many hexes, an exchange had no effect and the hand was discarded. The written rules have no range: when no enemy is next to you, no enemy dice roll." plus the unused mark (`packages/content/data/config.meta.json:88-93`, `"unused": true`); `exchangeRange` is not read anywhere under `packages/engine/src`.
- suggested fix: Say plainly that the Exchanges Combat in this build does not use this range (drop "yet" for this field), or remove the field.
- source: web-fetch
- issue: #293
- fixed: (this commit)
- resolution: The help now ends "The Exchanges Combat in this build does not use this range either.", and the field's unused mark is "retired", so /config shows "Not used by the engine: changing it changes nothing." with no "yet". A configMeta test pins the sentence and that only this field is retired; the config e2e pins the note; the engine configUse test counts a retired mark as unused.

### [x] [LOW] /debug — the intro explains a [not in the written rules] tag the page never shows
- pass: 36 (commit 634872c)
- viewport: desktop
- category: comprehension
- observation: The intro says a log line reads "[not in the written rules] when the step comes from a later design decision", and then says the page always plays the standard rules. The only event with a non-section tag is the "Cancelled" defeated-dice option, which is off in the standard rules, so the tag never shows on /debug.
- evidence: `apps/web/src/debug/DebugPage.tsx:112`; `packages/engine/src/combat/engage.ts:301` rule "Combat v3" (fires only when defeatedDice is "cancelled"); `packages/content/data/config.default.json:54` "defeatedDice": "hit".
- suggested fix: Drop the [not in the written rules] clause from the /debug intro, or keep it only if a standard-rules event can carry it.
- source: web-fetch
- issue: #289
- fixed: (this commit)
- resolution: The /debug intro now says each log line starts with the section of the written rules it follows, in [brackets], and drops the [not in the written rules] clause: under the standard rules the page plays, every engine event carries a section. The debug e2e pins that the intro does not name the tag.

### [x] [LOW] /play — the player panel's next-level target is a total, while / and /config give level costs as "more"
- pass: 36 (commit 634872c)
- viewport: desktop
- category: comprehension
- observation: The panel shows "experience 3 / 9", a running total, but / and /config say "level 3 needs 6 more, level 4 needs 9 more". A visitor cannot match "/ 9" to "6 more" without adding, and the panel does not say the number is a total.
- evidence: `apps/web/src/play/PlayerPanel.tsx:34` "experience {state.experience} / {next}"; `packages/engine/src/progression/levels.ts:43` "the cumulative experience for level + 1"; `packages/content/src/ruleText.ts:116` "Level 2 needs 3 experience, level 3 needs 6 more".
- suggested fix: Name the target, for example "experience 3 (level 3 at 9)".
- source: web-fetch
- issue: #288
- fixed: (this commit)

### [x] [LOW] /config — a single rule section is cited as "Rules 7.8."
- pass: 36 (commit 634872c)
- viewport: desktop
- category: voice
- observation: /config writes one section with the plural "Rules 7.8.", while the /play log says "rule 7.8". The same citation reads two ways, and the plural is wrong for one section.
- evidence: `packages/content/src/ruleText.ts:425` `Rules ${sections}` (renders "Rules 7.8.", "Rules 8.5." on /config); `apps/web/src/play/PlayLog.tsx:17` `rule ${cited}`.
- suggested fix: Write "Rule 7.8." for one section and "Rules 7.8, 12.5." for more than one.
- source: web-fetch
- issue: #287
- fixed: (this commit)

### [x] [LOW] / — the Materials line under "every round" says a node gives its materials "once"
- pass: 36 (commit 634872c)
- viewport: desktop
- category: comprehension
- observation: The line sits under "On the board, every round:", so "each node gives its materials once" can read as once per round. The engine spends a node for the rest of the run.
- evidence: `apps/web/src/home/HomePage.tsx:57` "On the board, every round:"; `packages/content/src/ruleText.ts:208` "...; each node gives its materials once."; `packages/engine/src/gather/gather.ts:8` "then the node is spent for good".
- suggested fix: "each node gives its materials once, then it is spent for the rest of the run."
- source: web-fetch
- issue: #286
- fixed: (this commit) — the / Materials line now reads "each node gives its materials once, then it is spent for the rest of the run."; ruleText and HomePage tests pin it.

### [x] [LOW] /play and /debug — clearing the Seed field announces an error at once
- pass: 36 (commit 634872c)
- viewport: mobile
- category: a11y
- observation: The seed check shows "Type a whole number." in a role="alert" as soon as the field is empty, so a player who clears the field to type a new seed hears an error before typing.
- evidence: `apps/web/src/play/StartPanel.tsx:128` `{seedValue === null && (<p id="seed-error" role="alert">`; same at `apps/web/src/debug/DebugPage.tsx:137`; `apps/web/src/play/seed.ts:11`.
- suggested fix: Treat an empty field as "not yet typed": keep Start disabled but show the message without role="alert" (or only once the field holds text that is not digits).
- source: web-fetch
- issue: #285
- fixed: (this commit) — a blank Seed field keeps Start disabled and shows the message without role="alert" (aria-invalid false); text that is not digits still raises the alert, on /play and /debug.

### [x] [MED] /config — the Combat model help puts the siege step under Engagements only
- pass: 36 (commit 634872c)
- viewport: desktop
- category: comprehension
- observation: The help attaches the siege step to the Engagements option only, so Exchanges reads as having no siege. The home page says the siege happens "Either way", and the engine runs it under both Combat models.
- evidence: "Engagements (default): play a card's Engage option to roll from where you stand; enemies hit structures in the siege step at the end of Combat. Exchanges: the older Combat, kept for playtests." (`packages/content/data/config.meta.json:109`); / "Either way, when Combat ends, each enemy next to a Barricade, a Tower or the base hits one of them" (`apps/web/src/home/HomePage.tsx:53`); `packages/engine/src/combat/engage.ts:345` "Siege, at the end of Combat (both Combat models)".
- suggested fix: Move the siege clause after both options: "... Exchanges: the older Combat, kept for playtests. In both, enemies hit structures in the siege step at the end of Combat."
- source: web-fetch
- issue: #284
- fixed: (this commit) — the siege clause follows both options: "In both, enemies hit structures in the siege step at the end of Combat."

### [x] [LOW] / — the Materials line names only the starter Gather card, not the Shop cards that also gather
- pass: 35 (commit 800a190)
- viewport: desktop
- category: comprehension
- observation: The new Materials item gives the starter Gather card's amount only. Shop cards also gather (Haul 3, Excavate 4, Quarry 6) under the same node rule, and the page does not say so.
- evidence: Live /: "Materials: Play a Gather card on a gathering node to get 2 materials; each node gives its materials once." (`packages/content/src/ruleText.ts:200`); `packages/content/data/cards.json` Haul amount 3, Excavate 4, Quarry 6.
- suggested fix: "Play a card's Gather option on a gathering node to get its materials (2 for the starter Gather card); each node gives its materials once."
- source: web-fetch
- issue: #279
- fixed: (this commit) — materialsText says "a card's Gather option ... its materials (2 materials for the starter Gather card)"

### [x] [LOW] /config — tick-box helps say "Off (default)" for a box that has no "Off" label
- pass: 35 (commit 800a190)
- viewport: desktop
- category: voice
- observation: Since the tick-box default fix, boxes ticked by default say "When ticked (default)", but boxes that start unticked say "When ticked, ..." then "Off (default)". The control shows a box, not an "Off" state, so the default reads in a different word from the control.
- evidence: "When ticked, each spawn node spawns 1 enemy per 2 seats, rounded up ... Off (default): as in the written rules." (`packages/content/data/config.meta.json:206`; also `:169`, `:398`) against "When ticked (default), a knocked-out player loses all the materials they carried."
- suggested fix: For tick boxes only, replace "Off (default):" with "Not ticked (default):"; number limits keep "Off".
- source: web-fetch
- issue: #278
- addressed: (this commit); the four tick boxes that start unticked (1 level for each elite that spawns, Spawns scale with seats, Tile rotation, Every card must be played) now say "Not ticked (default):"; number limits keep "Off". A configMetaText test fails when a tick box says "Off (default)".

### [x] [LOW] /play and /debug — a seed that is not a number silently starts seed 0
- pass: 35 (commit 800a190)
- viewport: desktop
- category: comprehension
- observation: The start panel's Seed field takes any text. Text that is not a whole number starts the run with seed 0 and nothing says so, while the hint promises "The same seed and the same choices give the same game." /debug does the same.
- evidence: `apps/web/src/play/StartPanel.tsx:88` `Number.parseInt(seed, 10) || 0`; hint at `:126`; `apps/web/src/debug/DebugPage.tsx:120` same fallback.
- suggested fix: Disable Start run and show "Type a whole number" while the seed is not a whole number, on /play and /debug; pin with a test.
- source: web-fetch
- issue: #277
- addressed: (this commit); /play's Start run and /debug's New run are disabled while the seed is not a whole number, and the field says "Type a whole number." (an alert, named by the field's description). One `parseSeed` reads both fields; a unit test and a StartPanel test pin it.

### [x] [MED] /play and /debug — engagement and draft-pool log lines say "not in the written rules", but Spec v2 7.8 and 11.7 are those rules
- pass: 35 (commit 800a190)
- viewport: desktop
- category: comprehension
- observation: Under the standard rules, the /play log and /debug tag most engagement events and every pooled Skill as "not in the written rules"; the /debug intro says that tag means "a later design decision". Since Spec v2, engagements are rule 7.8 and the draft pool is rule 11.7, and /config labels the pool option "written rules". The log contradicts the rules link on the same page.
- evidence: `packages/engine/src/combat/engage.ts:150`, `:166`, `:222` and `combat/resolve.ts:157` `rule: 'Combat v3'`; `packages/engine/src/progression/draft.ts:107` `rule: 'Draft pool (designer 2026-10-09)'`; `apps/web/src/play/PlayLog.tsx:17` prints "not in the written rules" for any tag that does not start with a digit. Spec 11.7: "Put the other Skills in your draft pool."
- suggested fix: Tag engagement events with their 7.8 step (7.10/7.11 for the siege) and the pooled Skill with "11.7", so the log cites the section the default rules follow; pin with an engine test.
- source: web-fetch
- issue: #276
- addressed: (this commit); under the default rules the engine tags engagement events with 7.7 or 7.8 (an enemy die hit "7.8, Table 4", an engagement's end "7.8 step 9"), repair "7.7, 12.5", and a pooled Skill 11.7, so the /play log reads "rule 7.8" and /debug "[7.8]". The siege was already 7.11. Only the "Cancelled" experiment's cancelled die keeps the design tag. Engine tests pin the tags.

### [x] [MED] /config — the "Defeated enemies' dice" note says "Not in the written rules", but rule 7.8 step 7 is the default
- pass: 35 (commit 800a190)
- viewport: desktop
- category: comprehension
- observation: The rules note under the field says the setting is not in the written rules. Spec v2 7.8 step 7 says a defeated enemy's dice still hit, which is the default choice. The field's rule tag is still "Combat v3".
- evidence: Live /config: "Engagements only. Not in the written rules." `packages/content/data/config.meta.json:139` `"rule": "Combat v3"`; `spec/01-spec-v2-rules.md:168` "An enemy that you defeated in this engagement also hits you."
- suggested fix: Set the field's rule to "7.8" so the note reads "Rules 7.8.", and say in the help that Still hit is the written rule.
- source: web-fetch
- issue: #275
- addressed: (this commit); the field's rule is now "7.8", so the note reads "Engagements only. Rules 7.8.", and the help reads "Still hit (default): a defeated enemy's dice hit anyway, as in the written rules. Cancelled (experiment): they do not hit." A configMetaText test pins the note and the written-rule phrase.

### [x] [LOW] /config — the "Defeated enemies' dice" help puts "(default)" at the end of the sentence, unlike every other choice help
- pass: 35 (commit 800a190)
- viewport: desktop
- category: voice
- observation: The rewritten help puts the markers after each sentence; every other choice help puts the marker right after the choice name, before the colon.
- evidence: "Still hit: a defeated enemy's dice hit anyway (default). Cancelled: they do not hit (experiment)." (`config.meta.json:138`) against "Engagements (default): play a card's Engage option ..." and "Your pool (default): they go to your own pool ...".
- suggested fix: "Still hit (default): a defeated enemy's dice hit anyway. Cancelled (experiment): they do not hit."
- source: web-fetch
- issue: #275
- addressed: (this commit), with the MED row above: the same help sentence now puts each marker after its choice name, before the colon; the configMetaText test checks each full option label is followed by ": ".

### [x] [LOW] sim — the bot cannot measure today's designer changes
- pass: session residue (2026-10-09)
- viewport: n/a
- category: sim
- observation: The phase 23 report says the bot never picks targets to defeat enemies before their dice hit, so the `defeatedDice` gap is a floor. The draft pool (`draft.unpicked: "pool"`) left both pinned sim batches unchanged, because bot runs rarely reach a second draft. The hand now stays across engagements, but the bot discards whole hands, so longer Combats are under-measured.
- evidence: session 2026-10-09; `docs/reports/phase-23-defeated-dice.md`; `tools/sim/src/run.test.ts` pins unchanged by 256bdb4; `packages/bot/src/policy.ts`
- suggested fix: A bot policy that engages to defeat enemies first, keeps cards for later engagements, and buys Training so drafts happen; then re-run the defeated-dice and draft-pool comparisons.
- source: user
- issue: #273
- fixed: (this commit). Phase 36 (5890e54) shipped the defender bot (`--policy defender`, `packages/bot/src/defender.ts`): it picks targets to defeat enemies before their dice hit, keeps its heal cards across engagements, and buys Training before Shop. `docs/reports/phase-36-defender.md` §3 re-ran defeated dice (`cancelled` cancels 2,268 enemy dice solo, 21% of the hits, against about 8% for the default bot in phase 23) and §4 the draft pool (`pool` against `supply`: median 10 both, within noise). Residual, recorded in that report's caveat: the bot keeps only heal cards, and never trades cards or plans a draft.

### [x] [LOW] /credits — the Icons intro reads as if the icons drawn for this game are CC BY 3.0 too
- pass: 34 (commit 7418ddf)
- viewport: desktop
- category: comprehension
- observation: The intro says every icon is under CC BY 3.0 "unless a line says otherwise". The in-house lines say only "drawn for this game" and name no license, so read literally the CC BY 3.0 sentence covers them.
- evidence: "Unless a line says otherwise, every icon is under CC BY 3.0. Each name links to its source." then "Blank die face (empty): drawn for this game" (`apps/web/src/credits/CreditsPage.tsx:67-70`, `:41-43`)
- suggested fix: Name the exception in the intro: "Every icon by a named artist is under CC BY 3.0; the icons drawn for this game are not."
- source: web-fetch
- issue: #269
- addressed: (this commit); the intro now reads "Every icon by a named artist is under CC BY 3.0; the icons drawn for this game are not. Each name links to its source." A CreditsPage test pins the icon and texture sentences.

### [x] [LOW] / — the "Also:" line names two pages differently from the nav and their headings
- pass: 34 (commit 7418ddf)
- viewport: desktop
- category: navigation
- observation: "the map tiles" opens a page headed "Tile sheet", and "the rules config" opens one headed "Config". The nav labels already match the headings; this line does not.
- evidence: "Also: the map tiles, the rules config, the Decisions page (rule readings that wait on the designer) and credits." (`apps/web/src/home/HomePage.tsx:84`; nav in `apps/web/src/routes.tsx:24-26`)
- suggested fix: "Also: the Tile sheet, the Config page, the Decisions page (rule readings that wait on the designer) and Credits."
- source: web-fetch
- issue: #268
- addressed: (this commit); the line now reads "Also: the Tile sheet, the Config page, the Decisions page (rule readings that wait on the designer) and Credits." A HomePage test checks the three links against their nav labels.

### [x] [LOW] /config — the "Defeated enemies' dice" help names an option "Hit" that the list calls "Still hit"
- pass: 34 (commit 7418ddf)
- viewport: desktop
- category: voice
- observation: The help explains the choices as "Hit" and "Cancelled", but the select labels them "Still hit (default)" and "Cancelled (experiment)". The visitor cannot find "Hit" in the list.
- evidence: Help: "Hit: a defeated enemy's dice still hit (default). Cancelled: they do not hit (experiment)." Options: "Still hit (default)", "Cancelled (experiment)" (`packages/content/data/config.meta.json:138`, `:142-143`)
- suggested fix: Start the help with "Still hit:" so it matches the option label.
- source: web-fetch
- issue: #267
- addressed: (this commit); the help now opens "Still hit: a defeated enemy's dice hit anyway (default).", so both choices read as the list labels them. A configMetaText test pins it.

### [x] [LOW] /config — the Enemy die damage help writes the faces in lower case and names the target only once
- pass: 34 (commit 7418ddf)
- viewport: desktop
- category: voice
- observation: The first field of the group capitalises the faces (Hit, Miss or Special); the next two go back to lower case. One damage help says "to you", the other names no target.
- evidence: "The 6 faces of an enemy die: Hit, Miss or Special." then "Damage a hit face deals to you." and "Damage a special face deals." (`packages/content/data/config.meta.json:121`, `:126`, `:132`)
- suggested fix: "Damage a Hit face deals to the player." and "Damage a Special face deals to the player."
- source: web-fetch
- issue: #266
- addressed: e655e40; the helps now read "Damage a Hit face deals to the player." and "Damage a Special face deals to the player.", matching the capitalised faces in the Enemy die faces help. A configMetaText test pins both.

### [x] [MED] / — the home page prices everything in materials but never says where materials come from
- pass: 34 (commit 7418ddf)
- viewport: desktop
- category: comprehension
- observation: Barricades, Towers and Shop I are priced in materials, but the only source the page gives is the verb "gather" in the Prepare step. It never says a Gather card must be played on a gathering node, or that each node gives its materials once. A stranger learns this only from the /tiles legend.
- evidence: "Prepare: play the top halves of your cards to move, gather materials and build Barricades and Towers."; "A Barricade costs 2 materials"; /tiles: "Gathering node (a Gather card here gets its materials, once)" (`apps/web/src/home/HomePage.tsx:45`)
- suggested fix: Add a Materials item to the "On the board, every round:" list, built from the gathering-node site text and the Gather amount in config ("Play Gather on a gathering node to get N materials; each node gives its materials once.").
- source: web-fetch
- issue: #265
- addressed: (this commit); a Materials item now opens the "On the board, every round:" list on /: "Play a Gather card on a gathering node to get 2 materials; each node gives its materials once." `materialsText` builds it from the starter deck's Gather amount, `gather.offNodeAmount` and `rulings.gatherNeedsNode`; ruleText and HomePage tests pin it.

### [x] [LOW] /decisions — "row N" links to a reading under "Decided recently" leave the page, and "rows 65 and 69" is not linked
- pass: 33 (commit 5f977be)
- viewport: desktop
- category: navigation
- observation: A "row N" link goes to the reading on this page only when the row is open. Rows listed under "Decided recently" (for example row 7, named in row 73, and row 49, named in row 30) link to the top of `OPEN-QUESTIONS.md` on GitHub instead, because those items have no id. The plural "rows 65 ... and 69" in row 74 gets no link at all.
- evidence: `apps/web/src/decisions/DecisionsPage.tsx:94` (`shown` holds open rows only) and `:154` (Decided recently `<li>` has no id); `apps/web/src/decisions/Inline.tsx:34` splits on `\brow \d+\b` only.
- suggested fix: Give each Decided recently item an id from `rowId()`, add those rows to the set `rowRefs` links in-page, and link each number after "rows".
- source: web-fetch
- issue: #261
- addressed: (this commit); Decided recently items now carry `q-N` ids and count as listed, so "row 7" in row 73 stays on the page, and each number after "rows" links ("rows 65 and 69"). A DecisionsPage test pins both.

### [x] [LOW] /config — the "written rules" link does not say it opens GitHub
- pass: 33 (commit 5f977be)
- viewport: desktop
- category: navigation
- observation: The /config intro links "written rules" to the rules file on GitHub with no notice. The home page link says "(on GitHub)".
- evidence: `apps/web/src/config/ConfigPage.tsx:760-761` "Each field names its section of the written rules." (href `rulesUrl`); `apps/web/src/home/HomePage.tsx:50` "the written rules (on GitHub)".
- suggested fix: Add "(on GitHub)" after the /config link, as on the home page.
- source: web-fetch
- issue: #260
- fixed: (this commit) — the /config intro says "the written rules (on GitHub)", as on the home page; a config e2e test pins the text and the link

### [x] [LOW] /play — the Build step says "(2 left)" with no unit
- pass: 33 (commit 5f977be)
- viewport: desktop
- category: comprehension
- observation: The next-step banner's Build line ends in a bare count. The Move line in the same function says "movement left". Read from source; /play is a JS shell for the web-fetch engine.
- evidence: `apps/web/src/play/nextStep.ts:67` `Build: click a highlighted hex (${state.active.buildsLeft} left), or stop building`; `:58` `(${hexesLeft} movement left)`.
- suggested fix: "Build: click a highlighted hex (2 builds left), or stop building", singular for 1; pin both in the nextStep test.
- source: web-fetch
- issue: #259
- addressed: (this commit); the Build banner now says "(2 builds left)", and "(1 build left)" for one, and a nextStep test pins both.

### [x] [LOW] /config — the Combat model help still says "play Engage"
- pass: 33 (commit 5f977be)
- viewport: desktop
- category: voice
- observation: Engage is an option on the Move and Gather cards, not a card; earlier passes removed "play Engage" from the home page for that reason. The /config help still uses it.
- evidence: `packages/content/data/config.meta.json:109` "Engagements (default): play Engage to roll from where you stand; enemies hit structures in the siege step at the end of Combat." Home page: "Play a card's Engage option (on Move and Gather) to roll your dice from where you stand".
- suggested fix: Reword to "Engagements (default): play a card's Engage option to roll from where you stand; enemies hit structures in the siege step at the end of Combat." ("siege step" is the rules' own term, 7.10-7.11.)
- source: web-fetch
- issue: #258
- addressed: a239cf6; the help now says "play a card's Engage option to roll from where you stand", and a configMetaText test fails if any help says "play Engage".

### [x] [MED] /config — Start run always starts a solo run, and fails when the saved minimum is above 1
- pass: 33 (commit 5f977be)
- viewport: desktop
- category: navigation
- observation: The Start run button on the /config bar opens /play with a seed and no player count, so /play starts 1 player and skips the start panel. There is no way to start co-op from it, and the button does not say it is solo. If the saved config sets Fewest players to 2 or more, the engine refuses the 1-player setup and the run does not start.
- evidence: `apps/web/src/config/ConfigPage.tsx:819` `play(`/play?seed=${Date.now() % 100000}`)`; `apps/web/src/play/PlayPage.tsx:106` `params.get('players') ?? '1'`; `packages/engine/src/api/createGame.ts:34-35` throws "Player count 1 is outside 2-4". /config help for Fewest players: "The smallest player count a new run allows."
- suggested fix: Point Start run at the /play start panel (seed and player count chosen there), or pass `players=${config.players.min}` and label the button for what it starts; pin it with a test.
- source: web-fetch
- issue: #257
- addressed: 216c617; the /config bar button now reads "Set up a run" and opens the /play start panel, which picks the player count (from Fewest players up) and the seed. The e2e test pins it.

### [x] [LOW] /decisions — rule reading 70 still calls the upkeep saving "a table question"
- pass: 32 (commit a97bccc)
- viewport: desktop
- category: voice
- observation: Pass 26 removed "table upkeep" from row 70's heading, and a test keeps tabletop words out of proposals. The reading text still has one.
- evidence: Row 70: "Bot report (N = 4): end round unchanged; the upkeep saving is a table question. Recommendation: needs a playtest."
- suggested fix: Reword to "fewer enemies to place each round is a question for the physical edition", or drop the clause.
- source: web-fetch
- issue: #256
- addressed: (this commit); the reading now says "whether fewer enemies to place each round saves time is a question for the physical edition."

### [x] [LOW] /decisions — game terms change case inside the page
- pass: 32 (commit a97bccc)
- viewport: desktop
- category: voice
- observation: The intro writes "engagements" in lower case beside a capitalised "Exchanges"; row 61 writes terrain in lower case while /tiles and the /play log use "Lake" and "Mountain"; decided row 72 capitalises the enemy die faces while /config writes them in lower case.
- evidence: Intro: "Combat uses engagements by default." / "...unless you choose Exchanges on the Play start panel". Row 61: "...whose hex under the step is lake or mountain." Row 72: "2 Hit, 3 Miss, 1 Special". /config Enemy die faces: "The 6 faces of an enemy die: hit, miss or special."
- suggested fix: Write "Engagements" in the intro (update the tests that pin the old text), "Lake or Mountain" in row 61, and pick one case for die faces across `OPEN-QUESTIONS.md` and `config.meta.json`.
- source: web-fetch
- issue: #255
- addressed: 70ad49a; the intro now reads "Combat uses Engagements by default.", row 61 reads "...whose hex under the step is Lake or Mountain.", and the /config Enemy die faces help reads "The 6 faces of an enemy die: Hit, Miss or Special." to match row 72, the rules and the /play dice.

### [x] [LOW] /config — the base health help says the run "stops"; the home page says it "ends"
- pass: 32 (commit a97bccc)
- viewport: desktop
- category: voice
- observation: Two verbs for the run end on two pages. "Stops" can read as a pause, or as the stalled sim runs the proposal lines describe.
- evidence: /config Starting base health: "The run stops when it reaches 0." Home: "The run ends when the base falls."
- suggested fix: Reword the help to "The base health at the start of a run. The run ends when it reaches 0."
- source: web-fetch
- issue: #253
- addressed: 07a74ee; the /config Starting base health help now reads "The base health at the start of a run. The run ends when it reaches 0."

### [x] [LOW] /config — the two Knockout tick boxes say "When on", and only one marks its default
- pass: 32 (commit a97bccc)
- viewport: desktop
- category: voice
- observation: Both knockout options are ticked by default. Only the currency help says "(default)", and its "too" points back to a materials line that does not. Other tick boxes on the page say "When ticked".
- evidence: "When on, a knocked-out player loses all the materials they carried." / "When on (default), a knocked-out player loses all their currency too." against "When ticked, the player may rotate a revealed tile." (`packages/content/data/config.meta.json`)
- suggested fix: "When ticked (default), a knocked-out player loses all their materials." and the same pattern for currency.
- source: web-fetch
- issue: #252
- addressed: f86dd08; both help lines now read "When ticked (default), a knocked-out player loses all the materials they carried." and "When ticked (default), a knocked-out player loses all their currency."

### [x] [LOW] / and /config — Move cost is still given in hexes, not movement
- pass: 32 (commit a97bccc)
- viewport: desktop
- category: voice
- observation: Pass 31 made "movement" the unit of the Move budget in the log, /debug and the Move banner. The home page map item and one /config help line still give the cost in hexes, while another /config field already says "Movement".
- evidence: Home, The map: "the step costs 1 hex of movement." (`packages/content/src/ruleText.ts`). /config Move cost next to an enemy: "Hexes a Move pays to enter a hex next to an enemy." /config Movement to reveal a tile: "Movement a step off the map edge costs." (`packages/content/data/config.meta.json`)
- suggested fix: Write "the step costs 1 movement" and start the move-cost help with "Movement a Move pays to enter a hex next to an enemy."
- source: web-fetch
- issue: #251
- addressed: 8437dae; the home page map item says "the step costs 1 movement." and the /config Move cost help begins "Movement a Move pays to enter a hex next to an enemy."

### [x] [MED] /decisions — rule reading 56 says an enemy attacks only its target, which is false in the default Engagements Combat
- pass: 32 (commit a97bccc)
- viewport: desktop
- category: comprehension
- observation: Row 56 is not marked "Exchanges only", so it reads as true in the default Engagements Combat. But in an engagement every enemy next to the player rolls its dice at the player, whatever its target; row 69 on the same page and the home page Combat step both say so.
- evidence: Row 56: "An enemy attacks only its target, so a figure on the Base tile is never pulled (the base is always nearer)." Row 69: "In an engagement every enemy next to the player rolls its enemy dice, whatever its target (7.8 step 2)." Home Combat step: "plus the enemy dice of each enemy next to you" (`packages/content/src/ruleText.ts`).
- suggested fix: In `OPEN-QUESTIONS.md` row 56, limit the sentence to targeting, e.g. "An enemy moves only toward its target, so a figure on the Base tile is never pulled (the base is always nearer)", and regenerate `docs/DECISIONS.md`.
- source: web-fetch
- issue: #250
- fixed: (this commit). Row 56 now reads "An enemy moves only toward its target, so a figure on the Base tile is never pulled (the base is always nearer)."; `docs/DECISIONS.md` regenerated.

### [x] [LOW] /play — in co-op the enemy-dice subheading still says "you" under "Player 2's dice"
- pass: 31 (commit 293e981)
- viewport: desktop
- category: voice
- observation: The Dice panel heading names the seat in co-op, but the subheading under it speaks to "you". Same mismatch as the fixed "All your dice are on Skills." note.
- evidence: `apps/web/src/play/DiceTray.tsx:191-192` "Enemy dice: none (no enemy next to you)" / "Enemy dice from adjacent enemies (locked: they hit you after your Skills)"
- suggested fix: Name the seat in co-op: "Enemy dice next to Player 2 (locked: they hit Player 2 after the Skills)".
- source: web-fetch
- issue: #244
- fixed: (this commit). In co-op the subheading reads "Enemy dice from enemies next to Player 2 (locked: they hit Player 2 after the Skills)" and "Enemy dice: none (no enemy next to Player 2)"; solo still speaks to "you".

### [x] [LOW] /play and /debug — "3 left" after a move has no unit, and /debug calls it hexes
- pass: 31 (commit 293e981)
- viewport: desktop
- category: comprehension
- observation: The move and blocked-step log lines end "(cost 2, 3 left)" and "it is impassable (1 left)". A step can cost 2, so the number is movement, not hexes, yet /debug prints "Move: 3 hexes left" for the same number.
- evidence: `apps/web/src/play/describeEvent.ts:157` `(cost ${event.cost}, ${event.hexesLeft} left)`; `:186` `it is impassable (${event.hexesLeft} left)`; `apps/web/src/debug/StateView.tsx:110` `Move: ${count(active.hexesLeft, 'hex', 'hexes')} left`
- suggested fix: Name the unit the rules and the Move card use (for example "3 movement left") in both the log and /debug.
- source: web-fetch
- issue: #243
- fixed: (this commit). The log reads "(cost 2, 3 movement left)" and "it is impassable (1 movement left)", /debug reads "Move: 3 movement left", and the Move banner "(1 movement left)", the word the engine uses for the Move budget.

### [x] [LOW] /play — the log's rule tag prints "rule Draft pool (designer 2026-10-09)"
- pass: 31 (commit 293e981)
- viewport: desktop
- category: voice
- observation: A Skill going to the draft pool is tagged with a build note and a date, and engagement events read "rule engagements". Neither is a section a reader can look up. /debug already shows such tags as "not in the written rules" (fixed for #209).
- evidence: `packages/engine/src/progression/draft.ts:107` `rule: 'Draft pool (designer 2026-10-09)'`; `apps/web/src/play/PlayLog.tsx:20-21` `rule {ruleCitation(e.rule)}`; `apps/web/src/debug/EventLog.tsx` ruleTag
- suggested fix: Use the /debug ruleTag reading in the /play log: the section number, or "not in the written rules".
- source: web-fetch
- issue: #242
- fixed: (this commit) — the /play log note reads "rule 7.8" for a section of the written rules and "not in the written rules" for any other tag, the /debug reading

### [x] [MED] /play — the log names an enemy by where it stands now, not where it stood when the line happened
- pass: 31 (commit 293e981)
- viewport: desktop
- category: comprehension
- observation: A move line names the enemy by the hex it just moved to ("Grunt 1 hex north of the base center moves to Plains (0,-1)"), and older lines about the same enemy change their wording each time it moves. Recent commits fixed this for destroyed Towers and the miniature limit, but not for enemies.
- evidence: `apps/web/src/play/describeEvent.ts:172` uses `enemyLabel(names, event.enemy)` and ignores `event.from`; `apps/web/src/play/PlayLog.tsx` re-renders every line with the current state; `apps/web/src/names/pieceNames.ts` names from the enemy's current hex
- suggested fix: Name the moving enemy from `event.from` with `kindFromBase`, as the miniature limit line does; give other enemy lines the hex at the time of the event.
- source: web-fetch
- issue: #241
- fixed: (this commit). The move line names the enemy from `event.from` ("Grunt 2 hexes north of the base center moves to Plains (0,-1)."), so it reads the same after the enemy moves on or is defeated. The other enemy lines (damage, attack) still name the enemy where it stands now: their events carry no hex.

### [x] [MED] /play — the returned-starter log line always reads "Starter card a card leaves the game."
- pass: 31 (commit 293e981)
- viewport: desktop
- category: comprehension
- observation: The engine takes the card out of the deck and discard pile before the line is written, so the name lookup finds nothing and falls back to "a card". In co-op the line also does not say which player returned it.
- evidence: `apps/web/src/play/describeEvent.ts:204` `Starter card ${cardLabel(names, event.card)} leaves the game.`; `describeEvent.ts:42` falls back to 'a card'; `packages/engine/src/progression/shop.ts:113-119` removes the card, then emits `starterReturned` with the instance id
- suggested fix: Carry the card's definition id on the `starterReturned` event and write "Player 2 returns Rest: it leaves the game." ("You return ..." solo).
- source: web-fetch
- issue: #240
- fixed: (this commit)

### [x] [LOW] /debug — the State panel Defenses row prints the kind in lower case ("d1 tower")
- pass: 30 (commit c326fd1)
- viewport: desktop
- category: voice
- observation: Bearings capitalises Barricade and Tower, and pass 29 capitalised terrain in the same panel. The id prefix is a deliberate /debug choice; only the kind word is wrong.
- evidence: `apps/web/src/debug/StateView.tsx:88` `${d.id} ${d.kind}, ${d.health} health, at ${at(d.hex)}`
- suggested fix: Print the kind capitalised ("d1 Tower, 3 health, at (1,0)"), as the Impassable hexes row does.
- source: web-fetch
- issue: #234
- fixed: (this commit)

### [x] [LOW] /config — optional limits show "off" in lower case, and the spawn ramp help keeps a code formula
- pass: 30 (commit c326fd1)
- viewport: desktop
- category: voice
- observation: "Forced reveal every off" and "Spawn ramp every off" sit near "Maximum level Off". The spawn ramp help keeps "(1 + (round - 1) / N, rounded down)", a formula of the kind removed from /decisions.
- evidence: `packages/content/data/config.meta.json:185`, `:195`, `:213` `"empty": "off"`; `:193` "Each spawn node spawns 1 more enemy every this many rounds (1 + (round - 1) / N, rounded down)."; `apps/web/src/config/ConfigPage.tsx:348`
- suggested fix: Set the three "empty" values to "Off" and drop the bracketed formula from the spawn ramp help.
- source: web-fetch
- issue: #233
- fixed: (this commit)

### [x] [LOW] /play — the blocked-step log line names the terrain, then hedges "it is Lake or Mountain"
- pass: 30 (commit c326fd1)
- viewport: desktop
- category: voice
- observation: "You cannot enter Lake (1,-1): it is Lake or Mountain (2 left)." The place already names the terrain, so the reason repeats it as a guess.
- evidence: `apps/web/src/play/describeEvent.ts:186` `cannot enter ${place(names, event.hex)}: it is Lake or Mountain`; `apps/web/src/tiles/TileView.tsx:52` hexLabel capitalises the terrain
- suggested fix: Reword to "cannot enter Lake (1,-1): it is impassable (2 hexes left)."
- source: web-fetch
- issue: #232
- fixed: (this commit)

### [x] [LOW] /play — the delayed-return log line capitalises "You" after a colon
- pass: 30 (commit c326fd1)
- viewport: desktop
- category: voice
- observation: In solo it reads "No free base hex: You stay knocked out this round." Other log lines use lower case after a colon.
- evidence: `apps/web/src/play/describeEvent.ts:231` `No free base hex: ${who(event.player)} ...`
- suggested fix: Reorder to "You stay knocked out this round: no free base hex." (co-op: "Player 2 stays ...").
- source: web-fetch
- issue: #231
- fixed: (this commit)

### [x] [LOW] /play — the Exchanges Dice panel says "All your dice are on Skills." under a "Player 2's dice" heading
- pass: 30 (commit c326fd1)
- viewport: desktop
- category: voice
- observation: The engagement version of this note was made owner-aware; the Exchanges Combat version two lines below was not.
- evidence: `apps/web/src/play/DiceTray.tsx:141` `All your dice are on Skills.` against `:121` `All {state.players.length === 1 ? 'your' : owner} dice are on Skills.`
- suggested fix: Use the same owner-aware text at `:141` as at `:121`.
- source: web-fetch
- issue: #230
- fixed: (this commit)

### [x] [MED] /play — the engagement result screen still says "You" in co-op and gives shared experience to one player
- pass: 30 (commit c326fd1)
- viewport: desktop
- category: voice
- observation: In co-op the result lines say "You dealt", "You healed", "You gained" while the vitals above name "Player 2". Experience is shared, and the log says "All players gain 2 experience", but the result screen says "You gained 2 experience". The heal line also ends in a bare number ("You healed 2."), while the log says "You heal 2 health".
- evidence: `apps/web/src/play/EngagementModal.tsx:487` `You dealt ${summary.dealt} damage`, `:492` `You healed ${summary.healed}.`, `:497` `You gained ${rewards.join(' and ')}.`, `:500` `No enemy die hit you`; `apps/web/src/play/engageView.ts:296`, `:299`; against `apps/web/src/play/describeEvent.ts:189` and `:102`
- suggested fix: Use the seat name in co-op result lines, say "All players gain N experience" for the shared part, and render "You healed N health."
- source: web-fetch
- issue: #229
- fixed: (this commit)

### [x] [LOW] /debug — the State panel and step status print raw engine ids
- pass: 29 (commit 0f320fc)
- viewport: desktop
- category: voice
- observation: The player row reads "Player p1" while the action buttons say "Player 1's figure"; it prints "orientation top" where /play says "top halves up"; impassable hexes read "lake at (1,-1)" in lower case. The step status line says "Round 1, setup." while the State panel above it says "1 / Setup", and the exchange step shows as a raw id ("engagement: targets").
- evidence: `<dt>Player {p.id}</dt>` and `orientation {p.orientation}` (`apps/web/src/debug/StateView.tsx:101`, `:105`); `${hex.terrain} at (${key})` (`StateView.tsx:29`); `${ex.engage ? 'engagement' : 'exchange'}: ${ex.step}` (`StateView.tsx:38`); `Round ${state.round}, ${state.phase}.` (`apps/web/src/debug/stepStatus.ts:20`) against `PHASE_WORDS` (`StateView.tsx:11-16`).
- suggested fix: Head the row "Player {index + 1}", print "top halves up", capitalise terrain names, use `PHASE_WORDS` in `stepStatus`, and name each exchange step in words.
- source: web-fetch
- issue: #224
- fixed: (this commit)

### [x] [LOW] /play — the log mixes past and present tense for player actions
- pass: 29 (commit 0f320fc)
- viewport: desktop
- category: voice
- observation: Moving, gathering, building, gaining currency and buying are past tense; engaging, repairing, ignoring a hit and losing health are present tense. One Combat reads "You played Field Medic (bottom half)." then "You engage." then "You lose 2 health".
- evidence: past: `moved to` (`apps/web/src/play/describeEvent.ts:157`), `gathered` (`:161`), `built` (`:164`), `gained` (`:195`), `bought` (`:197`); present: `s('engage')` (`:129`), `s('repair')` (`:131`), `s('ignore')` (`:136`), `s('lose')` (`:145`).
- suggested fix: Use the present tense for every player action, to match the enemy lines ("attacks", "moves", "takes").
- source: web-fetch
- issue: #222
- fixed: (this commit)

### [x] [LOW] /play — the log names whose dice rolled but not whose die was kept, placed or taken back
- pass: 29 (commit 0f320fc)
- viewport: desktop
- category: voice
- observation: In co-op, "Player 2's die 1 rerolled: Star." sits next to "Die 1 kept." and "Die 1 on Strike as Sword." with no owner.
- evidence: `diceRolled` and `dieRerolled` use `whose(event.player)` (`apps/web/src/play/describeEvent.ts:111`, `:113`); `dieKept` (`:115`), `dieAssigned` (`:117`) and `dieUnassigned` (`:119`) do not.
- suggested fix: Start the three die lines with `whose(...)` too, for example "Player 2's die 1 kept."
- source: web-fetch
- issue: #221
- fixed: (this commit)

### [x] [LOW] /play — the log's experience line has no subject next to a currency line that names a player
- pass: 29 (commit 0f320fc)
- viewport: desktop
- category: comprehension
- observation: Experience is shared by all players, but its line has no subject; the currency line right after it now names one player. A co-op reader may think the experience went to that player too.
- evidence: `+${event.amount} experience (${event.experience}).` (`apps/web/src/play/describeEvent.ts:188`), then `${who(event.player)} gained ${event.amount} currency` (`:195`); home Levels item "Each defeated enemy gives experience to all players" (`packages/content/src/ruleText.ts:120`).
- suggested fix: "All players gain N experience (now M)." in co-op, "You gain N experience (now M)." solo.
- source: web-fetch
- issue: #220
- fixed: (this commit)

### [x] [MED] / — the Defenses, map and Enemies list reads like more steps of a round
- pass: 29 (commit 0f320fc)
- viewport: mobile
- category: comprehension
- observation: The items moved out of the Prepare step now sit in a second list right after the numbered Prepare and Combat steps, with no heading or lead-in and the same list style, so they read like steps 3 to 5. Two of them happen inside Combat (enemies spawn at every Combat; Towers fire at the start of each Combat).
- evidence: `apps/web/src/home/HomePage.tsx:43-55` `<ol className={styles.steps}>` (Prepare, Combat); `HomePage.tsx:56-66` `<ul className={styles.steps}>` (Defenses, The map, Enemies) with no heading.
- suggested fix: Put a short lead-in before the list (for example "What is on the map:") and give the list its own style so it does not look like more steps.
- source: web-fetch
- issue: #219
- addressed: (this commit)
- resolution: A lead-in, "On the board, every round:", now sits before the Defenses, map and Enemies items, and labels their list for screen readers. The list has its own style (no bullets, a rule down its left edge), so it no longer looks like steps 3 to 5 after the numbered Prepare and Combat. A unit test pins the two-step list and the labelled three-item list.

### [x] [MED] / — the home page never says a Tower's kill pays the player who built it
- pass: 29 (commit 0f320fc)
- viewport: desktop
- category: comprehension
- observation: The Shop item says you get currency for each enemy you defeat, and the Defenses item says a Tower hits the nearest enemy. Neither says a Tower's kill pays its builder, which is what the engine does. In co-op the /play log can now say "Player 2 gained 1 currency" during Player 1's Combat, and no page explains why.
- evidence: "Pay for cards with currency, which you get for each enemy you defeat" (`packages/content/src/ruleText.ts:143`); Tower sentence in `defenseText` (`ruleText.ts:267`); `const payee = state.defenses.find((d) => d.id === by)?.builder ?? by` (`packages/engine/src/progression/experience.ts:56`, rule "8.2, 12.3"); log line `apps/web/src/play/describeEvent.ts:195`.
- suggested fix: Add to the Tower sentence in `defenseText`: "When it defeats an enemy, the player who built it gets the currency."
- source: web-fetch
- issue: #218
- addressed: (this commit)
- resolution: The Defenses item on / now says, after each attacking defense: "When a Tower defeats an enemy, the player who built it gets the currency." The sentence comes from `defenseText` in `ruleText`, so it names any defense with an attack; the unit test pins it.

### [x] [LOW] / — the Prepare step is one long item that also explains enemy targeting
- pass: 28 (commit 0203e31)
- viewport: mobile
- category: comprehension
- observation: The Prepare item joins card halves, Barricade and Tower stats, tile reveal, spawns and how enemies pick targets in one list item. At 375px it fills several screens, and the targeting rule matters in Combat, not Prepare. The Combat step was split for the same reason in an earlier pass.
- evidence: `apps/web/src/home/HomePage.tsx:44-48` one `<li>` with `defenseText`, `revealText`, `spawnText`, `targetText`
- suggested fix: Keep Prepare to the card-halves sentence and move defenses, map reveal and enemies into their own short items.
- source: web-fetch
- issue: #213
- addressed: (this commit)
- resolution: The Prepare step on / keeps to the card-halves sentence. Defense costs and health, the base's starting health, tile reveal, spawns and enemy targeting move to a short list after the two steps, one item each: Defenses, The map, Enemies. A unit test pins the Prepare sentence and the three items.

### [x] [LOW] /debug — "Map: 1 tiles." and raw engine ids in the State panel
- pass: 28 (commit 0203e31)
- viewport: desktop
- category: voice
- observation: At the start of every run the map's text alternative reads "Map: 1 tiles.". The State panel shows card and Skill names, but prints upgrades, milestones, the phase and the end reason as raw ids: "shop-1", "survive-round-5", "3 / prepare", "(ended: base)".
- evidence: `apps/web/src/debug/MapView.tsx:48`; `apps/web/src/debug/StateView.tsx:23`, `:25`, `:36`, `:49`; `count()` helper in the same file
- suggested fix: Use `count()` for the tile count; map upgrades to their content names and milestones through `milestoneLabel`, as /play does; print the phase and end reason in words.
- source: web-fetch
- issue: #212
- addressed: 29e9061
- resolution: The map's text alternative says "Map: 1 tile." for one tile. The State panel names upgrades by their content name ("Shop I"), milestones through `milestoneLabel` as /play does ("Survive to round 5"), the phase as /play's phase bar does (Setup, Prepare, Combat, Run over), and an ended run as "(the base fell)". A unit test pins the words; the /debug e2e checks "1 / Setup" and "Run over (the base fell)".

### [x] [LOW] /play — the spoken hit line says "for 2" with no unit
- pass: 28 (commit 0203e31)
- viewport: desktop
- category: a11y
- observation: After a target pick the status line says "Strike hit grunt, 1 hex east for 2. 1 health left." With the place before it, "1 hex east for 2" is hard to parse by ear. The visible result and the log already say "damage".
- evidence: `apps/web/src/play/engageView.ts:143` `${skill} hit ${name} for ${e.amount}. ${e.health} health left.`; used by the `role="status"` hit line in `apps/web/src/play/PlayPage.tsx`
- suggested fix: Say "Strike hit the grunt 1 hex east: 2 damage, 1 health left." and update the label test.
- source: web-fetch
- issue: #211
- addressed: (this commit)
- resolution: The hit line now says "Strike hit grunt, 1 hex east: 2 damage, 1 health left.", the same "damage" and "health left" words the result and the log use. The label test pins the new wording.

### [x] [LOW] /debug — the map shows terrain by colour only, and spawn marks differ only by case
- pass: 28 (commit 0203e31)
- viewport: desktop
- category: a11y
- observation: The map's comment says every mark is also in the state text, but terrain is a colour class only and the State panel gives tile counts, not Lake or Mountain hexes. A spawn node is "s" and an elite spawn node is "S"; a screen reader does not voice case.
- evidence: `apps/web/src/debug/MapView.tsx:10-15` SITE_MARK, `:20-22` comment, `:48` aria-label; `apps/web/src/debug/StateView.tsx` Tiles row
- suggested fix: Give the elite spawn node its own letter (for example "E") and list the Lake and Mountain hexes in the State text.
- source: web-fetch
- issue: #210
- addressed: (this commit)
- resolution: The elite spawn node is now "E" on the map and in its text alternative, so no two marks differ only by case. The State panel gains an "Impassable hexes" row listing each lake and mountain hex with its coordinates ("lake at (1,-1)"), or "none". Two StateView unit tests pin both.

### [x] [MED] /debug — the intro says bracketed tags are rule sections, but most Combat events show "[Combat v3]"
- pass: 28 (commit 0203e31)
- viewport: desktop
- category: comprehension
- observation: The intro says "Numbers in [brackets] are sections of the written rules." Under the default Engagements Combat most Combat events are tagged "[Combat v3]", a name already removed from /play and /config, and draft events show "[Draft pool (designer 2026-10-09)]". Neither is a number or a rules section.
- evidence: `apps/web/src/debug/DebugPage.tsx:88` intro; `apps/web/src/debug/EventLog.tsx:38` prints `[{event.rule}]`; `packages/engine/src/combat/engage.ts:150`, `:166`, `:222` `rule: 'Combat v3'`; `packages/engine/src/progression/draft.ts:107`
- suggested fix: Show a non-numeric tag in words (for example "not in the written rules", with the helper /decisions uses for citations) and reword the intro to match.
- source: web-fetch
- issue: #209
- addressed: (this commit)
- resolution: The log prints a rules section number as it is ("[7.8]", "[7.8, Table 9]") and any other tag ("Combat v3", the designer's draft pool ruling) as "[not in the written rules]". The intro now says each line starts with the section it follows, or [not in the written rules] when the step comes from a later design decision. A ruleTag unit test and the debug e2e pin it.

### [x] [MED] /debug — Autoplay floods screen readers through the live event log
- pass: 28 (commit 0203e31)
- viewport: desktop
- category: a11y
- observation: The whole event log is a polite live region. One Autoplay click can apply up to 5000 bot actions and add hundreds of lines at once, and each is announced.
- evidence: `apps/web/src/debug/EventLog.tsx:32-33` `role="log" aria-live="polite"`; `apps/web/src/debug/DebugPage.tsx:23` `AUTOPLAY_LIMIT = 5000`
- suggested fix: Turn the live region off on the full log and announce one short status line per action or per Autoplay ("Autoplay: 312 actions, the run ended in round 7").
- source: web-fetch
- issue: #208
- addressed: d5c1206
- resolution: The event log is no longer a live region. A status line under the controls sums up each step in one sentence: "Autoplay: 312 actions. The run ended in round 7." after Autoplay, "Bot step: 4 new events. Round 3, combat." or "Action: 1 new event. Round 2, prepare." after one step. A stepStatus unit test and the debug and a11y e2e pin it.

### [x] [LOW] /config — preset editor: card remove button sounds like "Remove preset"; Id help text is unclear
- pass: 27 (commit a3ab1b5)
- viewport: desktop
- category: a11y
- observation: The button that removes one card is named "Remove preset 1: card 1", which a screen reader starts the same way as the "Remove preset" button that removes the whole preset; that button has no preset number. The Id help reads "Id: the name "Deck and hand preset" picks this preset by.", which ends on a preposition and points at an Id the "Deck and hand preset" choices never show.
- evidence: `apps/web/src/config/ConfigPage.tsx:623` aria-label; `:584-590` "Remove preset"; `:593` help text
- suggested fix: Name the buttons "Remove card N from preset P" and "Remove preset P"; reword the help to "Id: a short name for this preset. Saved configs use it to find the preset."
- source: web-fetch
- issue: #204
- addressed: (this commit)
- resolution: The card button is now "Remove card 1 from preset 1" and the preset button reads "Remove preset 1". The Id help reads "Id: a short name for this preset. Saved configs use it to find the preset." The /config e2e pins all three.

### [x] [LOW] /play log — the cancelled-die line reads "A die of grunt is cancelled: grunt was defeated."
- pass: 27 (commit a3ab1b5)
- viewport: desktop
- category: voice
- observation: The defeated enemy is off the map, so its name falls back to the bare kind with no article, and the line names it twice.
- evidence: `apps/web/src/play/describeEvent.ts:129`; `apps/web/src/names/pieceNames.ts` past-kind fallback
- suggested fix: Reword to "The defeated grunt's die is cancelled." with the article helper in `describeEvent.ts`.
- source: web-fetch
- issue: #203
- addressed: (this commit)
- resolution: The line now reads "The defeated grunt's die is cancelled.", naming the enemy once. An exportRun unit test pins it.

### [x] [LOW] /play log — attack and repair lines end in a bare number; terrain is lower case
- pass: 27 (commit a3ab1b5)
- viewport: desktop
- category: voice
- observation: "attacks you for 2.", "hits grunt for 2.", "attacks the base for 2." and "repair the base for 2 (health N)." give no unit, while nearby lines say "takes 2 damage". The blocked-step line says "it is lake or mountain"; /tiles writes Lake and Mountain.
- evidence: `apps/web/src/play/describeEvent.ts:123`, `:127`, `:168`, `:170`, `:180`
- suggested fix: Say "for 2 damage", "repairs the base by 2 health", and "it is Lake or Mountain".
- source: web-fetch
- issue: #202
- addressed: (this commit)
- resolution: The attack, siege and tower lines now end "for 2 damage", the repair line reads "repairs the base by 2 health (health N)", and the blocked-step line says "it is Lake or Mountain", as /tiles writes them. An exportRun unit test pins all five.

### [x] [LOW] /play — the upgrade hint says "You have 1 materials"
- pass: 27 (commit a3ab1b5)
- viewport: desktop
- category: voice
- observation: The hint under the upgrade tracks prints the count with a fixed plural. The Buy button in the same file and the log (a3ab1b5) already use the singular for 1.
- evidence: `apps/web/src/play/BasePanel.tsx:74` `You have {player.materials} materials.`; `:12` `materials(n)` helper
- suggested fix: Render `You have {materials(player.materials)}.`
- source: web-fetch
- issue: #201
- addressed: (this commit)
- resolution: The hint under the upgrade tracks now counts with the same `materials` helper as the Buy button, so 1 reads "You have 1 material." A BasePanel unit test pins 1 and 2.

### [x] [LOW] /play — the milestone list tells met from not met only by a glyph and a colour
- pass: 27 (commit a3ab1b5)
- viewport: desktop
- category: a11y
- observation: Each milestone item starts with a check mark or an en dash and a colour class. A screen reader hears "check mark" or nothing, never "met" or "not met".
- evidence: `apps/web/src/play/MilestoneList.tsx:21` `{got ? '✓' : '–'} {milestoneLabel(...)}`
- suggested fix: Mark the glyph `aria-hidden` and add visually hidden text "met" or "not met" to each item.
- source: web-fetch
- issue: #200
- addressed: (this commit)
- resolution: The glyph in each milestone item is now `aria-hidden`, and a visually hidden "Met:" or "Not met:" comes before the label, so a screen reader hears "Met: Survive to round 5". The base panel and the run summary share the list. A MilestoneList unit test pins both texts and the hidden glyph.

### [x] [MED] /play — the Base panel prices upgrade tiers that Build cards can never buy
- pass: 27 (commit a3ab1b5)
- viewport: desktop
- category: comprehension
- observation: The upgrade tracks list Shop II, Shop III, Training II and Training III with a material price, the same way as the tiers a player can buy. Under the default rules Build cards buy only Shop I and Training I, so these four are out of reach, and /play does not say so. When both tier I upgrades are bought, the hint still tells the player to play a Build card and pay materials, but nothing is left to buy. /config and the milestone list already say "out of reach" for the same limit.
- evidence: `apps/web/src/play/BasePanel.tsx:61` `{u.name}: {bought ? 'bought' : materials(u.cost)}`; `:70-74` hint shows whenever no Buy action is legal; `packages/content/src/ruleText.ts:574` `upgradesReachable`
- suggested fix: Show tiers outside `upgradesReachable` as "Shop II: out of reach", using the same reason text as the milestone list, and hide the Build-card hint when no reachable tier is left to buy.
- source: web-fetch
- issue: #199
- addressed: (this commit)
- resolution: A tier outside `upgradesReachable` now reads "Shop II: out of reach", and one line under the tracks gives the reason ("Out of reach: Build cards can buy only Shop I and Training I.") from a new content helper, `upgradesReachNote`, in the milestone list's words. The Build-card hint shows only while a tier in reach is left to buy. BasePanel and content unit tests pin the default rules and `buildLevels: "any"`.

### [x] [LOW] /decisions — open rule readings still print code formulas, phase numbers, report paths, and config keys
- pass: 26 (commit fa7c02b)
- viewport: desktop
- category: voice
- observation: Earlier fixes cleaned the Setting lines and the status lines. The body text of the open readings still has build-history and code tokens.
- evidence: Row 64 "`1 + floor((round - 1) / N)` enemies per Combat"; rows 63-70 "Report: `docs/reports/phase-22-experiments.md`"; row 78 "(phase 41 bot batch: 0 of 200 runs)" and "`rulings.buildLevels: \"any\"` plays the Spec v1 rule" (`OPEN-QUESTIONS.md`)
- suggested fix: Write the open readings in player words ("1 more enemy per node every N rounds"). Cut the phase numbers and file paths. Name the /config option, not its key.
- source: web-fetch
- issue: #193
- addressed: (this commit)

### [x] [LOW] /decisions — row 70 uses tabletop words and a second name for the miniature limit (addressed at 34fb231)
- pass: 26 (commit fa7c02b)
- viewport: desktop
- category: voice
- observation: /play and /config call the enemy cap the "miniature limit". Row 70 says "the 20 cap" and talks about "table upkeep" and "placements". Its rule tag also puts one pair of brackets inside another.
- evidence: "70. Table upkeep per Combat: up to 13 placements, each with spill-over to the nearest empty hex and a nearest-grunt promotion at the 20 cap, every round. (not in the written rules (physical edition))"; /play "Enemies N of 20 (miniature limit)"
- suggested fix: Reword to "Up to 13 new enemies each Combat; each spills to the nearest empty hex, and the nearest grunt promotes at the miniature limit (20)." Remove the nested brackets from the tag.
- source: web-fetch
- issue: #192
- resolution: Row 70 now reads "Up to 13 new enemies each Combat; each spills to the nearest empty hex, and the nearest grunt promotes at the miniature limit (20), every round." A rule tag with a note after the design-document name now joins it with a comma ("not in the written rules, physical edition"), so the page never nests brackets; the content unit test pins it.

### [x] [LOW] /config — preset quantity inputs are named after the raw preset id (addressed at (this commit))
- pass: 26 (commit fa7c02b)
- viewport: desktop
- category: a11y
- observation: In the deck preset editor, each card select is named "Preset 1: card N", but each quantity input is named after the raw id, so a screen reader hears two names for one preset. The editable "Id" field shows the raw key.
- evidence: `apps/web/src/config/ConfigPage.tsx:595` aria-label `Preset ${p + 1}: card ${i + 1}`; `:607` aria-label `${preset.id}: card ${i + 1} quantity` (reads "deck-10-hand-5: card 1 quantity"); `:566` label "Id"
- suggested fix: Name the quantity input `Preset ${p + 1}: card ${i + 1} quantity`, and give the "Id" field help text that says what it is.
- source: web-fetch
- issue: #191
- resolution: Each quantity input is named "Preset N: card M quantity" and each remove button "Remove preset N: card M", by place as the card select is, never by the raw id. The Id field gets help text under the preset head ("Id: the name "Deck and hand preset" picks this preset by."), tied by aria-describedby. The /config e2e checks all three.

### [x] [MED] /decisions — row 67 says 4 players get too few materials for Shop I; its own numbers say they get enough (addressed at (this commit))
- pass: 26 (commit fa7c02b)
- viewport: desktop
- category: comprehension
- observation: Row 67 says 10 nodes give 20 materials, so each node gives 2 and 2.5 nodes give 5. Shop I costs 4. The claim "below Shop I" contradicts the row's own numbers and the home page.
- evidence: "10 single-use nodes give 20 materials per run with starter Gather ... In 4-player, 2.5 nodes each is below Shop I." (`OPEN-QUESTIONS.md` row 67); / "buy Shop I (a Build card and 4 materials)"; `packages/content/data/upgrades.json` Shop I `"cost": 4`
- suggested fix: Recompute the 4-player claim with the current Gather and Shop I values, or cut it from row 67.
- source: web-fetch
- issue: #190
- resolution: Row 67's reading drops "In 4-player, 2.5 nodes each is below Shop I.": at Gather 2 that is 5 materials each, more than Shop I's 4. The rest of the row (20 materials per run, 33 for the 6 upgrades) stands. docs/DECISIONS.md is regenerated.

### [x] [MED] /decisions — rule reading 67 gives two recommendations and two bot results (addressed at (this commit))
- pass: 26 (commit fa7c02b)
- viewport: desktop
- category: comprehension
- observation: The reading text of row 67 says turn the option on and gives a median end round of 6 to 9. The proposal block under it says the option needs a playtest and gives round 6, now 8. /config shows only the playtest advice. A reader cannot tell which result is current.
- evidence: "Bot report: median end round 6 to 9, the largest single change. Recommendation: turn on." (`OPEN-QUESTIONS.md` row 67) and "Recommendation from the bot batches: it needs a playtest." (`packages/content/data/proposals.json` row 67, `"advice": "playtest"`)
- suggested fix: Cut the old "Bot report ... Recommendation: turn on." sentences from row 67 in `OPEN-QUESTIONS.md`, so the measured proposal block is the only result shown.
- source: web-fetch
- issue: #189
- resolution: Row 67's reading drops its old bot report and its "Recommendation: turn on.", so the measured proposal block (it needs a playtest; median round 6, now 8) is the only result on /decisions. docs/DECISIONS.md is regenerated. A DecisionsPage test fails when an open reading's own recommendation contradicts its proposal's advice.

### [x] [LOW] /decisions — row 17's reading status cites a ruling number (addressed at (this commit))
- pass: 25 (commit 690f48e)
- viewport: desktop
- category: comprehension
- observation: The pass 21 fix dropped ruling numbers from the headings, but a reading status still cites "Spec v2 ruling N".
- evidence: "Waiting for the designer to write the rule (Spec v2 ruling 20: steps of 3 by default; open for playtest)." (`OPEN-QUESTIONS.md:32`)
- suggested fix: Name the rule in words and drop the ruling number.
- source: web-fetch
- issue: #186
- resolution: Row 17's status now reads "Spec v2 sets steps of 3 by default; open for playtest", and docs/DECISIONS.md is regenerated. The decisions test now bars "ruling N" from every open reading's status label. The Event Calendar check half stays pending: it is a `[needs-user-call]` item, which only /oversight changes.

### [x] [LOW] /credits — empty die faces gloss themselves twice, and "Project-owned" is capitalised mid-line (addressed at (this commit))
- pass: 25 (commit 690f48e)
- viewport: desktop
- category: voice
- observation: Two die-face names carry a bracketed gloss that repeats the name, and each in-house line ends with "(Project-owned)" after "drawn for this game", which says the same thing.
- evidence: "Blank die face (empty: a blank face shows nothing): drawn for this game (Project-owned)"; "Enemy die face: miss (empty: a miss shows nothing): ..." (`ASSETS.md:23`, `:25`)
- suggested fix: Shorten the names to "Blank die face (empty)" and "Enemy die face: miss (empty)", and end in-house lines at "drawn for this game".
- source: web-fetch
- issue: #185
- resolution: ASSETS.md names the two faces "Blank die face (empty)" and "Enemy die face: miss (empty)". In-house lines on /credits end at "drawn for this game"; the register keeps "Project-owned" for the asset check, but the page no longer prints it. A CreditsPage unit test keeps the gloss and the license note off those lines.

### [x] [LOW] / — the Prepare step keeps the serial comma (addressed at (this commit))
- pass: 25 (commit 690f48e)
- viewport: desktop
- category: voice
- observation: The site dropped the serial comma everywhere else. This line is hand-written in HomePage.tsx, outside the strings the serial-comma tests scan.
- evidence: "Prepare: play the top halves of your cards to move, gather materials, and build Barricades and Towers." (`apps/web/src/home/HomePage.tsx`)
- suggested fix: Drop the comma before "and build" and add the home page copy to the serial-comma test.
- source: web-fetch
- issue: #184
- resolution: The Prepare step on / now reads "to move, gather materials and build Barricades and Towers." The home page's level line had the same comma ("level 4 needs 9 more, and each next step grows by 3"); it drops it too. A HomePage unit test scans the whole page's text for a serial comma before "and" or "or".

### [x] [LOW] /config — measured lines write the Combat model in lower case (addressed at (this commit))
- pass: 25 (commit 690f48e)
- viewport: desktop
- category: voice
- observation: Every proposal's measured line says "engagements" in lower case. The home page and the Combat select capitalise the model names.
- evidence: /config "Measured under engagements, 200 bot runs each, solo." (`packages/content/src/proposals.ts:154`); / "you can choose Exchanges instead"
- suggested fix: Write "Measured with Engagements Combat, 200 bot runs each, solo."
- source: web-fetch
- issue: #183
- resolution: Each proposal's measured line on /config and /decisions now reads "Measured with Engagements Combat, 200 bot runs each, solo." The line for an option measured only under the other model says "Not measured with Engagements Combat: this option changes nothing until Combat uses Exchanges.", and its recommendation cites "an earlier bot batch with Exchanges Combat". A unit test keeps lower-case "engagements" and "exchanges" out of every proposal line.

### [x] [MED] /config — proposals name "Default bot" and "Defender bot" but never say what they are (addressed at (this commit))
- pass: 25 (commit 690f48e)
- viewport: desktop
- category: comprehension
- observation: Each proposal's measured result gives one result per bot. The section intro and the rest of the page never say how either bot plays, so a stranger cannot tell why the results differ (round 6 against round 10).
- evidence: "Default bot: the median run ends in round 6 (no change)." / "Defender bot: the median run ends in round 10 (no change)."; `packages/content/src/proposals.ts:156`
- suggested fix: Add one sentence to the Proposals intro that says what each bot does, sourced from the bot package's policy names.
- source: web-fetch
- issue: #182
- resolution: The /config Proposals intro has a second line that says what each bot plays like: the default bot gathers, explores and builds across the map; the defender bot stays near the base, builds its defenses next to it and fights the enemies that come for it. The line is `BOTS_TEXT` in the content package. Unit tests and the /config e2e spec check it.

### [x] [MED] /config — the rules form's group is named "config", a raw key (addressed at (this commit))
- pass: 25 (commit 690f48e)
- viewport: desktop
- category: a11y
- observation: The fieldset around the whole rules form has the legend "config". It shows between the last proposal's Apply button and the "Players" group, and a screen reader announces it as the form's group name.
- evidence: page text order "Apply" / "config" / "Players"; `apps/web/src/config/ConfigPage.tsx:221` falls back to `human(path.at(-1) ?? 'config')` for the root path, rendered as `<legend>` at :238
- suggested fix: Give the root fieldset a real label ("Rules"), or render no fieldset and legend when the path is empty.
- source: web-fetch
- issue: #181
- resolution: The root fieldset of the /config rules form is named "Rules" instead of the raw key "config". The legend stays visually hidden, as before. The /config e2e spec checks for a "Rules" group and no "config" group.

### [x] [LOW] /decisions — rule readings and checks still use the serial comma (addressed at 054341d)
- pass: 24 (commit 3baaf7b)
- viewport: desktop
- category: voice
- observation: The site dropped the serial comma (f5a5c17) and tests ban it in ruleText, proposals and /config copy, but /decisions text comes from `OPEN-QUESTIONS.md` and `plan/AUDIT.md`, which the tests do not scan.
- evidence: /decisions row 78 "Shop II, Shop III, Training II, or Training III"; check "Art direction glance check" "card orientation, enemy type, and health"
- suggested fix: Drop the comma before "and"/"or" in those rows and extend the serial-comma test to the /decisions sources.
- source: web-fetch
- issue: #177
- resolution: The open rule readings and the designer checks on /decisions drop the serial comma: rows 9, 12, 46, 49, 68, 69, 70, 74 and 78 and the general note in `OPEN-QUESTIONS.md`, and the phone drag, designer reviews, glance check, visual polish, Structural v2 and playtest checks in `plan/AUDIT.md`. Three clause lists that the same pattern caught (rows 46, 69 and 74) are reworded around one comma. docs/DECISIONS.md is regenerated. A decisions test renders the page and fails on any comma before a list-ending "and" or "or".

### [x] [LOW] /decisions — rule reading 4 says "unreachable with 8 non-base tiles"; /play and /config say "out of reach" (addressed at 142c4e6)
- pass: 24 (commit 3baaf7b)
- viewport: desktop
- category: voice
- observation: One state, two words, plus a data-style phrase ("non-base"). /play and /config say "out of reach: the tile deck holds 8 tiles".
- evidence: `OPEN-QUESTIONS.md:19` ""Reveal 10 tiles" is unreachable with 8 non-base tiles."
- suggested fix: Reword row 4's question to ""Reveal 10 tiles" is out of reach: the tile deck holds 8 tiles."
- source: web-fetch
- issue: #176
- resolution: Row 4's question now reads ""Reveal 10 tiles" is out of reach: the tile deck holds 8 tiles.", the words /play and /config use for that milestone. docs/DECISIONS.md is regenerated. A decisions test builds the expected question from the same milestone label and out-of-reach reason /play shows, and bans "unreachable" and "non-base" in it.

### [x] [LOW] /config — the Milestones section does not name "Defeat an elite" (addressed at 9dacefa)
- pass: 24 (commit 3baaf7b)
- viewport: desktop
- category: comprehension
- observation: /config lists 7 milestone lines; the /play list and count have 8. "Defeat an elite" has no setting, so /config never names it and the two pages give different milestone counts.
- evidence: `packages/content/src/ruleText.ts:529` always includes `defeat-elite`; no "Defeat an elite" text under `apps/web/src/config/`
- suggested fix: Add a read-only line to the /config Milestones section: "Defeat an elite (always on; no setting)."
- source: web-fetch
- issue: #175
- resolution: The Milestones section on /config now opens with a note, "Defeat an elite is always a milestone and has no setting.", so the page names all 8 milestones, as /play does. A config group may now carry help in `config.meta.json`; /config shows it under the section name and links it as the section's description. A configMeta test checks that every milestone is named in a field line or in that note, and the config e2e checks the note.

### [x] [MED] /config — each proposal's measured result is one long sentence with test-harness words (addressed at d720367)
- pass: 24 (commit 3baaf7b)
- viewport: desktop
- category: voice
- observation: The measured text chains clauses with a semicolon and uses "middle half" and "runs that reach the sim cap", which no page explains. Lines such as "median end round 10 with the standard rules, 10 with this on" read as no change without saying so. Not the short STE style in bearings.
- evidence: `packages/content/src/proposals.ts:138` (`batchText`)
- suggested fix: Split into short sentences per bot ("Defender bot: runs end in round 10 (no change). Runs that never end: 26, now 1.") and explain the sim cap once in the section intro.
- source: web-fetch
- issue: #174
- resolution: Each bot's result is now two short sentences: "Defender bot: the median run ends in round 10 (no change). Runs stopped with the base still standing: 26, now 1." The middle half is left out of the page (it stays in the data), and the new wording says what a stalled run is, so no intro is needed. A proposals test bans the semicolon, "middle half" and "sim cap" in every measured line.

### [x] [MED] /play — the folded milestone count includes milestones the list marks out of reach (addressed at 7fbb0b8)
- pass: 24 (commit 3baaf7b)
- viewport: desktop
- category: comprehension
- observation: The Base panel summary reads "Milestones: 0 of 8 met" under the default rules, but 3 of the 8 (Buy 3 base upgrades, Reveal 10 tiles, Fire Arcane Rain) are marked out of reach in the list below it. The folded line does not say that only 5 can be met.
- evidence: `apps/web/src/play/BasePanel.tsx:105` counts `milestoneIds(state.config.milestones).length`, with no out-of-reach filter
- suggested fix: Add the out-of-reach count to the summary line, e.g. "Milestones: 0 of 8 met (3 out of reach)".
- source: web-fetch
- issue: #173
- resolution: The base panel summary now reads "Milestones: 0 of 8 met (3 out of reach)" under the default rules; a met milestone never counts as out of reach, and the bracket drops when none is. A unit test pins both cases and the full-run e2e checks the summary shape.

### [x] [MED] /decisions — rule reading 78 does not name "Fire Arcane Rain" as a milestone it blocks (addressed at 289c846)
- pass: 24 (commit 3baaf7b)
- viewport: desktop
- category: comprehension
- observation: /play and /config mark "Fire Arcane Rain" out of reach because Build cards buy only Training I (since 8c3b940). Row 78 is the reading for that cause, but it names only "Buy 3 base upgrades". "Arcane Rain" is not on /decisions, so the designer is not told about the second blocked milestone.
- evidence: `OPEN-QUESTIONS.md` has no "Arcane" match; /config "Fire Arcane Rain (out of reach: a level 3 Skill needs Training III, and Build cards can buy only Training I)."
- suggested fix: Add to row 78's question in `OPEN-QUESTIONS.md`: "and "Fire Arcane Rain" cannot be met (a level 3 Skill needs Training III)".
- source: web-fetch
- issue: #172
- resolution: Row 78's question now says 2 milestones are out of reach: "Buy 3 base upgrades" and "Fire Arcane Rain" (a level 3 Skill needs Training III). docs/DECISIONS.md is regenerated, and a decisions test checks that every milestone the default rules put out of reach is named in an open reading.

### [x] [LOW] /decisions — Rule readings are out of number order with no subheading (addressed at 92706e6)
- pass: 23 (commit 14de3ef)
- viewport: desktop
- category: comprehension
- observation: Readings waiting for a new rule sort first, then the rest, so the list runs 4, 9, ... 57, 58, then 56, 61. With no subheading between the two groups, 56 looks misplaced.
- evidence: `packages/content/src/decisions.ts:91-94` ranks 'pending-spec' rows first; live headings "58. Scenarios" then "56. Enemy pull distance"
- suggested fix: Split the list under two subheadings ("Waiting for a rule", "Played as proposed"), or sort by number only.
- source: web-fetch
- issue: #167
- resolution: openQuestions now sorts the open rows by number only; each row's status line already says whether it waits for a new rule. docs/DECISIONS.md is regenerated, and the decisions test pins number order.

### [x] [LOW] / — the link to /decisions is named "the open rules questions" (addressed at (this commit))
- pass: 23 (commit 14de3ef)
- viewport: desktop
- category: comprehension
- observation: The home page link text, the nav label "Decisions", and the page's "rule readings and checks" give one page three names; a visitor cannot tell the link goes to Decisions.
- evidence: `apps/web/src/home/HomePage.tsx:74` "<a href=\"/decisions\">the open rules questions</a>"; nav label "Decisions"
- suggested fix: Name the link "the Decisions page" (with a short gloss: rule readings the designer has not decided).
- source: web-fetch
- issue: #166
- resolution: The home page's Also line now links /decisions as "the Decisions page", matching the nav label, with the gloss "(rule readings that wait on the designer)". The HomePage test pins the link name and gloss and bars "open rules questions".

### [x] [LOW] / and /play — the heal effect reads "Heal 1" with no unit (addressed at (this commit))
- pass: 23 (commit 14de3ef)
- viewport: desktop
- category: voice
- observation: The starter Skill line says "Mend (Wand: heal 1)" while Guard's effect is complete ("gain 2 guard").
- evidence: `packages/content/src/ruleText.ts:449-450` returns `Heal ${e.amount}`
- suggested fix: Return `Heal ${e.amount} health` from skillEffectText, and update the tests that pin it.
- source: web-fetch
- issue: #165
- resolution: skillEffectText returns "Heal N health", so the starter Skill line on / and the Skill board on /play read "Mend (Wand: heal 1 health)", as complete as "gain 2 guard". The startText test pins the new line, and a new skillEffectText test pins the heal and guard wording. Card faces keep their short printed form ("Rest: heal 1").

### [x] [LOW] /play and /config — one enemy cap has two names, and proposals talk about a table (addressed at (this commit))
- pass: 23 (commit 14de3ef)
- viewport: desktop
- category: voice
- observation: /config names the cap "Enemy miniature limit" (the rules term, 10.5) while the /play counter says "(map limit)". Two proposals speak of players who "sit at the table" and "miniatures to place", though the game runs on one screen.
- evidence: `packages/content/data/config.meta.json:173`; `apps/web/src/play/PhaseBar.tsx:44` "Enemies N of 20 (map limit)"; `packages/content/data/proposals.json:178`, `:221`
- suggested fix: Make the /play counter use the rules term ("miniature limit"); reword the proposals to "when more players play" and "so fewer enemies are on the map".
- source: web-fetch
- issue: #164
- resolution: The /play counter reads "Enemies N of 20 (miniature limit)", the rules term (10.5) and the /config label. The "Seat scaling" proposal now says "when more players play" and "Spawn range" says "so fewer enemies are on the map". A ruleText test scans every proposal label and about line and every /config label, help and option for tabletop phrasing ("at the table", "miniatures to place"), with a planted case; the PhaseBar test pins the new counter.

### [x] [LOW] / and /config — the siege sentence and a proposal still use the serial comma (addressed at (this commit))
- pass: 23 (commit 14de3ef)
- viewport: desktop
- category: voice
- observation: The Combat step's siege sentence and the "Spawn range" proposal use the serial comma, which the site dropped elsewhere.
- evidence: / "each enemy next to a Barricade, a Tower, or the base hits one of them" (`packages/content/src/ruleText.ts:254`); `packages/content/data/proposals.json:221` "near a player figure, a Barricade, a Tower, or the Base tile spawn"
- suggested fix: Drop the comma before "or" in both lines; add a test that no ruleText or proposal copy contains ", or ".
- source: web-fetch
- issue: #163
- resolution: The siege sentence and the "Spawn range" proposal drop the comma before "or", and so do the engagement card step ("another option or discard it") and two /config help lines (the enemy die faces, the spawn range). A new ruleText test scans the ruleText source, every proposal label and about line, and every /config label, help and option for a list comma before "or"; a planted case pins the scan.

### [x] [MED] /config — a proposal's measured bot result is only in the Apply button's tooltip (addressed at (this commit))
- pass: 23 (commit 14de3ef)
- viewport: mobile
- category: a11y
- observation: Under "Proposals to try", the bot's measured result for each proposal is only in the Apply button's title tooltip. Touch users never see it, and screen readers may not hear it because the button has its own aria-label.
- evidence: `apps/web/src/config/ProposalList.tsx:40-41` aria-label={`Apply ${p.label}`} title={measuredText(p)}
- suggested fix: Show measuredText(p) as visible text after the proposal's about line, and link it to the button with aria-describedby.
- source: web-fetch
- issue: #162
- resolution: Each proposal under "Proposals to try" now shows its measured result as visible text under its about line, and the Apply button names that line with aria-describedby instead of a title tooltip. The intro says the effect is shown there and the Decisions page has the recommendation. A new unit test pins the link for every shown proposal; the /config e2e checks the text is visible.

### [x] [LOW] /play — at 1280x800 a long Skill effect text is cut by the footer (addressed at (this commit))
- pass: blind-round-4 (phase 24)
- viewport: 1280x800
- category: comprehension
- observation: At 1280x800 a long effect text is cut by the footer. (The 5-Skill, hand-strip and target-pick parts shipped; see Done.)
- evidence: blind round 4 (2026-10-09), the modal at 1280x800
- suggested fix: Keep a long effect text above the footer.
- source: blind-round-4
- issue: #157
- resolution: Reproduced with 5 or more Skills: the modal held 4 columns, so the fifth and sixth Skills sat under the footer. Above 760px, 5 or more Skills now take tiles of at least 160px with 28px slots, smaller effect text and the short reach line ("none in range"; screen readers still hear the long one), so 6 Skills with the longest effect texts share 1 row and the body does not scroll. A new e2e at 1280x800 pins it.

### [x] [LOW] / and /tiles — lists use the serial comma in some places and not others (addressed at (this commit))
- pass: 22 (commit 5e9eef1)
- viewport: desktop
- category: voice
- observation: The same / paragraph uses the serial comma in one list and drops it in the next two; /tiles uses it.
- evidence: / "What you have": "15 health, 1 action die, and 4 Skills", then "4 Move, 4 Gather, 1 Build and 1 Rest"; / Skills: "in rounds 2, 4, 6 and so on"; /tiles: "1 Base tile, 3 Countryside tiles, and 5 Core tiles".
- suggested fix: Pick one list style and use it in andList (packages/content/src/ruleText.ts) and the hand-written lists on / and /tiles.
- source: web-fetch
- issue: #156
- resolution: The site drops the serial comma everywhere, as `andList` already did: the / start line and exchange line in ruleText, the / "Also:" links, the /tiles tile count, the /play and /decisions descriptions and the noscript line. The ruleText, HomePage and TileView tests pin the new text.

### [x] [LOW] /tiles — each tile's hex list jumps from Center to Lower right, then runs counter-clockwise (addressed at (this commit))
- pass: 22 (commit 5e9eef1)
- viewport: desktop
- category: comprehension
- observation: The hex list order is not one a visitor expects (such as Top, then clockwise), so matching the list to the drawn tile is hard.
- evidence: Meadowlands: "Center: Plains", "Lower right: Plains, Gathering node", "Upper right: Forest", "Top: Hills, Spawn node", "Upper left: Plains", "Lower left: Lake", "Bottom: Forest, Gathering node".
- suggested fix: List Center, then Top, Upper right, Lower right, Bottom, Lower left, Upper left.
- source: web-fetch
- issue: #155
- resolution: Each /tiles hex list now reads the center, then Top and clockwise (Upper right, Lower right, Bottom, Lower left, Upper left), from a new `HEX_LIST_ORDER` in `apps/web/src/tiles/TileView.tsx`; the drawn tile and the hex indices are unchanged. A TileSheet test pins the order.

### [x] [MED] /play — the Dodge effect says "this exchange" under the default Engagements Combat (addressed at (this commit))
- pass: 22 (commit 5e9eef1)
- viewport: desktop
- category: voice
- observation: The draft Skill Dodge reads "Ignore 1 enemy hit this exchange". The default Combat is Engagements, and / and /config call Exchanges "the older Combat kept for playtests". Under Engagements the effect lasts for the current engagement, so the word points at the wrong Combat model.
- evidence: packages/content/src/ruleText.ts:450 `Ignore ${plural(e.hits, 'enemy hit', 'enemy hits')} this exchange`; /: "Before a run, you can choose Exchanges instead, the older Combat kept for playtests."
- suggested fix: Word the effect by Combat model: "this engagement" under Engagements, "this exchange" under Exchanges.
- source: web-fetch
- issue: #154
- resolution: skillEffectText (packages/content/src/ruleText.ts) now takes the run's Combat model, so Dodge reads "Ignore 1 enemy hit this engagement" under Engagements and "Ignore 1 enemy hit this exchange" under Exchanges, on the /play Skill board, the draft dialog and the / starter Skills line. The engine resets ignored hits at the start of each engagement, so the new word matches the rule. An effectText test pins both wordings.

### [x] [MED] /tiles — the Base legend says upgrades are bought "here", on the one Center hex (addressed at (this commit))
- pass: 22 (commit 5e9eef1)
- viewport: desktop
- category: comprehension
- observation: /tiles puts "upgrades are bought here" on the Base site, which is only the Center hex of Broken Village. / says "on the base". The /play Base panel says any hex of the Base tile works, which is what the engine does. A /tiles reader will think they must stand on the center hex.
- evidence: /tiles legend: "Base (the players defend it; upgrades are bought here, and cards once Shop I is built)"; /tiles: "Center: Plains, Base"; apps/web/src/play/BasePanel.tsx:55: "To buy an upgrade, stand on the Base tile and play a Build card".
- suggested fix: Use the /play wording on every page: "stand on the Base tile" in the /tiles Base legend and in the / Shop and Training lines.
- source: web-fetch
- issue: #153
- resolution: the /tiles Base legend now reads "the players defend it; stand on the Base tile to buy upgrades, and cards once Shop I is built", and the / Shop and Training lines read "Stand on the Base tile and buy Shop I (...)" and "buy at any time you stand on the Base tile", matching the /play Base panel and the engine (any hex of the Base tile, OPEN-QUESTIONS row 16). The wording lives in ruleText (siteText, shopText, trainingText); unit tests pin it.

### [x] [MED] / — the home page never says the game is co-op (addressed at (this commit))
- pass: 22 (commit 5e9eef1)
- viewport: desktop
- category: comprehension
- observation: The pitch says "for 1 to 4 players, on one screen" and the reader must infer from "Keep the base standing" that the players work together. The no-JS text says "co-op" and the /play description says "together", but the home copy and the home meta description do not.
- evidence: / pitch: "Defend the base, build your dice, survive one more round. A survival dice-builder for 1 to 4 players, on one screen." / meta description: "Defend the base, build your dice, survive one more round."
- suggested fix: Say "co-op" in the / pitch (for example "A co-op survival dice-builder for 1 to 4 players on one screen: all players defend one base.") and in the / meta description.
- source: web-fetch
- issue: #152
- resolution: the / pitch now reads "A co-op survival dice-builder for 1 to 4 players on one screen: all players defend one base." (player count from config through playersText), and the / meta description reads "Defend the base together, build your dice, survive one more round: a co-op survival dice-builder." A unit test pins the pitch; the static e2e checks the served / copy for "A co-op survival dice-builder".

### [x] [LOW] /play — the target pick pushes the Skills off screen (addressed at (this commit))
- pass: blind-round-4 (phase 24)
- viewport: 1280x800 and 375x812
- category: comprehension
- observation: During Pick target the map and list push the Skills off screen.
- evidence: blind round 4 (2026-10-09), the modal at 375x812 and 1280x800
- suggested fix: Keep the Skills in view during Pick target.
- source: blind-round-4
- issue: #151
- resolution: during a target pick the Skills come up under the targets and the felt (every die already placed) goes last. At phone width the mini map is 150px tall, the target buttons are compact, and the "Choose a target" heading is heard, not shown (the instruction line says to pick a target). With 4 targets in range the first Skills row and the fired Skill end above the footer at 375x812 and 1280x800; an e2e at both sizes pins it.

### [x] [LOW] /play — at 375px the hand strip clips its option text (addressed at (this commit))
- pass: blind-round-4 (phase 24)
- viewport: 375x812
- category: comprehension
- observation: The hand strip clips its option text and shows about 4 cards.
- evidence: blind round 4 (2026-10-09), the modal at 375x812
- suggested fix: Keep strip text whole.
- source: blind-round-4
- issue: #150
- resolution: at phone width the strip cards share the width (up to 84px each, at least 66px), the colour band is 6px and the name padding smaller, so a 2-word name stays on 1 line and every option line ends above the bottom edge; the 4 cards left after Engage show without scrolling. An e2e at 375x812 with a deck of the wordiest cards (Field Medic, Sanctuary, Quarry, Excavate) pins both.

### [x] [LOW] /play — at 375px a fifth Skill sits behind the footer (addressed at (this commit))
- pass: blind-round-4 (phase 24)
- viewport: 375x812
- category: comprehension
- observation: With 5 Skills the fifth sits behind the footer.
- evidence: blind round 4 (2026-10-09), the modal at 375x812
- suggested fix: Fit 5+ Skills (3 columns or a smaller tile).
- source: blind-round-4
- issue: #149
- resolution: at phone width 5 or more Skills take 3 columns of smaller tiles (slots 1.6rem, still a touch target; smaller name and effect text), so with 6 dice the fifth Skill ends above the footer. An e2e at 375x812 with 5 starter Skills pins the 3-column row and the fifth tile inside the modal body.

### [x] [LOW] /play — the mini-map target label can cover tokens (addressed at (this commit))
- pass: blind-round-4 (phase 24)
- viewport: 1280x800 and 375x812
- category: comprehension
- observation: The "grunt, 1 hex north 2/2" label sits over neighbouring tokens and once hid the "You" figure; near the map edge the mini map shows enemies cut off and no hex tiles.
- evidence: blind round 4 (2026-10-09), the target mini map
- suggested fix: Place the label away from other tokens; frame the mini map on the map's hexes.
- source: blind-round-4
- issue: #148
- resolution: the target tag now takes the first side (right, left, above, below) that stays in the frame and covers no figure, defense or other enemy (`placeTag` in `apps/web/src/play/mapTag.ts`); the mini map also frames every enemy it can target, so none is cut off at the 3-hex edge.

### [x] [LOW] /play — card timing and the Special face are explained only later (addressed at (this commit))
- pass: blind-round-4 (phase 24)
- viewport: 1280x800 and 375x812
- category: comprehension
- observation: Cards are greyed while rolling with nothing saying when they become playable; the Special face (skull) means 2 damage only on the result; a Star's meaning shows only at Use dice.
- evidence: blind round 4 (2026-10-09), the Roll step
- suggested fix: A one-time note at Roll on when cards can be added; the Special and Star meanings at Roll.
- source: blind-round-4
- issue: #147
- resolution: the Roll instruction now says when cards come (engagements: "You can add cards from your hand when you use the dice."; exchanges: "Then you can add cards from your hand.") and what a Star fits ("A Star fits any Skill slot."); phones read "Keep or roll dice. Cards come after." The Special face already reads "Special 2" under each enemy die from the Roll step on, so it needed no change.

### [x] [LOW] /play — "in range" counts differ from the engaged enemies (addressed at (this commit))
- pass: blind-round-4 (phase 24)
- viewport: 1280x800 and 375x812
- category: comprehension
- observation: The title says "vs 1 elite" while Shot says "3 enemies in range" (enemies within 2 hexes that did not roll). Testers read it as a contradiction.
- evidence: blind round 4 (2026-10-09), the Skill reach line vs the title
- suggested fix: Say what the count is ("3 in range, 1 engaged") or explain range against engaged.
- source: blind-round-4
- issue: #146
- resolution: in an engagement, an attack Skill whose range holds enemies that did not roll now says how many of them are engaged: "3 enemies in range, 1 of them engaged" (phones: "3 in range, 1 engaged"). When every enemy in range is engaged the line gives the count alone.

### [x] [LOW] /play — the "reveal 10 tiles" milestone may be unreachable (addressed at (this commit))
- pass: oversight (2026-10-10)
- viewport: n/a
- category: rules
- observation: `milestones.tilesRevealed` is 10, but `packages/content/data/tiles.json` holds 9 tiles. If the Base tile is one of them, at most 8 can be revealed and the milestone never fires. Unverified: oversight did not trace the engine.
- evidence: `packages/content/data/config.default.json` `milestones.tilesRevealed=10`; `tiles.json` (9 ids); expand candidate "Rule text" pass 5 row ("Reveal 10 tiles", only 8 can be revealed)
- suggested fix: Verify the reachable count; if unreachable, file an `OPEN-QUESTIONS.md` reading (proposed: cap the milestone at the revealable count) rather than change the rule value silently.
- source: oversight
- issue: #145
- resolution: verified unreachable: the Base tile starts on the map, so the tile deck holds 8 tiles. OPEN-QUESTIONS row 4 already carries the reading (pending-spec), so the value stays 10; the /play run summary and the /config milestone line now mark it "out of reach: the tile deck holds 8 tiles".

### [x] [LOW] /decisions — headings cite "row 20" and ruling numbers the visitor cannot look up (addressed at (this commit))
- pass: 21 (commit a6dc51f)
- viewport: desktop
- category: comprehension
- observation: Rows 59 and 60 start with "Row 20 says/reads ..." and their rule tag ends "row 20" (a row of rules Table 8, not a row on this page). Row 78 cites "ruling 25" and one check cites "Spec v2 ruling 14". The page shows neither table nor rulings.
- evidence: `OPEN-QUESTIONS.md:75` "Row 20 reads \"Gather +2\" (Haul) as 2 in total"; /decisions heading "(rule Table 8, row 20, decided 2026-10-11)"
- suggested fix: Name the card instead of the table row ("The Haul card says ..."), and drop the ruling numbers or link them to the written rules.
- source: web-fetch
- issue: #144

### [x] [LOW] /tiles — tile captions write site names in lower case (addressed at (this commit))
- pass: 21 (commit a6dc51f)
- viewport: desktop
- category: voice
- observation: The caption under each tile name reads "1 base", "2 gathering nodes, 1 spawn node", "1 elite spawn node"; the site legend and every hex list on the same page write "Base", "Gathering node", "Elite spawn node".
- evidence: `apps/web/src/tiles/TileSheet.tsx:34` (`SITE_LABEL[s].toLowerCase()`)
- suggested fix: Drop the `.toLowerCase()` in the caption so it matches the legend ("1 Base, 2 Gathering nodes").
- source: web-fetch
- issue: #143

### [x] [LOW] /config — "standard rules" and "defaults" name the same baseline (addressed at (this commit))
- pass: 21 (commit a6dc51f)
- viewport: desktop
- category: voice
- observation: The status line says "Playing with the standard rules" or "N changes from the standard rules"; the button next to it says "Reset to defaults" and its confirm "Reset every value to the default?". Same on the /play start panel. A visitor cannot tell the two are the same thing.
- evidence: `apps/web/src/config/ConfigChanges.tsx:62`; `apps/web/src/config/ConfigPage.tsx:781,795`; `apps/web/src/play/StartPanel.tsx:137,153`
- suggested fix: Use one name on both pages, e.g. "Reset to the standard rules" and "Reset every value to the standard rules?".
- source: web-fetch
- issue: #142

### [x] [LOW] /play — the result's enemy dice do not mark a defeated enemy (addressed at (this commit))
- pass: blind-round-4 (phase 24), split from the "who took the damage" row
- viewport: 1280x800 and 375x812
- category: comprehension
- observation: On the engagement result the defeated grunt's die is still labelled "grunt" with no mark that it was defeated. The result now names each damaged enemy and says it was defeated, but the dice row does not.
- evidence: blind round 4 (2026-10-09); `apps/web/src/play/DiceTray.tsx` `EnemyDice` marks cancelled dice only during the exchange (`rolls` given: no marks)
- suggested fix: Pass the defeated enemies to the result's `EnemyDice` and mark their dice (label and a visual cue).
- source: blind-round-4
- issue: #141
- fixed: (this commit). The result passes its defeated enemies to `EnemyDice`; each of their dice is dimmed (`data-defeated`), its label reads "grunt, defeated" and its name says "its enemy was defeated".

### [x] [LOW] all pages — design tools sit in the nav as equals of Play (addressed at 39fccdf)
- pass: 9 (commit e859de5)
- viewport: n/a (web-fetch)
- category: navigation
- observation: Tiles, Decisions and Debug are design and playtest aids, but the nav lists them beside Home and Play with nothing to tell them apart.
- evidence: `apps/web/src/App.tsx:13-21` NAV lists seven equal links.
- suggested fix: Split the nav into the game links and a labelled "Design tools" group, or open each tool page with one sentence that says it is a design aid.
- source: web-fetch
- issue: #140
- fixed: 39fccdf. The nav lists Home, Play, Config and Credits, then a group labelled "Design tools" (Tile sheet, Decisions, Engine console) set apart at the rail's far end (`NAV` group field, `NAV_TOOLS_LABEL`).

### [x] [LOW] /play — the result does not say who took the damage or their health after (addressed at eb40e28)
- pass: blind-round-4 (phase 24)
- viewport: 1280x800 and 375x812
- category: comprehension
- observation: "You dealt 2 damage" does not name the elite or its health after (14 to 12); only the full event list does. The defeated grunt's die is labelled "grunt" with no mark that it was defeated.
- evidence: blind round 4 (2026-10-09), the engagement result
- suggested fix: Name each damaged enemy and its health left; mark a defeated enemy's dice.
- source: blind-round-4
- issue: #139
- fixed: eb40e28. The result lists each damaged enemy: "Elite, 1 hex north took 2 damage: 12 health left." or "Grunt took 2 damage and was defeated." (`hitsLine` over the summary's new `hits`). The dice mark is split into its own Pending row.

### [x] [LOW] /credits — the intro describes how the page is built (addressed at a409efe)
- pass: 9 (commit e859de5)
- viewport: n/a (web-fetch)
- category: voice
- observation: The second sentence is build-process language with no use to a visitor.
- evidence: `apps/web/src/credits/CreditsPage.tsx:60` "Generated from the project's asset register."
- suggested fix: Cut the sentence, or replace it with where to report a missing credit.
- source: web-fetch
- issue: #138
- fixed: a409efe. The intro now reads "If a credit is missing or wrong, open an issue", linking the repo's issues page; the polish e2e checks the link and that "asset register" is gone.

### [x] [LOW] /decisions — row 57 shows a raw rule tag and a data file name (addressed at 4936726)
- pass: 20 (commit ed01c82)
- viewport: desktop
- category: voice
- observation: Row 57's heading prints "(rule Core loop v2)" raw, its setting reads "tiles.json: no config field", and it writes "countryside" and "core" in lower case where /tiles capitalises them. Some rows still carry "designer 2026-10-04" stamps.
- evidence: `apps/web/src/decisions/DecisionsPage.tsx:76` "<code>{s.key}</code>: no config field", `:126` "(rule {q.rule})"; `OPEN-QUESTIONS.md` row 57
- suggested fix: Pass the rule through the same citation helper /config uses, print "Set in the map tiles, not on the Config page", and capitalise the tile kinds.
- source: web-fetch
- issue: #137
- fixed: 4936726. Reading headings go through `readingRuleText` (the play log's `ruleCitation`; a tag with no section reads "not in the written rules"), a content-file setting reads "Set in the map tiles, not on the Config page" (`unlistedSettingText`), and row 57 writes "Countryside" and "Core". The "designer 2026-10-04" stamps are left: they date the designer's rulings.

### [x] [LOW] /tiles — the Base legend says cards are bought there with no Shop I condition (addressed at b1cd77c)
- pass: 20 (commit ed01c82)
- viewport: desktop
- category: comprehension
- observation: The Base legend says upgrades and cards are bought on the base; / says the Shop opens only after Shop I. The home Shop line says currency comes from each defeated enemy without the amounts, though the Levels line gives the experience per enemy.
- evidence: `packages/content/src/ruleText.ts:68` "upgrades and cards are bought here"; `ruleText.ts:127,133` Shop I and currency lines; `enemies.json` currency grunt 1, elite 4
- suggested fix: Say cards are bought there once Shop I is built, and add the per-enemy currency to the Shop line from `enemies.json`.
- source: web-fetch
- issue: #136
- fixed: b1cd77c. `siteText` takes the upgrades content: the Base legend reads "the players defend it; upgrades are bought here, and cards once Shop I is built". `shopText` lists each enemy's currency from `enemies.json` ("(a grunt 1, an elite 4)").

### [x] [MED] / — "What you have" names the four Skills but not their faces or effects (addressed at d1099a2)
- pass: 20 (commit ed01c82)
- viewport: desktop
- category: comprehension
- observation: The starter line lists Strike, Shot, Mend, Guard with no die face or effect. Later "Your guard takes the damage first" uses guard with no source, so a visitor cannot tell where guard comes from.
- evidence: `packages/content/src/ruleText.ts:426` "4 Skills your dice can fire (Strike, Shot, Mend, Guard)"; `ruleText.ts:205` "Your guard takes the damage first, then your health."; `packages/content/data/skills.json`
- suggested fix: Generate each Skill's face and effect from `skills.json` ("Strike (Sword): 2 damage next to you"), and say guard comes from the Guard Skill and card bottom halves.
- source: web-fetch
- issue: #135

### [x] [MED] / — Prepare says to build Barricades and Towers but never what they cost or do (addressed at a4a370b)
- pass: 20 (commit ed01c82)
- viewport: desktop
- category: comprehension
- observation: The home page tells players to build Barricades and Towers and keep the base standing, but gives no cost, health, or effect for either, and not the base's health. Only /play shows these.
- evidence: `apps/web/src/home/HomePage.tsx:44-45` "build Barricades and Towers."; `packages/content/data/defenses.json` (Barricade cost 2, health 4; Tower cost 4, health 3, 2 damage at range 2); `config.default.json` base.startingHealth 20
- suggested fix: Add a `defenseText(content, config)` to `ruleText.ts` that reads the costs, health, and Tower damage from content, and show it in the Prepare step.
- source: web-fetch
- issue: #134

### [x] [MED] /play — "Reset to the standard rules" wipes the saved config in one click (addressed at b5e61e1)
- pass: 20 (commit ed01c82)
- viewport: desktop
- category: comprehension
- observation: The start panel button clears the saved config and reloads with no confirm, while /config asks first. The two buttons also name the action differently ("standard rules" and "defaults").
- evidence: `apps/web/src/play/StartPanel.tsx:134-142` onClick `resetConfig(store)` then `window.location.assign('/play')`; `apps/web/src/config/ConfigPage.tsx` "Reset every value to the default?" confirm, "Reset to defaults"
- suggested fix: Give the start panel button the same confirm step as /config and one label on both pages.
- source: web-fetch
- issue: #133

### [x] [LOW] all pages — one meta description and og:url for every route, no canonical (pass 9; addressed at d1b99ff, found stale at pass 20)
- pass: 9 (commit e859de5)
- viewport: n/a (web-fetch)
- category: seo
- observation: Every route has the home description and an og:url fixed to the home page, and there is no rel=canonical.
- evidence: `apps/web/index.html:6,16`; `apps/web/src/App.tsx:53-61` sets only the title and noindex per route.
- suggested fix: In the route effect, set a canonical link and og:url from the route path, and give each route its own description.
- source: web-fetch

### [x] [LOW] / — the Combat step is one long sentence chain
- pass: 8 (commit c9bd27d)
- viewport: n/a (web-fetch)
- category: voice
- observation: The Combat step joins three clauses with semicolons and colons, and names the "start panel" and "Exchanges" before the visitor has seen either. This is not the short, plain style set in bearings.
- evidence: `apps/web/src/home/HomePage.tsx:25-29` "Put your dice on your Skills one at a time; the enemy dice hit last, after your guard. Or choose Exchanges, the Combat in the written rules, on the start panel: in each exchange you roll, ..."
- suggested fix: Split into short sentences, and put Exchanges in its own sentence: "Before a run, you can choose Exchanges, the Combat in the written rules."
- source: web-fetch
- issue: #132
- fixed: (this commit)

### [x] [LOW] /play — a hex next to an enemy that costs too much just isn't offered, with no reason
- pass: session residue (2026-10-09)
- viewport: n/a
- category: comprehension
- observation: With `combat.moveCostNextToEnemy` above 1 (an option since 2026-10-09; the default is now 1), a step next to an enemy costs more, and with too few move points left the hex is simply not highlighted. The designer hit this before the default changed and could not tell why.
- evidence: session 2026-10-09; `packages/engine/src/movement/move.ts:51`; `apps/web/src/play/PlayMap.tsx` offers only legal hexes
- suggested fix: When the option is above 1, mark such hexes ("costs 2: next to an enemy") or say it in the Move banner.
- source: user
- issue: #131
- fixed: (this commit)

### [x] [LOW] /tiles — the site legend names the sites but not what they do
- pass: 19 (commit ce4724a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The terrain legend now gives each terrain's effect on moves, but Base, Gathering node, Spawn node and Elite spawn node have no text after them. Neither /tiles nor / says how an elite spawn node differs from a spawn node.
- evidence: `apps/web/src/tiles/TileSheet.tsx:62-65` renders only `SITE_LABEL[s]`.
- suggested fix: After each site name add a short effect from ruleText, as the terrain rows do (for example "Gathering node (Gather here for materials)").
- source: web-fetch
- issue: #130
- fixed: (this commit)

### [x] [LOW] /credits — the ambientCG textures are listed under the "Icons" heading
- pass: 19 (commit ce4724a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The five CC0 textures (wood, planks, felt, paper, brass) sit in the Icons list, right after "every icon is under CC BY 3.0". The register has its own Textures section; the page has no Textures heading.
- evidence: `apps/web/src/credits/CreditsPage.tsx:61-78` renders every asset under one "Icons" list; `ASSETS.md:40-50` groups them under "## Textures".
- suggested fix: Split the asset list by path (assets/icons vs assets/textures) and give the textures a "Textures" heading.
- source: web-fetch
- issue: #129
- fixed: (this commit)

### [x] [LOW] /debug — the Engine console ignores the saved config and does not say so
- pass: 19 (commit ce4724a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: /play starts runs from the config saved on /config; /debug always plays the default rules. A playtester who changes a value and checks it here sees the old rule.
- evidence: `apps/web/src/debug/DebugPage.tsx:28` `createGame(defaultContent.config, msg.seed)` vs `apps/web/src/play/PlayPage.tsx:100` `loadConfig(store)`.
- suggested fix: Add "This console uses the default rules, not your saved config." to the intro (or start from the saved config as /play does).
- source: web-fetch
- issue: #128
- fixed: (this commit)

### [x] [LOW] /config — a deck preset's "Hand size" reads as the deck total
- pass: discovery 1 (2026-10-10, bee25b5)
- viewport: 1280x800
- category: comprehension
- observation: Under each deck preset the label "Hand size" sits right before "10 cards", so `deck-10-hand-3` reads as a hand of 10.
- evidence: `apps/web/src/config/ConfigPage.tsx:506`; reader pass (discovery 1).
- suggested fix: Put each value on its own labelled line ("Deck: 10 cards", "Hand: 3 cards").
- source: discovery
- issue: #127
- fixed: (this commit)

### [x] [LOW] /decisions — decided row 7 says "enemy record" and points at an unexplained "row 73"
- pass: 19 (commit ce4724a)
- viewport: n/a (web-fetch)
- category: voice
- observation: "Enemy record" is a data word already removed from the home page; "(row 73)" names a row the reader is not told about.
- evidence: `OPEN-QUESTIONS.md:22` "each enemy record gives its siege damage (7.11, Table 5): at the end of Combat a grunt deals 1 damage and an elite 3 (row 73)".
- suggested fix: Reword to "At the end of Combat a grunt deals 1 damage and an elite 3 to a structure next to it (7.11, Table 5)."
- source: web-fetch
- issue: #126
- fixed: (this commit); row 7 says when the siege happens and what each enemy deals

### [x] [LOW] all pages — the main script is 650 kB, over the build's own 600 kB warning
- pass: discovery 1 (2026-10-10, bee25b5)
- viewport: n/a
- category: perf
- observation: `pnpm --filter @survival/web build` warns "Some chunks are larger than 600 kB": `index-*.js` is 649.80 kB (198.36 kB gzip). The 3D dice are already a separate chunk (530 kB).
- evidence: build output at bee25b5; every route is imported eagerly in `apps/web/src/App.tsx:25-43`.
- suggested fix: Lazy-load the design-tool routes (/config, /decisions, /debug, /tiles) with `React.lazy`, so a player's first load carries / and /play only.
- source: discovery
- issue: #125
- fixed: (this commit); the main script is 277 kB, every page but home is its own chunk

### [x] [MED] / — a stranger cannot learn what they start with or how a round turns over
- pass: 19 (commit ce4724a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The home page uses Skills, guard, action die, materials and "the top halves of your cards" without saying what a player starts with (deck, hand size, starting Skills, dice), what the bottom halves do, that each round is Prepare then Combat, or how 1 to 4 players take turns on one screen.
- evidence: / "play the top halves of your cards to move, gather materials, and build Barricades and Towers"; "Put your dice on your Skills one at a time."; "Your guard takes the damage first, then your health." (`apps/web/src/home/HomePage.tsx:36-65`).
- suggested fix: Before "How a run goes", add a short "What you have" list from ruleText (starting deck and hand size, starting Skills, action dice, guard and health, what each card half does) and one line on round order and player turns.
- source: web-fetch
- issue: #124
- fixed: (this commit)

### [x] [MED] /decisions — the Checks list still shows developer to-do notes
- pass: 19 (commit ce4724a)
- viewport: n/a (web-fetch)
- category: voice
- observation: The earlier fix dropped only the `.env` and token rows. Checks still name a slash command, a test file, phase numbers, a repo README and an internal design doc, none of which a visitor can act on. One check still calls the 9 tiles "proposed" with a "best before phase 7" deadline, though /tiles says the Play page builds its map from them.
- evidence: `docs/DECISIONS.md:141` "`touch.spec.ts` covers this with emulated touch only. File anything odd with `/jot`."; `:144` "Review the 9 proposed tiles ... Best before phase 7"; `:146` "`spec/README.md` says the canonical spec is the Claude design doc"; `:149` "Interim balance after phase 20".
- suggested fix: Show only checks a designer or playtester can do from the site, in player words; close the tiles and source-sync checks in AUDIT, and drop phase numbers, file names and slash commands from the rest.
- source: web-fetch
- issue: #123
- fixed: (this commit)

### [x] [LOW] /tiles — the legend says only which terrains are impassable, not what the others do
- pass: 12 (commit c34753b)
- viewport: desktop
- category: comprehension
- observation: The legend lists Plains, Forest, Hills, Wasteland, Lake (Impassable), Mountain (Impassable). Nothing on /tiles or / says whether Forest, Hills or Wasteland change movement.
- evidence: /tiles legend; / "How a run goes" does not mention terrain.
- suggested fix: Add each terrain's effect after its name in the legend ("no effect" or its move cost), taken from config.
- source: browser
- issue: #122
- fixed: (this commit)
- note: Terrain only matters for entering a hex (rule 3.4); the legend now says "no effect on moves" or "impassable" from the content's IMPASSABLE list

### [x] [LOW] /play — the run summary lists "Buy 3 base upgrades", which default rules cannot reach
- pass: 18 (commit 8f7cdbb)
- viewport: desktop
- category: comprehension
- observation: With only Build I cards, only Shop I and Training I can be bought, so the milestone is out of reach (open question 78). Nothing before the summary says milestones exist, so a stranger first meets them as goals they could not have met. Separate from the pending "reveal 10 tiles" row.
- evidence: `apps/web/src/play/RunSummary.tsx:14,38`; `config.default.json` `upgradesBought: 3`; OPEN-QUESTIONS.md row 78 "(phase 41 bot batch: 0 of 200 runs)".
- suggested fix: Mark milestones the current config cannot reach in the run summary and on /config, and name milestones in one start-panel line.
- source: web-fetch
- issue: #121
- fixed: 5658bb3
- note: run summary and /config mark the milestone; the start-panel milestone line is left for a later tick

### [x] [LOW] /config — help texts name the baseline three ways and carry roadmap wording
- pass: 13 (commit 23315d6)
- viewport: n/a
- category: voice
- observation: Help says "(default)", "Off: the current rule", and "the written rule" for baselines; one keeps a section number "(6.9)" next to the rules note. Two engagement help texts say "until each grunt type has its own Special" and "until elites have their own siege rule", which the build-word scan misses; die faces are "hit, miss, or special" in one line and "Hit face" in the next.
- evidence: `packages/content/data/config.meta.json:103,109,141,146,152,170,200`.
- suggested fix: One pattern ("(default)" for the shipped value, "as in the written rules" for the printed rule), drop "(6.9)" and the "until ..." clauses, one casing for face names.
- source: web-fetch
- issue: #120
- fixed: 90858d8

### [x] [LOW] /config and / — the level steps are worded three ways, and no page says how much experience an enemy gives
- pass: 18 (commit 8f7cdbb)
- viewport: desktop
- category: comprehension
- observation: / gives step sizes ("level 3 needs 6 more"); /config "Step increase" still says "than the step before it"; /decisions row 17 gives "3 more than the last step (3, 9, 18, 30)". The Experience fields have no live rule line, and / says "Each defeated enemy gives experience" without the amounts.
- evidence: `packages/content/src/ruleText.ts:71,74`; /config "Each next level needs this much more experience than the step before it. Rules 8.5."; `ruleLineFor` (`ruleText.ts:398-433`) has no experience branch; `packages/content/data/enemies.json` grunt 1, elite 4.
- suggested fix: Return levelText from ruleLineFor for experience fields, reuse that phrase in the /config help, and add the per-enemy amounts to levelText.
- source: web-fetch
- issue: #119
- fixed: 431fb35

### [x] [LOW] / — the "Also" line calls the tiles "proposed" and says rules questions "wait on you"
- pass: 18 (commit 8f7cdbb)
- viewport: desktop
- category: voice
- observation: /tiles says the Play page builds its map from these tiles, so "the proposed tiles" tells a stranger they are not in play. "the rules questions that wait on you" addresses a player as the designer; /decisions says they wait on the designer.
- evidence: `apps/web/src/home/HomePage.tsx:67-68`; /tiles "The game on the Play page builds its map from these 9 tiles"; /decisions "16 rule readings and 14 checks wait on the designer."
- suggested fix: Change the links to "the map tiles" and "the open rules questions".
- source: web-fetch
- issue: #118
- fixed: 4a1c111

### [x] [LOW] /config — "(open question N)" citations are plain text and name a list /decisions does not show
- pass: 17 (commit 2e92a76)
- viewport: desktop
- category: navigation
- observation: Help texts end "(open question N)" with no link, and /decisions never uses the words "open question"; several cited numbers (1, 2, 5, 6, 13, 14, 39) are not on that page, so the citation leads nowhere. /decisions already links its rows to /config fields, but not back.
- evidence: /config "Rules 9.7 (open questions 2, 39).", "Rules 10.1 (open question 5)."; `apps/web/src/config/ConfigPage.tsx:266`; link pattern in `ProposalList.tsx:31`.
- suggested fix: Link each number to `/decisions#<rowId>` when the row is shown there, else drop it; use one name on both pages.
- source: web-fetch
- issue: #117
- fixed: (this commit)

### [x] [LOW] /play — the knockout log names only lost materials, prints "1 materials", and omits the lost currency
- pass: 18 (commit 8f7cdbb)
- viewport: desktop
- category: voice
- observation: / and the start panel say a knocked-out player loses materials and currency; the log line names materials only, without a singular form.
- evidence: `apps/web/src/play/describeEvent.ts:204` "`loses ${event.materialsLost} materials`"; the engine event carries `currencyLost`; config `loseMaterials` and `loseCurrency` both true.
- suggested fix: Name both losses with correct plurals ("loses 1 material and 3 currency").
- source: web-fetch
- issue: #116
- fixed: (this commit)

### [x] [LOW] / — the "written rules" link leaves the site with no sign
- pass: discovery 1 (2026-10-10, bee25b5)
- viewport: 1280x800
- category: navigation
- observation: The home page's "written rules" link opens a GitHub markdown file with nothing to say it leaves the site.
- evidence: `apps/web/src/home/HomePage.tsx` (link pinned by `HomePage.test.tsx:26-28`); reader pass (discovery 1).
- suggested fix: Add "(on GitHub)" to the link text or an external-link mark with an accessible name.
- source: discovery
- issue: #115
- fixed: (this commit)

### [x] [MED] /play — the start panel shows rule text from the default config, not the saved one
- pass: 18 (commit 8f7cdbb)
- viewport: desktop
- category: comprehension
- observation: The New run panel builds its knockout and Combat lines from the default config and hard-codes 1 to 4 players. A visitor who saved other knockout or player settings on /config sees the default text above "Start run".
- evidence: `apps/web/src/play/StartPanel.tsx:25-26` COMBAT_HINT reads `defaultContent.config`; `:69` `knockoutText(defaultContent.config)`; `:81` `[1, 2, 3, 4].map(...)`; the `config` prop is used only for the changes list.
- suggested fix: Pass the `config` prop to combatText, siegeText and knockoutText, and build the Players options from the config's player range.
- source: web-fetch
- issue: #114
- fixed: (this commit)

### [x] [MED] / — the Combat step says "Play an Engage card"; Engage is an option on Move and Gather, not a card
- pass: 18 (commit 8f7cdbb)
- viewport: desktop
- category: comprehension
- observation: A new player holding Move, Gather, Build and Rest looks for a card called Engage that does not exist. Engage is a Combat option on Move and Gather only; Build and Rest have none. The /play banner already treats it as an option ("Play each card: Engage (...), another option, or discard it").
- evidence: / "Play an Engage card to roll your dice from where you stand"; `packages/content/src/ruleText.ts:154`; `packages/content/data/cards.json` engage options on starter Move and Gather only.
- suggested fix: Word it as an option: "Play a card's Engage option (on Move and Gather) to roll your dice from where you stand".
- source: web-fetch
- issue: #113
- fixed: (this commit)

### [x] [LOW] /play — Roll again stays on when every die is kept
- pass: blind-round-4 (phase 24)
- viewport: 1280x800 and 375x812
- category: comprehension
- observation: After keeping the only die, "Roll again (2 left)" is still enabled though nothing would roll.
- evidence: blind round 4 (2026-10-09), the Roll step
- suggested fix: Disable or hide Roll again when no die is unkept (the engine offers the roll; the UI can say it rolls nothing).
- source: blind-round-4
- issue: #112
- fixed: (this commit)

### [x] [LOW] /tiles — terrain names are lower case in the legend and capitalised in the hex lists
- pass: 17 (commit 2e92a76)
- viewport: desktop
- category: voice
- observation: The terrain legend prints raw ids ("plains", "lake (impassable)") next to a site legend and hex lists in capitals ("Plains, Gathering node"); tile SVG labels say "countryside tile" under a "Countryside tiles" heading.
- evidence: `apps/web/src/tiles/TileSheet.tsx:49` renders `{t}` raw; `TileView.tsx:62` aria-label `${tile.name}, ${tile.kind} tile`.
- suggested fix: Render legend terrains through the capitalising helper hexLabel() uses, and capitalise the kind in the SVG label.
- source: web-fetch
- issue: #111
- fixed: (this commit)

### [x] [LOW] /config — the draft help says "each round that this number divides"
- pass: 17 (commit 2e92a76)
- viewport: desktop
- category: voice
- observation: The "Draft every N rounds" help is a divisibility statement, not STE-plain; / says the same thing as "every 2nd round".
- evidence: `packages/content/data/config.meta.json:271` "a draft happens in each round that this number divides."
- suggested fix: "With the Training Ground open, a draft happens every N rounds (2: rounds 2, 4, 6)."
- source: web-fetch
- issue: #110
- fixed: (this commit)

### [x] [LOW] /decisions — row 17 says "steps of 3", recommends turning on the default, and prints `eliteBonus: 5`
- pass: 17 (commit 2e92a76)
- viewport: desktop
- category: comprehension
- observation: The thresholds 3, 9, 18, 30 grow by 3 each level; the step is not 3. The phase 22 note "(recommend: turn on)" reads as advice for a setting that is already the default. The row prints a raw config key where /config says "Extra experience for an elite".
- evidence: /decisions "The engine plays Spec v2 8.5: steps of 3 (level 2 at 3, 3 at 9, 4 at 18, 5 at 30)."; "steps of 3 give 1 more level by round 9 (recommend: turn on)"; "(`eliteBonus: 5`)".
- suggested fix: Say "each step grows by 3 (3, 9, 18, 30)", mark the phase 22 advice "now the default", and write "5 extra experience for an elite".
- source: web-fetch
- issue: #109
- fixed: (this commit)

### [x] [LOW] /config — the rules note prints "Rules engagements." and "Rules core loop (open question 55)."
- pass: 13 (commit 23315d6)
- viewport: n/a
- category: comprehension
- observation: `ruleCitation` maps design-document tags to player words, so fields with no written-rules section end with a citation that is not a section anyone can look up.
- evidence: `apps/web/src/config/ConfigPage.tsx:248`; tags "Combat v3", "Combat v3 (siege)", "Core loop v2 (open question 55)" in `config.meta.json`; mapping at `packages/content/src/ruleText.ts:151-154`.
- suggested fix: For a field with no written-rules section, print "Not in the written rules (open question N)" or nothing.
- source: web-fetch
- issue: #108
- fixed: (this commit)

### [x] [LOW] /decisions — decided row 7 still states the v1 siege reading before the Spec v2 one
- pass: 17 (commit 2e92a76)
- viewport: desktop
- category: comprehension
- observation: Row 7 still says "Until the spec carries that text the engine uses the v1 reading: grunt 2 fixed, elite 6 dice" right before the Spec v2 sentence (grunt 1, elite 3). The Done fix for rows 7, 55, 65, 69, 72 missed this sentence.
- evidence: `OPEN-QUESTIONS.md:22`; /decisions "Decided recently" row 7.
- suggested fix: Drop the "Designer intends ... elite 6 dice." sentences so the row gives only the Spec v2 reading.
- source: web-fetch
- issue: #107
- fixed: (this commit)

### [x] [LOW] / — the Training line omits the Build card and when the draft happens
- pass: 16 (commit 0b2ae6a)
- viewport: desktop
- category: comprehension
- observation: The Shop line says where to buy and that it needs a Build card; the Training line in the same list says neither, and "every 2nd round" does not say which rounds.
- evidence: `packages/content/src/ruleText.ts:94` vs `:111-116`; / "Training I (3 materials) opens the Training Ground: every 2nd round, each player looks at 2 Skills and keeps 1 for free."
- suggested fix: Build `trainingText` like `shopText` ("Buy Training I on the base (a Build card and 3 materials) to open the Training Ground") and name the draft rounds ("rounds 2, 4, 6 ...").
- source: web-fetch
- issue: #106
- fixed: (this commit)

### [x] [LOW] / — the Levels line says "3 more than the step before" with no step defined
- pass: 16 (commit 0b2ae6a)
- viewport: desktop
- category: comprehension
- observation: A reader cannot work out what level 3 needs from "each next level needs 3 more than the step before"; /decisions row 17 words the same rule differently ("than the last step").
- evidence: `packages/content/src/ruleText.ts:71`; / "Level 2 needs 3 experience, and each next level needs 3 more than the step before."
- suggested fix: Give the first three thresholds from config ("Level 2 needs 3 experience, level 3 needs 6 more, level 4 needs 9 more.").
- source: web-fetch
- issue: #105
- fixed: (this commit)

### [x] [MED] /decisions — rule reading 4 gives three tile counts and calls itself "Superseded" while still pending
- pass: 17 (commit 2e92a76)
- viewport: desktop
- category: comprehension
- observation: Row 4's question says 8 non-base tiles, its reading offers "Reveal 7 (the whole tile deck)", then "Superseded: Reveal 7 is under review", and the Setting line says the game uses 10. /tiles lists 9 tiles (8 non-base), so 7 is not the whole deck. A visitor cannot tell the current reading. Same root as the Pending row "/play — the reveal 10 tiles milestone may be unreachable"; this row is the public copy.
- evidence: `OPEN-QUESTIONS.md:19`; /decisions "Reveal 7 (the whole tile deck)", "Setting: Tiles revealed: 10 (This row names 7; the game uses 10.)"; /tiles "builds its map from these 9 tiles".
- suggested fix: Rewrite row 4's reading cell to one count from the content ("8 tiles can be revealed; the milestone asks for 10. Proposal: reveal 8, every tile.") and drop the "Superseded" sentence; leave the config value to the open question.
- source: web-fetch
- issue: #104
- fixed: (this commit)

### [x] [LOW] /config — the save message names a URL path, not the page
- pass: 9 (commit e859de5)
- viewport: n/a (web-fetch)
- category: voice
- observation: After a save the page says "/play" where a visitor sees the nav label "Play".
- evidence: `apps/web/src/config/ConfigPage.tsx:615` "Saved. New runs on /play use this config."
- suggested fix: Change to "Saved. New runs on the Play page use this config."
- source: web-fetch
- issue: #103
- fixed: (this commit)

### [x] [LOW] / — the Combat step says "Play Engage" and "each enemy record gives its dice"
- pass: 16 (commit 0b2ae6a)
- viewport: desktop
- category: voice
- observation: "Enemy record" is a data word a player never sees, and "Play Engage" does not say Engage is a card.
- evidence: `packages/content/src/ruleText.ts:143`: "Play Engage to roll your dice from where you stand, plus the enemy dice of each enemy next to you (each enemy record gives its dice)."
- suggested fix: "Play an Engage card to roll your dice plus the enemy dice of each enemy next to you (a grunt rolls N, an elite M)", with N and M read from the enemy content.
- source: web-fetch
- issue: #102
- fixed: (this commit). `combatText` now takes the enemy content and reads "Play an Engage card to roll your dice from where you stand, plus the enemy dice of each enemy next to you (a grunt rolls 1, an elite 2)", the counts read from each enemy's dice; ruleText tests pin both.

### [x] [LOW] / — the home page does not link the Decisions page
- pass: 8 (commit c9bd27d)
- viewport: n/a (web-fetch)
- category: navigation
- observation: The "Also:" line links the tiles, the config, and credits, but not Decisions, the page that lists what waits on the designer.
- evidence: `apps/web/src/home/HomePage.tsx:37-38`.
- suggested fix: Add "the rules questions that wait on you" linked to /decisions to the "Also:" line.
- source: web-fetch
- issue: #101
- fixed: (this commit). The "Also:" line now links "the rules questions that wait on you" to /decisions between the rules config and credits; a HomePage test pins the link.

### [x] [LOW] /play — the phase bar arrow is read aloud and the enemy cap is unexplained
- pass: 14 (commit f95875e)
- viewport: desktop
- category: a11y
- observation: The current phase starts with a text "▶ " that screen readers read, although `aria-current="step"` already marks it. The counter "Enemies 3/20" does not say that 20 is the miniature limit.
- evidence: `apps/web/src/play/PhaseBar.tsx:33,40-41`.
- suggested fix: Wrap the arrow in `<span aria-hidden="true">`; label the counter "Enemies 3 of 20 (limit)" or add a title/visually-hidden "miniature limit".
- source: web-fetch
- issue: #100
- fixed: (this commit). The arrow on the current phase sits in an `aria-hidden` span, so screen readers hear only the phase name and its `aria-current` step. The counter reads "Enemies 3 of 20 (map limit)" with the miniature-limit rule from `ruleText` as its title; a PhaseBar test pins both.

### [x] [LOW] /tiles — "Proposed layouts for review" does not say if /play uses them
- pass: 14 (commit f95875e)
- viewport: desktop
- category: comprehension
- observation: The intro says the layouts are proposed "for review" but not by whom, or whether the game plays these tiles now. It also writes "countryside tiles" and "core tiles" in lowercase next to "Base tile", while the headings capitalise all three.
- evidence: `apps/web/src/tiles/TileSheet.tsx:31`.
- suggested fix: One sentence: "The game on the Play page uses these tiles." (or what is true); match the capitals of the headings.
- source: web-fetch
- issue: #99
- fixed: (this commit). The intro and the page description now say the game on the Play page builds its map from these tiles, counts them per kind from the content with the headings' capitals ("1 Base tile, 3 Countryside tiles, and 5 Core tiles"), and says the Base tile starts in the center and the Countryside tiles are drawn before the Core tiles; a TileSheet test pins the sentence.

### [x] [LOW] /play — the start panel Combat hint repeats its label
- pass: 14 (commit f95875e)
- viewport: desktop
- category: voice
- observation: The hint is prefixed "Combat:" and the text itself starts with "Engagements:" or "The Combat in the written rules", so it reads "Combat: Engagements: ..." and "Combat: The Combat in the written rules."
- evidence: `apps/web/src/play/StartPanel.tsx:23-25,115`.
- suggested fix: Drop the "Combat:" prefix at line 115, or drop the label from each hint so the text starts with the rule.
- source: web-fetch
- issue: #98
- fixed: (this commit). The hint under the Combat select drops its "Combat:" prefix, so it starts with the rule ("Engagements: ..." or "The older Combat, kept for playtests. ..."); the StartPanel test pins both starts.

### [x] [MED] /decisions — each "Setting:" line shows raw config keys and code values
- pass: 14 (commit f95875e)
- viewport: desktop
- category: voice
- observation: Each reading's setting line prints the dotted config path and the raw value in code type; long values become "a list or table" and a mismatch reads "(the row says X: differs)". A visitor cannot read the current rule in plain words.
- evidence: `apps/web/src/decisions/DecisionsPage.tsx:41-43` ("= a list or table", "(the row says {s.named}: differs)").
- suggested fix: Lead with the field's plain label and a plain value from `config.meta.json` (e.g. "Enemies per hex: 1"); keep the path only as the /config link target; reword the mismatch note ("This row names X; the game uses Y.").
- source: web-fetch
- issue: #97
- fixed: (this commit). Each setting reads "<label>: <value>": the /config label is the link (the path stays only as the link target), and the value is in plain words from `config.meta.json` via a new `settingValueText` (select phrases without the "(default)" note, the empty placeholder, on/off, numbers, "a list on the Config page"). A mismatch reads "(This row names X; the game uses Y.)".

### [x] [MED] / and /config — the enemy target rule is stated two ways
- pass: 13 (commit 23315d6)
- viewport: n/a
- category: voice
- observation: / says "enemies go for the nearest structure first" and stops; /config says they turn to a player who is at least 2 hexes nearer, with a tie order. A visitor reading / learns enemies ignore players.
- evidence: `packages/content/src/ruleText.ts:57` (spawnText) vs `packages/content/src/ruleText.ts:134-138` (targetOrderText).
- suggested fix: Drop the targeting clause from `spawnText` and show `targetOrderText` (or a short form built from the same config) on /.
- source: web-fetch
- issue: #96
- fixed: (this commit). `spawnText` ends at when spawn nodes add enemies; a new `targetText` (the head of `targetOrderText`, from `rulings.playerPullDistance`) follows it on / and in the PROTOCOL teach list, so / names the 2-hex player pull that /config gives. A test pins the short form as the start of the full order line.

### [x] [MED] /decisions — decided rows 7, 55, 65, 69 and 72 still give pre-Spec-v2 readings that contradict /
- pass: 16 (commit 0b2ae6a)
- viewport: desktop
- category: comprehension
- observation: The home page states the shipped rules; the decided rows on /decisions still carry their old text, so a visitor gets two answers. Row 7 says the engine uses "grunt 2 fixed, elite 6 dice" for structure damage; / says a grunt deals 1 and an elite 3. Row 55 says a knocked-out player loses "the materials they carried"; / (and config `knockout.loseCurrency: true`) says materials and currency. Row 72 calls engagements a "Playtest build" with open points; / calls them the Combat in the written rules. Rows 65 and 69 sit under "Decided recently" but still read "Proposed: ... option, default off".
- evidence: `docs/DECISIONS.md:115`, `:119`, `:122`, `:123`, `:126` (generated from `OPEN-QUESTIONS.md` rows 7, 55, 65, 69, 72); `packages/content/src/ruleText.ts` siege and knockout text on /.
- suggested fix: Show a "Spec v2:" line on each decided row superseded by a ruling (siege from each enemy record; materials and currency lost; engagements are the written Combat; rows 65/69 options removed), and regenerate `docs/DECISIONS.md`. Same family as the rows 74/75 finding below; one fix can close both.
- source: web-fetch
- issue: #95
- fixed: (this commit). A Reading cell in `OPEN-QUESTIONS.md` may end with a `**Spec v2:**` note; `splitReading` splits it off, and /decisions and `docs/DECISIONS.md` show it on its own "Now in the written rules:" line (player words; the scan bans "Spec v2" in components). Rows 7 (siege from each enemy record), 55 (materials and currency), 65, 69, 74, 75 (options removed) and 72 (engagements are the written Combat) carry a note; row 75 drops "Once per exchange stays an option". The "Decided recently" intro says a reading plays now unless its Spec v2 line says what replaced it. A test fails when a decided row whose setting Spec v2 removed has no note.

### [x] [LOW] /decisions — decided rows 74 and 75 describe options phase 41 removed
- pass: 15 (commit 255362f)
- viewport: desktop
- category: comprehension
- observation: Row 75 says "Once per exchange stays an option" and row 74 discusses the exchange-only enemy options; phase 41 dropped both, and the config has no such keys.
- evidence: `docs/DECISIONS.md:125`, `:127`; `packages/content/data/config.default.json` (no Skill-fire limit key).
- suggested fix: Add "Option removed in Spec v2" to rows 74 and 75 and delete "stays an option".
- source: web-fetch
- issue: #95
- fixed: (this commit), with the pass 16 MED above: rows 74 and 75 carry a Spec v2 note that the options are removed.

### [x] [MED] /decisions — the public page lists repo housekeeping
- pass: discovery 1 (2026-10-10, bee25b5)
- viewport: 1280x800
- category: content
- observation: The checks list shows operations notes to every visitor: "Replace GH_TOKEN and add GH_REPO to the main checkout's .env", "GitHub rejects the current token (401 Bad credentials)", and the `.env` keys DEPLOY_PROVIDER, CF_PAGES_PROJECT, NOTIFY_NTFY_TOPIC. No secret values appear.
- evidence: `packages/content/src/decisions.ts:194` reads every `- [needs-user-call]` line of `plan/AUDIT.md`, including the operations rows at `plan/AUDIT.md:1191,1195`.
- suggested fix: Skip needs-user-call rows that name `.env`, a token, or a local checkout (or tag them `ops` in AUDIT and filter the tag); regenerate `docs/DECISIONS.md`.
- source: discovery
- issue: #94
- fixed: (this commit). `parseUserCalls` skips a needs-user-call line that names `.env`, a token, or the local checkout, so /decisions and `docs/DECISIONS.md` drop the two operations rows (16 checks become 14). The rows stay in `plan/AUDIT.md` for the operator.

### [x] [MED] / — the home page never says how the base takes damage under engagements
- pass: 13 (commit 23315d6)
- viewport: n/a
- category: comprehension
- observation: / says the run ends when the base falls, but the Combat step does not mention siege. "Enemies hit structures at the end of Combat" appears only on the /play start panel and in /config help, typed by hand, with no damage numbers (grunt 1, elite 3 in config).
- evidence: `apps/web/src/play/StartPanel.tsx:24`, `packages/content/data/config.meta.json:129`; siege damage in `packages/content/data/config.default.json`; nothing in `combatText(config, 'engage')`.
- suggested fix: Add a `siegeText(config)` to `ruleText` ("At the end of Combat, each grunt next to a Barricade, Tower, or the base deals 1 damage to it; each elite deals 3") and use it on /, the start panel and /config.
- source: web-fetch
- issue: #93
- fixed: (this commit). One `siegeText(content)` in `ruleText`, built from each enemy record's siege damage (the numbers live in `enemies.json`, not the config): "When Combat ends, each enemy next to a Barricade, a Tower, or the base hits one of them (a Barricade first, then a Tower, then the base), even when it is next to a player too: a grunt deals 1 damage, an elite 3." / reads it at the end of the Combat step ("Either way, ..."), the start panel's Combat hint reads it under both models (replacing the hand-typed line), and /config's Combat model rule line appends it.

### [x] [MED] /play, / and /config — four different accounts of when the enemy dice hit in an engagement
- pass: 13 (commit 23315d6)
- viewport: n/a
- category: voice
- observation: The /play banner says the enemy dice hit after you choose End engagement; the engagement modal says they hit "when no dice are left"; / says "the enemy dice hit last, after your guard" (reads as if guard acts first); /config says "guard first" and "at the end of the engagement, all at once". The same rule is said four ways.
- evidence: `apps/web/src/play/nextStep.ts:23`, `apps/web/src/play/engageView.ts:48`, `packages/content/src/ruleText.ts:90`, `packages/content/data/config.meta.json:146,176`.
- suggested fix: One `ruleText` phrase ("When you end the engagement, every enemy die hits at once; your guard takes the damage first") read by the banner, the modal, / and /config.
- source: web-fetch
- issue: #92
- fixed: (this commit). One `enemyHitText(config)` in `ruleText`: "When you choose End engagement or no dice are left, every enemy die hits you at once, even the dice of an enemy you defeated. Your guard takes the damage first, then your health." `combatText` (/, the start panel, the playtest kit), the modal's assign line (and so the banner), and /config help for Hit damage and Defeated enemies' dice all read it; the "cancelled" experiment changes the phrase with it.

### [x] [MED] /play — during an engagement the banner says click the map; the modal says choose in the modal
- pass: 13 (commit 23315d6)
- viewport: n/a
- category: comprehension
- observation: When a Skill fires, the phase banner says "click a highlighted enemy on the map to hit", while the modal in front says "Choose the enemy it hits." The modal has no map; targets are picked in it. The banner's engagement lines are still hand-written.
- evidence: `apps/web/src/play/nextStep.ts:20-25,54` vs `apps/web/src/play/engageView.ts:35,55`.
- suggested fix: During an engagement, have the banner read `engageInstruction` (or a short form of it) instead of the `ENGAGE` table, and drop the table.
- source: web-fetch
- issue: #91
- fixed: (this commit). The banner reads `engageInstruction`, the modal's own line, at every engagement step; the `ENGAGE` table is gone. The modal's assign line now names End engagement, as the old banner did.

### [x] [MED] / — "Level up, buy cards in the Shop, and draft Skills" gives no when or how
- pass: 14 (commit f95875e)
- viewport: desktop
- category: comprehension
- observation: The home page closes with three ways to grow in one sentence. It does not say when the Shop opens, what you pay with, or what earns a level and a Skill draft. The Shop is named nowhere else on the page.
- evidence: `apps/web/src/home/HomePage.tsx:44` "Level up, buy cards in the Shop, and draft Skills to last longer."
- suggested fix: One short `ruleText` line each for the Shop (when, currency) and levels (experience earns a level; a level gives a Skill draft), with numbers from config.
- source: web-fetch
- issue: #90
- fixed: (this commit). Spec v2 8.4 gives a new die per level, not a Skill draft; the draft comes from the Training Ground (10.8), so / now has one line each for levels, the Shop and Skills.

### [x] [MED] /decisions — says the Combat model changes only on the Config page; /play can also pick it per run
- pass: 14 (commit f95875e)
- viewport: desktop
- category: comprehension
- observation: The intro says a reading marked for the other Combat model "changes nothing until the Combat model is switched on the Config page", but the /play start panel has its own Combat select for one run.
- evidence: `packages/content/src/decisions.ts:218`; `apps/web/src/play/StartPanel.tsx` Combat select.
- suggested fix: "...changes nothing unless you choose Exchanges on the Play start panel (one run) or on the Config page (every new run)."
- source: web-fetch
- issue: #89
- fixed: (this commit)

### [x] [MED] /decisions — row 17 still says the engine uses steps of 5
- pass: 15 (commit 255362f)
- viewport: desktop
- category: comprehension
- observation: The reading says "Current engine: steps grow by 5 (level 2 at 5, 3 at 15, 4 at 30, 5 at 50)", while its own Setting line shows `firstStep = 3; stepIncrease = 3`, which Spec v2 8.5 makes the default. The heading quotes the Spec v1 rule text.
- evidence: `docs/DECISIONS.md:33-37` (generated from `OPEN-QUESTIONS.md` row 17); `packages/content/data/config.default.json:58-59`; Spec v2 8.5.
- suggested fix: Quote Spec v2 8.5 in the heading and say the engine plays steps of 3; keep only what is still open (whether the step stays a playtest option).
- source: web-fetch
- issue: #88
- fixed: (this commit)

### [x] [MED] /decisions — decided row 60 gives the old Gather amounts
- pass: 15 (commit 255362f)
- viewport: desktop
- category: comprehension
- observation: Row 60 says "Forage 1, Excavate 3, Quarry 5 (starter Gather 2)" and "Forage now gathers less than the starter card". The cards the engine plays, and Spec v2 Table 8, use Haul 3, Forage 2, Excavate 4, Quarry 6. A tester reading the row expects the wrong amounts.
- evidence: `docs/DECISIONS.md:121`; `packages/content/data/cards.json` Gather values for Haul, Forage, Excavate, Quarry; Spec v2 Table 8.
- suggested fix: Mark row 60 as replaced by Spec v2 and state the current amounts.
- source: web-fetch
- issue: #88
- fixed: (this commit)

### [x] [MED] /config — "Rolls per exchange" names the old Combat and the wrong step
- pass: 15 (commit 255362f)
- viewport: desktop
- category: voice
- observation: The roll limit is labelled "Rolls per exchange" with help "in one combat exchange" and cites "7.8 step 4". Engagements are the default and the only Combat in Spec v2; the 3-roll limit is 7.8 step 3.
- evidence: `packages/content/data/config.meta.json:83-85`; `spec/01-spec-v2-rules.md:164` (7.8 step 3 "The maximum is 3 rolls.").
- suggested fix: Label "Rolls per engagement", help "The most times a player rolls dice in one engagement.", rule "7.8 step 3".
- source: web-fetch
- issue: #87
- addressed: iterate (this commit); the /config field now reads "Rolls per engagement", help "The most times a player rolls dice in one engagement.", rule 7.8 step 3; a configMeta test pins the label and rule.

### [x] [MED] /config — two help texts call the Spec v1 option "the written rule"
- pass: 15 (commit 255362f)
- viewport: desktop
- category: comprehension
- observation: "Move cost next to an enemy" says "2: the written rule (6.9)", and "Skills you do not keep" labels Supply "(written rules)". Spec v2 6.9 sets no surcharge (cost 1) and 11.7 sends unkept Skills to the draft pool, so the defaults are now the written rules and the alternatives are the old ones.
- evidence: `packages/content/data/config.meta.json:103` and `:279-282`; `spec/01-spec-v2-rules.md` 6.9, 11.7.
- suggested fix: "1 (default): the written rule (6.9). 2: the older rule, for playtests." and "Your pool (default, written rules)" / "Back to the supply (older rule)".
- source: web-fetch
- issue: #86
- addressed: iterate (7dfe010); "Move cost next to an enemy" now reads "1 (default): no extra cost, as in the written rules. 2: the older rule, kept for playtests."; "Skills you do not keep" options read "Your pool (default, written rules)" and "Back to the supply (older rule)", and its help calls Supply the older rule; configMetaText tests pin both.

### [x] [HIGH] / and /play — Exchanges is called "the Combat in the written rules"; Spec v2 deletes it
- pass: 15 (commit 255362f)
- viewport: desktop
- category: comprehension
- observation: The home page says "Or choose Exchanges, the Combat in the written rules, on the start panel" and links the rules; the /play start-panel hint for Exchanges begins "The Combat in the written rules." Spec v2 (6.10) deletes the skirmish and makes Engage the only way to attack, so the linked rules now describe engagements only. The text sends players to the wrong mode as the rules mode.
- evidence: `apps/web/src/home/HomePage.tsx:38-39`; `apps/web/src/play/StartPanel.tsx:25`; `spec/01-spec-v2-rules.md` 6.10 "Deleted in Spec v2: the skirmish."
- suggested fix: Call Exchanges the older Combat kept for playtests (as the /config help does), and drop the "written rules" link from it; if a rules link stays, put it on the Engagements text.
- source: web-fetch
- issue: #85
- addressed: iterate (f0ad808); / says "This is the Combat in the written rules." after the Engagements text and calls Exchanges "the older Combat kept for playtests"; the /play hint for Exchanges starts "The older Combat, kept for playtests."; HomePage and new StartPanel tests pin both.

### [x] [HIGH] / and /config — Exchanges text says every adjacent enemy attacks; the default is only enemies that target you
- pass: 12 (commit c34753b)
- viewport: desktop
- category: comprehension
- observation: The home page and /config describe Exchanges as "then every enemy next to you attacks". The default `combat.adjacentAttack` is `"target-only"`, and /decisions row 56 says an enemy attacks only its target. A player who picks Exchanges gets other behaviour than the text promises.
- evidence: `packages/content/src/ruleText.ts:81` returns the sentence as a fixed string and does not read `combat.adjacentAttack` (`config.default.json:116`); /config "Which adjacent enemies attack" default "Only enemies that target the player".
- suggested fix: Build the sentence in `ruleText` from `combat.adjacentAttack` ("then each enemy next to you that targets you attacks" for `target-only`), with a test per option.
- source: browser
- addressed: phase 33 (rule text II); `combatText` reads `combat.adjacentAttack`: "then each enemy next to you that targets you attacks" by default, and /config shows it as the live line under Which adjacent enemies attack.

### [x] [MED] /config — the Combat model help says each enemy rolls one die back; elites roll 2
- pass: 12 (commit c34753b)
- viewport: desktop
- category: comprehension
- observation: The Engagements help says "each enemy next to you rolls a die back". The same page (elite enemy dice) and the home page say an elite rolls 2 dice.
- evidence: `packages/content/data/config.meta.json:129` (hand-written help, not from `ruleText`).
- suggested fix: Take the dice counts from config through `ruleText`: "each grunt next to you rolls 1 die back, each elite rolls 2".
- source: browser
- addressed: phase 33; the Combat model help no longer counts enemy dice, and its live line reads "1 enemy die for each grunt and 2 dice for each elite" from config.

### [x] [MED] /config — the enemy target order lists Player first, while the rest of the site says enemies go for the nearest structure
- pass: 12 (commit c34753b)
- viewport: desktop
- category: comprehension
- observation: "Enemy target order: 1. Player, 2. Tower, 3. Barricade, 4. Base" reads as a contradiction of "enemies go for the nearest structure first" on /. The rule that reconciles them (Player pull distance) is in a separate field further down.
- evidence: /config "Which equally near target an enemy picks first"; "Player pull distance: Enemies head for the nearest structure; they turn to a player only when the player is at least this many hexes nearer."
- suggested fix: Add to the target-order help: "Only breaks ties between equally near targets; see Player pull distance."
- source: browser
- addressed: phase 33; target-order help reads "Only breaks ties between equally near targets, top to bottom; see Player pull distance", and `targetOrderText` gives both fields one live line.

### [x] [MED] / and /play — "Combat ends when every hand and deck is empty" does not say how a kept hand empties
- pass: 12 (commit c34753b)
- viewport: desktop
- category: comprehension
- observation: The text says unplayed cards stay in hand and that Combat ends only when every hand and deck is empty. A new player cannot tell whether they must play or discard every card. "Every card must be played" is off by default, so discarding is allowed but never named.
- evidence: `packages/content/src/ruleText.ts:96`; `apps/web/src/play/EngagementModal.tsx:486`.
- suggested fix: In `ruleText`: "Play or discard each card. Cards stay in your hand between engagements; Combat ends when every hand and deck is empty." Read the discard part from the ruling.
- source: browser
- addressed: phase 33; `combatEndText` reads `rulings.mandatoryPlays`: "Play or discard each card. Cards you do not play yet stay in your hand between engagements ..." on /, /play (engagement result, step line) and /config.

### [x] [LOW] /config — help texts start with "Row N:", which means nothing to a visitor
- pass: 12 (commit c34753b)
- viewport: desktop
- category: voice
- observation: Eight help texts open with a spreadsheet row number ("Row 65:", "Row 17:", "Row 63:" ...). The page never says what a row is.
- evidence: `packages/content/data/config.meta.json:109,119,200,206,220,230,237,243,248,258`.
- suggested fix: Drop the "Row N:" prefixes, or replace them with a link to the matching /decisions entry ("open question 65").
- source: browser
- addressed: phase 33; no help starts with "Row N:" (the open question stays in the rules note), and a content test fails on row, phase, or design-draft names in /config text.

### [x] [LOW] /config — pick lists show internal ids next to names; presets show only ids
- pass: 6 (commit e9a9406)
- viewport: n/a (web-fetch)
- category: voice
- observation: The Skill and card pick lists show each option as "Name (id)". Deck presets are listed by bare id, e.g. "preset-2".
- evidence: `apps/web/src/config/ConfigPage.tsx:101` ```${name} (${id})` ``; `ConfigPage.tsx:81` `presets.map((p) => [p.id, p.id])`.
- suggested fix: Show only the name in options; label presets "Preset 1", "Preset 2".
- source: web-fetch
- addressed: phase 31 (player names); pick lists show names only, presets read "Preset N: 10 cards, hand of 5".

### [x] [LOW] tooling — pulse prints "last pass NaNd ago" and always 0 audit rows
- pass: discovery 1 (2026-10-10, bee25b5)
- viewport: n/a
- category: tooling
- observation: `node scripts/pulse.mjs` prints "critique 16 pending, last pass NaNd ago" and "audit 0 pending".
- evidence: `scripts/pulse.mjs:105` appends `T00:00:00Z` to the whole header value ("2026-10-10 at commit 8402ba3"); `pulse.mjs:42` counts rows under `## Pending`, which `plan/AUDIT.md` does not have.
- suggested fix: Take only the leading `YYYY-MM-DD` before building the date; count AUDIT's scored findings from its real sections. The larger loop-visibility work is the candidate "Loop telemetry".
- source: discovery
- addressed: phase 26 (loop telemetry); pulse parses the leading date or the header's commit time, and counts AUDIT's latest-pass open rows and needs-user-call rows.

### [x] [LOW] /play — the Skill draft does not say unkept Skills go to the pool
- pass: 11 (commit 8402ba3)
- viewport: desktop
- category: comprehension
- observation: With the new draft pool, Skills not kept come back in later drafts, but the dialog says only "keep 1 Skill" and the "(from your pool)" tag gets no explanation. The rule shows only afterwards, as a log line.
- evidence: `apps/web/src/play/DecisionDialog.tsx:31`, `:59`; `apps/web/src/play/describeEvent.ts:210`
- suggested fix: Add a muted line under the title: "The Skills you do not keep go to your pool. Later drafts offer them again."
- source: web-fetch
- issue: #70
- fixed: (this commit)

### [x] [LOW] /play and /config — copy says "the designer's playtest Combat", "designer 2026-10-09", and "Combat v3"
- pass: 11 (commit 8402ba3)
- viewport: desktop
- category: voice
- observation: The start panel hint calls the default model "The designer's playtest Combat" and never says "Engagements", while the select next to it does. Several /config help lines carry build notes ("default, designer 2026-10-09") and one group is labelled with the internal version "Combat v3 numbers".
- evidence: `apps/web/src/play/StartPanel.tsx:17`; `packages/content/data/config.meta.json:103`, `:127`, `:135`
- suggested fix: Start the hint with "Engagements: play Engage ..."; shorten the help notes to "(default)"; rename the group "Engagement numbers".
- source: web-fetch
- issue: #69
- fixed: (this commit) — the start hint opens "Engagements: play Engage ..."; the /config help notes say "(default)" with no build dates; the group is "Engagement numbers".

### [x] [LOW] /play — the engagement log ends with "The exchange ends."
- pass: 11 (commit 8402ba3)
- viewport: desktop
- category: voice
- observation: The engagement result's full log prints the Exchanges word for the end of an engagement, now the default model.
- evidence: `apps/web/src/play/describeEvent.ts:143-144`, shown in the engagement result log
- suggested fix: Print "The engagement ends." when the exchange was an engagement.
- source: web-fetch
- issue: #68
- fixed: (this commit) — the log reads the engine's rule tag: an engagement ends with "The engagement ends.", an exchange still with "The exchange ends."

### [x] [LOW] /play — the engagement banner names a "Finish engagement" button that does not exist
- pass: 11 (commit 8402ba3)
- viewport: desktop
- category: voice
- observation: In the assign step the next-step banner says "Repeat, or Finish engagement", but the modal button reads "End engagement: enemy dice hit". With "Look at the board" open, the banner names a control the player cannot find.
- evidence: `apps/web/src/play/nextStep.ts:23`; `apps/web/src/play/EngagementModal.tsx:250`
- suggested fix: Use the button's words: "Repeat, or choose End engagement."
- source: web-fetch
- issue: #67
- fixed: (this commit) — the banner says "Repeat, or choose End engagement"; the Skill board button under the modal now reads "End engagement: enemy dice hit", the same words as the modal

### [x] [MED] /play — a Skill needing more dice than the player has gives no hint
- pass: blind-round-4 (phase 24)
- viewport: 1280x800 and 375x812
- category: comprehension
- observation: Spark Burst needs a Wand and a Bow, but the player has 1 action die. Both testers asked whether it could ever fire.
- evidence: blind round 4 (2026-10-09), the Skills with 2 slots at 1 die
- suggested fix: Mark a Skill whose slots outnumber the player's dice ("needs 2 dice").
- source: blind-round-4
- issue: #66
- fixed: (this commit) — a Skill with more slots than the player has dice says "Needs 2 dice, you have 1. A level up or a card that adds a die gives you more." (phones: "needs 2 dice"); in Combat it counts the dice rolled so far

### [x] [MED] /play — the result after a target pick can read as skipped
- pass: blind-round-4 (phase 24)
- viewport: 1280x800 and 375x812
- category: comprehension
- observation: After the last target pick the modal steps aside to the bare board for about a second, then "Engagement over" appears. A tester thought the result screen had been skipped.
- evidence: blind round 4 (2026-10-09), the step-aside before the result
- suggested fix: Say on the board what comes next during the step-aside, or skip the step-aside when the pick ended the engagement.
- source: blind-round-4
- issue: #65
- fixed: (this commit) — while the modal steps aside, the board shows "Engagement over. The result comes next." (or "Back to the engagement in a moment."), and the screen-reader line says it too; e2e checks the caption

### [x] [MED] /decisions — open rows 65, 66 and 69 describe exchanges, with no note that engagements are now the default
- pass: 11 (commit 8402ba3)
- viewport: desktop
- category: comprehension
- observation: The open readings 65, 66 and 69 (and their bot numbers) speak of "every exchange". Engagements are now the default Combat, and the page never says so; the decided row that records it is hidden by the open-only list.
- evidence: `OPEN-QUESTIONS.md:80`, `:81`, `:84`; `apps/web/src/decisions/DecisionsPage.tsx:56`
- suggested fix: Tag those rows "Exchanges only" on the page and add one intro line: "Combat uses engagements by default."
- source: web-fetch
- issue: #64
- fixed: (this commit) — rows 65 and 69 tagged "Exchanges only"; row 66 applies under both models

### [x] [MED] /play — nothing says unplayed cards stay in hand or when Combat ends
- pass: 11 (commit 8402ba3)
- viewport: desktop
- category: comprehension
- observation: Combat now lasts until the hand and deck are empty, and cards not played into an engagement stay in hand. The home Combat step, the start panel hint, the Combat banner, and the engagement result all leave this out, so a player cannot tell why Combat goes on after the first engagement or when it ends.
- evidence: `apps/web/src/home/HomePage.tsx:26`; `apps/web/src/play/StartPanel.tsx:17`; `apps/web/src/play/nextStep.ts:82` "Play each card: Engage ..., another option, or discard it"; the rule appears only in `OPEN-QUESTIONS.md:150`
- suggested fix: Add one line to the start panel hint and the engagement result: "Cards you did not play stay in your hand. Combat ends when your hand and deck are empty."
- source: web-fetch
- issue: #63
- fixed: (this commit) — the start panel hint, the home Combat step, and the engagement result say unplayed cards stay in hand and Combat ends when every hand and deck is empty; e2e checks the result line

### [x] [MED] /play — the engagement result is not announced to screen readers
- pass: 10 (commit 10fd9d1)
- viewport: n/a (web-fetch)
- category: a11y
- observation: When an engagement ends, the live instruction line is replaced by a result headline that is not a live region, and focus moves to "Back to the board". A screen-reader user hears the button but not the result, such as "You were knocked out."
- evidence: `apps/web/src/play/EngagementModal.tsx:236` `aria-live="polite"` is on the instruction only; the headline `<p data-testid="engage-headline">` near line 461 has no live role.
- suggested fix: Give the result headline `role="status"`, or point the dialog's `aria-describedby` at it.
- source: web-fetch
- fixed: phase 24 (this commit) — the result headline has `role="status"`; e2e checks it

### [x] [LOW] /play — the engagement headline says "took no damage" when enemy dice hit the guard
- pass: 10 (commit 10fd9d1)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The result headline says "took no damage" whenever health did not drop. The line below can then say "2 enemy dice hit you: 2 to guard, 0 to health", so the two lines seem to disagree.
- evidence: `apps/web/src/play/engageView.ts:125` `s.toHealth > 0 ? ... : 'took no damage'`; `EngagementModal.tsx:456` the hits line.
- suggested fix: When `toGuard > 0` and `toHealth` is 0, say "your guard stopped <n> damage" in the headline.
- source: web-fetch
- fixed: phase 24 (this commit) — the headline says "your guard stopped N damage" when only the guard was hit; unit test

### [x] [LOW] /play — the engagement instructions run long and repeat themselves
- pass: 10 (commit 10fd9d1)
- viewport: n/a (web-fetch)
- category: voice
- observation: The assign-step instruction joins clauses with a semicolon and a parenthesis, against the short-sentence style. The roll-step instruction says "use them" twice.
- evidence: `apps/web/src/play/engageView.ts:38-40` "Pick dice, then a Skill they fit (a Star fits any slot). A full Skill fires at once...; when no die is left, the enemy dice hit."; `engageView.ts:32` "...or stop rolling and use them. After the last roll, you use them."
- suggested fix: Split into short sentences: "Select dice. Then choose a Skill they fit. A Star fits any slot. A full Skill fires at once. When no dice are left, the enemy dice hit."
- source: web-fetch
- fixed: phase 24 (this commit) — the instructions are short sentences, with a one-line short form on phones

### [x] [LOW] /play — at 375px the engagement hand has no room to scroll and tiny card text
- pass: 10 (commit 10fd9d1)
- viewport: mobile (from CSS, web-fetch)
- category: mobile
- observation: On phones the pinned hand shrinks cards to 70px with option text at 0.62rem (about 10px). The strip is centred with no horizontal scroll, so a hand of 5 fills the screen edge to edge and a larger hand would be cut off.
- evidence: `apps/web/src/play/Play.module.css:1815-1825` `.stripCard { width: 70px }`, `.stripOptions { font-size: 0.62rem }`; `.cardStrip` (line 1575) is fixed with `justify-content: center` and no `overflow-x`.
- suggested fix: Give `.cardStripList` `overflow-x: auto` with `justify-content: safe center`, and raise `.stripOptions` to at least 0.75rem.
- source: web-fetch
- fixed: phase 24 (this commit) — the hand strip scrolls sideways; option text is at least 0.75rem on phones

### [x] [LOW] /play — enemy choice buttons name enemies by engine id ("grunt e3")
- pass: 7 (commit b91436a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: Target, Tower-target, skirmish and resolve buttons name each enemy as "<kind> <id>", e.g. "Tower on Plains, 2 hexes north of the base centre shoots grunt e3 on Forest, 2 health". The Tower button repeats the Tower's full place, which the banner already gives. Two enemies on the same terrain differ only by the id.
- evidence: `apps/web/src/debug/describeAction.ts:17-19` `enemyName` returns `${kind} ${id}`; used at `:71`, `:75`, `:88`, `:131`; banner at `apps/web/src/play/nextStep.ts:47`.
- suggested fix: Name enemies by kind plus place (terrain and direction from the player or Tower, as `stepsAway` does), and leave the Tower out of Tower-target buttons.
- source: web-fetch
- fixed: phase 24 (this commit) — enemies are named by kind and place in the modal, on the map, and on enemy dice; Tower-target buttons say "Shoot grunt, 2 hexes east of the Tower (health 2/3)" without naming the Tower again; /debug keeps ids

### [x] [MED] /play — the pre-selected die is often not the one the player wants
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: observation
- observation: At Use dice the modal pre-selects the first die that fits a Skill, and after each placement it jumps to another fitting die (e.g. a second Wand when Dodge still needs a Shield). Blind testers had to Unselect almost every time.
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; blind playtest round 3; `apps/web/src/play/PlayPage.tsx` `firstFit` auto-pick
- suggested fix: (user, 2026-10-09) no pre-selection: nothing is selected until the player taps dice, then a Skill.
- source: user
- fixed: phase 24 (this commit) — nothing is pre-selected; unit and e2e tests

### [x] [MED] /play — no in-modal note of the damage a target pick dealt
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: observation
- observation: After picking a target the modal moves straight back to Use dice; the damage dealt (and a kill) only shows in the log or on the board. Testers checked the board to see if the hit landed.
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; blind playtest round 3
- suggested fix: (user, 2026-10-09) after a target pick, the modal steps aside, a damage number ("-2") floats off the enemy on the board, and the modal comes back after a short delay.
- source: user
- fixed: phase 24 (this commit) — after a damaging pick the modal steps aside for 1.2s, -N floats off the enemy on the board, a status line reads it out, and the modal comes back; e2e checks it

### [x] [MED] /play — card drag on a real touch phone is untested
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: mobile
- observation: The engagement hand strip uses pointer events with touch-action: none, verified with a mouse at 375px only. Long-press, scroll-versus-drag and accidental taps on a real touch device are unknown.
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; `apps/web/src/play/CardStrip.tsx`; blind testers drove it with mouse events
- suggested fix: (user, 2026-10-09) run a touch-emulated Playwright test (mobile Chrome, touch events) and fix what it finds; then the user tries the deployed site on a real phone.
- source: user
- fixed: phase 24 (this commit) — touch.spec.ts drags with CDP touch events on a mobile-touch (Pixel 7) project: up onto the felt plays a card with no page scroll; sideways scrolls the hand and plays nothing. The designer's real-phone check stays a follow-up

### [x] [LOW] /play — at 375px the dice and Skills are never on screen together
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: mobile
- observation: On a phone the felt (8 dice: 2 rows) and the Skills need scrolling back and forth; the selected die is usually out of view when a Skill is tapped. The instruction line takes 3 lines and stays pinned.
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; blind playtest round 3; screenshots at 375x812
- suggested fix: (user, 2026-10-09) cut the instruction to one short line on phones (the long text stays on desktop) and shrink the Skill tiles so the felt and Skills fit together at 375x812.
- source: user
- fixed: phase 24 (this commit) — compact Skills (2 columns) and a short instruction line; at 375x812 with 6 dice the last die and the Skill grid fit together (e2e)

### [x] [LOW] /play — nothing says hand cards can be dragged, or why they are greyed
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: comprehension
- observation: Cards in the engagement hand strip peek from the bottom edge and look like background on desktop; during Roll they are greyed with no reason (cards cannot be added while rolling).
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; blind playtest round 3
- suggested fix: (user, 2026-10-09) a wordless nudge: the first time cards become playable in a run, the first playable card lifts slightly toward the felt and settles back. Greyed cards stay greyed, no text.
- source: user
- fixed: phase 24 (this commit) — the first playable card of a run nudges toward the felt once, with no words

### [x] [LOW] /play — mini map: orange vs white rings are unexplained and tokens are unnamed
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: comprehension
- observation: On the target map, in-range enemies have an orange ring and the hovered or focused one a white glow; testers could not tell what the two meant until hovering. Tokens carry health but no name, so grunt e5 and e6 look the same.
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; blind playtest round 3; `apps/web/src/play/Play.module.css` .miniMap .target
- suggested fix: (user, 2026-10-09) no legend: the hovered or focused enemy on the mini map shows its name and health beside it (its button already lights up). Orange alone means 'in range'.
- source: user
- fixed: phase 24 (this commit) — the highlighted target gets a name and health label beside its token; orange stays "in range", no legend

### [x] [LOW] /play — elite enemy dice not yet seen by a blind tester
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: observation
- observation: None of the 3 blind runs met an elite as a tester, so the gold elite dice vs white grunt dice and the 2-dice elite roll have not had a fresh-eyes check.
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; blind playtest rounds 1-3
- suggested fix: (user, 2026-10-09) run a blind round once this phase's changes land, with the dev tool able to force an elite engagement; it also covers the new die picking and the board damage number.
- source: user
- fixed: phase 24 (this commit) — blind round 4 played elite engagements on desktop and phone (Force elite engagement); both finished; findings filed as blind-round-4 rows

### [x] [LOW] /play — remove the dev-only engagement tools once the modal is signed off
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: observation
- observation: "Force engagement (dev)", "Force target pick (dev)" and `?dice=N` (dev server only) are still in the code with TODOs. The DiceTray and CardStrip unit tests use `forceEngagement` as a fixture and need their own fixture first.
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; `apps/web/src/play/devEngage.ts`, `PlayPage.tsx` devTools, `DiceTray.test.tsx`, `CardStrip.test.tsx`
- suggested fix: (user, 2026-10-09) keep the dev-only tools (Force engagement, Force target pick, ?dice=N) for testing; they never ship to players. Add a way to force an elite engagement for the elite blind round. Update devEngage.ts's TODO to say they stay.
- source: user

> Pass 4 note: web-fetch engine (cloud, no browser). The reader could not get the client-rendered copy on /decisions or /config from the shell, so the phase 18 and 19 copy was not reviewed. A browser pass should cover it.

> Pass 5 note: web-fetch engine (cloud, no browser). The live pages return only the app shell, so the reader read the shipped copy from source as a stand-in. 2 reader observations were not filed (cap): /decisions status lines use process words and point at a hidden row 62 (MED); the phase bar and live region print raw step ids such as "Exchange: cards" (LOW).

> Pass 8 note: web-fetch engine (cloud, no browser). Every route served only the app shell, so the reader read the shipped copy from source. 2 reader observations were not filed (cap): the /decisions lede counts "rule readings" and "checks" without saying what they are (LOW, partly covered by the status-line row); index.html has no canonical link or Open Graph tags (LOW). The pass 5 observation about raw step ids is no longer true on /play; that form now appears only on /debug.
- fixed: phase 24 (this commit) — the dev tools are kept (comments updated) and Force elite engagement (dev) is added

### [x] [LOW] /play — Heal is offered (and spent) at full health
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: observation
- observation: Rest's "Heal 2" (and Mend) can be played at full health and does nothing ("You healed 0"), with no warning before the card is spent.
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; blind playtest round 3
- suggested fix: (user, 2026-10-09) won't fix: wasting a heal is the player's choice; the engine keeps offering it.
- source: user
- fixed: won't fix (designer 2026-10-09)

### [x] [LOW] /play — a Star placed on a Skill shows as the slot's face
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: comprehension
- observation: Once a Star die is on a Skill the slot shows (and names) the slot face, e.g. "Die 1 (Sword)", so the player wonders where the Star went.
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; blind playtest round 3; `apps/web/src/play/SkillBoard.tsx` slot label uses asFace
- suggested fix: (user, 2026-10-09) won't fix: a Star counts as the slot's face, so it shows that face.
- source: user
- fixed: won't fix (designer 2026-10-09)

### [x] [MED] /config — Start run always starts an engagement run, whatever Combat model is saved
- pass: 10 (commit 10fd9d1)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The new Start run button on the Config bar always opens an engagement run. A visitor who sets the Combat model to exchanges on the same page and presses Start run still gets engagements, and the button does not say so.
- evidence: `apps/web/src/config/ConfigPage.tsx:700` links `/play?seed=...&combat=engage`; `apps/web/src/play/PlayPage.tsx:59` uses the saved `config.combat.model` only when `combat` is not `engage`.
- suggested fix: (user, 2026-10-09) make 'engage' the config default Combat model and drop the `&combat=engage` override, so Start run follows the saved config; update the sim baseline and tests that assume 'exchange'.
- source: web-fetch
- fixed: phase 23 (this commit) — `combat.model` defaults to "engage"; Start run goes to `/play?seed=<n>` and follows the saved config; `/play?combat=exchange` still reaches exchanges; config e2e checks the URL

### [x] [MED] /play — a defeated enemy's die still hits, and nothing says so
- pass: user-jot (commit d95a149)
- viewport: unspecified
- auth_state: anonymous
- category: observation
- observation: In an engagement, killing an enemy does not cancel the die it rolled: the result can read "You defeated 2 enemies" and still "1 enemy die hit you", and the log shows "Grunt e8 is defeated." then "Grunt e8 attacks you for 1." The "Locked" note was removed from the felt, so nothing explains it; the blind tester called it unfair. Decide the rule (keep, or cancel a defeated enemy's dice), then explain or change it.
- evidence: user-spotted at 2026-10-09T11:37:32-04:00; blind playtest round 3 (2026-10-09); `packages/engine/src/combat/engage.ts` finishEngagement hits with every rolled enemy die
- suggested fix: (user, 2026-10-09) keep the rule: every enemy die hits at the end, all at once, so the player must still defend against a defeated enemy's attack. Add a config toggle (default off) that cancels a defeated enemy's dice, for the simulator to compare.
- source: user
- fixed: phase 23 (this commit) — the rule stays (every enemy die hits at the end, all at once); `combat.engage.defeatedDice: "cancelled"` cancels a defeated enemy's dice for the sim (greyed on the felt, a log line, a result line); report in docs/reports/phase-23-defeated-dice.md

### [x] [MED] /play — screen readers hear enemy dice as "hit" or "special" with no damage
- pass: 10 (commit 10fd9d1)
- viewport: n/a (web-fetch)
- category: a11y
- observation: In the engagement modal each enemy die is named by its raw face word. The visible label that gives the damage ("Hit 2", "Special 3") is hidden from assistive technology.
- evidence: `apps/web/src/play/DiceTray.tsx:191` `aria-label={`Enemy die of ${who}: ${d.face}`}`; `DiceTray.tsx:195-196` the `enemyFaceText(...).label` span is `aria-hidden="true"`.
- suggested fix: Build the aria-label from `enemyFaceText(d.face, state.config.combat.engage).label`.
- source: web-fetch
- issue: #62
- fixed: (this commit) — each enemy die's aria-label carries its damage label from config ("Enemy die of grunt e3: Hit 1"), the same text the hidden visible label shows; the DiceTray test checks it

### [x] [LOW] all pages — nav labels "Tiles" and "Debug" do not match the page headings
- pass: 9 (commit e859de5)
- viewport: n/a (web-fetch)
- category: navigation
- observation: The nav says "Tiles" and "Debug", but the pages they open are headed "Tile sheet" and "Engine console".
- evidence: `apps/web/src/App.tsx:17,19` nav labels vs `:32,34` route titles.
- suggested fix: Use one name per page: nav "Tile sheet" and "Engine console", or rename the headings to match the nav.
- source: web-fetch
- issue: #61
- fixed: (this commit) — the nav reads "Tile sheet" and "Engine console", the page headings; e2e checks every nav label is its page heading

### [x] [MED] all pages — rules sections are cited but the rules are never linked
- pass: 9 (commit e859de5)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: Home, /config, /debug and /decisions cite "the written rules" and rule numbers, but no page links to the rules. A visitor cannot look up a cited section.
- evidence: `apps/web/src/home/HomePage.tsx:27` "the Combat in the written rules"; `apps/web/src/config/ConfigPage.tsx:632` "Each field names its rules section."; `apps/web/src/debug/DebugPage.tsx:81` "Numbers in [brackets] are rules sections."; no href to the rules anywhere in `apps/web/src`.
- suggested fix: Link "the written rules" (and the /config and /debug notes) to `spec/01-spec-v1-rules.md` on GitHub, using the repository-link helper in `apps/web/src/decisions/Inline.tsx`.
- source: web-fetch
- issue: #60
- fixed: (this commit) — "written rules" on Home, /config and /debug links to `spec/01-spec-v1-rules.md` on GitHub (`rulesUrl` in `decisions/Inline.tsx`); /decisions already links the files it names

### [x] [LOW] /tiles — the tiles are one flat grid with no headings
- pass: 8 (commit c9bd27d)
- viewport: n/a (web-fetch)
- category: a11y
- observation: The lede names Base, countryside and core tiles, and the doc comment says "grouped by kind", but the sheet is one grid with no H2 or H3. Tile names are <strong>, so screen-reader users cannot jump from tile to tile by heading.
- evidence: `apps/web/src/tiles/TileSheet.tsx:18-19`, `:26`, `:46-51`.
- suggested fix: Group the grid under an H2 per kind (Base, Countryside, Core) and make each tile name an H3.
- source: web-fetch
- issue: #56
- fixed: (this commit) — the sheet has an H2 per kind (Base tile, Countryside tiles, Core tiles) and each tile name is an H3

### [x] [LOW] all pages — the main nav is inside <main> and there is no skip link
- pass: 8 (commit c9bd27d)
- viewport: n/a (web-fetch)
- category: a11y
- observation: The nav sits inside the main landmark, so landmark navigation lands on the nav, not the content. Keyboard users tab through 7 nav links on every page before they reach the content.
- evidence: `apps/web/src/App.tsx:62-69` `<main className="app"><nav aria-label="Main" ...>`.
- suggested fix: Move the nav into a <header> before <main>, and add a "Skip to content" link as the first focusable element.
- source: web-fetch
- issue: #54
- fixed: (this commit) — the nav sits in a header before main; a "Skip to content" link is the first Tab stop and moves focus to main

### [x] [MED] /decisions — status lines use build-process words and point at hidden rows
- pass: 8 (commit c9bd27d)
- viewport: n/a (web-fetch)
- category: voice
- observation: Each reading prints its raw status, e.g. "proposed 2026-10-05 (structural; option measured in phase 22)" or "proposed 2026-10-04 (engine: phase 21, shipped)". Phase numbers and "structural" mean nothing to the designer. Row 63 says "never ends (row 62)", but row 62 is superseded and the page hides it, so the reference leads nowhere. Read from source; the live page is client-rendered.
- evidence: `apps/web/src/decisions/DecisionsPage.tsx:76` `Status: {q.status}`; `packages/content/src/decisions.ts:64` `const OPEN = /proposed|pending-spec/` filters superseded rows; `OPEN-QUESTIONS.md` rows 62-63.
- suggested fix: Map each status to a plain label ("Proposed, waiting for your answer", "Waiting for rules text") with no phase numbers, and drop or inline references to rows the page does not show.
- source: web-fetch
- issue: #53
- fixed: (this commit) — statuses read as plain labels with no dates or phase numbers; each "row N" links to the listed reading, or to `OPEN-QUESTIONS.md` for a settled row

### [x] [MED] /decisions — the page tells the designer to edit repository files it does not link
- pass: 8 (commit c9bd27d)
- viewport: n/a (web-fetch)
- category: navigation
- observation: The lede says "To confirm a reading, change its status in OPEN-QUESTIONS.md. The same list is in docs/DECISIONS.md." Both names are code text, not links, and readings name report files such as `docs/reports/phase-22-experiments.md` the same way. A designer who uses only the site cannot open any of them. Read from source; the live page is client-rendered.
- evidence: `apps/web/src/decisions/DecisionsPage.tsx:60-62`; report paths inside `OPEN-QUESTIONS.md` rows 63-70.
- suggested fix: Link each file to its page on GitHub (github.com/no-trbl-2-u/survival-dice-builder/blob/main/...), and say in one sentence who confirms a reading.
- source: web-fetch
- issue: #52
- fixed: (this commit)

### [x] [LOW] /play — enemy dice faces use three different cases, and the heading is long
- pass: 7 (commit b91436a)
- viewport: n/a (web-fetch)
- category: voice
- observation: Dice show "HIT 1", "SPECIAL 2" and "miss"; the heading says "a Hit deals 1 damage, a Special 2"; the screen-reader label uses the raw lowercase face ("hit"). The heading is a long bracketed sentence that repeats the damage each die now shows.
- evidence: `apps/web/src/play/effectText.ts:47-50`; `apps/web/src/play/DiceTray.tsx:56` heading; `DiceTray.tsx:67` aria-label `${d.face}`.
- suggested fix: Use one case for all faces (Hit 1 / Special 2 / Miss) and shorten the heading to "Enemy dice: they hit you after your Skills".
- source: web-fetch
- issue: #51
- fixed: (this commit)

### [x] [LOW] any unknown path — "Page not found" is served with HTTP 200 and no noindex
- pass: 7 (commit b91436a)
- viewport: n/a (web-fetch)
- category: seo
- observation: The new not-found view is client-side only. Every path returns 200 with the same shell, so crawlers can index mistyped URLs as copies of the home page.
- evidence: `apps/web/public/_redirects:1` `/* /index.html 200`; `apps/web/src/App.tsx:39-43` notFound route only sets document.title; WebFetch of `/no-such-page` returned the home shell.
- suggested fix: Have the notFound route add `<meta name="robots" content="noindex">`, or list known routes in `_redirects` and send the rest to a 404 page with status 404.
- source: web-fetch
- issue: #50
- fixed: (this commit) — the notFound route adds `<meta name="robots" content="noindex">` and removes it on the way out

### [x] [LOW] /config — optional-limit toggles are always named "...: on"
- pass: 6 (commit e9a9406)
- viewport: n/a (web-fetch)
- category: a11y
- observation: The checkbox for an optional limit has the accessible name "<label>: on" even when unchecked, and the visible "Off" / "no maximum" text is aria-hidden. A screen reader hears "X: on, checkbox, not checked".
- evidence: `apps/web/src/config/ConfigPage.tsx:261` ``aria-label={`${label}: on`}``; `ConfigPage.tsx:264` `<span aria-hidden="true">`.
- suggested fix: Name the checkbox "<label>: use a limit" and let the checked state carry on/off.
- source: web-fetch
- issue: #49
- fixed: (this commit) — the checkbox is named "<label>: use a limit"; its checked state carries on/off

### [x] [LOW] all pages — with JavaScript off the page is blank
- pass: 4 (commit 23470a2)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The shell has a title and a meta description, but the body is only `<div id="root"></div>`. A visitor without JavaScript, or a text-only fetch, gets the site name and nothing else. Every route gives the same output.
- evidence: Raw `/` HTML body: `<div id="root"></div>`. No `<noscript>` element. Reader WebFetch of `/`, `/decisions`, `/config`, `/play`, `/tiles`, `/credits`: "contains only a title 'Survival Dice-Builder'".
- suggested fix: Add a `<noscript>` paragraph to `apps/web/index.html`: one line that says what the game is and that it needs JavaScript.
- source: web-fetch
- issue: #48
- fixed: (this commit) — `apps/web/index.html` adds a `<noscript>` paragraph saying what the game is and that it needs JavaScript

### [x] [LOW] / — the home page "How a run goes" describes only Engagements Combat
- pass: 7 (commit b91436a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The Combat step says "play Engage to roll your dice, plus 1 enemy die for each enemy next to you", but the start panel offers both models and the config default is Exchanges. A player who picks Exchanges gets a different Combat from the one the home page describes.
- evidence: `apps/web/src/home/HomePage.tsx:25-27`; `apps/web/src/play/StartPanel.tsx:94-95`; `packages/content/data/config.default.json:117` `"model": "exchange"`.
- suggested fix: Add one sentence: "Or choose Exchanges (the written rules) on the start panel." (Related user call in AUDIT.md: the start panel Combat default.)
- source: web-fetch
- issue: #47
- fixed: (this commit) — the Combat step in `apps/web/src/home/HomePage.tsx` adds one sentence naming Exchanges and how it plays

### [x] [MED] /play — run summary milestone labels are hard-coded and ignore the config
- pass: 5 (commit 04b907a)
- viewport: n/a (web-fetch)
- category: voice
- observation: The labels are a fixed table. "Reveal 10 tiles" shows on every run, but only 8 tiles can be revealed. If /config changes surviveRounds, the label falls back to the raw id ("Fire survive-round-8"). The log prints raw milestone ids.
- evidence: `apps/web/src/play/RunSummary.tsx:12` 'reveal-tiles': 'Reveal 10 tiles'; `:55-56` fallback `Fire ${... ?? id}`; `apps/web/src/play/describeEvent.ts:204` `Milestone: ${event.milestone}.`
- suggested fix: Build the labels from `config.milestones` (for example `Reveal ${m.tilesRevealed} tiles`, `Survive to round ${n}`), and use the same labels in the log.
- source: web-fetch
- issue: #46
- fixed: (this commit) — labels and log lines come from `config.milestones` via `apps/web/src/play/milestoneText.ts`

### [x] [MED] /config — the Combat model setting uses internal labels and repeats itself
- pass: 7 (commit b91436a)
- viewport: n/a (web-fetch)
- category: voice
- observation: /config names the options "Exchanges (Spec v1)" and "Engagements (Combat v3)", while the /play start panel now says "Exchanges (written rules)" and "Engagements (playtest)". The /config help is long and says "Engagements are..." then "Engagements: ..." again.
- evidence: `packages/content/data/config.meta.json:127` help text; `:130-131` option labels; `apps/web/src/play/StartPanel.tsx:12-17` (COMBAT_HINT) and `:94-95`.
- suggested fix: Reuse the start panel's option labels and its two hint lines as the /config options and help.
- source: web-fetch
- issue: #45
- fixed: (this commit) — /config uses the start panel names and one hint line per model; the start panel reads its names from config.meta.json

### [x] [MED] /play — the "Return 1 starter card" buttons show card ids and no card text
- pass: 7 (commit b91436a)
- viewport: n/a (web-fetch)
- category: voice
- observation: Each return button reads "Return Move [c3]": the engine card id sits in square brackets, and the button does not say what the card does. The draft and replace buttons in the same dialog do show effect text. Nothing says why a starter card goes back.
- evidence: `apps/web/src/play/DecisionDialog.tsx:73` `Return {card(a.card)} [{a.card}]`; title only "Return 1 starter card"; draft/replace buttons at `DecisionDialog.tsx:58,66` use `effectOf()`.
- suggested fix: Drop the `[id]`, show the card text on each button, and add one line saying why a starter card goes back.
- source: web-fetch
- issue: #44
- fixed: (this commit)

### [x] [MED] /play — the Tower-tie choice names the Tower by its internal id
- pass: 5 (commit 04b907a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The phase 21 Tower-tie decision shows the Tower's engine id. With 2 Towers, the player cannot tell which one is asking.
- evidence: `apps/web/src/play/PhaseBar.tsx:21` `Tower ${state.towerQueue[0]}: choose between equally near enemies`; `apps/web/src/debug/describeAction.ts:68` `Tower ${action.tower} shoots ...`.
- suggested fix: Name the Tower by its place, for example "Tower on Forest (2,1): choose its target", and mark that Tower on the map.
- source: web-fetch
- issue: #43
- fixed: (this commit) — the next-step banner and the action label name the Tower by kind, terrain, and distance from the base centre; marking it on the map is left for a later tick

### [x] [MED] any unknown path — a mistyped URL shows the home page with no "not found" notice
- pass: 4 (commit 23470a2)
- viewport: n/a (web-fetch)
- category: navigation
- observation: The `_redirects` catch-all serves the app shell with HTTP 200 for every path, and `matchRoute` falls back to the first route. A link to `/decision` or `/setup` opens Home with the heading "Survival Dice-Builder", so the visitor does not know the link was wrong. `/robots.txt` also returns the app HTML.
- evidence: `curl -w "%{http_code} %{content_type}"`: `/nonexistent-xyz` gives "200 text/html", `/robots.txt` gives "200 text/html". `apps/web/src/router.tsx`: "unknown paths fall back to the first route".
- suggested fix: Let `matchRoute` return a not-found route (title "Page not found", one line naming the path, links to Home and Play) for unknown paths. Add `apps/web/public/robots.txt` so crawlers get a text file.
- source: web-fetch
- issue: #42
- fixed: (this commit) — unknown paths get a "Page not found" page naming the path, with links to Home and Play; robots.txt ships as a text file

### [x] [MED] /play — the start panel's Combat choice ignores the saved config and uses internal labels
- pass: 6 (commit e9a9406)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The Combat select always starts on "Engagements", whatever /config says (default config is "exchange"); only `?seed=` runs read `config.combat.model`. The options are named "Combat v3 playtest" and "Spec v1", with no line saying how the two differ, and the /config help for the same setting points to a repo file (`docs/design/combat-v3.md`) a visitor cannot open.
- evidence: `apps/web/src/play/StartPanel.tsx:33` `useState<CombatModel>('engage')`; `StartPanel.tsx:82-83` "Engagements (Combat v3 playtest)" / "Exchanges (Spec v1)"; `PlayPage.tsx:51` vs `:81`; `packages/content/data/config.meta.json:127`.
- suggested fix: Start the select from the saved `combat.model`, add a one-line hint for each choice, and drop the docs/ path from the /config help.
- source: web-fetch
- issue: #41
- fixed: (this commit) — hints, plain option names, no docs/ path in the /config help; the default choice is filed as a user call in AUDIT.md

### [x] [MED] / and /play — nothing says that exploring adds enemies
- pass: 5 (commit 04b907a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The core v2 trade-off is not explained. Every spawn node on a revealed tile spawns enemies at every Combat, and enemies go for structures first. The home steps and the reveal button only say "reveal a tile".
- evidence: `apps/web/src/home/HomePage.tsx:19` "Step off the edge of the map to reveal a new tile."; `apps/web/src/debug/describeAction.ts:77` "Step off the map edge, ...: reveal a tile".
- suggested fix: Add one home step: "Each revealed tile's spawn nodes add enemies at every Combat. Enemies attack the nearest structure first." Say the same in short form on the reveal button.
- source: web-fetch
- issue: #40
- fixed: 2d3def3

### [x] [MED] /play — enemy dice show "SPECIAL" with no damage or meaning
- pass: 6 (commit e9a9406)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: In an engagement, enemy dice can read HIT, SPECIAL, or miss. Nothing on /play says what a special does or that it deals more damage than a hit.
- evidence: `apps/web/src/play/DiceTray.tsx:68` `d.face === 'special' ? 'SPECIAL'`; no other "special" copy in `apps/web/src`; `packages/content/data/config.default.json` `"specialDamage": 2`.
- suggested fix: Show the damage from config on each enemy die, e.g. "HIT 1" and "SPECIAL 2".
- source: web-fetch
- issue: #39
- fixed: d8bfcfa

### [x] [MED] /play — when the selected dice fit no Skill, the board goes quiet with no reason
- pass: 6 (commit e9a9406)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: If the selected dice do not fit any one Skill together, no Skill row becomes a button and the "can fire" outline is hidden (it shows only with nothing selected). Nothing tells the player to unselect a die.
- evidence: `apps/web/src/play/SkillBoard.tsx:47` `could` class requires `selected.length === 0`; `SkillBoard.tsx:50` `planPlacement(...)` returns null when the dice do not fit (`targets.ts:62`, `:81`) and the row renders as a plain `<div>`.
- suggested fix: When the selected dice fit no Skill, show "These dice fit no Skill together. Unselect a die." above the Skill list.
- source: web-fetch
- issue: #38
- fixed: e55ad36

### [x] [HIGH] /play — in Exchanges Combat the next-step banner describes controls that no longer exist
- pass: 6 (commit e9a9406)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The assign step says "pick a die, click a Skill slot", but empty Skill slots are not buttons now; you select dice and then click the whole Skill row. The roll step says "Click dice to keep them", but the dice are not clickable; only the "Keep die N" buttons keep. A player who follows the banner clicks things that do nothing.
- evidence: `apps/web/src/play/nextStep.ts:8` "Click dice to keep them, then roll again or stop rolling"; `nextStep.ts:11` "Put your dice on Skills: pick a die, click a Skill slot, then confirm"; `SkillBoard.tsx:73-81` empty slot is a `<span role="img">`; `DiceTray.tsx:88-98` die is a `<span>`, keep is a separate button.
- suggested fix: Reword EXCHANGE.assign to "Select dice, then click a Skill they fit. Confirm when done." and EXCHANGE.roll to "Keep dice, then roll again or stop rolling."
- source: web-fetch
- issue: #37
- fixed: f85de8f

### [x] [MED] /play — the Gather card does not say it needs an unspent gathering node
- pass: 5 (commit 04b907a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The Gather card's top half shows only "Gather N". It does not say that Gather needs an unspent gathering node with no enemy on it, or that the node is then spent. The player learns this from the log after the card is wasted.
- evidence: `apps/web/src/play/CardView.tsx:10` `Gather ${e.amount}`; `apps/web/src/play/describeEvent.ts:151` "gathered nothing: gather on an unspent gathering node with no enemy on it."
- suggested fix: Change the text to "Gather N on an unspent gathering node (the node is spent)".
- source: web-fetch
- issue: #35
- fixed: e1cf396 (the Gather top half reads "Gather N on an unspent gathering node (the node is spent)")

### [x] [MED] /play — the start panel gives the v1 lose condition
- pass: 5 (commit 04b907a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: The goal line tells players to keep every player alive. In v2 a player at 0 health is knocked out and comes back next round. Only the base falling ends the run.
- evidence: `apps/web/src/play/StartPanel.tsx:45` "Keep the base and every player alive for as many rounds as you can."
- suggested fix: "Keep the base standing for as many rounds as you can. A player at 0 health is knocked out and comes back next round."
- source: web-fetch
- issue: #34
- fixed: d37e59e (the start panel says only the base falling ends the run; a player at 0 health is knocked out and comes back next round)

### [x] [HIGH] /config — three rulings do nothing, and the miniature limit help states the old rule
- pass: 5 (commit 04b907a)
- viewport: n/a (web-fetch)
- category: comprehension
- observation: /config offers Tile rotation, Heal targets, and Grunt that becomes an elite, but the engine never reads any of them. Changing them changes nothing. The miniature limit help still gives the v1 rule. In phase 21, any spawn past the limit (grunt or elite) turns the grunt nearest the base into an elite.
- evidence: `packages/content/data/config.meta.json`: "When ticked, the player may rotate a revealed tile."; "player-choice": "The players choose"; "any-adjacent": "The player or an adjacent ally"; miniatureLimit help "A grunt over the limit turns a grunt into an elite." `grep -rn "tileRotation|healTargets|eliteReplacement" packages/engine/src` finds nothing.
- suggested fix: Hide the three inert rulings on /config (or mark them "not used by the engine yet"). Change the miniatureLimit help to "Past the limit, a new grunt or elite turns the grunt nearest the base into an elite instead."
- source: web-fetch
- issue: #33
- fixed: 7906caa (/config marks every field the engine does not read yet: these three plus Exchange range, Enemies per hex, and Shop refill; an engine test keeps the marks honest; miniature limit help states the phase 21 rule)

### [x] [MED] /config — settings are code keys with no help text
- pass: 3 (commit d6176b7)
- viewport: desktop
- category: comprehension
- observation: The designer is this page's user, but the labels are de-camelCased keys, select options are code slugs, no field has help or a rules section, and the deck presets are a raw JSON textarea.
- evidence: Labels "every nrounds", "base hex figure limit exempt", "move cost next to enemy". Options "v1/grunt-die", "stay-lose-move/stay-keep-move", "next-target/wait". All 54 controls have no aria-describedby.
- suggested fix: Keep a label, one help line, and the rules section for each field in content (next to the config schema). Render the help through aria-describedby, and show select options as plain phrases.
- source: browser
- fixed: 8326abe (phase 19: label, help, and rules section for every field from config.meta.json, via aria-describedby; select options as phrases; presets keep JSON with help)

### [x] [MED] /config — save errors are raw schema text, unsaved edits vanish, and Reset needs no confirmation
- pass: 3 (commit d6176b7)
- viewport: desktop
- category: a11y
- observation: Errors appear in a list above the form, not at the field. The only Save button is at the top of a 2777px page. Leaving the page drops edits without a warning, and Reset to defaults applies at once.
- evidence: "player.maxHealth: Too small: expected number to be >0" in `ul[role=alert]`. `#cfg-player-maxHealth` has no aria-invalid and no min. Max health 20, then Play, then back shows 15. Reset gives the status "Reset to the defaults." with no confirm step.
- suggested fix: Put each error next to its field in plain words, with aria-invalid and aria-describedby. Make the Save bar sticky, add a beforeunload warning for unsaved edits, and confirm Reset.
- source: browser
- fixed: 8326abe (phase 19: plain errors at the field with aria-invalid and a linked summary; sticky Save bar; beforeunload on unsaved edits; Reset confirms)

### [x] [MED] /play — at 375px the controls for the current step sit far below the map
- pass: 3 (commit d6176b7)
- viewport: mobile
- category: mobile
- observation: Each decision means scrolling down past the map and the stats card to act, then back up to see the board. The map's health labels are tiny.
- evidence: At 375x800 in round 1 Prepare, the first "Play Build" button is at y=1153. In Combat, the Dice and Skills panels start at about y=880. The map renders 343x257px, and the enemy health text is font-size 9px. There is no horizontal overflow.
- suggested fix: At narrow widths, order the active panel (Choices, Hand, or Dice and Skills) directly under the round header, or pin it as a bottom sheet. Raise the map label size to at least 12px rendered.
- source: browser
- issue: #26
- fixed: a46ca82 (at 720px and narrower the current step's controls come before the map; map health text 12 units)

### [x] [LOW] /debug — the event log prints [object Object]; the State text starts with stray letters
- pass: 3 (commit d6176b7)
- viewport: desktop
- category: comprehension
- observation: Coordinate payloads are not formatted, and the map glyph text leaks into the State section's text.
- evidence: "[4.1] tilePlaced tile=broken-village center=[object Object]". The State innerText starts with the lines "B", "P", "g", "g".
- suggested fix: Format `{q,r}` payloads as "(q,r)" in `EventLog.tsx`. Mark the map glyph text aria-hidden, or give the map a single label.
- source: browser
- issue: #25
- fixed: 6546545 (hex payloads print as (q,r); the map's accessible name explains its letters)

### [x] [MED] /play — the log and summary use enemy ids, capitalise grunt and elite, and slip on grammar
- pass: 3 (commit d6176b7)
- viewport: desktop
- category: voice
- observation: Phase 17 labels and the log write "Grunt e1" and "Elite e4", but the rules style keeps grunt and elite lowercase, and an id means nothing to a player. Other slips: an article before a vowel, a plural with 1, and a bare distance number. The log still names places by coordinates only.
- evidence: "A elite appears at (-5,1).", "Grunt e1 moves to (0,-2) toward you.", "Target Elite e4, 14 of 14 health", summary "1 upgrades", choice "Place Stony Fields 3 south-east of the base (2,1)".
- suggested fix: Write "an elite", "1 upgrade", and "3 hexes south-east". Use a lowercase kind plus its place ("the grunt on Wasteland, 1 north-west"), keeping the id only as a muted suffix. Name log places with `hexName` and `stepsAway`, as the choices do.
- source: browser
- issue: #24
- fixed: 6828627 (lowercase game terms, log places named, "an elite", "1 upgrade", "N hexes"; ids kept to tell enemies apart)

### [x] [HIGH] /play — Skills, draft options, and Shop offers never say what they do
- pass: 3 (commit d6176b7)
- viewport: desktop
- category: comprehension
- observation: The Skill board shows only a name and its die faces. The draft dialog and the Shop show only a name, faces, and a cost. A first-time player cannot judge which die to assign, which Skill to draft, or which card to buy.
- evidence: Skills panel: "Strike — can fire", "Shot / Bow", "Mend / Wand", "Guard / Shield". Draft: "Draft Renewal (Wand + Wand)", "Draft Spark Burst (Wand + Bow)". Shop: "Haul / Cost 3", "Bandage / Cost 3". No description, tooltip, or details element in the combat DOM.
- suggested fix: Generate a one-line effect text from each Skill's and card's structured `effect` in content (for example "2 damage to 1 enemy within 1 hex"). Show it under each Skill, draft option, and Shop offer.
- source: browser
- issue: #23
- fixed: 4206ea0 (effect text generated from content under each Skill, in each draft option, and on each Shop offer)

### [x] [MED] /tiles — dark-mode terrain colours are hard to tell apart
- pass: 1 (commit 70348c1)
- viewport: mobile
- category: visual
- observation: In dark mode Hills and Wasteland are nearly the same, and Plains and Forest are both dark muted greens. Already flagged for the phase 10 palette; filed here so `/iterate` can fix it sooner.
- evidence: dark swatches hills rgb(117,96,58), wasteland rgb(107,92,71), plains rgb(93,107,60), forest rgb(53,85,58).
- suggested fix: spread the dark terrain tokens in `apps/web/src/styles/tokens.css` further apart in lightness and hue (target a visible step between every pair).
- source: browser
- issue: #21 (phase 17)
- fixed: c5a664b (dark terrain tokens retuned, every pair at least 20 apart (delta E), enforced by check-design)

### [x] [MED] /debug — keyboard focus is lost after every action
- pass: 1 (commit 70348c1)
- viewport: desktop
- category: a11y
- observation: Pressing an action button re-renders the action list; the pressed button disappears and focus falls to `<body>`, so keyboard users must tab from the top after each action. The log has no live region. The same pattern will matter for the real UI in phases 11-12 (bearings: keyboard-operable decisions).
- evidence: after Enter on "Play Move (bottom)", `document.activeElement` was BODY; no `aria-live`/`role=log` on the page.
- suggested fix: after each action, focus the first new action button (or the "Legal actions" heading with `tabIndex={-1}`); give the event log `role="log"` and `aria-live="polite"`.
- source: browser
- issue: #21 (phase 17)
- fixed: c5a664b (focus returns to the Legal actions heading; the log is role=log, aria-live=polite)

### [x] [MED] /debug — no explanation; shorthand and grammar slips
- pass: 1 (commit 70348c1)
- viewport: desktop
- category: voice
- observation: The page does not say what it is or that `[6.2]` in the log is a rules section. State shorthand ("e1 grunt (2)", "1 dice", "roll 1 of 3") is unexplained or ungrammatical, and button verbs vary ("Discard Build unplayed", "Stop rolling" vs "Finish rerolls").
- evidence: H1 "Engine console" is followed directly by the seed input; "15/15 health, 0 guard, 1 dice".
- suggested fix: add a one-line lede ("Play the rules engine one action at a time. Numbers in [brackets] are rules sections."), write "1 die"/"N dice" and "grunt, 2 health", and use "Discard Build" and "Stop rerolling".
- source: browser
- issue: #21 (phase 17)
- fixed: c5a664b (lede added; "1 die", "grunt, 2 health", "Discard Build", "Stop rerolling")

### [x] [LOW] all pages — same document title everywhere; nav does not mark the current page
- pass: 1 (commit 70348c1)
- viewport: desktop
- category: navigation
- observation: `document.title` is "Survival Dice-Builder" on /, /tiles, and /debug, and no nav link has `aria-current`. The home page has no lede, though the meta description has one.
- evidence: titles identical; nav `aria-current` = [null, null, null].
- suggested fix: set the title per route ("Tile sheet - Survival Dice-Builder"), add `aria-current="page"` plus a visible style on the active link, and show the tagline under the home H1.
- source: browser
- issue: #21 (phase 17)
- fixed: c5a664b (per-route document.title; aria-current plus a visible style in the nav)

### [x] [MED] /play — choice buttons name hexes by axial coordinates and a code slug
- pass: 2 (commit 2f63473)
- viewport: mobile
- category: comprehension
- observation: Move and placement choices read as coordinates, and the tile appears as its id rather than its name, although the map knows each hex's terrain.
- evidence: The heading says "Place Stony Fields: choose a slot", but the buttons say "Place stony-fields at (2,1)". Move buttons say "Move to (1,0)".
- suggested fix: Label choices with the display name and terrain plus a direction, for example "Move to Forest (upper right)" or "Place Stony Fields: slot 1 (north-east)". Keep the coordinates in a muted suffix.
- source: browser
- issue: #21 (phase 17)
- fixed: c5a664b (choices name the place and direction; the coordinate is a muted suffix)

### [x] [MED] /play — the map's text alternatives omit enemies
- pass: 2 (commit 2f63473)
- viewport: mobile
- category: a11y
- observation: Each hex's `<title>` gives terrain and site only. An enemy has an accessible name only while it is a legal target, so a screen-reader user cannot find a grunt on the board.
- evidence: The 14 map `<title>`s are all terrain/site, for example "plains, Spawn node". The log says "A grunt appears at (2,0)", and the header says "Enemies 1/20".
- suggested fix: Add occupants to each hex title ("Plains, Spawn node, 1 grunt (2/2 health)"), or add a visually hidden "On the board" list.
- source: browser
- issue: #21 (phase 17)
- fixed: c5a664b (hex titles list enemies, defenses, and figures; non-target enemies are named images)

### [x] [MED] /play — the start panel does not explain the goal or the seed
- pass: 2 (commit 2f63473)
- viewport: desktop
- category: comprehension
- observation: "New run" asks for Players and a Seed with no line on what a seed is or how a run ends.
- evidence: The panel text is "New run / Players 1 2 3 4 / Seed [11998] / Start run / Config: default rules."
- suggested fix: Add 1 line on the goal ("Keep the base and every player alive as long as you can.") and 1 on the seed ("The same seed gives the same game.").
- source: browser
- issue: #21 (phase 17)
- fixed: c5a664b (goal line and a seed hint (aria-describedby))

### [x] [MED] /credits — 18 links are all named "Source", and the licence is stated twice per line
- pass: 2 (commit 2f63473)
- viewport: mobile
- category: a11y
- observation: In a screen reader's links list, the 18 "Source" links cannot be told apart (WCAG 2.4.4). Each line repeats "CC BY 3.0".
- evidence: "Sword die face: Broadsword icon by Lorc, game-icons.net, CC BY 3.0. Source · CC BY 3.0" (`CreditsPage.tsx:32`).
- suggested fix: Make the asset name the source link, and state the licence once per line (or once per section).
- source: browser
- issue: #20
- fixed: 2d542b8 (work names link to sources; shared licence stated once)

### [x] [MED] /tiles — no legend for the 4 site icons
- pass: 1 (commit 70348c1)
- viewport: desktop
- category: comprehension
- observation: The legend covers the 6 terrain colours but not the site icons (castle, rock, cave, ogre). A first-time reviewer cannot tell gathering node, spawn node, and elite spawn node apart without decoding the captions.
- evidence: legend `<ul aria-label="Terrain legend">` has 6 items, all terrains.
- suggested fix: add a "Sites" legend row showing each icon with its name (Base, Gathering node, Spawn node, Elite spawn node).
- source: browser
- issue: #19
- fixed: c3497c8 (site legend with icons and names)

### [x] [MED] /play — the log and footer show card ids, rule numbers, and "1 actions"
- pass: 2 (commit 2f63473)
- viewport: mobile
- category: voice
- observation: The "What happened" log names cards by instance id and starts each line with a rule number. A zero result does not say why. The footer has a plural slip.
- evidence:
  - "6.2 You played card c3 (top half)."
  - "6.7 You gathered 0 materials (now 0)."
  - The footer reads "Seed 7 · 1 player · 1 actions" (`describeEvent.ts:35` and `PlayPage.tsx:189`).
- suggested fix: Use card names ("You played Gather (top half)."). Move the rule numbers into a muted prefix or a tooltip. Say why a gather is 0. Pluralise "action".
- source: browser
- issue: #18
- fixed: 77c6b73 (card and enemy names, gather-0 reason, muted rule note, plural)

### [x] [HIGH] / — the home page does not say what the game is or where to start
- pass: 2 (commit 2f63473)
- viewport: mobile
- category: comprehension
- observation: At first paint the home page shows only the title and an unlabelled hex tile. It has no pitch and no way into a run other than the nav.
- evidence: The body text is the nav plus "Survival Dice-Builder". The DOM is nav, `<h1>`, and `<svg aria-label="Map tile with 7 hexes">`. The meta description "Defend the base, build your dice, survive one more round." is never shown.
- suggested fix: Under the H1, add a 1-2 sentence pitch (reuse the meta description) and a primary "Start a run" link to /play.
- source: browser
- issue: #17
- fixed: c97d007 (home page pitch, "Start a run" link, how a run goes)

### [x] [HIGH] /tiles — terrain and site per hex only shows on hover
- pass: 1 (commit 70348c1)
- viewport: mobile
- category: a11y
- observation: Each hex's terrain and site is only an SVG `<title>` tooltip, reached by hovering. The lede says "Hover a hex", which touch and keyboard users cannot do; each tile is one `role="img"`, so screen readers skip the per-hex titles too. The designer may well review tiles on a phone.
- evidence: lede "Hover a hex for its terrain and site."; only the 3 nav links are tabbable; hex markup `<g data-terrain="plains" data-site="base"><title>plains, Base</title>`.
- suggested fix: under each tile, list its 7 hexes as text (position, terrain, site); change the lede to point at that list; capitalise terrain names consistently ("Plains, Base").
- source: browser
- issue: #16
- fixed: 08a5708 (each tile lists its 7 hexes as text; lede reworded)

