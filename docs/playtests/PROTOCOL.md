# Playtest protocol (one page)

Goal: turn real play into decisions for Spec v2. Target: **at least 5 solo runs** by the
designer and **3 co-op sessions** with others (spec phase C).

## Before (5 minutes)

1. Open the live build: https://survival-dice-builder.pages.dev/play. Note the commit or deploy
   date in the session notes.
2. Pick the player count (1-4) and a seed. Write both down. A new seed for each session.
3. Leave the config at "default rules" unless the session tests a change. If it does, note
   which value and why.
4. Sound and 3D dice: as the players like. They never change the result.
5. Start a timer for the teach.

## Teach (time it)

Teach these rules (generated from the game's config: `pnpm sim -- kit`):

<!-- kit:teach -->
- Keep the base standing for as many rounds as you can. The run ends when the base falls.
- Your 10-card deck is played twice each round: top halves in Prepare, then bottom halves in Combat. Draw 5 at a time.
- Step off the edge of the map to reveal a new tile. The step costs 1 movement. If the new tile puts Lake or Mountain under that step, the tile is still placed and the movement spent, but you stay where you were. When the tile deck is empty, you cannot step off the edge. A spawn node gets 1 grunt at each Combat. An elite spawn node gets 1 elite at each Combat. Enemies head for the nearest Barricade, Tower or base hex and turn to a player only when the player is at least 2 hexes nearer.
- Gather 2 on an unspent gathering node with no enemy on it (the node is spent). Each node gives materials once.
- Combat: Play a card's Engage option (on Move and Gather) to start an engagement, even with no enemy near. You roll your dice from where you stand, and each enemy next to you rolls its enemy dice. A grunt rolls 1, an elite 2. A Skill can hit any enemy within its range, not only the enemies next to you. In an engagement you roll all your dice, then keep the dice you want and roll the others again, up to 3 rolls in all. The enemy dice roll only once, and a card's Reroll does not count as a roll. Put your dice on your Skills one at a time. An enemy die has 2 Hit faces, 3 Miss faces and 1 Special face. A Hit deals 1 damage, a Special 2, a Miss none. When you choose End engagement or no dice are left to place, the enemy dice hit you at once, even the dice of an enemy you defeated. Your guard takes the damage first, then your health. Any guard you have left is lost when the engagement ends. Play or discard each card. Cards you do not play yet stay in your hand between engagements, and Combat ends when every hand and deck is empty.
- A player at 0 health is knocked out and comes back at the start of the next round on a free base hex of their choice, with half of their maximum health, rounded up. If no base hex is free, they stay out 1 more round. They lose all their materials and currency.
- Stand on the Base tile and buy Training I (play a Build card and pay 3 materials) to open the Training Ground: at the end of rounds 2, 4, 6 and so on, you look at 2 new Skills plus your pool and keep 1. The Skill you keep goes in one of your 6 draft slots, beside your 4 starter Skills. With all 6 full, it replaces one of your drafted Skills. You choose which. The replaced Skill goes to the bottom of its supply, not to your pool. A starter Skill is never replaced. The Skills you do not keep go to your pool. Later drafts offer them again.
<!-- /kit:teach -->

- Stop the timer when the first card is played. Write the teach time down.
- Answer questions during play, and write each one down (they are friction evidence).

## Play

- Play to the end of the run (the base falls). Do not coach decisions.
- Note out loud moments: "tense", "tedious", "confused", "fun". A tally on paper is enough.
- If the session must stop early, still save the run: it counts as "unfinished".

## After

1. On the run summary, press **Save run file**. During play, the same button does the same.
2. Rename the file `YYYY-MM-DD-<who>-<seed>.json`. Put it in `docs/playtests/runs/`.
3. Each player answers the survey (`SURVEY.md`), about 5 minutes. Paste the answers into
   `docs/playtests/sessions/YYYY-MM-DD-<who>.md` with the teach time and the notes.

## After all sessions

```bash
pnpm sim -- playtests --out docs/playtests/numbers.md
```

Copy the numbers into `REPORT.md` and fill in the friction points and proposed changes.
