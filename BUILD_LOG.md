# Build log

A running record of how decklists.ai gets built: decisions, findings, numbers, and course corrections. Newest first. Written to be mined for a public write-up later.

## How this log works

- Updated at every iteration (each run, fix, and change of direction), newest at the top.
- Each entry: what we did, what we decided and why, what we found (with numbers), and what changed our minds.
- Mistakes and dead ends stay in, including when the owner overruled Claude Code. They are the interesting part of the story.
- Corrections to earlier entries are added in place as notes, so the original claim stays visible.
- Links to claude.ai pages are private (the owner's judging pages and chart pages). The answers given on the judging pages are exported in `evals/answers/`.

## What we're building (Claude Code's answer, 2026-10-15)

The owner asked, mid-round 4: "What are we building, would you say? overall." The answer, kept because the owner found it interesting:

Three things, and the third is turning out to be the most interesting.

1. **The product: a brewer.** Ask for any deck in any format ("mono black City of Traitors in Premodern") and get a legal, playable 75 with a plan you could take to a League. That's decklists.ai, the visible part.
2. **The harness under it.** The day one rule was "the model proposes; data and code decide." So most of what got built is checking, not prompting: the card pool (what exists and is legal), the checker and mana model fit to 143k real lists, the goldfish simulator, and data that can be rewound to any date. Every claim the model makes is checked against something real.
3. **A way to measure deck-building skill.** This has become the core of the project. Rounds 1-3 kept giving the same result: better tools and more structure make the bot more reliable and more original, but not better. Faithfulness went to 100% and copy rate fell from 87% to 65%, yet "would you play it" didn't move. The owner's judgment caught that, but it can't scale. Round 4 grades against what real players actually did, with the future and near-copies hidden, plus no-AI baselines the bot has to beat.

**In one line:** a lab that tests whether a harness can give a model judgment it doesn't have. The answer so far: the harness buys reliability, not judgment, and judgment has to come from search plus a scorer grounded in real results. Round 4 is the first test that can show whether that's true.

**A side effect worth a paragraph:** building this keeps improving Decklist Data itself. On the day of this answer, 34k lists got their junk sideboard lines removed.

## Running totals (as of 2026-11-13)

| Item | Total |
| --- | --- |
| Anthropic API spend | v1 baseline $0.63; v1 comparison pass 1 $18.03 (Fable $9.90, Opus $4.05, Sonnet $3.22, Haiku 4.5 $0.75, Haiku 5.5 $0.11); harness v2 smoke test $0.02; harness v2 pass 1 $15.03 (Opus $9.49, Sonnet $5.54); Old School rerun $0.51; intent stage evals $0.25; pipeline smoke test $1.40; v3 full runs $27.08 and lock-bug reruns $4.71; round 4 smoke test $0.38 and runs $31.58; brew holdout first run $13.16 (discarded, bug) and corrected run $12.81; v4 $15.76; brainstorm diagnostics $9.53; v5 round $26.72; v6 $8.36; forward test $0.74; v7 round $22.79; expert round $14; v8 and v9 on four prompts $3.29; v10 on three $1.20; forward v10 brew $0.38; post-cutoff test $7.33; expert round 2 $9.92; v11 on three $1.37; v11 post-cutoff $2.86; would-you-play round $4.80; v12 on six $2.61; round 3 $1.90; v13 post-cutoff $2.85; v14 and future test $41.28; v15 round $25.87; v16 round $17.46; reviewer checks $0.78; v17 on eight $4.80. v17 future test $19.00; gem test $1.82; v18 on eight $4.92; blind panel round 1 $18.13; picker test $0.69; taste tests $3.06; judge with evidence and goldfish $2.18; Fable and Sonnet judges $4.30; text playtest $4.07; v19 smoke test $0.77; found-deck test $3.79; blind panel round 2 $21.00; protocol-v1 baseline (v13 dev runs 2 and 3) $17.35; v19 dev run 1 $15.89; Haiku stand-in check (6 dev runs) $2.98; v14 dev runs 2 and 3 $18.66; v20 on Haiku (3 dev runs) $1.47; launch mistake (7 misnamed runs, stopped) $0.32; Haiku v13 and v20 runs 4-5 and v21 runs 1-3 $3.47; v20 Opus dev run 1 $8.70; v20 Opus dev runs 2 and 3 $17.18; judge test $0.42; Extravagant Spirit prompt (v13 and v20) $0.81; land-step test $1.16; v22 Opus run 1 on the 10 Standard dev decks $4.61; v22 Opus runs 2 and 3 $8.75; v0 (the model alone) run 1 on 45 decks $2.81 and dev runs 2 and 3 $2.87; land note test $0.41; the idea-named test so far: the model alone on 18 decks $1.09, the brewer's run stopped at a bug $7.25, one deck on v24 $0.47, the other 11 decks on v24 $5.27; the idea-named test on the future test: the model alone $0.38, v24 $2.82; Mono White Stax prompt (v13) $0.48; the site launch brew (v24, Mono-red burn) $0.32; the owner's first live brews (v24: Premodern $0.32, Modern $0.44); the v25 test brew $0.62; the v26 test brew $0.71; four v28 test brews $4.57; four blind v28 brews $3.69; four blind v29 brews $5.01; four blind v30 brews $5.36; four blind v31 brews $5.18; four green brews (v32, v26) $2.96; four red brews (v32, v26) $2.84; Fable max test $12.00 (maybe up to $2.80 more). Fable against Opus at high $7.37. Feedback test round 1 $15.51. Feedback test round 2 $15.54. Feedback test round 3 $16.07. Total about $660.05. Plus one 17-token test call. |
| Real decklists analyzed | 30,102 (last 90 days, 8 formats); full history 145,131 (since 2025-07-01, merged weekly) |
| Cards indexed | 32,870, with 4,577 function tags and 697 alternate MTGO names |
| Automated tests | 251 (235 pass on a fresh clone, 25 need the card index) |
| Decklist Data PRs merged | 5 (#181 export, #182 baseline eval, #183 baseline on `main`, #184 model comparison, #188 sideboard junk cleanup: 34,432 lists cleaned) |
| Plan steps done | 1, 4, 5, 6, 8; harness at v22, with v0 (the model alone) as the reference start; evals: owner's "would you play it?", the 18-deck future test and the frozen automatic tests (PROGRESS.md) |
| Current harness | **v22** (v13 + Standard legality on the deck's date), the base since 2026-11-10 (protocol-v4): dev (holdout-v2) 43.1 / 43.6 / 41.6. Over the model alone (v0, 2026-11-10): match +8.8 on dev (3 runs each), +14.3 on the future test, +23.7 after the training cutoff (v13 on those two). Before: v13 future test 48.3% / 47.9%, v2 44.9%; blind panel v13 10 of 17, v19 13 of 17; v14, v19 and v20 dropped. **v23** (v22 + a land swap in code, 2026-11-10) is built but not the base: +0.4 lands on dev, -0.7 on six unseen future-test decks |

## The story so far (for the post)

1. **The question.** Decklist Data scrapes public MTGO decklists. Its v1 AI deck builder was "okay" at tuning but bad at sideboards and could not brew decks that don't exist yet. What would make a really good one? (Oct 6, with Fable)
2. **The diagnosis.** Sideboards fail for lack of data (what is each card for?); brews fail for lack of search and verification (no way to find cards by function, nothing to check against). Principle: the model proposes, data and code decide.
3. **The decision to make it its own thing.** decklists.ai: a showcase of an AI harness, separate repo and brand, built on Decklist Data through a read-only data boundary. Rule: coherent brews in any format, with or without data.
4. **Card knowledge.** 32,870 cards and 4,577 Scryfall function tags, searchable by what cards do. "Premodern green storm" returns exactly the two real cards.
5. **The checker, and the best finding so far.** Calibrated on 30,102 real tournament lists: zero errors on every real list in 8 formats. Karsten's land formulas flagged most real decks; refitting per format was the wrong shape; the right answer was the archetype itself, where land counts agree to about ±1 land (Premodern Goblins 24.0 ±0.3). The right mana base comes from the closest real deck, not a formula.
6. **Measuring v1 honestly.** The baseline first hit the owner's own takedown (my stale-checkout mistake), then ran: 9 decks for 18 prompts at $0.63, and the memory failure in one line: "Storm is not legal in Premodern" (it is).
7. **Same harness, five models.** v1 on Haiku 4.5, Haiku 5.5, Sonnet 5.5, Opus 5.5 and Fable 5.1, blind-rated by the owner. Pass 1: bigger models finish (17-18 decks vs. 7-9), Haiku 5.5 is the value pick ($0.11), Fable builds the closest mana, and every model leans on the meta data in ways that hurt brews: "not in results" read as "doesn't exist," and brews pulled back toward existing decks (mono green storm built as Elves plus Hunting Pack).
8. **The ratings.** The owner blind-rated all 108 answers. When a list exists, every model scores about 4 and Haiku 4.5 ties Sonnet 5.5; on brews the spread grows to 2.4 points (Haiku 4.5 1.52, Opus 5.5 3.88). Opus 5.5 ranks first overall (3.85), and the most expensive model, Fable 5.1, ranks third at more than twice the cost.
9. **The new harness, judged head to head.** 36 blind pairs: a draw on quality (v1 8 wins, v2 6, 22 ties) but v2 did what was asked every time (100% vs. 92%) and handled impossible requests honestly. Better tools close the faithfulness gap; they don't close the quality gap.
10. **Structure isn't skill.** The step 8 pipeline (intent routing, staged brews, simulator, novelty rules) made brews more original (copy rate 87% in v1, 76% in v2, 65% in v3) but, in 17 judged pairs, not better: on brews v2 was "would play" 86% vs. v3 50%. The pipeline knows how to brew, not what is good.
11. **Where it goes next.** A scorer built from real tournament results, validated against real records, so construction becomes search judged by data rather than guesses. The new harness: card search decides what exists, data only informs mana, interaction and the meta, then the same five models again to separate what the model buys from what the harness buys.

12. **Not ready to give up.** After four null results the owner pushed on, and a diagnosis replaced guessing: the AI doesn't build an unfinished version of the human's deck, it builds a *different* deck, dropping the requested cards into a familiar template. Giving it what's working in the format (v5) was the first change the owner preferred blind (6-0, then 8-4).
13. **What are we doing wrong?** A hard look at the method: the yardstick rewarded copying, the "humans 70%" baseline was partly circular, versions were built before diagnosing, noise was never measured, and the owner had stopped judging. Fixes: two runs per version, a future test on decks no model has seen, and the owner judging in formats they know cold.
14. **The owner's sentences became checks.** In Premodern and Legacy the owner explained each deck they wouldn't play in one line ("missing a way to win", "one Thran Dynamo", "Tribal Flames is bad here"). Each became a rule the model can't talk its way around: learn how real decks run the cards, say each card's job, name a win line that must be in the deck, build on the shell the data points to, count the enablers. "Neither" on the hardest combos went from 50% to 0%; 12 of 17 prompts reached a deck the owner would play.
15. **Specific beats generic, every time.** Over 15 harness versions, everything that helped was knowledge about *these* cards or *this* plan (v5, v8, v10-v12); everything generic hurt or did nothing (stages, an in-code coach, originality limits, example brews, format staples). On 14 decks that appeared after April, the best version matches 48% of what players settled on (v2: 45%); lands never moved (47% in every version) and the biggest remaining gap is the creative pick, the under-played card a human found.
16. **Generic tools, specific knowledge.** The owner's rule for what to build next: no fixes bespoke to an engine. A first such tool learns which *kinds* of cards real decks pair (by function, not name) and finds 41% of the human brewers' discoveries in a 300-card shortlist from 3,200, for free, before any brew uses it.
17. **The model alone.** The owner asked for the true start: the same model, one call, no harness. It matches 34% of what players settled on (26% on decks after its training cutoff); the harness 43-50%, at about 7 times the cost per deck. Most of the gain is knowing what's being played: what a deck adds beyond its closest old list grows only 4-7 points, and the model's own mistakes (made-up cards, banned cards) cost about 3 at most.
18. **Is it the lands, the creatures, the removal?** None of them. Split by kind of card, the harness matches 40-47% of every group and the human inventors 60-70% of every group; the misses are whole cards, the same ones every run, and a vote over three builds changes nothing. The one error the harness added itself: extra colors, wrong 4 times in 5.
19. **A fix that worked on the decks it was tuned on.** One land fix looked real: swap the extra basic lands for the color-fixing lands real decks play. On the 21 dev decks it shared 0.4 more lands, clearly. Built into the brewer (v23) and checked, for free, on six decks it had never been tried on, it shared 0.7 fewer: it had learned two-color Standard decks, and it stripped the basics out of a Premodern combo deck that needed them. The recommendation: an option, not the base.
20. **One gap, seen five ways.** After the lands, the owner asked where else to look. Free checks on the saved decks: sideboards (3 of 15 cards right, and a sideboard built from data is no better), the old deck a brew starts from (data picks worse than the AI does), colors, borrowed spells. Each time data could list the candidates and nothing could pick among them. The brewer's mana, played out in a simulator, already works as well as the real decks' mana. The only change the owner had preferred blind was letting the AI play a game with its deck.
21. **"We are testing incorrectly."** The owner said there was a ceiling we hadn't found. There was. No list can score 100 on the test: the real lists agree with each other at 79, and the best possible list scores 85. And the test named 3 of each deck's defining cards while the decks had about 7. The 4 it hid were worth more points than the 3 it named, and in five decks they included the card the deck is named after. Where the idea wasn't hidden, the brewer was 9 points behind the human inventors, not 23.
22. **Take the lands out.** The owner asked to see the progress with the lands removed. The level didn't move: the brewer matches lands about as well as it matches spells (41 without lands, 43 with), and so do the human inventors (64 and 66). But the lands had been hiding a step. On the whole deck, the first harness that read real lists (v2) couldn't be told from today's. On spells alone today's is 4 points ahead, on both tests. v2's jump had been real mana bases; the better spell picks came later.
23. **Tell it the idea.** The owner asked for one more big jump. The test had been naming 3 of each deck's defining cards when the decks had 6 or 7, and the brewer couldn't find the rest: most were nowhere in its data. So we named them all. The model alone, with no harness, jumped 15 points and passed the brewer. The brewer jumped 13, from 42.7 to 53.7 on the dev decks, half the distance to the people who invented them. The gain was the named cards and little else: the lands barely moved. Along the way the run found a bug that no test had: asked for more than 6 cards, the brewer could never hand in a deck. Half of what we had called the brewer's shortfall was a question it was never told.
24. **"Then we are failures here."** With the idea named, the brewer was only 4 cards ahead of the model alone, and the owner said so. But 19 of the 21 dev decks are older than the model's training: it had read about them. On the future test, with a split fixed before the run, the brewer led by 22.6 points on the four decks from after the model's training and by 1.8 on the eight it could have seen. Most of that lead was lands: the model alone doesn't know which lands a format has this year. The harness isn't there to out-think the model. It is there for what the model can't know.

Recurring theme for the post: the owner's pushback improved the work at nearly every turn (no bracket scraping, no new database, no Neon credentials, use our own data instead of re-scraping MTGO, every list instead of a sample, fix `main` instead of running an old build, compare models, not ready to give up, judge decks I know intimately, an April cutoff for the future test, generic tools not bespoke fixes).

## Open decisions

- **The idea-named tests (2026-11-11):** done on both tests: dev 42.7 to 53.7, future test 48.1 to 60.3 with every signature card named. Open: whether `holdout-idea-v1` and `future-idea-v1` get a standing place on the scoreboard beside holdout-v2 and future-v2 (a proper base needs repeat runs), and the request box asking for the whole idea.
- **Next build (proposed 2026-10-21):** v16 = v13 plus a synergy shortlist tool (the feature-synergy model narrows the card pool to the ~150 likeliest partners; the AI picks). Two runs on the future test, about $17.
- **Lands and colors:** flat at 47% land match in every version; wrong colors on about half the decks. Owner: "we can figure out lands later." Checked 2026-11-10: a color rule is worth about +0.2 to +0.5 match (not built); the land swap (v23) helps two-color Standard decks and hurts elsewhere (built, not the base). Owner, 2026-11-10: "Yes, stop on lands". Colors stay open.
- **Owner's 60% target** on the future test: v13 is at 48%; spells 49%, lands 47%.
- **Weekly forward test** with the current base harness; every new constructed archetype joins the future test.
- **Card-level misses the checks can't catch** (Traumatize in draw-go, Vision Charm without Dreadnought): shown to the reader as hints, not enforced.
- ~~Round 4 (fresh evals)~~: done; v3 did not beat v2 on any track.
- ~~v4 (agreed 2026-10-15)~~: built and measured; no change. Superseded by the owner-diagnosis checks (v10-v12).
- **Research direction (agreed in principle):** after round 3, build scorer v0 from the data, validate it against real records and the owner's picks, then add search to the pipeline.
- ~~Passes 2 and 3 of the v1 comparison~~: skipped in favor of building the new harness (owner agreed).
- Harness v2 across the five models: about $59 for one pass of 24 prompts (Fable ~$34 of it).
- A one-line PR so v1 logs the real error behind the four "An error occurred." builds.
- Adding the "distance from the nearest real deck" score and a "copy rate" score to the objective scorer.
- Lesson to apply: any prompt or claim that names a card gets checked against the card index before it is used.
- ~~Switch to pairwise~~: done; 36 pairs judged (v1 8 wins, v2 6, 22 ties; v2 100% faithful vs. 92%).
- ~~Tainted Pact round 2 ratings~~: owner couldn't recall; excluded and re-judged pairwise.

---

## 2027-01-01 · The taste check: 2 to 2, so the score isn't the target

The owner judged the eight pairs (the AI's first deck against the coached one) by tapping on the page. They skipped four: both Modern pairs and both Pauper pairs.

| Pair | Coached deck's gain in Added | The owner picked |
| --- | --- | --- |
| Premodern Living Death | +7 | coached |
| Legacy Creative Technique | +10 | **first deck** |
| Legacy Phoenix | +12 | **first deck** |
| Vintage Sewer-veillance Cam | +4 | coached |

- **By the rule, the score isn't shown to match the owner's taste.** Four answers can't show it doesn't, either, but the two biggest gains among them were the two the owner turned down. So a step on Added is no longer the goal; the owner's picks are.
- **The tap page changes what is affordable:** eight pairs took under three minutes. A panel of 17 pairs in the formats the owner plays is now a practical yardstick.
- **Next (inside the $100):** fresh v26 brews of the owner's 17 Premodern and Legacy prompts, and the same decks after one round with scout, the critic that looks things up. Blind pairs. **Set now:** scout wins if it takes enough of the picks made (ties and skips left out) for a one-sided sign test under 0.05: 13 of 17, 12 of 15, 10 of 12. Otherwise it isn't the step.

**Round 3 built, $16.07** (brews $8.45, revisions $7.62; $47.12 of the $100 spent). All 34 decks legal at 60 and 15, no failures. Scout's notes changed 13.6 main deck cards on average. Before the owner answered: the page asks "which would you play?", with A, B, both, neither or skip; both and neither count as ties for the rule, and also give each side's yes rate.

---

## 2026-12-31 · Round 2: a bolder critic is worse, looking things up helps a little, neither is enough

Same 21 decks, no failures, **$15.54** ($31.05 of the owner's $100 spent).

| | Critic | Bold | Scout (bold, with lookups) | Coach (answer key) |
| --- | --- | --- | --- | --- |
| Cards changed a deck | 1.9 | 9.7 | 8.8 | 18.2 |
| Added over "look again" | +0.2 | **-2.6 (-5.9 to +0.6)** | **+1.1 (-1.1 to +3.3)** | +5.7 (+2.9 to +8.5) |
| Added copies that tuned lists play | 12.6% | 8.7% | 16.0% | 35.0% |
| Cut copies that tuned lists play (lower is better) | 16.3% | 30.3% | 24.9% | 4.5% |

- **Neither meets the rule, so no future test.** With the critics tried so far, the critic is the wall.
- **Seeing the problem is the smaller half.** A bit over half of both critics' notes hit the same package or missing job as the coach's (one reader, after seeing the scores). What they put in instead mostly misses. On Boros Dwarves both critics saw what the coach saw, and the decks still got worse, because the Equipment they picked was the wrong Equipment.
- Lookups nearly doubled the share of right additions (8.7% to 16.0%). Leak check on scout's conversations: clean.
- **Before another critic, check the yardstick (free):** would the owner rather play the coached deck than the deck before it? Every dev deck outside Standard and Pioneer, judged blind: nine, less Persist, where only 4 cards changed, so eight pairs. Set before the owner saw them, ties left out: 7 or 8 for the coached deck and the score is worth chasing, 6 is a lean, 5 or fewer and it isn't shown to match the owner's taste, and the critics may be better than they look here.

---

## 2026-12-31 · Feedback helps if it's good: coach +5.4, the AI's own critic +0.0

`scripts/feedback-test.ts`, 21 dev decks an arm, Opus 5.5, no failures, **$15.51** ($84.49 left of the owner's $100).

| | Look again | Critic | Coach (has the answer key) |
| --- | --- | --- | --- |
| Cards changed a deck | 2.9 | 1.9 | 18.2 |
| **Added** | -0.2 (-1.0 to +0.5) | +0.0 (-0.7 to +0.7) | **+5.4 (+2.7 to +8.1)** |
| Match % | -0.3 | -0.0 | +9.6 (+6.1 to +13.1) |

- **By the rule set before the run, feedback can carry a step change:** the coach raised 18 of 21 decks, without naming a card they lacked. It is a ceiling, since it has the answer key, and some of its notes come close to describing the hidden card.
- **The AI's own critic is the wall.** It accepts the plan and trims counts ("play the fourth Craterhoof"); the coach says which whole package is wrong and what job should replace it.
- Faults found: the note writers never saw the sideboard, and called legal cards banned. Both prompts now say so.
- **Round 2, before running:** two critics without the key. "bold" must question the plan first; "scout" does the same after looking up real decks from before the deck's date. Progress = +2 Added or more over "look again" with a range above zero; the better one goes to the future test.

---

## 2026-12-31 · Does feedback help at all? The rule, set before the runs

The owner, on a draft, critique, revise loop: "ok do some more work on this and measure your results along the way and come back to me once we have had a step function improvement". Spending cap for the whole line of work: "100 bucks".

An AI critic was tried before (v17 and v18's reviewer, v19's test game) and moved nothing. So this asks the question under it first: if the feedback were good, could the brewer use it? `scripts/feedback-test.ts` sends v22's 21 saved dev brews back to Opus 5.5 once each, three ways: "look again" with no notes; notes from an AI that sees only the deck; and notes from a coach that sees the lists players settled on but may not name a card the deck lacks. The coach has the answer key, so it is a ceiling and never ships.

**Rule:** coach +5 Added or more, range above zero: feedback can carry a step change, and the work is a better critic. Under +2, or a range through zero: this line stops. In between: useful, not a step. The critic counts only for what it adds over "look again". Anything promising is confirmed on the future test, then judged blind by the owner.

The owner's notes and verdicts stay out of it, by their October rule.

---

## 2026-12-31 · Do the owner's Scapeshift complaints mark weak decks in general? No

The three complaints check out in 4,173 recent Legacy lists: 16 of the 269 that play Veil of Summer main play four; 182 of the 192 with Malevolent Rumble also play Urza's Saga, which our deck didn't; 9 play Primeval Titan, 7 of them Cloudpost decks. So we tested the habits behind them, free, before building any check: more copies than usual, a card without its usual partner, a card from one very different kind of deck. Thresholds and the rule were committed before any deck was scored (three sets, "main" decides).

| Flagged cards a deck, "main" | Average |
| --- | --- |
| Owner said yes (43 blind panel decks) | 3.93 |
| Owner said no (25) | 3.20 |
| Our panel decks, prompt cards counted | 3.72 |
| 300 real lists | 2.74 |

- **Fails both parts of the rule.** "No" decks don't carry more flags (p 0.17), and ours carry 1.36 times the real lists' (1.5 was needed). The loose and strict sets fail the first part too.
- Not built. 25 "no" decks can't rule out a small effect, but 85% of real lists get at least one flag, so the check would send back good cards.
- **The notes were right about those cards; the pattern behind them doesn't carry over to other decks.** The same lesson as before: a player's note about one deck helps that deck.
- `scripts/habit-check.ts` is committed only on the owner's Mac (d38d0db), not on this branch. $0.

---

## 2026-12-31 · Fable 5.2 against Opus 5.6, both at high: 2 to 2

The owner: "Run the seven Fable 5.2 and Opus 5.6 brews, up to $50". The same four panel prompts, v26, both models at effort high. Opus's Scapeshift deck came from the round below. All eight decks legal, no errors, **$7.37**. Judged blind in pairs; a coin flip per pair happened to make Opus deck A every time.

| Prompt | The owner picked | Made by | Opus cost | Fable cost |
| --- | --- | --- | --- | --- |
| Phyrexian Processor | A | Opus 5.6 | $0.76 | $1.01 |
| Scapeshift and Valakut | A, "both had issues" | Opus 5.6 | $0.85 | $1.75 |
| Volrath's Shapeshifter and Phage | B | Fable 5.2 | $0.67 | $0.99 |
| Auriok Salvagers and Lion's Eye Diamond | B | Fable 5.2 | $0.70 | $1.49 |

The owner on Scapeshift: "Both had issues. 4 veil inone, and in 2a maelvolent rumble feels a little off? Primeval titlan is probably too slow". Four Veil of Summer and Primeval Titan were Fable's deck, Malevolent Rumble was Opus's.

- **No sign that the stronger model brews better.** Fable costs about 1.8 times as much ($1.31 a deck against $0.74). Four pairs can't rule out a small difference.
- Average overlap with the closest known list is 58% for both, so neither is more original.
- These are picks between two decks, not "would you play it?" answers, so they don't compare with the panel's yes rate.
- So neither more checks (v27 to v32) nor a stronger model moved the owner's verdict.

---

## 2026-12-31 · Fable 5.2 at max effort: two tries, no deck

The owner: "Approved to spend the money on the eval. up to 20", then "we have plenty of budget here". Plan: four panel prompts that got one yes in four before, v26, Fable 5.2 at effort max against Opus 5.6 at high, judged blind. It stopped after three brews.

| Brew | Result | Cost | Output tokens |
| --- | --- | --- | --- |
| Phyrexian Processor, Fable max | cut off by my $4 budget after checking a full list | $4.13 | 61,034 |
| Scapeshift, Fable max | lost its connection, was resumed, then used all 64,000 tokens of one answer on thinking | $7.03 | 110,179 |
| Scapeshift, Opus 5.6 high | a deck | $0.85 | 21,854 |

- **No answer to the question.** There is no pair to judge. It says nothing about how good Fable's decks are.
- **Max effort isn't practical in this brewer:** 5 to 8 times an Opus brew without finishing. My estimate of $1 to $2.50 a brew was a guess, and wrong.
- $12.00 confirmed; the answer lost with the connection may have cost up to $2.80 more.
- Fixed: an answer that ran out of room without calling a tool ended the run with no error recorded.
- Not tried: Fable 5.2 at high, the setting every other version here has used.

---

## 2026-12-30 · Stepping back: what a good brewer has that this one doesn't

The owner, on being offered three decks per idea: **"its about trying to see if we can get an AI to be a really good brewer"**. So the single deck has to get better, not the choice.

What the record says: the brewer sees the right cards and passes on them; an AI judge picks the real deck over our brew 53% of the time; inventors' lists have been through real games and ours haven't. That pointed at practice games, in Forge or played by Claude, checked first against the owner's 68 blind panel verdicts. **The owner: "Neither".** Forge was also turned down on 2026-10-24. Closed.

What is left untried is on the thinking side: the brewer has only ever run at effort "high". Fable 5.2 and the two higher levels have never been run (listed as open on 2026-11-11). It is a long shot: Fable 5.1 lost to Opus 5.5 twice here. Built, not run: `brew-one.ts --effort xhigh|max` and Fable 5.2 in the model list. The default stays "high".

---

## 2026-12-30 · A third hidden deck, judged blind: the owner picks a v26 deck

Hidden deck: a 5-0 red Premodern artifact deck from 2026-12-26, closest list in the brewer's data 32 of 60 (Sligh). No list in the full history plays Atog, so there was no finished deck to copy. Prompt: "Red Premodern deck built around Atog and Goblin Welder that uses cheap artifacts for fast damage". Opus 5.6, each version twice, $2.84. The owner saw four shuffled main decks with no versions or scores, was told any number was fine, and answered **"Deck 1"**.

| Shown as | Version | Match with the hidden deck | Closest list | Cost | Owner would play |
| --- | --- | --- | --- | --- | --- |
| **Deck 1** | v26 | 28 | 43% | $0.46 | **Yes** |
| Deck 2 | v32 | 31 | 55% | $0.94 | Not picked |
| Deck 3 | v32 | 26 | 47% | $0.93 | Not picked |
| Deck 4 | v26 | 30 | 50% | $0.52 | Not picked |

- **v32 isn't better, and costs about twice as much.** Averages 28.5 (v32) and 29 (v26). Its look-first step has not run on any real brew: neither draft was 65% one list.
- **The pick wasn't the closest match.** Deck 1 came third of four on matching cards. One pick, but it fits the owner's earlier point: play it first, card match second.
- **The brewer saw the missing cards and passed.** All seven hidden cards tracked came back in some tool result in every brew. Three of the four decks went for Phyrexian Dreadnought plus Fling instead.
- **Read over all of this day's rounds:** v27 to v32 show no gain the tests can see, while two brews of one prompt differ by up to 11 cards. The site stays on v26.

---

## 2026-12-30 · A second hidden deck: every brew copied a known Elves list, so v32 is still untested

The owner: "Let's maybe try another deck?" and "Yeah go for it" to the round. Hidden deck: a 5-0 green Premodern deck from 2026-12-22, closest list in the brewer's data 27 of 60 (Elves, 2026-09-12). Prompt: "Green Premodern deck built around Winter Orb and Gaea's Cradle that locks up the opponent's mana while its own cheap creatures keep working". Opus 5.6, each version twice, $2.96.

| Version | Match with the hidden deck | Shared with that one Elves list | Cost each |
| --- | --- | --- | --- |
| v26 (the site) | 27, 32 | 93%, 88% | $0.41, $0.44 |
| v32 | 30, 31 | 90%, 85% | $1.02, $1.09 |

- **No difference between the versions, at 2.5 times the cost for v32.** Copying the Elves list outright scores 27.
- **The prompt was a bad test.** That Elves list already plays 4 Winter Orb and 4 Gaea's Cradle, so the prompt describes a proven deck and a near copy is a fair answer. The candidate check looked at the hidden deck's cards, not at the prompt's own pair. Check both from now on.
- **v32's new step never ran:** its question needs a win-line card nobody plays, and there was none. That is by design (see v6 and v30), so it stays.
- Bug fixed in `search_cards`, for every version: types sent as one string ("creature elf") matched nothing.

---

## 2026-12-30 · v31's four brews: no clear gain (average 23), and v32 built (not run)

Same two prompts and hidden deck, Opus 5.6, each prompt twice, $5.18. Idea only: 17 and 28. Two cards named: 24 and 23. Average 23; v29 and v30 averaged 21.5. Two runs of one prompt differ by up to 11, so this is not a clear gain.

**Why the search fix did little:** the brewer builds from memory. It opens with card_info on 30 to 70 cards it already has in mind. Of its 50 searches, 49 were by rules text and 5 were cut off. The free check had measured tag searches at 20 results, which this brewer almost never makes.

Nine cards of the hidden deck had been missing. Over the four brews:

| | Cards |
| --- | --- |
| Now played in a final deck | 2 (one in two decks, one in one) |
| Looked up by name in at least two brews, not in a final deck | 4 |
| Only inside another deck's list | 2 |
| Never seen | 1 |

- It never searched for fast mana or for cards that punish casting spells, in any brew.
- Two brews left Stasis (17 and 28), two stayed (24 and 23). **So leaving Stasis isn't the lever it looked like after v30.**
- The 28 was the only brew that opened another prison deck after the question. One brew answered the question without a single search.

**The owner on the 28 of 60 deck** (shown as v31's, not blind; Howling Mine, Black Vise, Winter Orb and Tangle Wire on Ancient Tomb mana): "I think I would? I mean I see why it built that way". A tentative yes. So from here: would the owner play it comes first, the card match second.

**v32** = v31, and after the question the brewer must search three function tags and open two other strategies before it submits again (sent back at most twice). One brew's evidence, so a guess. `brew-one.ts` now saves submissions in order with the searches.

---

## 2026-12-30 · Search was sorted for Commander; v31 built (not run)

After v30, the question was whether the brewer never saw the hidden deck's missing cards, or saw them and passed. The saved brews can't say: they didn't keep searches. `brew-one.ts` now saves every search and what it returned. A free look at the search tool found this instead: **results have been sorted by Commander popularity and cut at 20 since the first version**, a stopgap meant to go once play rates arrived.

`scripts/search-order-check.ts` (free): 58 real lists under 65% of any earlier list, each card searched by its own function tags in the deck's colors, plays counted only from earlier lists. Share of cards shown in the first 20:

| | Cards | Commander order | Most played first | Mixed |
| --- | --- | --- | --- | --- |
| All | 819 | 76% | 93% | 92% |
| Played before | 713 | 77% | 98% | 96% |
| Not played before | 106 | 66% | 62% | 63% |

**v31** = v30 with the mixed order (the two orders take turns), which costs unplayed cards the least. On 30 searches by function for the nine missing cards, three cards move from cut off to shown and none drops out. It shows cards; it doesn't show the brewer will pick them. One of the nine is still missed by the most natural searches because it lacks the tags; not fixed, since that would be a fix for one card.

---

## 2026-12-30 · v30's four brews: no closer (average 21.5 of 60, same as v29)

Same two prompts and hidden deck, Opus 5.6 only, each prompt twice, $5.36.

| Prompt | v28 | v29 | v30, run 1 | v30, run 2 |
| --- | --- | --- | --- | --- |
| Idea only | 18 | 15 | 24 | 15 |
| Two cards named | 22 | 28 | 25 | 22 |

- **No measurable gain.** Opus 5.6 averages 20, 21.5 and 21.5. The same prompt gave 24 and 15, so v29's 28 may have been luck too.
- **The looser unplayed-card limit did its own job:** in run 1 the idea-only deck went 22, 23, 24 through its send-backs, where v29's fell from 22 to 14.
- **What matters is whether it leaves Stasis.** Across v29 and v30, the four 5.6 brews that left average 23, the two that stayed 18.5. Those two described a Winter Orb deck and rejected it by argument, without playing it.
- **Leaving isn't enough.** The decks that left all chose Winter Orb. None has tried the hidden deck's own way of slowing the game and finishing it.
- The test game was against Enchantress in every brew of all three rounds.

---

## 2026-12-30 · v29's four brews: one closer (28 of 60), and v30 built (not run)

Same two prompts, same hidden deck, v29, $5.01 (approved after I had queued it without asking; nothing ran before the yes).

| Prompt | Model | v28 | v29 |
| --- | --- | --- | --- |
| Idea only | Opus 5.5 | 19 | 17 |
| Idea only | Opus 5.6 | 18 | 15 |
| Two cards named | Opus 5.5 | 24 | 25 |
| Two cards named | Opus 5.6 | 22 | **28** (first draft 31) |

- The question was asked in all four. Opus 5.6 left Stasis both times for a Winter Orb deck. Opus 5.5 described a second deck both times, called it worse and sent Stasis again.
- **The one-unplayed-card limit worked against the question.** It sent back both of 5.6's new decks. The idea-only one fell from 22 to 14 in the rewrite. The hidden deck has three such cards.
- The test game's fixes moved two decks away from the target, one card closer on one, no change on one.
- One brew per cell: gaps of a few cards are noise. Free check on older Opus brews: v29's question would fire on 34 of 127 v13 brews, 13 of 99 v22 and 4 of 18 v24, some of them known decks with one new card.

**v30** = v29 with two changes. A deck that has left the list it copied may keep up to three unplayed cards, a reason each, in the revision too; every other deck keeps the limit of one. The question is asked only when the win line needs a card no recent list in the format plays. The limit of three was then checked against real decks (`scripts/own-build-check.ts`, free, newest 400 lists a format, 60-card decks):

| Closest earlier list | Real lists | Unplayed cards, average | More than one | More than three |
| --- | --- | --- | --- | --- |
| 65% or more | 2,631 | 0.03 | 0% | 0% |
| 50 to 65% | 33 | 0.61 | 15% | 0% |
| Under 50% | 25 | 2.56 | 68% | 32% |

So three stays. Only 25 lists are that new, 3 of them Premodern. On saved Opus brews the narrower question fires on 13 instead of 51, and still on all four blind v28 brews. Of the 13, 5 look right and 8 are known decks with one unplayed card; it also now misses two expert ideas (Zur's Weirding, Nether Spirit). Replayed on v29's submissions, v30 would have let through the idea-only 5.6 deck at 22 of 60 that v29 turned into 14. It changes nothing for Opus 5.5, which never left Stasis. All 254 tests pass with the card index.

---

## 2026-12-30 · A blind test on one new deck: 24 of 60, and v29 built (not run)

The owner: "Lets see if we can get the AI to brew really close to this without it knowing what the decklist is, didnt exist in our data base before", with a 5-0 Premodern League deck from 2026-12-29. The deck was kept outside the repo. The closest Premodern list the brewer loads shares 17 of its 60 cards (Stasis), and no list there plays Howling Mine. Two prompts, two models, v28, $3.69.

| Prompt | Opus 5.5 | Opus 5.6 |
| --- | --- | --- |
| Idea only: "A deck that makes both players draw lots of extra cards, then kills the opponent with damage for the cards stuck in their hand" | 19 of 60 | 18 of 60 |
| "Blue-black-red deck built around Howling Mine and Black Vise that keeps the opponent's hand full and kills them for it" | 24 (16 without the two named cards) | 22 (14) |

- Every brew found the kill, 4 Howling Mine and 4 Black Vise, even from the idea alone.
- Every brew put it in Stasis: 42 to 51 of 60 cards from one real list. None played the hidden deck's fast mana, Tangle Wire, Standstill or its finishers.
- The stale check turned down Prosperity in both idea-only brews. It isn't the main cause: all but two of the missing cards were allowed.
- One deck, one brew per cell. The match with one list also marks down a different deck that is just as good.

**v29** = v28 plus one question (`src/harness/borrowed.ts`), asked when a brew is 65% or more one real list and its win line needs a card that strategy never plays: build a second version that isn't that deck, compare, submit the better one. **This is close to v6**, whose cap on every brew lost to v5 3-0 with the owner, so it is limited to new ideas inside old decks, and keeping the old deck with a reason is allowed. It was built after seeing the hidden deck, so a better score on this deck alone won't prove it. `brew-one.ts` now also saves every rejected submission.

---

## 2026-12-30 · v28's first four brews: the owner would play two

The owner approved four v28 brews ($4.57) of the live prompt, "Mono blue skies/stompy deck that has some stax pieces and some creatures to kill with", and judged them without knowing the model: **"Modern A, Premodern A"**, read as yes to those and no to the other two.

| Brew | Model | Steps | Cost | Would play |
| --- | --- | --- | --- | --- |
| Modern A | Opus 5.6 | 8 | $1.11 | yes |
| Modern B | Opus 5.5 | 14 | $0.89 | no |
| Premodern A | Opus 5.5 | 17 | $0.93 | yes |
| Premodern B | Opus 5.6 | 16 | $1.65 | no |

- One yes per model, so no reason yet to change models. Opus 5.6 cost about 50% more here.
- The test game cut 2 Trinisphere from both Modern drafts, where they taxed the deck's own cheap spells, and 3 Gilded Drake from both Premodern main decks.
- Premodern B ended with 3 Masticore beside 12 of its own lock pieces, the "Big whiff" complaint again. They came in with the revision, after the stale check turned down Rishadan Airship.
- The page showed the brewer's one-line plan with each deck. The exact prompt of the earlier Premodern whiff isn't logged, so this isn't a strict rerun of it. The lists are the October 14 data.

---

## 2026-12-30 · v27 and v28 built: cards that fight their own deck, and the test game back (not run)

The owner: "I would very much like to continue to iterate on the ai for deck brewing", and on today's decks: **"It's just not good enough yet"**. No paid run was made.

**Where it falls short.** v26 fixed cards nobody plays. The second live brew ("Big whiff", Premodern) was the other kind: every card is played in the format, and they don't fit each other. Nothing in the live brewer looks for that.

**v27** = v26 plus one question from `submit_deck` (`src/harness/fit.ts`). Code reads the rules text and asks about: a creature that stays tapped, a card that ends up with the opponent, a sweeper that kills 6 or more of the deck's own creatures, land destruction or nonbasic hate that hits its own mana, and cards that need mana every turn beside 4 or more of its own mana locks. The brewer changes the deck or gives a reason, once. No card names in it, and no model call of its own.

**v28** = v27, then v19's test game and one revision. The automatic score dropped v19 (the game itself -0.4), but the owner's blind panel leaned towards it (13 of 17 against v13's 10, not proven), and the live site never had it. The revision now answers to every v27 check.

**The free check** (`scripts/fit-check.ts`, card text from Scryfall):

| Decks | Get a question |
| --- | --- |
| Saved Opus brews, v13 and later | 12 of 289 (4%) |
| Real players' lists (`evals/brewers`) | 5 of 92 (5%) |

- On the "Big whiff" deck it asks about all three things the owner named: Phyrexian Colossus, Gilded Drake, and Masticore under the deck's own locks. The check was written after reading those notes, so this shows it works as built, not that it generalizes.
- It asks real decks as often as brews, so a note is a question and not a sign of a bad deck. It also asks about v13's Extravagant Spirit deck, which the owner liked.
- It speaks up on about 1 brew in 25. It can't lift the average deck much by itself. The test game is the bigger bet.
- The first version flagged 26 brews. Modes a player can skip, sweepers on permanents, and creatures that untap themselves were noise and came out. That was tuned on these same decks.

**Also:** `run-round4.ts` ran v2 without a word when asked for v25 or v26; both are now wired in, with v27 and v28. No saved run was affected (none was made). Claude Opus 5.6 is in the model list at the same price as 5.5, not tried yet. The site stays on v26 and Opus 5.5.

---

## 2026-11-14 · The blurb fallback: trimmed, not thrown away, and logged

The Premodern brew's page showed the fallback blurb ("It wins with Ancient Tomb, Sphere of Resistance, …") instead of 2-3 sentences. The Haiku naming call had failed or returned something out of bounds, and the fallback logged nothing, so the cause can't be known. The owner: "fix".

`src/site/name-blurb.ts` now:

- trims a blurb over 600 characters to its last full sentence, instead of dropping it for the card list;
- keeps a good blurb when only the name runs long (the name then comes from the notes);
- gives the call 800 tokens of room instead of 400;
- logs every fallback's reason to the server log only (`name-blurb fallback: …`, e.g. the stop reason), so the next one can be read in Vercel's logs.

239 tests pass, with stub clients and no paid calls. The API is redeployed.

---

## 2026-11-14 · v26 is live on the site

The owner, on v26's brew of the Faeries prompt: **"Yes, ship v26"**. The site's brew API now runs `brewV26` (`src/site/brewer.ts`) and is redeployed. The deck cache key now carries the brewer version (`deck:v26:…`), so a prompt cached by v24 in the last 24 hours brews fresh instead of returning the old deck. 236 tests pass. The live API answers (checked with the free off-topic request). No real brew was run on production to check it.

Cost to expect: v26's two test brews ran 11 steps each, at $0.62 (v25) and $0.71 (v26). Live v24 brews were $0.32-0.44. The send-backs add steps.

Not done: v26 has no score on the dev or future tests. A dev run is about $9.

---

## 2026-11-14 · v26's first brew: one unplayed card left, kept with a reason

The owner said "Yes, run it". One v26 brew of the same Modern prompt took 11 steps and cost $0.71.

The deck: 4 Ledger Shredder, 4 Subtlety, 4 Harbinger of the Seas, 4 Kitesail Larcenist, 4 Brazen Borrower, 4 Quantum Riddler, 2 Tishana's Tidebinder; 4 Chalice of the Void, 2 Trinisphere, 2 Narset; 3 Force of Negation, 2 Counterspell, 3 Sink into Stupor; 17 Island, 1 Otawara. Saved as `evals/results/round4/one-mono-blue-skies-…-v26-claude-opus-5-5.json`.

The same prompt, three versions (free check on the 10,314 recent Modern lists):

| Version | Copies in no recent Modern list | Closest real list shares |
| --- | --- | --- |
| v24 (live site) | 17 | 19 of 60 (Merfolk) |
| v25 (one send-back) | 6 | 27 of 60 (Merfolk) |
| v26 (every submission, keep one) | 4 | 25 of 60 (Merfolk) |

- The check sent back Warkite Marauder, Hypnotic Sprite, Thorn of Amethyst and Damping Sphere. The brewer swapped in Ledger Shredder, Subtlety and Trinisphere.
- It kept one unplayed card, as allowed: 4 Kitesail Larcenist, "both removal and a flier", since mono-blue has almost no creature removal.
- Faerie Mastermind and Damping Sphere are gone. So is Mutavault, which Harbinger of the Seas would have turned into a plain Island. The deck now plays basic Islands, so its own Harbinger only hurts the opponent.
- Ledger Shredder is in 2 recent lists and Tishana's Tidebinder in 11: real, but rare.

One brew each, so this shows the rule works on the case it came from, not a gain on the tests.

---

## 2026-11-14 · v26: most unplayed cards go, one may stay

The owner's note on v25's brew: **"Still unplayed cards"**. That brew kept 4 Faerie Mastermind with a reason, and 2 Damping Sphere slipped through: v25 checks only once, so the resubmission wasn't checked. Then: **"i dont think ALL unplayed unnammed card are bad, but probably just most of them"**.

The data agrees (free, `scripts/stale-card-check.ts`, now also counting the real decks' own unplayed cards). Real decks play about one card that nobody in the format had played lately and that the request doesn't name: 1.3 cards and 3.8 copies a deck on dev, 1.3 cards and 3.5 copies on the future test. The brewer plays about as many (2.9 and 3.3 copies), but the wrong ones: 17% and 4% match. The live Faeries brew had four such cards, 14 copies.

**v26** = v25 with the check made firmer (`brewV26`, `STALE_KEEP_CARDS`/`STALE_KEEP_COPIES` in `src/harness/stale.ts`):

- Every submission is checked, up to 3 send-backs. After that the deck goes through rather than the brew being lost.
- One such card, up to 4 copies, may stay with a reason. Any more must be replaced with cards real decks in the format play.

236 tests pass. Not run yet. One brew of the owner's prompt is about $0.60.

---

## 2026-11-14 · v25's first brew: the stale Faeries are gone

The owner said "Yes, build and test". One brew of the owner's prompt on v25, in Modern, on the same data as the live site: "Mono blue skies/stompy deck that has some stax pieces and some creatures to kill with". It took 11 steps and cost $0.62. The live v24 brew of the same prompt took 7 steps and $0.44.

What changed, by the free check on the 10,314 recent Modern lists:

- **Stale creatures: 14 copies down to 4.** Spellstutter Sprite, Scion of Oona, Emrakul's Messenger, Vendilion Clique and Glen Elendra Guardian are gone. The 4 left are Faerie Mastermind, which the brewer kept with a reason: "a 2-mana flash flier that Chalice on 1 doesn't hit".
- **In their place, real Modern cards:** Harbinger of the Seas (152 lists; Merfolk's lock piece, in every Merfolk list), Quantum Riddler (2,209), Wan Shi Tong (185), Narset (284) and Force of Negation (1,981).
- **Closer to a real deck:** it shares 27 of 60 cards with its closest real list (Merfolk), up from 19.
- **One flagged card stayed without a word:** Damping Sphere (in no recent Modern list). The check sends a deck back only once, so a card can slip through on the resubmission.

This is one brew against one, and brews vary from run to run. It shows the check does what it was built to do on the case it came from. It doesn't show v25 is better on the tests: that needs a dev run (about $9), which hasn't been asked for. The owner's "would you play it?" is the real judge.

**The owner, asked "Would you play this v25 deck?": "No, still off".** v25 is not shipped; the site stays on v24. Waiting on the owner's notes on what is off.

The deck: 4 Harbinger of the Seas, 4 Faerie Mastermind, 4 Quantum Riddler, 4 Subtlety, 3 Brazen Borrower, 2 Wan Shi Tong; 4 Chalice of the Void, 2 Trinisphere, 2 Damping Sphere, 2 Narset; 4 Counterspell, 3 Force of Negation, 3 Sink into Stupor; 16 Island, 2 Mutavault, 1 Otawara. Saved in `evals/results/round4/one-mono-blue-skies-stompy-deck-that-has-some-stax-pieces-and-so-v25-claude-opus-5-5.json`.

---

## 2026-11-14 · The owner's second live brew: "Big whiff" (Premodern), and v25 built

**v25 is built, not yet run.** v25 = v24 plus one send-back from `submit_deck`: main-deck spells no list in the format played in the last 90 days, not new, and not named in the request, must be replaced or kept with a reason (`src/harness/stale.ts`, 5 new tests, 233 passing). A free dry run on the owner's Modern Faeries brew flags exactly its stale creatures: Spellstutter Sprite, Faerie Mastermind and Scion of Oona (4 each), Emrakul's Messenger (2), plus Damping Sphere (3). The one paid test of the same prompt did not run, because the local Anthropic key was rejected (401). Nothing was spent.

**The second live brew** (Premodern, v24, 5 steps, $0.32): "Mono-Blue Stompy Stax". 4 Tinker, 3 Masticore, 1 Phyrexian Colossus, 1 Karn, 1 Morphling, 2 Gilded Drake; 4 Sphere of Resistance, 4 Tangle Wire, 3 Winter Orb, 2 Powder Keg; 4 Mind Stone, 2 Thran Dynamo, 4 Ancient Tomb, 3 City of Traitors; Impulse, Counterspell, Mana Leak, Annul. The owner, line by line:

- "It has tinker for this collosus, but no way to untap it" (Phyrexian Colossus doesn't untap unless you pay 8 life).
- "Gilded drake for basically no reason?"
- "Lots of stacks and 3 masticores that is heavily dependant on mana" (Winter Orb, Tangle Wire and Sphere tax the deck's own Masticores).
- "Big whiff"

**v25 would not have caught it.** Every card is played in Premodern lately (free check: Colossus in 3 of 2,251 recent lists, Gilded Drake 5, Masticore 96). These misses are about fit: a card's drawback with nothing to cover it, a card with no job, lock pieces that choke the deck's own threats. That is the gap every earlier check pointed to ("choosing which cards fit").

**Also found:** the blurb on this deck is the fallback ("It wins with Ancient Tomb, Sphere of Resistance, ..."), so the Haiku naming call failed or gave a reply out of bounds. The fallback leaves no log line, so the cause can't be read yet.

---

## 2026-11-14 · Stale cards: a flag only for cards the request didn't name

The owner chose to check the "flag stale cards" fix first (free, `scripts/stale-card-check.ts`). **Stale** means a nonland card that no list in the format played in the 90 days before the brew, released more than 180 days before it (so new cards are not stale). The check reads saved brews: v22's three dev runs (holdout-v2) and v13's two future-test runs (future-v2; v22 has none there).

**Step 1, every stale card.** The brewer plays stale cards often: 43 of 63 dev builds and 25 of 28 future-test builds. About half of those copies are cards the real deck also plays: 51% on dev, 46% on the future test, 41% on its six new archetypes. That is the test's nature, since inventors build new decks around cards the format had forgotten (Creative Technique, Arclight Phoenix, Thud). A flag on every stale card would push the brewer off right cards half the time. Not built.

**Step 2, stale cards the request didn't name.** Most of the right stale picks are cards the request names. The stale cards it didn't name are rarely right: 17% on dev (0.5 of 2.9 copies a brew), 4% on the future test (0.1 of 3.3), and none on the six new archetypes (0 of 3.3). The owner's Faeries brew is this case: 14 copies of four Faeries nobody asked for.

**Caveat:** the "didn't name" split was chosen after seeing step 1's numbers on both tests (not tuned deck by deck, but not fixed in advance either). And the check shows only that these cards are wrong, not that the brewer would find right ones in their place. That needs a brew.

**Proposed, not started:** v25 = v24 plus a check that names each stale card the request didn't ask for and asks the brewer to replace it, or keep it with a reason. First one brew of the owner's Faeries prompt (about $0.45), then a dev run (about $9) if it looks right. The cost side is small: the brewer gets only 0.5 and 0.1 such copies right today.

---

## 2026-11-14 · The owner's first live brew: a creature suite "from like 2014"

The owner's prompt on the live site: "Mono blue skies/stompy deck that has some stax pieces and some creatures to kill with". It brewed in Modern: 7 steps, 2 minutes, $0.44. The deck is legal. It plays 4 Chalice of the Void, 2 Trinisphere, 3 Damping Sphere and 4 Counterspell, with a Faeries creature base: 4 Spellstutter Sprite, 4 Scion of Oona, 4 Faerie Mastermind, 3 Brazen Borrower, 2 Vendilion Clique, 3 Glen Elendra Guardian, 2 Subtlety, 2 Emrakul's Messenger. The owner: **"the creature suite is from like 2014"**.

The data agrees (free check on `data/reference-lists.jsonl`, 10,314 Modern lists from 2026-07-17 to 2026-10-14):

- No Modern list in those 90 days plays Spellstutter Sprite, Scion of Oona, Faerie Mastermind or Emrakul's Messenger. Spellstutter Sprite lives in Pauper Faeries (372 lists). Vendilion Clique and Glen Elendra Guardian appear in one Modern list each.
- Modern's real mono-blue creature deck is Merfolk (14 lists): Harbinger of the Seas, Lord of Atlantis, Master of the Pearl Trident, Tide Shaper and Tishana's Tidebinder. It is also the closest real deck to the brew, sharing only 19 of its 60 cards.
- The stax pieces are real Modern cards, but from Eldrazi Tron (Chalice in 217 lists, Trinisphere in 290).

**Reading:** the request named no cards and no archetype that exists in Modern ("skies", "stompy"), so the brewer had no real shell to build on and filled the creature slots from memory: Lorwyn-era Faeries. This is the weak spot the idea-named tests found (2026-11-11): the brewer is much better when the request points at real cards. The site asks no questions, so it gets requests like this one.

**Also found:** the brew data ends on 2026-10-14, a month before launch. The site has no data refresh yet (D-005: by redeploy).

Nothing changed yet. Possible fixes, not chosen: flag cards nobody in the format has played lately, so the brewer must justify or replace them; or steer open requests to the nearest real archetype in the format's colors (here Merfolk). Either needs a free check on saved brews first.

---

## 2026-11-14 · A progress bar that moves only on real events

The owner asked for a real progress bar. A true percentage can't be known, because the brewer decides how many steps a deck takes: the first real brew took 8, and the limit is 40. So the bar moves only when something real happens, and each status event now carries how far along the brew is (`src/site/progress.ts`):

- **6%:** the brew starts (loading the card pool and lists, reading the format). A new line, "Warming up the forge", covers what used to be about 10 silent seconds.
- **Each brewer step:** closes 18% of the gap left to 85%, so 8 steps reach about 70% and 15 about 81%. The bar can't reach the end early, however long the brew runs.
- **87%:** the step that submits the deck.
- **93%:** naming the deck and writing its blurb, with a new line, "Naming your deck".
- **100%:** the deck arrives.

Between events the page creeps the bar forward slowly, at most 6 points past the last real position and never past 97%, so a long step doesn't look frozen. The one stretch still covered mostly by the creep is the brewer's own write-up after it submits the deck (about 37 s on the first brew), which reports no steps.

Built and tested with the fake brewer, so it cost nothing: 228 API tests, plus 51 unit tests and 9 browser tests on the site. Not yet seen on a real brew.

---

## 2026-11-14 · The caps come off

The owner's first brew of their own on the live site ("Mono White Control Deck with Armageddon, some artifacts to produce mana, Decree of Justice, and maybe some removal and stuff") got "You've brewed your two decks for today." The launch checks had used both of the day's per-visitor brews from the same address: the Upstash test and the first real brew. The owner: "hit this immediately lets remove the cap".

Both caps are now set to 1,000,000 (env vars `BREW_PER_IP` and `BREW_DAILY_CAP` on the API project), and the API is redeployed. The code and the counters stay, so a cap can come back by changing two numbers and redeploying. The off-topic check and the 24-hour cache still run before every brew. Spend is now bounded only by the Anthropic account's own monthly limit. A brew costs about $0.32. The redeploy and its checks were free.

---

## 2026-11-13 · The site is live: decklists-ai-site.vercel.app, and the first real brew on it ($0.32)

The proof-of-concept site from the 2026-11-13 plan is deployed. Two Vercel projects:

- **The page:** https://decklists-ai-site.vercel.app (repo `131ackknight/decklist-ai-site`).
- **The brew API:** https://decklists-ai-api.vercel.app/api/brew, the `/api/brew` route in this repo. It streams friendly status lines, then the deck, as Server-Sent Events. It accepts browser calls only from the site.

Built in six slices, each in a fresh chat, with a fake brewer (a saved deck, replayed) so no build step spent money. The guard in front of every brew: a Haiku check turns away requests that aren't for a deck, the same request within 24 h comes back from a cache, and caps allow 10 new brews a day site-wide and 2 per visitor. Counters and cache live in Upstash Redis (free tier). If the store can't be reached, the API refuses to brew rather than run without caps.

**The first real brew,** after the owner said "Yes, run it": "Mono-red burn in Modern" with the Modern chip, typed into the live page at 01:40 UTC on 2026-11-14 (evening of the 13th, US time). The brewer (harness v24, Opus 5.5) took 83 s and 8 steps and cost **$0.3195**. Two small Haiku calls (the request check, and the deck's name and blurb) add under a cent. The page showed the deck 92.5 s after the click. The free legality check (`checkDeck`) found no errors and no warnings.

The deck, as the page showed it ("Mono-Red Burn", Modern, 60 + 15): 4 Goblin Guide, 4 Monastery Swiftspear, 4 Eidolon of the Great Revel; 4 Lightning Bolt, 4 Skullcrack, 3 Searing Blaze; 4 Boltwave, 4 Lava Spike, 4 Rift Bolt, 4 Skewer the Critics; 2 Seal of Fire; 9 Mountain, 4 Barbarian Ring, 2 Bloodstained Mire, 2 Wooded Foothills, 2 Arena of Glory. Sideboard: 3 Smash to Smithereens, 2 Roiling Vortex, 2 Surgical Extraction, 2 Damping Sphere, 2 Searing Blood, 1 Pyroclasm, 2 Magebane Lizard, 1 Soul-Guide Lantern. It is a standard Burn shell. The "how it wins" line it got: early hasty attackers, then cheap burn to the face, aiming to win by turn 4.

What the launch turned up:

- **A local key file nearly shipped with the API.** `next build` loads `.env.local`, and Vercel's builder copies every env file the build loaded into the function bundle. Trace excludes don't help, because their globs skip dotfiles. Caught before the first deploy by listing the function's files. The fix: the API is built with `.env.local` moved out of the folder, then deployed prebuilt. No deployment ever held it.
- **The API deploys only from the owner's machine.** The brew data it reads (about 65 MB of Decklist Data exports) is private and gitignored, so a build from GitHub would have no data. Git is disconnected on that Vercel project; the page's project builds from GitHub as usual.
- **The brew cost less than planned:** $0.32 against the $0.45 estimate (the estimate was from earlier v13 runs). Each real brew now writes its cost and time to the server log, never to the page.
- **The first status line takes about 10 s.** A cold start loads the card index and lists, then the Haiku check runs. The page covers the wait with flavor lines ("Pondering the multiverse"). The last 37 s also showed only flavor lines, after "Sleeving up the final list", while the deck was reviewed and named.
- The three keys first went to the page's Vercel project instead of the API's. They were never exposed, since server-only variables never reach the browser. They were added to the API's project, then the brew ran.
- Next.js 16.4.0 (this repo) stops every other build with a security-upgrade notice; a retry builds. The upgrade is still open.

Spend: $0.32 (plus under a cent of Haiku). Every check before that, on the live URLs in fake mode, was free: the stream, cross-site refusal, the off-topic refusal, the shared cache, and screenshots at phone and desktop width.

---

## 2026-11-13 · Planning the proof-of-concept site: one prompt, no questions back

The owner: "We are going to build our site for the decklist AI proof of concept." A single-page tool: type a request, get a deck, no follow-up questions; while it works, friendly lines like "Pondering the multiverse" and no reasoning on screen; the deck as a list or a visual view; modern and sleek. Planned with the owner's planning skill (the-right-way): one question at a time, then a build pack. Free; nothing built or run yet.

Where it lives: a new public repo, `decklists-ai-site`, for the page. The brewer stays here, behind a new `/api/brew` route, so the research code stays apart from the site. Both run on Vercel Pro (a brew can take 7.7 minutes; Pro allows 800 seconds). A brew needs only about 65 MB of this repo's 673 MB `data/` folder, which fits in a Vercel function.

The main decisions: open to anyone, with a safety cap of 10 brews a day and 2 per visitor (the owner: "we wont promote this"); optional format chips, otherwise the format is read from the prompt; status lines tied to the brewer's real steps, shown in friendly words (meta lookups become "Scouting the metagame"); a cheap Haiku check turns away requests that aren't for a deck, and a repeat request within a day comes from a cache; the result opens on a grouped list with the deck's name and a short "how it wins" note, with a toggle to card images; a dark, glassy look.

This replaces the 2026-11-12 plan (`docs/SITE_PLAN.md`) for now. That plan had guided steps that ask for every key card, chat, a gallery, and no limits. The cost of asking no questions is known: the brewer scored 11 to 14 points higher when the request named every card the deck is built around (2026-11-11), and this page doesn't ask for them.

Six slices, built one per fresh chat, with no paid calls until the last one: the page, the API stream with a fake brewer, the guard and caps, the brewing screen, the result views, then deploy and one real brew (about $0.45) on the owner's yes. The plan is in `decklists-ai-site/build-plan/`.

---

## 2026-11-12 · A fresh prompt: "Build me a Mono White Stax deck in Premodern"

The owner: "Use the decklist AI harness so we can ask: Build me a Mono White Stax deck in predmoern" (Premodern). One brew, `scripts/brew-one.ts --harness v13` (the same as v22 outside Standard), $0.48, 10 steps. Saved in `evals/results/round4/one-build-me-a-mono-white-stax-deck-in-premodern-v13-claude-opus-5-5.json`.

The brewer said up front it was a brew: no recent Premodern list is a mono-white stax deck. It built white creatures first, then the lock: 4 Armageddon, 4 Winter Orb, 3 Tangle Wire, with 4 Mox Diamond, 3 Mishra's Factory and 2 Ancient Tomb for mana after the reset, 4 Rishadan Port and 2 Wasteland. Creatures: 3 Mother of Runes, 4 Silver Knight, 4 Whipcorder, 3 Glowrider, 4 Exalted Angel; 4 Swords to Plowshares. 23 lands (12 Plains).

Free checks after the run: all 22 cards (main and sideboard) are Premodern-legal in the card index. In the 2,251 Premodern lists in the data, 256 play Armageddon or Winter Orb, almost all Terrageddon (127); only one is mono-white (a White Weenie list, 2026-07-28). The brew shares its creature base with that list (Mox Diamond, Exalted Angel, Silver Knight, Whipcorder, Swords, Factory, Port, Wasteland, Armageddon); Winter Orb and Tangle Wire come from Welder Prison. Weak spots it named itself: Glowrider taxes its own Swords and Armageddon, and 16 white sources is below White Weenie's usual 19. The owner, on seeing the list: **"Pretty good"**.

---

## 2026-11-12 · Planning the site: about 25 questions, one plan

The owner: "Build me a site that is going to use the decklist ai harness. To get great decklists. It needs to be amazing UX. So ask me a ton of questions do it right." Free; nothing built or run yet.

Five rounds of questions, answered by the owner, written up in `docs/SITE_PLAN.md`. The main decisions: players first; free with no limits and no accounts; all seven formats; harness v24 (it accepts more than 6 named cards, which a card picker can easily send); a chatbot-style text box on the homepage that fills in guided steps (format, key cards, play style) to check before brewing; a live build feed while it runs; a visual deck-and-plan result page with a sideboard labeled as a draft; export, share, rate and a chat box for changes; a gallery of brews someone said they'd play; a playful MTG look; Vercel for the site and a small worker box for the few-minute brews.

Two course corrections during the questions. The owner first picked guided steps over free text, then asked for a chatbot-style box on the homepage; the plan joins them (the box fills in the steps). The owner first picked "free, capped", then chose no limits at all; the plan keeps that and suggests a monthly spend limit on the Anthropic account as the owner's own safety net.

Why the steps ask for every key card: the idea-named tests (2026-11-11) measured the brewer 11 to 14 points better when the request names every card the deck is built around.

---

## 2026-11-11 · Going public, second pass: findings, methods, figures from the scoreboard, a script index, CI

The owner: **"Yes, go on"** (to "Go on to the second pass: findings page, methods page, charts in the repo and CI?"). Free. Nothing in the brewer or the tests' content changed.

- **`docs/FINDINGS.md`:** nine findings, each with its numbers, how sure it is and where it comes from, and a list of what is not known. It includes what didn't work (the versions since v13, the three land fixes) and the mistakes the process caught.
- **`docs/METHODS.md`:** how a test deck is chosen, one test step by step, the other views of the score, the yardsticks, frozen tests, the keep-or-drop rule, noise, rules before runs, the register, the owner's judging, and the known weaknesses.
- **The figures are now generated.** `scripts/figures.ts` (`pnpm figures`) reads PROGRESS.md sections 2h, 2i and 7a and writes four SVGs to `docs/figures/` (`evals/figures.ts`, 9 new tests). They need nothing outside the repo and can only show numbers the scoreboard prints. The three pictures drawn by hand-run scripts in the first pass are gone.
- **For that, section 2i got a per-deck table** (the model alone, the brewer and the lead on each deck, both given every signature card).
- **`scripts/README.md`:** all 66 scripts in four groups (13 that call the model, 13 for scoring and reports, 16 builders, 24 one-question checks), each with the first sentence of its own header.
- **CI** (`.github/workflows/verify.yml`): on every push, a fresh clone runs the typecheck, the tests and `pnpm figures`, and fails if the redrawn figures differ from the committed ones. A second job, started by hand, downloads the card data and runs every test.
- **The two test files that need the downloaded card index now skip without it** instead of failing. Checked on a fresh clone with no data: typecheck passes, 157 tests pass, 25 are skipped, figures redraw identically. With the index, all 182 run.
- README updated to match: the SVG figures, the two new pages, the script index, the rerun steps and a CI badge.

**Not done.** HANDOFF.md and PLAN.md stay at the top level: the log and the notes point at them by name. The build log itself is untouched apart from this entry.

**Still the owner's before publishing:** the quoted words in this log, `evals/brewers/`, and a read of the README's "How it was built". Making the repo public is the owner's click.

## 2026-11-11 · Getting ready to go public: the pre-publish pass

The owner: "Was thinking to make this repo public, and so other people who may hire me may see the eval stuff. Should we clean up as well as make it how youd expect a researcher to look like?" Then **"Yes, start"** (to a pre-publish pass: README, license and small fixes). Free.

**Checked before touching anything (read-only).**
- No API keys, tokens or database URLs in the files or anywhere in the history (every commit searched for the usual key shapes). `.env.example` holds empty values.
- The private decklist exports under `data/` were never committed.
- The 397 judging answers in `evals/answers/` hold ratings only: no account ids, no emails.
- The owner's personal email is the author of all 268 commits.
- On a fresh clone the install and the typecheck pass; 141 of the 173 tests pass with no data at all, and all 173 once the card index exists. I copied the built index in for that check; I did not re-download it from Scryfall.

**The owner's two decisions.** No license: the repo is for reading, all rights reserved. The commit email stays: rewriting it would change every commit id, and the run register ties each run to the commit that made it.

**Done.**
- **README.md rewritten** from a 15-line product pitch: the question, how one test works, six findings with their numbers, three charts, how the work was done, a map of the repo, what a visitor can and can't rerun, how it was built (with Claude Code, and who did what), limits, rights.
- **Three figures in `docs/figures/`.** They were drawn by throwaway scripts from the numbers in PROGRESS.md sections 2h and 2i: pictures of the scoreboard, not outputs of it. Drawing them from the result files inside the repo is for the next pass.
- The local path in `evals/results/round4/logs/playtest.log` is gone (5 lines of a stack trace).
- `package.json` says `UNLICENSED`.
- This log and the scoreboard now say that claude.ai links are private pages, and where their answers are exported.
- A list of the lines in this log that quote the owner, for the owner to skim before publishing (given to the owner; not in the repo).

**Not done, and whose call it is.**
- **The owner's quoted words stay as they are** until the owner has read them.
- **`evals/brewers/` holds 94 files of two named players' public decklists** (used for v7's example brews). Whether they are published is the owner's call.
- **A visitor can't recompute the scores:** the scoring needs the decklist exports. Whether to publish the answer-key lists for the 35 test decks is the owner's call.
- **Making the repo public is the owner's click.** Nothing here changed its visibility.

**Next pass, not started:** a findings page and a methods page, the charts generated in the repo, an index of the scripts, the tests running on a fresh clone in CI, and the working notes (HANDOFF.md, PLAN.md) moved under `docs/`.

## 2026-11-11 · The idea-named tests get a standing place on the scoreboard (2i)

The owner: **"Yes, add them"** (to "Add the idea-named tests to the scoreboard as standing tests?"). Free. Nothing in the brewer or the tests changed.

- **The scoring moved to shared code,** `evals/idea-tests.ts`. `scripts/idea-test-check.ts` prints the per-deck view from it and `scripts/scoreboard.ts` the totals. Rerun after the move, both reports give the numbers logged above, to the decimal.
- **PROGRESS.md section 2i** has three tables, for dev and the future test: the level over every deck (3 cards named against every signature card named, whole deck and without lands, with the inventors); the gain on the decks whose request changed, with its range; and the brewer over the model alone, split by whether the deck appeared after the model's training.
- **Its first lines say what it is not:** these tests ask a different question from holdout-v2 and future-v2, a score here is never a higher score there, and section 2b's verdicts don't use them.
- **What it does not have yet:** a base with repeat runs. Every deck has one build, so a change to the brewer can't be judged on these tests until the base has 3 runs on them (about $9 a dev run on v24). Not asked for, not started.
- Two numbers in the "Only 4 cards better?" entry were my hand sums and were a rounding step off the script's: the model alone on the 2 newer dev decks is 32.4 (not 32.5), and the 3-card split is +7.6 and +14.9 (not +7.7 and +15.0). Corrected in place.

## 2026-11-11 · The idea-named test on the future test: the jump holds (48.1 to 60.3), and the brewer's lead over the model alone is on the decks the model has not seen

Paid, under the owner's "Yes, run it" (about $6.50 offered): **$3.20** (the model alone $0.38, v24 $2.82; 6 decks each, none failed). Half the offer, because 6 of the 12 changed requests are dev's and their builds were reused. `scripts/idea-test-check.ts --future --decks` prints everything below.

**1. The jump holds.** The 12 decks whose request changed: one idea-named build each, against v13's 2 saved runs on the 3-card request.

| 12 decks | 3 cards named | Every signature card named | Gain (95% range) | Inventors |
| --- | --- | --- | --- | --- |
| Whole deck | 46.3 | 60.6 | **+14.3 (+4.0 to +24.6)** | 73.8 |
| Without lands | 46.4 | 62.0 | +15.7 (+7.4 to +24.0) | 74.3 |
| Points from lands | 15.0 | 18.8 | +3.8 (-1.9 to +9.4) | 23.1 |
| Points from the cards the old request hid | 5.6 | 17.6 | +11.9 (+7.2 to +16.6) | 14.9 |
| Points from the other spells | 25.6 | 24.3 | -1.4 (-5.6 to +2.8) | 35.7 |
| Added | 13.5 | 20.3 | +6.8 (+1.6 to +12.1) | 32.5 |

- By rule 1 (+5 or more, range clear of zero) the jump holds. 11 of the 12 decks scored higher.
- **Over all 14 future-test decks: 48.1 to 60.3** (without lands 48.4 to 61.9; inventors 72.4). The owner's target on this test was 60. It is reached by the request, not by a better brewer.
- The model alone: 32.9 to 51.9 on the 12, +19.0 (+13.2 to +24.8); 33.7 to 50.0 over all 14.
- As on dev: the gain is the named cards (+11.9); lands (+3.8) and the other spells (-1.4) did not clearly move.

**2. The 6 requests dev has not seen** (rule 2; 6 decks decide nothing alone): the brewer 48.5 to 61.7, +13.2 (-2.8 to +29.2); without lands +14.9 (+0.8 to +28.9). The model alone 37.8 to 52.2, +14.4 (+4.5 to +24.3). The same size as everywhere else; one deck (Pioneer Boros Aggro, +41.4) makes the range wide.

**3. The lead over the model alone, with the idea named** (rule 3, the split fixed before the run):

| Decks | The model alone | The brewer | The brewer ahead by |
| --- | --- | --- | --- |
| All 12 | 51.9 | 60.6 | +8.7 (+1.3 to +16.1) |
| The 4 that appeared after the model's training ended | 33.4 | 55.9 | **+22.6 (+11.0 to +34.1)** |
| The other 8 | 61.2 | 62.9 | +1.8 (-2.4 to +5.9) |

- The four: Boros Dwarves +26.7, Jund Sacrifice +26.3, Pioneer 4c Control +25.6, Gearhulk +11.7. The last two are the new builds; the split was not fitted to them.
- **On those four the lead is mostly lands.** The model alone scores 4.5 points from lands, the brewer 23.0. Without lands the lead is +7.0 (-8.4 to +22.4). The model alone does not know which lands, or which cards, a format has after its training.
- On the 8 decks the model could have seen, the harness adds nothing that shows: +1.8, and +1.9 without lands.
- Without lands over all 12: +3.6 (-1.7 to +8.9).

**4. What is left to the inventors with the idea named** (12 decks, whole-deck points): 13.2. The other spells 11.4, lands 4.3, the signature cards -2.7 (the brewer plays more copies than the first lists did). On dev it was lands 6.6 and other spells 7.6. On both, ordinary card choices are now the biggest piece.

**5. My guesses.** The brewer +9: it is +14.3. The model alone +11: +19.0. The lead with the idea named, +9 over all 12: +8.7. About +20 on the four after-training decks: +22.6. About +4 on the other 8: +1.8. "+15 or more on each of the two new after-training decks": Pioneer 4c Control +25.6, Gearhulk +11.7, so one of two.

**6. Limits.** One build a deck. Four decks carry the after-training result, and "could have seen in training" for the other 8 is the test's cutoff date, not something measured. v13 built its 3 Standard decks with today's legality and v24 with the date's, as said before the run.

**What it adds up to.**
- **Naming the whole idea is worth 13 to 14 points to the brewer on both tests.** It is the largest gain in the project, and it comes from the request.
- **The harness's job is what the model can't know.** Where the model could have seen the deck, it builds it as well alone. Where the deck is newer than its training, the brewer is 22.6 points ahead, mostly because it knows the format's lands and legal cards as they are on the day.
- So the product needs both: a request that carries the whole idea, and the harness for anything recent.

**Decision:** nothing kept or dropped; protocol-v4 and holdout-v2 stand. Open: whether the idea-named tests get a standing place on the scoreboard, and the request box.

## 2026-11-11 · The idea-named test on the future test: the rule, before the run

The owner: **"Yes, run it"** (to "Run the idea-named test on the future test's 12 decks for about $6.50?").

- **It costs half of that.** 6 of the 12 changed requests are word for word dev requests that are already built, with the same cards, date and data: Boros Dwarves, Jund Sacrifice, Persist, Fanatic Eldrazi, Metalcraft, Inside Out. Those builds are reused. Only the 6 requests that are new get built: Gearhulk, Fight Rigging, Pioneer Boros Aggro, Pioneer 4c Control, Riddlesmith Combo, Rector Combo. About $3.30 (the model alone about $0.40, v24 about $2.90), capped at $0.80 and $3.40.
- **The test:** `future-idea-v1`: future-v2's 14 decks, dates and scoring (the lists from a week after the deck appeared), with every signature card named. 12 requests change.
- **What is compared,** as on dev: the brewer's idea-named builds against v13's 2 saved runs on the 3-card request, and the model alone against its 1 saved run. Known before the run: v13 built the 3 Standard decks with today's Standard legality and v24 with the date's, so the Standard decks flatter v24 a little.

**The rule.**
1. **The jump holds** if the brewer's gain on the 12 decks is +5 or more with a range clear of zero.
2. **The 6 new requests** are the part dev has not seen. I report them separately; 6 decks decide nothing alone.
3. **The lead over the model alone, with the idea named,** is reported for all 12, and split in a way fixed here: the 4 decks that appeared after the model's training ended (the ones the post-cutoff test uses: Gearhulk, Boros Dwarves, Jund Sacrifice, Pioneer 4c Control) and the other 8. Two of the four are already built (the brewer +28 on each); the two new ones are the test of that lead.

**My guesses.** The brewer gains about +9 on the 12 decks and the model alone about +11. With the idea named, the brewer leads the model alone by about +9 over all 12: about +20 on the 4 decks from after its training and about +4 on the other 8. On each of the two new after-training decks, +15 or more.

## 2026-11-11 · "Only 4 cards better?" The lead over the model alone depends on whether the model could have seen the deck

The owner, on the idea-named result: "So compared to the model we are only 4 cards better???" and "if we have only achieved +4 then we are failures here". Free: the per-deck numbers of the run above, no new measurement.

**On average, yes.** With the whole idea named the brewer is +6.2 points over the model alone on the 18 decks, which is 3.7 cards of 60. With 3 cards named it is +8.5, about 5 cards.

**But the dev test is where the model alone looks best.** 19 of the 21 dev decks appeared before the model's training ended (June 2026, the date the post-cutoff test uses), so it has probably read about them. Splitting the 18 decks by that, whole idea named:

| Decks | The model alone | The brewer | The brewer ahead by |
| --- | --- | --- | --- |
| 16 that appeared before the model's training ended | 50.2 | 53.7 | +3.4 points (2 cards) |
| 2 that appeared after (Boros Dwarves, Jund Sacrifice) | 32.4 | 60.6 | +28.2 points (17 cards) |

- **This split was made after seeing the result, and one side is 2 decks.** It is a lead, nothing more.
- It agrees with what was measured on 2026-11-10 with the 3-card request (PROGRESS.md 2a): the brewer over the model alone +8.8 on dev, +14.3 on the future test (about 9 cards) and +23.7 on the 6 decks from after the training cutoff (about 14 cards).
- With 3 cards named, the same split today: +7.6 on the 16 older decks, +14.9 on the 2 newer ones.

**The reading I gave the owner.** On decks the model already knows, the harness adds little, and nothing built since v13 has added anything. On decks from after its training, which is the real job (a deck that doesn't exist yet, with cards the model has never seen), the brewer has been far ahead every time it was measured. How far once the whole idea is named is not settled: the future test with the idea named would measure it.

**A side check I am not quoting yet.** By the card pool of each deck's date, 8 of the model alone's 18 idea-named decks play a card that was not legal in the format or not printed yet (39 copies); none of the brewer's 18 do. But the same check flags cards the requests themselves name (Spell Snare for Temur Harmonizer, Badgermole Cub for Aang), so the Standard date check needs a closer look before this count means anything.

## 2026-11-11 · The idea-named test, the result: with the whole idea named, the brewer goes from 42.7 to 53.7

Paid, under the owner's second yes ("Yes, finish it", about $5.50, capped at $6): the other 11 decks on v24 cost **$5.27**, none failed. The whole test cost **$14.08** (the model alone $1.09; the brewer's stopped run $7.25, of which $4.54 went on decks lost to the bug; v24 $5.74), plus the two cut-off calls. `scripts/idea-test-check.ts --decks` prints everything below.

**1. The brewer, the 18 decks whose request changed.** One run with every signature card named (v22's 6 clean builds and v24's 12) against v22's 3 saved runs on the 3-card request, paired by deck.

| 18 decks | 3 cards named | Every signature card named | Gain (95% range) | Inventors |
| --- | --- | --- | --- | --- |
| Whole deck | 41.6 | 54.4 | **+12.8 (+5.2 to +20.5)** | 66.8 |
| Without lands | 39.6 | 55.4 | +15.8 (+8.6 to +23.0) | 64.6 |
| Points from lands | 15.9 | 18.2 | +2.4 (-2.0 to +6.7) | 24.8 |
| Points from the cards the old request hid | 3.2 | 16.9 | +13.7 (+9.5 to +18.0) | 15.1 |
| Points from the other spells | 22.6 | 19.3 | -3.3 (-5.9 to -0.7) | 26.9 |
| Added | 11.7 | 21.4 | +9.6 (+5.1 to +14.1) | 31.5 |

- **By the rule set before the run, this is a big jump:** +5 or more with a range clear of zero. 15 of the 18 decks scored higher.
- **Over all 21 dev decks: 42.7 to 53.7** (without lands 40.8 to 54.3). The estimate from the ceiling check was 52.8. The gap to the inventors goes from 23.0 to 12.0.
- **The gain is the named cards themselves** (+13.7). The builds play all 4.3 newly named cards a deck, 14.6 copies. They push out a few other right cards (-3.3).
- **The lands did not clearly move** (+2.4, range through zero). Two decks got their mana back with the idea (Dimir Excruciator +20.1 land points, Jund Sacrifice +25.4); three lost lands (Creative Technique -9.2, Living Death -7.6, Fanatic Eldrazi -7.4). That matches the free check: lands follow the idea in some decks and not in others.
- **Three decks went down:** Fanatic Eldrazi -14.1, Living Death -6.9, Reanimator -1.2. The biggest gains: Dimir Excruciator +43.7, Jund Sacrifice +40.6, Metalcraft +30.8, Cosmogoyf +30.0, Inside Out +22.5.

**2. The model alone and the brewer, side by side** (18 decks):

| Whole deck | 3 cards named | Every signature card named |
| --- | --- | --- |
| The model alone | 33.2 | 48.3 |
| The brewer | 41.6 | 54.4 |
| The brewer over the model alone | +8.5 (+3.8 to +13.1) | +6.2 (+0.8 to +11.6) |
| The same, without lands | +7.1 (+2.4 to +11.8) | +2.2 (-2.4 to +6.8) |

- **Naming the idea is worth more than the harness.** The model alone with the idea (46.8 over all 21 decks) beats the brewer without it (42.7).
- **With the idea given, the harness's lead is mostly lands.** It is still clear on the whole deck (+6.2) and no longer clear on the spells (+2.2). The brewer has 18.2 land points against the model alone's 14.0.

**3. What is left to the inventors, with the idea named** (18 decks, whole-deck points): 12.4 in all. Lands 6.6, the other spells 7.6, and the signature cards -1.8 (the brewer plays more copies of them than the inventors' first lists did).

**4. My guesses.** The brewer +8: it is +12.8. The hidden cards +9: +13.7. The other spells -2: -3.3. Lands +1: +2.4. The model alone +6: +15.1. The brewer's lead over the model alone "stays near +8.9": it fell to +6.2, and on spells to +2.2. I was too low on every gain and wrong about the lead.

**5. Limits.** One run. Dev decks only: the future test has not been run on these requests. 6 of the brewer's 18 builds are v22 and 12 are v24, which differ by one number in a tool's schema. And it is a different question from holdout-v2, never a higher score on the same one: protocol-v4 and every kept or dropped verdict stay as they are.

**What it means.**
- The 23 points were two jobs. Guessing the idea from 3 cards was about 11 of them. With the idea given, the brewer is 12 points from the inventors on dev.
- For the product: the request should carry the whole idea. A user knows it; the brewer can't guess it.
- For the harness: what is left is lands and ordinary card choices, about 7 points each on these decks. And the harness adds less than it seemed once the model knows the idea.

**Decision:** waiting for the owner. By the rule, the next step is the same test on the future test's 12 changed decks (the model alone about $0.75, v24 about $5.75: about $6.50), and the owner's call on whether the idea-named test stands beside the current one. Nothing more has been spent.

## 2026-11-11 · The idea-named test, first half: the model alone jumps 15 points; the brewer's run hit a bug and was stopped

Paid, under the owner's "Yes, run it" (about $10). Spent so far: **$8.34** (the model alone $1.09, the brewer $7.25), plus two calls cut off when I stopped the run (under $1, not recorded anywhere).

**1. The model alone (v0), all 18 changed decks, one run** against its 3 saved runs on the 3-card request (`scripts/idea-test-check.ts`):

| 18 decks | 3 cards named | Every signature card named | Gain (95% range) | Inventors |
| --- | --- | --- | --- | --- |
| Whole deck | 33.2 | 48.3 | +15.1 (+10.1 to +20.1) | 66.8 |
| Without lands | 32.5 | 53.2 | +20.7 (+14.0 to +27.4) | 64.6 |
| Points from lands | 12.3 | 14.0 | +1.7 (-1.3 to +4.7) | 24.8 |
| Points from the cards the old request hid | 1.5 | 17.3 | +15.8 (+11.5 to +20.1) | 15.1 |
| Points from the other spells | 19.3 | 16.9 | -2.4 (-4.3 to -0.5) | 26.9 |

- 17 of the 18 decks scored higher. Over all 21 dev decks that is 33.9 to 46.8.
- **With the idea named, the model alone (46.8) is above today's brewer on the 3-card request (42.7).** Knowing the idea is worth more than everything the harness adds.
- It plays the named cards (15.0 copies of the 4.3 new names a deck, more than the inventors' points for them) and loses a little elsewhere. The lands barely move.
- My guess was +6. It is +15.1.

**2. The brewer's run was stopped at 11 of 18 decks.** 5 of the 11 ended with no deck, and each of those cost $0.79 to $1.05 ($4.54 in all, against $2.71 for the 6 that worked).

- **The bug:** v12's rule makes `submit_deck` ask for a "needs" entry for every requested card in the deck, and the tool's schema took at most 6 entries. A request naming more than 6 cards could never be submitted. The brewer said so in each failed answer ("it caps that field at 6 entries and you named 9"). No test or run had ever named more than 4 cards, so it had never shown.
- **It is a product bug too:** a user who named 7 cards would have got no deck.
- **I should have caught it for cents:** one long request through the brewer before the full run. The model-alone run couldn't show it, since v0 has no tools.
- Also seen: the same rule read "Mountain" as a requested card because the request named "Thorin, Mountain-king" (it matches names as plain text). It cost that deck one extra round. Not fixed here.

**3. The 6 clean brewer decks** (the ones with the fewest new names, 2.7 a deck against 4.3 over all 18), one run against v22's 3 saved runs:

| 6 decks | 3 cards named | Every signature card named | Gain (95% range) | Inventors |
| --- | --- | --- | --- | --- |
| Whole deck | 46.2 | 52.6 | +6.4 (+1.9 to +11.0) | 59.0 |
| Without lands | 39.6 | 50.0 | +10.3 (+4.8 to +15.9) | 52.9 |
| Points from lands | 21.7 | 21.6 | -0.1 (-1.7 to +1.6) | 26.2 |
| Points from the cards the old request hid | 2.7 | 10.1 | +7.4 (+3.7 to +11.1) | 9.5 |
| Points from the other spells | 21.8 | 20.9 | -0.9 (-1.9 to +0.2) | 23.4 |

- 5 of the 6 scored higher. The lands did not move at all.
- On these 6 the brewer is ahead of the model alone by +7.7 on the whole deck with the idea named, and by +0.9 without lands. Six decks can't settle that.
- **The rule's verdict has to wait:** it is set on the 18 decks, and the 12 with the most hidden cards are the ones missing.

**4. The fix: v24** (free, built). v22 with `submit_deck`'s needs list widened from 6 entries to 16 (`brewV24` in `src/harness/run.ts`, `needsMax` in `src/harness/tools.ts`, 1 new test, 172 passing). For a request naming 6 cards or fewer the only difference from v22 is that one number in the tool's schema, so v22 stays the base and its saved runs stand.

**5. Next, inside the $10:** one deck on v24, Modern Persist, the longest request (12 names), to confirm the fix and learn what a long request costs. **The rule for it:** if it ends with a deck, I ask the owner for the money to build the other 11 (the 4 that failed and the 7 never started). If it fails again, I stop and say why.

**6. The trial worked.** Modern Persist on v24: a 60-card deck in 8 steps for $0.47, one send-back for three missing needs entries, then accepted. A 12-card request costs what a 3-card one does. Spent on this test so far: **$8.81** ($1.09 + $7.25 + $0.47), plus the two cut-off calls. The other 11 decks would be about $5.50, which is past the $10 the owner agreed to, so I asked before going on.

**7. The owner: "Yes, finish it"** (about $5.50 more, capped at $6). The rule set before the run stands. The brewer's 18 decks will be v22's 6 clean builds and v24's 12; the two differ by one number in a tool's schema on requests of 6 names or fewer.

## 2026-11-11 · The idea-named test: the rule, before the run

The owner: **"Yes, run it"** (to "Run the named-cards test on dev for about $10?").

**The test** (`holdout-idea-v1`, frozen in `evals/tests.ts`). The 21 dev decks again, with the same dates, data, card pools, settled lists and scoring as holdout-v2. Only the request changes: it names every signature card of the deck (6.6 a deck), not the first 3. The extra names come from the test's own rule (`scripts/build-idea-signatures.ts`, `evals/brew-holdout/idea-signatures.json`), after the original 3, in the same sentence. 18 of the 21 requests change; 3 decks have nothing unnamed.

**The runs** (paid, about $10, one run each): the model alone (v0) and today's brewer (v22) on the 18 changed requests, capped at $1.50 and $9.00. The 3 unchanged decks keep their saved builds.

**What is compared.** Per deck, the new build against the same version's saved builds on the 3-card request (3 runs each), paired, with a 95% range: the whole-deck score, the score without lands, and the points from lands, from the cards the old request hid, and from the other spells. Also the brewer against the model alone on the new requests, and both against the inventors.

**The rule.**
- **A big jump** is a gain for the brewer of +5 or more on the whole deck over the 18 decks, with a range clear of zero. Then I'll propose the same on the future test's 12 changed decks (about $7), and the owner decides whether this test stands beside the current one.
- **If the range reaches zero, or the gain is under +5,** the estimate was wrong and naming the idea is not the lever. I'll say so.
- One run of 18 decks can't settle differences of a couple of points. I'll say which numbers are inside that.
- Whatever the result, this is a different question from holdout-v2, never a higher score on the same one. protocol-v4 and every kept or dropped verdict stay as they are.
- If the brewer's run reaches its cap before finishing, it stops there and I ask before spending more.

**My guesses.** The brewer gains about +8 on the 18 decks. The estimate says about +12 on those; I'm cutting it because builds that found hidden cards by luck did not score higher. By part: the hidden cards about +9, the other spells about -2, lands about +1. The model alone gains about +6, since it will play the named cards too. The brewer's lead over the model alone stays near its +8.9.

## 2026-11-11 · One more jump: name the idea. Lands follow it on dev, not on the future test

Free (`scripts/idea-lands-check.ts`; the rule is in the entry below). Nothing spent, nothing in the brewer changed.

**1. The check.** The decks split in two by how many points the prompt hides. The gap to the inventors is in whole-deck points.

| | Decks | Points the prompt hides | The brewer | Inventors | Gap in lands | Gap in hidden cards | Gap in other spells |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Dev, the half that hides less | 10 | 6.6 | 47.0 | 57.2 | 3.7 | 2.7 | 3.8 |
| Dev, the half that hides more | 11 | 25.2 | 38.9 | 73.4 | 12.4 | 17.1 | 5.1 |
| Future test, the half that hides less | 7 | 7.9 | 52.2 | 69.3 | 7.4 | 2.7 | 6.9 |
| Future test, the half that hides more | 7 | 24.9 | 43.9 | 75.6 | 7.5 | 13.1 | 11.1 |

- **Dev: yes.** The land gap is 3.3 times as large where the prompt hides more (12.4 against 3.7), and it rises with the hidden points (correlation +0.52). Where the prompt hides little, the brewer is 10 points behind the inventors, not 23.
- **Future test: no.** The land gap is the same in both halves (7.4 and 7.5; correlation +0.12). There the gap in the other spells grows instead (6.9 to 11.1).
- **By the rule, which asked for both tests, "lands follow the idea" is not shown.** My guess had the direction right (dev stronger) and the sizes wrong: dev is 3.3 times, not 2, and the future test shows nothing at all.
- The 6 future decks that are not dev archetypes: 15.5 against 5.8 in lands, but that is 3 decks against 3.
- **Inside one deck,** the builds that happened to find more hidden cards did not match more lands (-0.5 land points per hidden point found, on both tests) and matched fewer of the other spells (-0.6 on dev, -1.7 on the future test). A hidden card found by luck takes a slot and brings nothing with it. Being told the idea is not the same thing, but it is a caution on the estimate below.

**2. What I told the owner**, question by question.

- ***Fix the cards the prompt doesn't name?*** The brewer can't find most of them by itself (44% of those copies are nowhere it can look, 30% it is shown and passes over, about 21% are new cards), and showing it lists of candidates failed twice (v16, v20). A tool for new cards could reach about 3.4 of the 16.4 points on dev, and the brewer takes few of the candidates it is shown, so I put it at +1 to +2 at best. The fix with a big number on it is to name them in the request: the estimate is 42.7 to 52.8 on dev and 48.1 to 55.8 on the future test, unmeasured. That is a fuller question, not a smarter brewer. It is also what a real user would type, and what the product should ask for.
- ***Go back to lands?*** No. Three fixes failed on decks they weren't picked on, and on the future test the land gap doesn't depend on the idea. A run that names the cards will show what the lands do when the idea is given.
- ***The easiest path?*** One run of today's brewer with every signature card named. 18 of the 21 dev decks change (3 hide nothing), plus the model alone on the same prompts: about $10. If it jumps, the future test's 12 changed decks: about $7.
- **A stronger model or more thinking** is a long shot: Fable 5.1 lost to Opus 5.5 twice here (the v1 round and the menu test, at 2 to 3 times the price). Fable 5.2 and the two higher effort levels are untried; a probe is $2 to $5.

**Decision:** waiting for the owner. Nothing paid has been started.

## 2026-11-11 · One more jump: do lands follow the idea? The rule, before measuring

The owner: "We need to find one other big jump, what can we do to fix the cards the prompt doesnt name? Or go back to lands? Whats our easiest path to one more improvement ?"

What the log already says, with no new measurement:

- **The cards the prompt doesn't name** are 10.2 of the 23 points to the inventors on dev and 7.9 of 24.3 on the future test. The brewer can't find most of them by itself: 44% of those copies are nowhere it can look, 30% it is already shown by `played_with` and doesn't pick, and about 21% are new cards (the ceiling check, 11-11). Showing it lists of candidates failed twice (v16, v20). The fix with a real chance is to name them in the request. The estimate for that is 42.7 to 52.8 on dev and 48.1 to 55.8 on the future test, unmeasured.
- **Lands** were closed on 11-10: three fixes failed on decks they weren't picked on, and the losses sat in decks where the brewer had built a different deck.

One free check before recommending anything: **if the brewer had the idea, would the lands come with it?** If yes, a run that names the cards is also the land test.

**What I'll count** (`scripts/idea-lands-check.ts`; saved builds, v22 on dev and v13 on the future test). Per deck, in whole-deck points: how many points the prompt hides (set by the test, not by the brewer), and the brewer's gap to the inventors in lands, in hidden cards and in the other spells. The decks are split in two by hidden points: the half with fewer against the rest. Also the correlation across decks, and, inside one deck, whether the builds that found more hidden cards matched more lands.

**The rule.** I'll say "lands follow the idea" only if, on both tests, the land gap in the half with more hidden is at least 1.5 times the land gap in the other half, and the correlation between hidden points and the land gap is +0.3 or more. Otherwise lands are a separate problem, and a naming run should not be expected to move them. Nothing here reopens land work.

**My guess:** it holds on dev (about twice the gap) and is weaker on the future test.

## 2026-11-11 · The same result as charts, spelled out

The owner: "I am having a hard to time reading the data and progress over time in your last message, spell it out to me clearly along with [charts] and data." Free. No new measurement, and nothing in the brewer or the tests changed: every number here is from the entry below and PROGRESS.md 2h.

I put the numbers on a chart page (a private Claude artifact, "Brewer Progress Charts"; it holds a copy of today's numbers and does not update when the scoreboard does). Three charts:

1. **The score, version by version**: whole deck and without lands, on both tests, with the inventors, a later real list and the best possible score drawn as lines to aim at.
2. **How big each step was, and how sure it is**: model alone to v2, v2 to today, model alone to today, each with its 95% range.
3. **What is still missing**: lands, the cards the prompt hides, the other spells. The brewer's bar against the inventors', with the model alone marked.

The plain reading, in the order the charts show it:

| | Dev: whole deck | Dev: without lands | Future test: whole deck | Future test: without lands |
| --- | --- | --- | --- | --- |
| The model alone (v0) | 33.9 | 33.5 | 33.7 | 34.0 |
| The first harness (v2) | 40.8 | 36.7 | 44.8 | 44.3 |
| v5 | 42.1 | 39.2 | not run | |
| v13 | 42.9 | 40.8 | 48.1 | 48.4 |
| v22, today's brewer | 42.7 | 40.8 | not run | |
| Inventors (first-week real lists) | 65.7 | 63.5 | 72.4 | 72.8 |

- **The first harness was the big step:** +6.9 on dev, +11.1 on the future test. On dev much of it was lands (+3.3 without them).
- **From v2 to today the whole-deck score can't show a gain:** +2.0 on dev and +3.2 on the future test, both ranges through zero. **Without lands it can:** +4.0 (0.5 to 7.5) on dev and +4.1 (-0.2 to 8.4) on the future test. Compared after seeing the scores, so a lead.
- **Nothing since v13 has moved the without-lands score.**
- **Still missing, in whole-deck points** (lands / hidden cards / other spells): dev 8.3 / 10.2 / 4.5; future test 7.5 / 7.9 / 9.0; the six future decks nothing was tuned on 10.6 / 5.5 / 14.2.
- **Put another way:** without lands the brewer has covered 7.3 of the 30.0 points between the model alone and the inventors on dev (about a quarter), and 14.4 of the 38.8 on the future test (over a third). With lands the shares are about the same (8.8 of 31.8, and 14.4 of 38.7).

**Decision:** none. I asked the owner whether to add the charts to the scoreboard in the repo, so they stay current.

## 2026-11-11 · The score without lands: the level doesn't move, but the progress since v2 shows up

Free. Built by the rule in the entry below: `partScores` in `evals/score.ts` (6 new tests), `scripts/no-lands-check.ts`, and a standing section in PROGRESS.md (2h) that gives every saved version the three scores. Nothing in the brewer changed.

**1. The level.** Each deck counted once. The whole-deck column is the match % before rounding.

| | Dev: whole deck | Dev: without lands | Dev: without lands or hidden cards | Future test: whole deck | Future: without lands | Future: without lands or hidden cards |
| --- | --- | --- | --- | --- | --- | --- |
| The best possible pile (hindsight) | 85.4 | 85.1 | 83.1 | 86.9 | 87.4 | 86.0 |
| A settled list against the other settled lists | 78.6 | 77.7 | 74.9 | 80.8 | 81.4 | 79.3 |
| Inventors (first-week real lists) | 65.7 | 63.5 | 60.7 | 72.4 | 72.8 | 71.4 |
| The brewer: v22 | 42.7 | 40.8 | 43.4 | not run | | |
| v13 | 42.9 | 40.8 | 43.4 | 48.1 | 48.4 | 48.6 |
| v5 | 42.1 | 39.2 | 41.6 | not run | | |
| v2 | 40.8 | 36.7 | 39.0 | 44.8 | 44.3 | 44.0 |
| The model alone (v0) | 33.9 | 33.5 | 36.6 | 33.7 | 34.0 | 38.0 |

- **The guess held: the level barely moves.** Without lands the brewer is 40.8 on dev (whole deck 42.7) and 48.4 on the future test (48.1); the inventors 63.5 and 72.8. The gap to the inventors is 23 to 24 points either way. Lands were not what held the score down.
- **The six future-test decks that are not dev archetypes** say the same: v13 48.5 / 50.6 / 49.6, inventors 78.9 / 80.4 / 81.1.
- In Standard the lands are easy points (the ten Standard dev decks: about 40.5 whole, 36.3 without lands). In the older formats they are a wash (44.7 and 44.9).

**2. The progress.** This is where the lands were in the way.

| Gain, paired by deck (95% range) | Whole deck | Without lands | Without lands or hidden cards |
| --- | --- | --- | --- |
| Dev: v22 over the model alone | +8.9 (+4.7 to +13.1) | +7.3 (+2.9 to +11.6) | +6.8 (+3.0 to +10.6) |
| Future test: v13 over the model alone | +14.3 (+6.0 to +22.7) | +14.5 (+8.7 to +20.3) | +10.5 (+3.8 to +17.3) |
| Dev: v13 over v2 | +2.1 (-1.2 to +5.4) | **+4.1** (+0.5 to +7.6) | +4.4 (+0.8 to +8.0) |
| Future test: v13 over v2 | +3.2 (-0.9 to +7.4) | **+4.1** (-0.2 to +8.4) | +4.5 (+0.3 to +8.8) |

- **The harness's gain over the model alone is still there without lands:** +7.3 on dev, +14.5 on the future test, both clear. In points of the whole-deck score, v22's +8.8 on dev is lands +3.8, hidden cards +1.4, the other spells +3.6; v13's +14.3 on the future test is +4.3, +4.0, +6.0.
- **v2 to v13 shows up.** (This comparison was added after seeing the table above, so it is a lead, not a pre-set test. Both tests agree.) On the whole deck, v13 could not be told from v2 on either test. Without lands v13 is +4.1 on both, clear on dev and a hair short on the future test; with the hidden cards out too it is clear on both. On dev, v2's own jump over the model alone had been mostly lands (+6.9 on the whole deck, +3.3 without lands): it began building on real lists, and real lists come with real mana bases. The spell picks got better after that (v5, then the owner-diagnosis checks of v10 to v13), while the lands slipped a little (about 17 points from lands at v2, 16.2 at v22). The slip and the lands' own noise hid the step.
- Nothing has moved the spells since v13: v14, v19, v20 and v22 are all within noise of it.

**3. Versions against the base (v22) on dev, runs on the protocol's data.** No verdict changes.

| Version | Runs | Whole deck | Without lands | Without lands or hidden cards |
| --- | --- | --- | --- | --- |
| v5 | 1 | -1.9 (-5.7 to +1.9) | -2.6 (-6.4 to +1.2) | -2.7 (-6.2 to +0.7) |
| v7 | 2 | -1.2 (-3.4 to +0.9) | -2.5 (-4.5 to -0.6) | -2.6 (-4.3 to -0.9) |
| v13 | 3 | +0.1 (-0.8 to +1.1) | +0.1 (-0.8 to +0.9) | -0.0 (-0.9 to +0.8) |
| v14 | 3 | +1.6 (-0.7 to +3.9) | +0.4 (-1.9 to +2.7) | -1.0 (-3.3 to +1.3) |
| v19 | 1 | -1.8 (-4.7 to +1.1) | -2.5 (-5.6 to +0.7) | -2.4 (-5.4 to +0.5) |
| v20 | 3 | -0.1 (-2.5 to +2.2) | +0.2 (-1.9 to +2.3) | -1.7 (-4.9 to +1.5) |
| v23 | 3 | +0.6 (+0.1 to +1.2) | 0.0 | 0.0 |

- **No dropped version wins with the lands out.** v14 (the mana_base tool) had the best whole-deck number, +1.6; without lands it is +0.4. Its edge was lands, as it should be.
- **The base is clearly better than v7 in spells** (v7 -2.5, range below zero), which the whole deck could not show. Same story as v2 to v13.
- **v23** is exactly zero without lands, as it must be: it only swaps lands. (Before rounding, its whole-deck gain is +0.6 with a range of +0.1 to +1.2; the protocol rounds each deck to a whole percent and gets -0.0 to +1.2. The free check on the future test's saved brews, -1.1 Added, is what decided it, and still does.)

**4. Is it a better yardstick? No clear case.** The rule set before measuring asked whether the ranges get narrower. They don't, much: v13 1.9 points wide on the whole deck and 1.7 without lands, v14 4.7 and 4.6, v20 4.7 and 4.2, v7 4.3 and 3.9, v19 5.9 and 6.3. A deck's score moves more between runs without lands (v22: 4.7 points on the whole deck, 6.5 without lands), because lands change little from run to run and steady the whole-deck number. On Added the ranges get wider without lands (v14 4.2 to 5.0, v20 4.9 to 5.5). So protocol-v4 stays as it is. What the score without lands does better is show a change in spells: one card is worth 2.6 points in it and 1.7 in the whole deck, at about the same noise.

**5. The gap to the inventors, split three ways.** In points of the whole-deck score, so the parts add up.

| Inventors over the brewer | Dev (v22) | Future test (v13) | Future test, the 6 decks that are not dev archetypes |
| --- | --- | --- | --- |
| Lands | 8.3 | 7.5 | 10.6 |
| Cards the prompt hides | 10.2 | 7.9 | 5.5 |
| The other spells | 4.5 | 9.0 | 14.2 |
| All | 23.0 | 24.3 | 30.4 |

- **This tempers the entry below.** "About 5 points are the build" is the dev number. On the future test the other spells are the biggest part, 9 of 24, and on the six decks nobody tuned on, 14 of 30. One reason is the test: the future test's settled lists start a week after the deck appears (dev: a month), so its inventors sit closer to them. Even so, the brewer is behind on the ordinary spells, not only on the lands and the hidden idea.
- **The third score, and its warning.** With lands and hidden cards out, the brewer is 43.4 on dev and the inventors 60.7. The warning applied: the brewer's pile of other spells is 36.8 cards and the real deck's is 28.8, because a build that never found the idea fills those slots with something else. Counted as "how much of the real deck's other spells does the build have", the brewer is at about 50% and the inventors 59%. Counted as "how many of the build's other spells are in the real deck", 39% and 58%. The score sits between the two. Taking the hidden cards out with arithmetic does not take the hidden idea out; only prompts that name it would.

**6. Added without lands: on dev the harness's edge over the model alone is all lands.**

| Added, per deck | The model alone | The brewer | Gain (95% range) |
| --- | --- | --- | --- |
| Dev, whole deck | 6.7 | 10.4 | +3.7 (+0.3 to +7.2) |
| Dev, without lands | 15.1 | 15.7 | +0.6 (-3.1 to +4.4) |
| Dev, without lands, closest list picked on spells alone | 14.6 | 15.8 | +1.2 (-3.0 to +5.3) |
| Future test, whole deck | 5.6 | 12.4 | +6.8 (+1.2 to +12.4) |
| Future test, without lands | 11.7 | 17.7 | +6.0 (-0.8 to +12.9) |
| Future test, without lands, closest list picked on spells alone | 2.5 | 15.7 | +13.2 (+5.7 to +20.8) |

- On 11-10 the log said the harness's Added gain on dev "clears zero, just". With the lands out it is +0.6. The model alone's lands are worse than the lands of the old list nearest its build (a list in the same colors shares basics and dual lands whatever its spells are), so its whole-deck Added starts about 3 points down, and the harness's real lands fix that.
- So on dev, in spells, the brewer adds about as much to the deck it starts from as the model alone adds to the list nearest its build: about 15 points. Its gain in spells is a better deck to start from. The inventors add 34.
- On the future test the harness does add more in spells, by 6 to 13 points depending on how the closest list is picked (one v0 run there).

**What was decided:** nothing kept, nothing dropped, protocol-v4 unchanged. The score without lands stays as a second view on the scoreboard, for reading changes in spells.

**Also:** `scripts/ceiling-check.ts` now reads the hidden cards from the same shared rule (`unnamedSignature` in `evals/score.ts`); rerun, its numbers are unchanged.

## 2026-11-11 · A score without lands: the rule, before measuring

Owner, after the ceiling analysis: **"Maybe we can find the score with lands removed, I guess? Or something that is at least showing the progress with those excluded somehow?"**

Free: saved decks only, no model calls. Fixed here before any number is computed.

**The two new scores.**

- **Without lands.** For a build and one settled list: take the lands out of both, count the cards the two piles share, and divide by the average size of the two piles. The mean over the settled lists, as a percent. For two whole 60-card decks this formula is exactly the match %, so the new score reads the same way. Same settled lists, same builds, and the same rule that a Standard card not legal on the deck's date earns nothing (it still takes up room in the build's pile).
- **Without lands or the cards the prompt hides.** The same, with the unnamed signature cards also taken out of both piles (the test's own signature rule, as in the ceiling check below). A warning, written before measuring: a build that misses the hidden cards has those slots free for other spells, so taking the cards out does not fully take the hidden idea out. Dividing by the average pile size, not by the real deck's, is there so the free slots don't flatter it.

**Reported, each deck counted once:** the model alone (v0), every saved version, the inventors' first-week lists, a settled list against the other settled lists, and the best possible pile with hindsight. On dev (holdout-v2) and on the future test (future-v2), with the 6 future-test decks that are not dev archetypes on their own. Then every version's gain over the base on the new scores, paired by deck with a 95% range, next to the same gain on the whole deck; and Added the same way (a build's score minus its closest earlier list's score, both without lands).

**What it can and can't decide.**

- It is a second view. protocol-v4 (Added on the whole deck) still decides what is kept.
- About ten versions get looked at on several new numbers at once, so one of them clearing zero by chance would be no surprise. A version that clears zero here is a lead to confirm under a rule written first, not a keep.
- If the ranges are narrower without lands than with them, the lands were adding noise, and that is the case for judging future versions this way. That would be a new protocol, and the owner's call.

**My guess before looking:** the level barely moves. The 11-10 breakdown found the brewer matches lands and spells about equally (40-47% of each) and so do the inventors (60-70%), so with the lands out the brewer should stay near 43 and the inventors near 66. The second score should close part of the gap.

## 2026-11-11 · What we were missing: the ceiling is 85, and the test hides half of each deck's idea

Owner: **"Think deeply and analyize what we are missing, I think we are either testing incorrectly or missing something. There is a theoretical max that I dont think we have hit yet"**. Free checks only. Nothing spent, nothing built into the brewer.

**1. The ceiling** (`scripts/ceiling-check.ts`). A deck's score is the sum, over the copies it plays, of the share of settled lists that play that copy. So the best possible list is the 60 copies most settled lists play, and every step below it can be scored the same way.

| Per deck, match % | Dev | Future test |
| --- | --- | --- |
| The best 60 cards possible (hindsight) | 85.4 | 86.9 |
| The same, from cards legal on the deck's date | 83.6 | 85.7 |
| A real settled list, against the other settled lists | 78.6 | 80.8 |
| The inventors' first-week lists | 65.7 | 72.4 |
| The best old list with the 3 requested cards put in (cuts with hindsight) | 55.4 | 62.2 |
| The brewer, had the prompt named every signature card (estimate, below) | 52.8 | 55.8 |
| **The brewer (v22 on dev, v13 on the future test)** | **42.7** | **48.1** |
| The best old list by itself (hindsight) | 42.6 | 48.9 |
| The model alone (v0) | 33.9 | 33.7 |

- **Nobody can score 100.** The settled lists agree with each other at 79.
- **The gap is in the core.** 66 of the real deck's 100 points are core copies (in 80% or more of the settled lists). The brewer gets 33 of them, inventors 52. The flex and fringe copies (17 points) nobody gets: the brewer 4.3, inventors 4.4.
- 21.6 of a brew's 60 cards are in no settled list at all (inventors: 8.1).

**2. What the test hides.** The prompt names up to 3 signature cards (in 80% of the deck's first 10 lists, in 5% or less of the format before). The cut at 3 was mine (`.slice(0, 3)` in `scripts/find-new-archetypes.ts`), and ties are broken by the order of the first lists, so which 3 get named is partly chance. By the same rule the decks have 6.6 signature cards on average.

| Dev, points of the real deck | Real deck | The brewer | Inventors |
| --- | --- | --- | --- |
| Cards the prompt names | 14.5 | 14.1 | 13.2 |
| **Signature cards the prompt doesn't name** | **16.4** | **2.7** | **12.9** |
| Format staples (10%+ of lists before) | 12.7 | 6.4 | 8.6 |
| Other spells played before | 15.2 | 3.0 | 6.4 |
| Spells nobody was playing | 5.6 | 0.3 | 0.3 |
| Basic lands | 8.0 | 5.4 | 5.8 |
| Nonbasic lands | 28.2 | 10.8 | 18.7 |
| All | 100.6 | 42.7 | 65.7 |

- **The unnamed signature cards are worth more than the named ones** (16.4 points against 14.5). 18 of 21 decks have them: 3.7 cards, 9.8 copies a deck. The brewer finds 1.6 of those copies. The inventors have them by definition: the signature is read off their lists.
- **In 5 decks the hidden ones include the deck's namesake:** Cosmogoyf, Inside Out, Fanatic of Rhonas (Fanatic Eldrazi), the Aang cards, Persist. Cosmogoyf's prompt names three enablers (Thud, Plunge into Darkness, Spoils of the Vault) and hides the payoff.
- **They are 10.2 of the 23 points between the brewer and the inventors,** the largest single part. Nonbasic lands are 7.9, other played spells 3.4, staples 2.2.
- **Deck by deck:** on the 6 dev decks where nothing is hidden or the brewer found at least half of it, the brewer scores 49.0 and the inventors 58.0. On the other 15: 40.2 and 68.8. The gap to the inventors follows the hidden points missed (correlation 0.75; future test 0.34).
- **Could it have found them?** Of the unnamed copies, 16% are new cards from the same set as a named card, 30% are among the 25 cards `played_with` shows beside a named card (41 cards shown a deck), 5% are in its closest earlier list, 5% are other new cards, and 44% were nowhere it could look.
- **Estimate, had the prompt named them all:** 42.7 to 52.8 on dev, 48.1 to 55.8 on the future test (4 copies of each, pushing out cards worth what the brew's other spells earn). The 6 known-idea decks say 49.0. A caution: within one deck, builds that happened to find more hidden cards didn't score higher (-0.16 a point; there is little such variation to learn from). Only a real run settles it.

**3. Lands are a third of the score, and different isn't worse** (`scripts/mana-play-check.ts`, 11-10). Nonbasic lands are 28 points of the real deck and 7.9 of the gap, yet the brewer's mana casts its spells as often as the real decks' mana in the simulator. On that part the test measures "the same cards", not "works as well".

**4. Also checked:**
- **Porting the deck from another format** (`scripts/other-format-check.ts`). 6 of 21 dev decks have lists in another format that run all but one requested card; the latest such list never beats the brewer (27.7 against 49.6 on those decks; future test 27.1 against 56.4). Not a lever.
- **Model settings** (the API reference). The brewer already thinks: Opus 5.5 always does, and the harness runs it at effort "high". Never tried here: the two higher effort levels (xhigh, max), and Fable 5.2, the stronger model, at twice the price.

**What it adds up to.**
- The theoretical max is 85, a real player's settled list 79, the inventor's first list 66. The brewer is at 43.
- **The test mixes two jobs: guess the idea from 3 of its 7 cards, and build the deck once the idea is known.** The brewer is poor at the first (it finds 17% of the hidden cards) and decent at the second (9 points behind the inventors where the idea is known). Every harness version since v2 was judged on the mix, and the guessing dominates it.
- So the 23 points were never all for the harness to win: about 10 are the hidden idea, about 8 are lands that work as well, about 5 are the build.
- *Note, same day (see "The score without lands" above):* split exactly, dev is 10.2 hidden cards, 8.3 lands and 4.5 other spells. On the future test it is 7.9, 7.5 and 9.0, and on its six decks that are not dev archetypes 5.5, 10.6 and 14.2. There the build is the biggest part, not the smallest.

**Options given to the owner:**
1. **Measure it:** a version of the test whose prompts name every signature card (the idea as the inventor had it), next to the current "guess the idea" test. The model alone on it is about $1.30, the brewer once about $9.30.
2. **Try more reasoning on the same brewer:** a higher effort level, or Fable 5.2. A one-call probe is about $2 to $5; a full brewer run about $20.
3. Stop here.

## 2026-11-10 · Where are the other gaps? A corrected map, and four more doors closed

Owner: **"Where are other high potential gaps we can fill?"** Free checks only. Nothing spent, nothing built into the brewer.

**A correction first.** The inventors' rows in PROGRESS.md sections 2f and 2g counted every first-week list equally, so decks with many first-week lists weighed more (the breakdown entry below had noted the two ways of averaging). They now count each deck once, like every other row (`scripts/scoreboard.ts`). On dev:

| Inventors, dev | Was (per list) | Now (per deck) |
| --- | --- | --- |
| Match % | 72.2 | 65.7 |
| Their closest earlier list alone | 47.5 | 36.8 |
| Added | +24.8 | +28.9 |
| Spells from other decks | 10.3 copies, 58% stay | 10.0 copies, 53% stay |

- The brewer's rows don't change. The entries of 11-08 keep the numbers they had; this is the correction for all of them.
- What it changes: the inventors add more than we said (+28.9, not +24.8), and they start from an old list only a little better than the brewer's (36.8 against 32.3, not 47.5).

**The map** (dev, per deck: inventors 65.7, the brewer 42.8, 23 points apart; PROGRESS.md 2f and 2g):

| Where the 23 points are | Points | Can data or a rule fill it? |
| --- | --- | --- |
| Spells borrowed from other decks: inventors add 10 copies and half are right; the brewer adds 4 and a fifth are right | 7.3 | Tried (v20): a list holds a third to a half of the right spells, and shown it the AI plays more right ones and more wrong ones |
| Lands it adds | 5.1 | Closed today |
| The old deck it starts from (32.3 against 36.8) | 4.5 | No (new check, below) |
| Cards it cuts that the real deck keeps (spells 1.8, lands 1.0) | 2.8 | No: 12% of its spell cuts are mistakes, and nothing tells which |
| New cards nobody plays: it adds 5 copies and 12% are right; inventors add 3.6 and 46% are right | 1.7 | A send-back for such cards is already in (v12) |
| Requested cards and copy counts | 1.4 | Not a gap |

**New checks, all free:**
- **The starting deck** (`scripts/starting-list-check.ts`). The best old list, picked with hindsight, scores 42.7 by itself: as much as the brewer's whole deck (42.8). On the six unseen future decks it beats the brew, 54.3 to 48.5. But picks made from data are worse than the brewer's own start (32.3): the list with the most requested cards scores 26.9, the top deck in the requested cards' colors 21.7. Even a perfect pick from the latest lists of the 20 most-played decks gets only 30.4. The good starting lists are single lists, not the popular decks. The future test says the same (the brewer's start 35.6; the two picks 32.3 and 22.2; the perfect menu pick 30.5).
- **Sideboards, never measured before** (`scripts/sideboard-check.ts`: cards shared with the settled lists' sideboards, of 15). The brewer: 21.6% on dev and 19.4% on the future test, about 3 cards of 15. Inventors: 32.3% and 45.8%. A sideboard built by vote from the format's lists in the deck's colors: 20.6% and 16.8%, no better than the brewer's. The sideboard of the list it built on: 20.0% and 21.9%.
- **Does its mana work in play?** (`scripts/mana-play-check.ts`: the opening-turns simulator, 2,000 games a list.) As well as the real decks' mana. Colors work on turn 3 in 91.7% of games against 90.4% (+1.3, -2.5 to +5.0); stuck on two lands on turn 4 in 21.0% against 19.6% (+1.4, -1.5 to +4.4); mulligans 14.7% against 14.2%. The future test says the same. Its lands differ from the real ones, but they cast its spells as often.
- **Colors: a correction to the entry below.** It said the brewer's colors are right on 46% of future-test decks against 64% for the requested cards' own colors, a bigger gap than on dev. That gap is Persist and Metalcraft, which are dev decks too, and one 4c Control build. On the six unseen decks a stay-in-the-named-colors rule would fix 1 build of 12. The earlier estimate stands: about +0.2 to +0.5 match.

**What it adds up to.** Nothing left is a gap that a list or a rule can fill. Lands, colors, borrowed spells, the starting deck and the sideboard are one gap seen five ways: choosing which cards fit this deck. Data shows the candidates; it doesn't pick.

**What has pointed the other way: only playing the deck.** v19 (one played game, then fix the top three problems) is the only change since v13 that the owner preferred blind: 13 of 17 against 10. The automatic score dropped it after one run (-2.1, -5.0 to +0.9). The two yardsticks disagree, and neither result is proven.

**Options given to the owner:**
1. Stop tuning the brewer, and treat v22 as the finished harness.
2. Free: read what v19's played game changed in the 17 panel decks, to see whether a cheaper check could do the same job.
3. About $21 and the owner's time: a second blind panel round, v22 against v19.
4. No API cost, about a week of work: a real rules engine (Forge) as the judge.

## 2026-11-10 · Lands closed

Owner: **"Yes, stop on lands"**.

- **No more work on lands directly.** No land lookup, land rule or land note gets proposed again without new evidence.
- **What stays:** v22 is the base. v23 (the land swap) stays in the code as an option (`--harness v23`), not the base. The check scripts stay, so a new idea can be checked for free on the saved decks, dev and unseen.
- **What the day cost:** $6.09 (the model alone $5.68, the land note test $0.41). Everything on colors and lands after the note test was free. Total $543.78.
- **Still open, not started:** the colors the brewer picks. On the future test they are right on 46% of decks, against 64% for the requested cards' own colors. Testing a color rule needs rebuilt decks: about $11 for a small pilot.

## 2026-11-10 · What can be done about nonbasic lands? The brewer plays other nonbasic lands, not too few; lands follow the deck

Owner: **"What can we do about non basic lands then?"** Five free checks on saved decks. Nothing spent, nothing built into the brewer.

*Correction, same day:* the inventors' numbers in the two tables below first counted every first-week list equally (75% and 64% of nonbasic lands matched; 4.4 copies missed) and the right and wrong color shares were per build (47% and 20%). They now count each deck once, like the brewer's: 66% and 65%, 5.7 missed, 44% and 22%. The tables show the corrected numbers; the reading doesn't change.

**1. It's which lands, not how many** (`scripts/nonbasic-land-check.ts`; per deck).

| | Real decks | The brewer | Shared |
| --- | --- | --- | --- |
| Dev (v22, 63 builds): basic lands | 4.8 | 8.0 | 3.2 |
| Dev: nonbasic lands | 16.9 | 13.2 | 6.5 (38%; inventors 66%) |
| Future test (v13, 28 builds): nonbasic lands | 15.3 | 12.6 | 5.9 (39%; inventors 65%) |

- The brewer plays about 13 nonbasic lands, and half of them are lands the real deck doesn't play (6.7 a deck on both sets), next to 4 or 5 extra basics.
- 7.6 of the 10.4 missed copies on dev are color-fixing lands.
- Builds in other colors than the real deck (22 of 63) share 22% of its nonbasic lands; builds in the right colors share 44%.

**2. Where the missed copies are** (dev; each copy counted once, top row first):

| Missed nonbasic copies, per deck | The brewer | Inventors |
| --- | --- | --- |
| Not legal yet on the deck's date (nobody could play them) | 0.5 | 0.5 |
| In the list the brewer built on (it cut them) | 1.7 | 0.8 |
| The usual lands for the real deck's colors | 2.0 | 0.8 |
| A format staple (in a tenth of all lists) | 1.1 | 0.9 |
| Played a little in the format | 1.7 | 1.4 |
| A new card | 0.4 | 0.1 |
| An old card nobody in the format was playing | 3.0 | 1.2 |
| All | 10.4 | 5.7 |

- **The biggest gap to the inventors is the deck's own lands:** the two-mana lands in Creative Technique (about 17 copies), the fast lands in Cosmogoyf (about 14), Phyrexian Tower and Crypt of Agadeem in Persist. In those decks the brewer built a different deck or missed the plan. Its own notes: Rakdos Death's Shadow for Cosmogoyf, Orzhov Aristocrats for Jund Sacrifice, and a mono-black Excruciator deck because "only mono-black allows" 24 black sources (the real deck is blue-black, on dual lands that all make black).

**3. Would a lookup show them?** (`scripts/land-lookup-check.ts`; every list built only from data before the deck's date)

| A list the brewer could be shown | Missed copies it holds (dev / future test) | Lands it shows | Of them right (dev / future test) |
| --- | --- | --- | --- |
| Lands beside the requested cards, any format (`played_with` leaves lands out today) | 35% / 63% | 9 / 16 | 27% / 24% |
| The lands of the list it built on | 19% / 20% | 5 / 6 | 49% / 45% |
| The usual lands for the build's colors (v14's tool) | 25% / 19% | 8 / 8 | 37% / 26% |
| Format staples | 37% / 27% | 18 / 19 | 14% / 9% |
| All four together | 62% / 80% | | |

- **The lists reach most of the missed lands, but most of what each shows is wrong for the deck.** That is v20's problem again: shown a list, the AI plays more of it, right and wrong alike.
- The one such tool that was run, v14's: land cards matched 10.6 against v13's 10.0 on dev, and its match gain (+1.5, -0.9 to +3.9) never cleared zero.

**4. Two rules that looked possible, checked and dropped:**
- **Put back the lands it cut from the list it built on** (`scripts/land-cut-check.ts`). Of the cut nonbasic lands that still fit the build's colors, 44% were mistakes on dev (3.0 cut a build), but 23% on the six unseen future decks (6.6 cut a build). The nonbasic lands the brewer adds instead are right 29% and 28% of the time. Good on dev, bad on unseen decks: the land swap's story again.
- **Take the colors from the lists that run the requested cards** (`scripts/beside-colors-check.ts`). Right on 24% of dev decks and 21% of future decks. The brewer is right on 65% and 46%; the plain mana symbols on the requested cards on 67% and 64%.

**What it adds up to: lands follow the deck.** Where the brewer builds the inventor's deck in the inventor's colors it already has about half the nonbasic lands, and no list or rule tells the other half from wrong ones. Where it builds a different deck, no land fix applies. Every direct try measured so far lands between -0.4 and +0.6 of a land on dev: the two code fixes (replace every land, swap the extra basics) and the three with the AI choosing (the 11-08 land step, v14's tool, the land note). None both clears zero and holds on unseen decks.

**Options given to the owner:**
1. **Stop working on lands directly** (my pick).
2. **One cheap test, about $0.50:** the land note with the AI choosing, on the unseen future decks. At best about +0.4 lands.
3. **Go at the cause, the colors the brewer picks.** On the future test it is right on 46% of decks against 64% for the requested cards' own colors (dev: 65% against 67%). A color send-back can't be tested on saved decks: about $11 to rebuild the decks it would flag, or about $28 for three dev runs.

## 2026-11-10 · v23 measured, free: it repeats the dev check, and loses lands on the decks it wasn't picked on

No money spent. Three steps, in the order of the rules in the entry below.

**1. Dev, made from v22's three saved runs.** `scripts/compose-land-swap.ts` ran v23's last step on each saved v22 deck: 29 of 63 change (11, 8 and 10 per run).

| Dev, 21 decks, 3 runs | v22 | v23 | Gain (95% range) |
| --- | --- | --- | --- |
| Match % (holdout-v2) | 43.1 / 43.6 / 41.6 | 44.0 / 43.9 / 42.1 | +0.57 (-0.02 to +1.16) |
| Added | 10.4 | 11.0 | +0.56 (-0.02 to +1.13) |
| Lands shared with the settled lists | 9.7 | 10.1 | +0.37 (+0.04 to +0.71) |
| Basic lands | 8.0 | 6.5 | (real decks 4.8) |

- The same numbers as the free check, to the last digit: the brewer's swap is the checked one.
- Protocol-v4's verdict (PROGRESS.md section 2b): "dropped: no clear dev gain", as expected.

**2. Decks it was never tried on** (`scripts/land-swap-check.ts`, on the future test's saved brews: v13's two runs).

| Future test (future-v2) | Builds changed | Lands shared | Match % | Added |
| --- | --- | --- | --- | --- |
| All 14 decks | 8 of 28 | -0.33 (-0.99 to +0.34) | -0.50 (-1.58 to +0.58) | -1.07 (-2.44 to +0.30) |
| The 6 that are not dev archetypes | 4 of 12 | -0.74 (-2.57 to +1.10) | -1.17 (-4.17 to +1.83) | -2.17 (-5.71 to +1.37) |

- **By the rule: lands shared goes down on the 6, so my recommendation is to leave v22 as the base.** v23 stays an option (`--harness v23`). No range is clearly below zero: six decks can only show a direction, and the direction is the wrong one.
- **Almost all of it is one deck.** Premodern Rector Combo, built in 3 or 4 colors: the swap takes out 7 or 8 basics for 4 Gemstone Mine and pain lands, and the deck loses 5.5 and 3.1 shared lands. The real Rector decks keep their basics. Pioneer 4c Control loses 0.3 on one build; Gearhulk doesn't move.
- **The second view agrees** (the tuning test's score on its 9 non-dev decks; 8 of 18 builds change): share of the real lists' cards -1.19 (-3.08 to +0.70), share of their lands -3.43 (-8.66 to +1.81). Sneak Attack (Premodern) and Simic Beanstalk (Pioneer) lose; Boros Planeswalkers (Standard, two colors) gains.

**3. Where it helps and where it hurts.** Lands shared, per changed build, on both sets. A description, not a new rule.

| Changed builds | Dev | Future test |
| --- | --- | --- |
| Standard | +1.31 (16 builds; 12 better, 2 worse) | +0.04 (2 builds) |
| Pioneer | +0.37 (5) | -0.25 (1) |
| Other formats | +0.08 (8; 3 better, 3 worse) | -1.79 (5; 1 better, 3 worse) |
| Two-color builds | +0.92 (26; 17 better, 4 worse) | -0.14 (3) |
| Three or more colors | -0.11 (3; 1 better, 2 worse) | -1.74 (5; 1 better, 3 worse) |

- **The dev gain is two-color Standard decks** built on the date-correct card pool: there the brewer plays about 12 basics and the format has clear land cycles. The future test's Standard decks are v13 builds, made with today's lands, and have little left to swap. So the one case where the swap works has no unseen decks to check it on.
- **Elsewhere, real decks keep basics for reasons a vote over "decks with as many colors" can't see.** The AI said the same when it refused three swaps in the land note test.
- **I have not narrowed the swap to two-color decks or to Standard.** That would be a rule picked after looking at the test decks, with no unseen decks left to check it on for free.

**What the check was worth:** on the dev number alone (+0.37 lands, clear), v23 looked like a reasonable base. A free check on six unseen decks says no. From now on a rule picked on the dev decks gets this check before any recommendation.

**Where it stands:** v23 is built, tested (161 passing) and scored. v22 stays the base unless the owner says otherwise. Spend unchanged: $543.78.

## 2026-11-10 · v23: the land swap built into the brewer (built; the rules, before measuring)

Owner: **"Yes, build it"**. Free: no model calls. Nothing below has been measured yet.

- **What v23 is:** v22, then one last step in code. After the brewer's deck is accepted, `swapUsualLands` (`src/harness/lands.ts`) swaps each basic land above the usual count for a color-fixing land that the format's recent decks play and this deck has fewer of. The brewer's notes get one line saying what changed, and the result keeps the deck as the brewer submitted it. No model call, no tool, nothing added to the prompt: a v23 brew costs what a v22 brew costs.
- **Left as built:** a stock list (it is a real deck), a one-color deck, commander formats (never measured there), a format with fewer than 10 recent decks with as many colors, and any swap that would add a rule error (the copy limit, a restricted land).
- **Why code and not a note to the AI:** the land note test (next entry). And because the brewer never sees the swap, a v23 deck is exactly a v22 deck plus the swap. So v23's dev runs can be made from v22's three saved runs, free (`scripts/compose-land-swap.ts`), as v22's own were.
- **Tests:** 5 more (161 passing). `scripts/run-round4.ts` and `scripts/brew-one.ts` take `--harness v23`.

**Rules, set before measuring:**

1. **Dev (holdout-v2), by protocol-v4, as always.** The free check already said Added +0.56 (-0.02 to +1.13), a hair short, so the expected verdict is "no clear dev gain". The composed runs should repeat the check's numbers (lands shared +0.37, match +0.57). If they don't, the brewer's swap differs from the checked one, and that gets found first.
2. **Decks the swap was never tried on.** It was the best of six tries on the dev decks, so dev can't confirm it. The future test's saved brews can (v13's two runs; `scripts/land-swap-check.ts`, free). 8 of its 14 decks are dev archetypes. The other 6 are the check: Gearhulk (Standard; a v13 build, on the old card pool), Fight Rigging, Boros Aggro and 4c Control (Pioneer), Riddlesmith Combo (Legacy), Rector Combo (Premodern).
   - Six decks, two builds each, can't prove a gain. They can show the direction.
   - **If lands shared goes up on those 6 and Added is not clearly worse** (the top of its range is above zero): the swap goes the same way on unseen decks, and I'll recommend making v23 the base.
   - **If lands shared goes down, or Added is clearly worse:** I'll recommend leaving v22 as the base and v23 as an option.
   - **If none of the 6 builds changes:** no evidence either way, and I'll say so.
   - A second view on the same brews, reported but not part of the rule: the tuning test's score (share of each real list's cards and lands) on its 9 decks that are not dev archetypes.
3. **Either way the base is the owner's call,** as with v22. The future test's protocol runs (v22 has none yet) stay unmade: they cost money.

## 2026-11-10 · The land note test: the AI makes the code's swaps, and rightly refuses three

**$0.41** for 13 calls (the estimate was about $1; the calls were short). All 13 revisions passed the checks. The other 8 decks had no more basics than usual and got no note.

| Same 21 builds (v22 run 1) | Before | The AI's revision | The code-only swap |
| --- | --- | --- | --- |
| Lands shared with the settled lists | 9.7 | +0.45 (-0.05 to +0.96) | +0.56 (+0.04 to +1.08) |
| Match % | 43.1 | +0.71 (-0.17 to +1.60) | +0.90 (+0.01 to +1.80) |
| Added | 10.3 | +0.62 (-0.25 to +1.49) | +0.81 (-0.09 to +1.70) |
| Basic lands | 8.0 | 6.8 | 5.9 |

- **Verdict, by the rule set before the run:** the AI's revision shares fewer more lands than the code (+0.45 against +0.56), so on the score the AI adds nothing over the code, and the code-only swap is the version to carry forward. The two are well inside each other's ranges: same lands on 14 of the 21 decks, the code ahead on 5, the AI on 2.
- **What the AI did:** the code's swaps or nearly on 10 of the 13 decks, and none on 3, each with a reason:
  - Dimir Excruciator, built mono-black: "Fabled Passage and Escape Tunnel fix colors this deck doesn't have."
  - Fanatic Eldrazi (one color): the Forests stay for Utopia Sprawl and the fetch lands.
  - Creative Technique: the deck never hard-casts its green cards, so green lands add nothing.
- **A fix to the code, from the first two:** a one-color deck has no colors to fix. `landAdvice` now leaves one-color decks alone (1 more test; 156 passing). Re-measured, free:

| The code-only swap, with that fix | Lands shared | Match % | Added |
| --- | --- | --- | --- |
| These 21 builds | +0.57 (+0.05 to +1.09) | +0.90 (+0.01 to +1.80) | +0.81 (-0.07 to +1.69) |
| All 63 builds (v22's three runs) | +0.37 (+0.04 to +0.71) | +0.57 (-0.02 to +1.16) | +0.56 (-0.02 to +1.13) |

- **Where the gain is:** Boros Dwarves +4.3 lands on this build (4 Sunbillow Verge and a Multiversal Passage for 5 basics), Mardu Discard +2.7, Elementals +1.9, Standard Lessons +1.3, Pioneer Lessons +0.9. 29 of the 63 builds change, about 3 land copies each; basics go from 8.0 to 6.5 (real decks 4.8).
- **Where it stands:** the swap is generic, costs nothing per deck, and clearly shares more lands (+0.37). On Added it is a hair short of protocol-v4's rule (the range starts at -0.02), so it is not kept as a measured gain; making it part of the base would be the owner's call, as with v22. It is not wired into the brewer yet.

## 2026-11-10 · The land note, with the AI making the swaps: the rule, before the run

Owner: **"Yes, test it"** (about $1.20). `scripts/land-note-test.ts`, on the 21 dev decks of v22's first run.

- **The note** (`landNote` in `src/harness/lands.ts`, 4 more tests; 155 passing): the deck's basic lands against the format's recent decks with as many colors, and the color-fixing lands those decks play that this deck has fewer of, most played first. A deck with no more basics than usual gets no note and no call: 13 of the 21 decks get one.
- **The call:** one Opus call per noted deck sees the request, the main deck with every card's text, the note and the named lands' text, and revises only the mana base. As on 11-08, a revision counts only if every card is in the card pool and legal on the deck's date, the deck keeps its size, and at most 6 spell copies change; otherwise the deck stays as built.
- **The bar is the code-only swap on the same 21 builds** (the note's own swaps, made with no call, free): lands shared +0.56 (+0.04 to +1.08), match +0.90 (+0.01 to +1.80), Added +0.81 (-0.09 to +1.70), basics 8.0 to 5.9.
- **Rule, set before the run.** Scored on all 21 decks before and after, paired by deck, as holdout-v2 scores them.
  - If the AI's revision shares at least as many more lands as the code-only swap (+0.56) and its range is above zero, the note is the version worth building into the brewer.
  - If it shares fewer, the AI adds nothing over the code, and the code-only swap is the version to carry forward (no call, no cost).
  - Either way nothing becomes the base from this test: that takes protocol-v4. The code-only swap's protocol numbers are already known from all three v22 runs (Added +0.57, -0.01 to +1.15: not kept), so making it the base would be the owner's call, as with v22.
- **Cost:** 13 calls at about 6 to 8 cents: about $1. New calls stop if the spend passes $2.50.

## 2026-11-10 · Colors and lands: free checks before building anything

Owner: **"Colors and lands i think"**. Checked first on the saved dev decks (v22, 3 runs, 63 builds), free, no model calls: `scripts/land-fix-check.ts`, `scripts/color-rule-check.ts`, and a new `src/harness/lands.ts` (6 tests; 151 passing). Nothing is built into the brewer yet and nothing was spent.

**What goes wrong with the lands** (six decks with the right colors, real lands beside ours):
- **Too many basics.** Our two-color Standard decks get about 12 basic lands; the real ones play 3 to 8.
- **The lands real decks play instead are color fixers we skip:** any-color lands (Starting Town, Multiversal Passage, Cavern of Souls) and a third cycle of two-color lands.
- **Wrong colors can't share lands:** Cosmogoyf shares 1.2 of 20.9, Jund Sacrifice 1.6 of 21.5.

**A new tool: lands by cycle** (`src/harness/lands.ts`). A brew's exact colors often have few real decks to learn from (5 black-red Standard lists on one dev date), but every two-color deck picks from the same land cycles. So a land is read by what it is: its cycle (type line and rules text with the name, mana colors and basic land types blanked out, so all ten shock lands are one cycle) and its role in the deck (which of the deck's colors it makes, by rank). The format's recent decks with the same number of colors vote, and the result is filled in with the lands of those cycles in the brew's colors. For that black-red deck the vote is over 2,542 lists. Nothing in it names a card.

**Six code-only land fixes, each against the same 63 builds unchanged** (paired by deck, 95% range). "Trim" swaps basics above the usual count for the usual nonbasic lands the deck lacks; "replace" swaps every land.

| Fix | Lands shared (9.7 unchanged) | Match % (42.8) | Added (10.4) |
| --- | --- | --- | --- |
| trim, from lists in the same colors | +0.28 (-0.12 to +0.69) | +0.46 (-0.29 to +1.21) | +0.13 (-0.95 to +1.20) |
| trim50 (a land half those lists play) | +0.23 (-0.16 to +0.61) | +0.38 (-0.32 to +1.08) | +0.08 (-0.98 to +1.14) |
| replace, same-color lists | -0.43 (-1.41 to +0.56) | -0.75 (-2.43 to +0.93) | -0.11 (-3.19 to +2.97) |
| cycle-trim (lands by cycle) | +0.26 (-0.09 to +0.61) | +0.40 (-0.22 to +1.01) | +0.48 (-0.20 to +1.15) |
| cycle-replace | -0.39 (-1.43 to +0.66) | -0.67 (-2.42 to +1.08) | -0.30 (-2.17 to +1.56) |
| **cycle-trim-fixers** (only lands that fix this deck's colors) | **+0.38 (+0.05 to +0.71)** | +0.59 (-0.00 to +1.17) | +0.57 (-0.01 to +1.15) |

- **The best fix shares clearly more lands, and misses the rule on Added by 0.01.** It is also the best of six tries, so the true effect is probably a little smaller. By protocol-v4 it is not kept as a measured gain.
- **It helps where the colors are right and the format has clear cycles:** Mardu Discard +2.3 lands, Boros Dwarves +1.8, Elementals +1.4, Standard Lessons +1.3, Pioneer Lessons +0.9. It does nothing for decks in the wrong colors, and little outside Standard and Pioneer.
- **Replacing every land is worse than the brewer's own lands,** by cycle or by color. The brewer's nonbasic picks are better than the usual ones; its basics are the part to trim.

**The color rule, checked the same way** (a brew stays in the named cards' colors):
- It would flag 17 of the 63 builds (27%), on 8 decks. The flagged builds have the real deck's colors 24% of the time; the others 67%.
- **By deck:** it fixes Persist (3 builds), Metalcraft (3) and Creative Technique (1). It breaks Aang (3 builds: the real deck did add blue, and the AI found it every time) and one Inside Out build. Cosmogoyf, Jund Sacrifice and Living Death are wrong either way.
- **Net:** right colors from 56% to between 60% and 67%. The same deck built with the right and the wrong colors differs by 3.2 points (6 decks), so the rule is worth about +0.2 to +0.5 points of match.
- **Correction:** the last entry said +0.5 to +1.5. That counted every deck whose named cards have the real deck's colors as fixable, and ignored the builds the rule breaks.

**Why both are small.** Most of the land and color loss sits in decks where the AI built a different deck: the six where the inventor added a color the named cards don't have (the AI finds it on 4 of 18 builds), and the 33-land Creative Technique deck. Polishing the mana of the deck the AI did build is worth about half a point.

**Options, waiting for the owner:** (1) a land note at submit, using the cycle vote, with the AI making the swaps; tested first on the saved decks, one call a deck, about $1.20, as the 11-08 land step was. (2) Stop here on colors and lands.

## 2026-11-10 · Where the missing points are: no kind of card stands out

Owner: **"if we were to deconstruct where the harness can improve, is it lands, spells, creatures, the removal, etc... what can we do to do some targetted improvements"**. Free: `scripts/point-breakdown.ts` and `scripts/consensus-check.ts` read the saved dev decks (v22, 3 runs, 21 decks) and make no model calls.

Every card of a settled real deck is either matched by our deck or missed, and missed copies / 60 = points lost. v22 matches 42.7, so about 58 points are missing. The inventors (each deck's first-week real lists, averaged per deck; section 2f averages over lists and gets 72.2) match 65.7: 23.0 points more than v22.

| Kind of card | In the real deck | v22 plays | v22 matches | Inventors match | Points v22 misses | Points the inventors get that v22 doesn't |
| --- | --- | --- | --- | --- | --- | --- |
| Lands | 21.7 | 21.1 | 45% | 68% | 20.0 | 8.3 |
| Creatures | 16.4 | 19.2 | 42% | 70% | 15.9 | 7.7 |
| Instants and sorceries | 16.2 | 15.0 | 45% | 63% | 14.8 | 4.9 |
| Other permanents | 6.1 | 4.6 | 30% | 51% | 7.1 | 2.1 |
| **All** | 60.3 | 60.0 | 42% | 65% | 57.8 | 23.0 |

By job (Scryfall function tags, each card in one group): removal 47% matched (inventors 59%), card advantage 39% (69%), mana 44% (63%), creatures with none of those jobs 46% (74%), counterspells 16% (50%), nonbasic lands 38% (66%), basic lands 68% (73%).

- **No kind of card is the weak spot.** v22 matches 40-47% of every big group; the inventors 60-70% of every group. Removal is the closest to the inventors (2 points behind); card advantage (6 points) and nonbasic lands (8 points) are the furthest.
- **The misses are whole cards, not copy counts.** 53.8 of the 57.8 missing points are cards the deck doesn't play at all (lands 17.7, spells 36.1); too few copies of a card it does play costs 4.0.
- **The named cards are done; the rest is the gap.** v22 matches 97% of the copies of the cards the prompt names (it plays 11.0 where the real deck plays 8.7). Of the other spells it matches 25% (7.5 of 29.9); the inventors 56%. That is 37 of the missing points, and 16 of the 23 to the inventors.
- **The mix is a little off.** Against the real decks, v22 plays 3.2 more creatures with no tagged job and 2.3 fewer card-advantage cards; 3.2 more basic lands and 3.7 fewer nonbasic lands.
- **Colors: the harness adds colors, and is usually wrong when it does.** Right colors: v22 56%, the model alone (v0) 55%, inventors 92%. The named cards' colors alone equal the real deck's on 71% of decks, and never include a wrong color. v22 adds a color the named cards don't have in 35% of builds, and then has the real deck's colors 18% of the time; when it stays in the named cards' colors, 82%. v0 almost never adds a color (3%) and misses one instead (35%): the harness swapped one error for the other. The same deck built both ways (6 decks): 45.4 with the right colors, 42.2 with the wrong ones.
- **Lands can't be read off the data, even with the right colors.** The usual lands of the format's recent decks in the real deck's colors share 9.6 lands with the settled lists; v22's own lands share 10.2 (the usual lands do better on 5 of 19 decks). The 11-08 land checks used the requested cards' colors; this closes the gap they left.
- **A vote over builds does nothing.** Merging v22's three builds of each deck by vote: 42.8 to 42.9 (+0.1, -0.9 to +1.1); Added +0.0. Two builds of the same deck share 46.4 of 60 cards, but only 25.6 with the real deck: the misses are the same every run, so they aren't noise. (For v0 the vote helps: +1.4, +0.5 to +2.3; its builds share 40.0.)
- **Out of reach:** 2.6 copies a deck (4.3 points) are cards not printed yet on the deck's date, or not legal by today's list.
- **Four decks hold the worst losses:** Cosmogoyf 20.2, Jund Sacrifice 21.6, Creative Technique 30.9, Dimir Excruciator 32.7 (their inventors: 87, 21, 83, 84). Each is a different deck from the real one (other colors, or a plan the AI didn't see: the real Creative Technique deck is 33 lands and cascade spells), not a few wrong slots.

**What this means for targeted fixes:**
- A tool per kind of card (lands, removal, creatures) has no pocket to find: the gap is the same size everywhere, and the same every run. Earlier tries agree: mana-base tool (v14), land step (+0.2 lands), format staples by job (v15), coach by style (v4).
- **One targeted fix the data supports: a color rule.** Build in the named cards' colors; add a color only if the request asks, or with a stated reason the checks can test. It is generic, and it removes an error the harness itself introduced. Expected: right colors from 56% to about 70%; match about +0.5 to +1.5, too small for three dev runs to prove on match, so right colors would be the measured target. Not built; waiting for the owner.
- The rest of the gap is judgment about which unnamed cards fit (25% against the inventors' 56%). The inventors' lists are published winners, so real games have already filtered them. That points at playtesting or a stronger model, not at another list of cards.

## 2026-11-10 · v0 dev runs 2 and 3: the harness's Added gain clears zero, just

Owner: **"Yes, dev only"**. Two more v0 runs on the 21 dev decks cost **$2.87** ($1.46 and $1.41). One deck failed in run 2 when the connection dropped (Premodern Living Death), so that run has 20 decks; the comparison averages that deck over the other two runs.

| Dev (holdout-v2, 21 decks) | v0, 3 runs | v22, 3 runs | Gain, paired by deck (95% range) |
| --- | --- | --- | --- |
| Match % | 34.1 (33.8 / 36.1 / 32.6) | 42.8 | **+8.8** (+4.6 to +13.0) |
| Added | 6.7 (6.8 / 7.0 / 6.3) | 10.4 | **+3.7** (+0.2 to +7.2) |

- **Verdict, by the rule set before run 1:** every gain over the model alone is now clearly above zero, on every test. On dev, Added only just clears zero: most of what the harness adds is getting to the right existing deck, and a little is brewing beyond it.
- **v2 and v13 on dev Added:** v2, the first harness, is +3.3 (-0.4 to +6.9), still unclear; v13 is +3.4 (+0.3 to +6.6).
- **Noise:** v0's runs are about as noisy as the harness's (v0 32.6 to 36.1; v13 41.5 to 44.8).
- **v0 is done; no more runs are planned.** PROGRESS.md section 2a keeps the comparison current as the base changes.

## 2026-11-10 · The model alone (v0): the harness adds 9 to 24 points of match

Owner: **"Yes, run it"**. v0 built all 45 decks once for **$2.81**, about 6 cents a deck (the harness: 41-48 cents), with no errors. A new `--max-usd` flag on `run-round4.ts` stops a run from starting decks past a cap. Each track got its share of $10, and none came near it.

| Test | v0 (no harness) | Harness | Gain, paired by deck (95% range) |
| --- | --- | --- | --- |
| Dev, match % (holdout-v2, 21 decks) | 33.8 | 42.8 (v22) | **+9.0** (+4.5 to +13.5) |
| Dev, Added | 6.8 | 10.4 (v22) | +3.6 (-0.7 to +7.9) |
| Future test, match % (future-v2, 14) | 33.8 | 48.1 (v13) | **+14.3** (+6.0 to +22.6) |
| Future test, Added | 5.7 | 12.5 (v13) | **+6.8** (+1.0 to +12.5) |
| Tuning test (17) | 34.1 | 48.3 (v13) | **+14.2** (+6.6 to +21.8) |
| Brewing test (13) | 36.6 | 53.9 (v13) | **+17.3** (+7.1 to +27.4) |
| After the training cutoff (post-v1, 6) | 26.3 | 50.0 (v13) | **+23.7** (+7.3 to +40.0) |

v22 has runs only on dev. On the other tests v13 stands in: it is the same brewer apart from Standard legality on the date. The full table, with v2, is PROGRESS.md section 2a.

- **The harness clearly helps, and most where the model can't remember.** The gap grows as the decks get newer: +9 on dev (decks from 2025-09 to 2026-08), +14 on the future test (2026-04 to 2026-10), +24 after the model's June 2026 cutoff.
- **Most of the gain is knowing what's being played.** The harness's decks share more with one earlier list (on dev, 59% of the deck against v0's 47%). The part beyond that list (Added) gains less: +6.8 on the future test, and +3.6 on dev, where the range includes zero. Hidden gems found: v0 3 of 52, v2 16, v13 17-19.
- **The first harness did most of the work.** v2 (10-14) was already +7.0 on dev and +11.1 on the future test. Everything since adds about +2 to +3.
- **v0's mistakes, which the harness's checks stop:**
  - made-up names: 12 copies in 3 decks ("Dáin's Company, Dwarven Mauler", "Yavimaya Coastline");
  - cards banned or not legal in the format today: 34 copies in 7 decks (Grief in Modern, Expressive Iteration in Pioneer, Memnite in Pauper);
  - in Standard, cards not legal on the deck's date: 1.1 copies a deck on the 10 dev decks (v13 2.0, v22 0.1);
  - one deck had 58 cards, and none played cards printed after the date.

  These score nothing, but together they are under 2 copies a deck, worth about 3 points at most. Most of the gap is card choice.
- **The rule's verdict:** every range is clearly above zero except dev Added (-0.7 to +7.9). So runs 2 and 3 wait for the owner: dev only would cost about $2.70, every test about $5.60.

## 2026-11-10 · A true start: v0, the model with no harness (built; not run yet)

Owner: **"well we should compare against just oneshot normal ai no harness as a start"**. Until now the start was v2, which is already a harness (card search, format data, deck checks). Nothing measured the model on its own, so no number says what the harness adds over just asking.

- **v0** (`src/harness/oneshot.ts`, `run-round4.ts --harness v0`): one call to Opus 5.5 with the harness's own settings (max_tokens 32000, effort high); no system prompt, no tools, no data, no checks. The message is the request as the harness gets it (format and prompt) plus "It is {date}.": the harness learns the date from its data, which is cut there, and v0 has no data. The answer format (main deck and sideboard as a list) only makes the deck readable; the deck is scored exactly as given. 3 new tests; 145 passing.
- **Rule, set before any paid run.** v0 is the reference start, not a candidate: it can't be kept or become the base. Run 1 covers every automatic test once: the holdout track (21 decks, scored on holdout-v2), the future track (18 decks: future-v2, tuning-v1, brewing-v1) and the post-cutoff track (6 decks, post-v1). The harness's gain on each test = the base's score minus v0's, paired by deck, with the 95% range. If every range is clearly above or clearly below zero after run 1, stop there; if any is unclear, ask the owner before runs 2 and 3.
- **Reported, not scored differently:** names that aren't real cards, and cards printed after the deck's date (the harness can't play those; v0 can, from memory). The model's training runs to June 2026, so it may remember decks from before then; the post-cutoff decks are the ones it can't.
- **Cost estimate:** about $7 for run 1 (45 decks at $0.10-0.20 each; the one-call brainstorm runs cost $0.16 per call); stop if it passes $10. Three runs like the base: about $15. Waiting for the owner's OK.

## 2026-11-10 · v22 is the base (protocol-v4)

Owner: **"Yes, make it base"**, and meanwhile: **"What test are we using here?"** Answered: dev is holdout-v2 (21 decks that appeared from nothing, rebuilt from the data and cards that existed on their day; scored on Added against the lists players settled on 30-90 days later; in Standard a card not legal on the deck's date earns nothing); the confirmation test is future-v2 (14 decks first seen since April 2026); the rule was protocol-v3, now v4.

- **protocol-v4** (`evals/protocol.ts`, frozen 75bde83d201454b3): protocol-v3 with v22 as the base. 142 tests passing.
- **v22's dev baseline, composed with no API calls** (`scripts/compose-baseline.ts`): its own decks on the 10 Standard dev decks plus v13's on the other 11, where the two run the same code on the same card pool. Files `holdout-v22-claude-opus-5-5{,-r2,-r3}.json`, recorded in the register at cost 0 with a note naming their sources. holdout-v2: 43.1 / 43.6 / 41.6 (v13: 42.4 / 44.8 / 41.5).
- **Every version from v22 on gets the date-correct Standard card pool** (`scripts/run-round4.ts`).
- **PROGRESS.md 2b judges by protocol-v4:** against v22, v14 +1.0 Added (-1.1 to +3.2), v20 +0.1, v13 -0.3; none kept. protocol-v3's, v2's and v1's tables stay below it. Section 2d (Haiku) stays against v13, the base its runs were made against. Composed runs show no cost of their own.
- **Still to make, when a candidate first wins on dev:** v22's future-v2 runs (its 4 Standard decks, 2 runs, about $3.50; v13's runs cover the other 10).

## 2026-11-10 · The test fixed: holdout-v2, future-v2, protocol-v3; every run re-scored for free

Owner: **"Yes, fix the test"**, then **"Try again"** (the turn had stopped partway).

- **holdout-v2 and future-v2** (`evals/tests.ts`, frozen, fingerprints b5aa178ea64f7a21 and bca69e33270f1205): the same decks and windows as v1, but in Standard a card that wasn't legal on the deck's date earns nothing, in the deck and in the earlier list Added compares it with (`legalOnDateView` in `evals/score.ts`). Runs made for a v1 test count for its v2 test (same items; only the scoring differs).
- **protocol-v3** (`evals/protocol.ts`, frozen, 16fe24e836fa7cec): protocol-v2's rule on holdout-v2 (dev) and future-v2 (test). PROTOCOL.md section 2b now judges by it; protocol-v2's and v1's tables stay below it. 140 tests passing.
- **Re-scored, free** (PROGRESS.md sections 2 and 2b): v13 on holdout-v2 42.4 / 44.8 / 41.5 (v1: 43.0 / 45.3 / 42.0); future-v2 unchanged (48.3 / 47.9). Verdicts unchanged: v14 +1.3 Added (-0.8 to +3.4) and v20 +0.4 (-1.4 to +2.2), both dropped; v19 -0.1.
- **v22 re-checked fairly** (`scripts/compare-runs.ts --legal`), 10 Standard dev decks, its one run against v13's three:

| 10 Standard dev decks, fair scoring | v13 | v22 | Gain, paired (95% range) |
| --- | --- | --- | --- |
| **Added** | 10.7 | 12.1 | **+1.4 (-2.1 to +5.0)** |
| Match % | 40.7 | 40.8 | +0.1 (-2.7 to +2.9) |
| Lands shared with the settled lists | 11.1 | 10.6 | -0.4 (-1.7 to +0.8) |
| Copies not legal on the date | 2.0 | 0.0 | -2.0 |

Under the old scoring the same run was Added +0.2, match -1.1. One run, wide range: not proven. Above zero, so by v22's stop rule runs 2 and 3 (about $9) are next, and the owner is asked first.

Owner: **"Yes, run twice."** **Verdict rule, set before runs 2 and 3:** judged on the 10 Standard dev decks (on the other 11, v22 runs exactly as v13), all three v22 runs against v13's three, fair scoring (holdout-v2's): v22 becomes the new base if its Added gain has its 95% range above zero and its match % isn't clearly worse (top of its range above zero); then future-v2's 4 Standard decks confirm it (owner asked first). Otherwise it isn't kept as a measured gain, though the fix stays available as a correctness option.

**Runs 2 and 3, $8.75:** 20 decks, all 60 cards, no errors. All three v22 runs against v13's three, on the 10 Standard dev decks:

| 10 Standard dev decks | v13 | v22 | Gain, paired (95% range) |
| --- | --- | --- | --- |
| **Added, fair scoring (holdout-v2)** | 10.7 | 11.2 | **+0.6 (-2.9 to +4.0)** |
| Match %, fair | 40.7 | 40.5 | -0.2 (-2.4 to +2.0) |
| Lands shared with the settled lists, fair | 11.1 | 11.0 | -0.1 (-1.0 to +0.9) |
| Copies not legal on the date | 2.0 | 0.1 | -1.9 |
| Added, old scoring (holdout-v1) | 11.9 | 11.2 | -0.6 (-4.1 to +2.9) |

**Verdict: not kept as a measured gain** (Added's range includes zero). The one-run lead (+1.4) shrank to +0.6 with three runs, like v14's and v20's. The fix does what it should (1 not-yet-legal copy in 30 decks, against 60 for v13; that one copy is a small difference between the pool's "already played" set and the check script's), but date-correct legality doesn't make the decks measurably closer to what players settled on.

**Becoming the base anyway would cost nothing:** on the 11 non-Standard dev decks v22 runs exactly as v13, so v13's runs there plus v22's three Standard runs make a full v22 baseline. Owner's call.

## 2026-11-09 · v22 on Opus, 10 Standard dev decks: the fix works, and the test rewards the bug it fixes

**Run 1, $4.61** (10 decks, all 60 cards, no errors), against v13's three runs on the same 10 decks (`scripts/compare-runs.ts`):

| 10 Standard dev decks | v13 (3 runs) | v22 (1 run) | Gain, paired (95% range) |
| --- | --- | --- | --- |
| Copies not legal on the deck's date | 2.0 | **0.0** | -2.0 (-4.0 to -0.1) |
| Added | 11.9 | 12.1 | +0.2 (-3.3 to +3.8) |
| Match % | 41.9 | 40.8 | -1.1 (-3.5 to +1.2) |
| Lands shared with the settled lists | 11.6 | 10.6 | -0.9 (-1.9 to -0.0) |

**Why the lands got worse: the settled lists (days 30-90 after the deck first appeared) come after some of those cards became legal.** Of the 61 not-yet-legal copies in v13's Standard decks, the settled lists run them 43% of the time (copy-weighted): Spell Snare in 80% of the Temur Harmonizer deck's settled lists, Temple Garden in 80% of Aang's, Steam Vents in 56% of Lessons'. Where the settled window came before the reprint, the same picks scored nothing (Overgrown Tomb in Reanimator: 0%; Haunted Ridge in Mardu Discard: 0%). So the match % gives v13 credit for cards a brewer couldn't have played on the date, and takes it from v22.

**By the stop rule: above zero (+0.2), so runs 2 and 3 (about $9) would be next, owner asked first.** Recommended instead: fix the yardstick first, free. A deck made on a date can only be fairly scored on cards legal then: a new test version (holdout-v2, the frozen tests can't change in place) that leaves out of both the deck and the settled lists any card not legal on the deck's date, then re-scores every saved run.

## 2026-11-09 · Legality on the deck's date: built and checked (v22); not yet measured

Owner, back: **"I am back."** Finished the fix (all free):

- **`CardIndex.asOf(date, seen, windows)`** now has an opt-in mode: Standard legality on the date from `src/cards/standard.ts` (other formats untouched). A card already played by then whose set came out within 30 days counts too, as MTGO gets sets early. 4 new unit tests (136 passing).
- **v22 = v13 with that card pool** (`scripts/run-round4.ts --harness v22`); every other version runs exactly as before, so v22 can be measured against v13.
- **Checked on real decks** (`scripts/standard-legality-check.ts`): the 5,636 Standard lists behind the 14 Standard dev and future-test items (308,000 nonbasic card copies), each on its own date: **100.00% legal** (99.84% by the set windows alone; the MTGO allowance covers the rest). The first run said 95.3% because the check script passed front-face and MTGO names (Bramble Familiar, Kavaero, Mind-Bitten) while the windows use Scryfall's full names; the card pool already uses full names.
- **Opus v13's saved Standard decks, on their item's date:** dev, 14 of 30 decks hold cards v22 wouldn't allow, **2.0 copies per deck** (Spell Snare 12, Temple Garden 12, Hallowed Fountain 12, Overgrown Tomb 8, Haunted Ridge 8, Steam Vents 4, ...); future test, 1 of 8 decks, 0.3 copies per deck.
- Only Standard is fixed. Pioneer has the same kind of gap for cards reprinted into Pioneer-legal sets; not checked.

**Measuring v22** (owner: **"Yes, run it"**): v22 changes only the 10 Standard dev decks (on the other 11 it runs exactly as v13), so it runs on those 10 only (`--items`), about $4.50 a run, compared on the same 10 decks with v13's three runs (`scripts/compare-runs.ts`; v13 against itself there, one run vs two: Added +0.1, -2.8 to +2.9, so one run decides only whether to go on). **Stop rule, set before the run:** if v22's Added gain on those 10 decks is zero or below, stop and drop v22's claim to a gain (the fix stays available as a correctness option). If above zero, runs 2 and 3 (about $9), and the owner is asked first.

## 2026-11-08 · Fixing legality on the deck's date (in progress, not used yet)

Owner: **"Yes, fix it"**, then **"So we got better with the lands stuff? WE should lean into that more maybe?"** (The land step itself was only +0.4 Added, not proven; the legality fix is the bigger land win.)

- Confirmed: the shock lands' only recent Standard printing is a set released 2026-01-23, so they weren't Standard-legal in 2025 decks.
- **Done:** `scripts/build-standard-windows.ts` works out each Standard set's window from Scryfall's printings and our tournament lists (writes `data/scryfall/standard-windows.json`). It recovers the real history from data alone: DMU, BRO, ONE, MOM, MAT last played in Standard around 2025-07-28 (rotated with Edge of Eternities, 2025-08-01); NEO and SNC rotated before our data starts; Wilds of Eldraine onward is in Standard today. `src/cards/standard.ts` holds the rule (legal on a date if one of the card's expansion or core sets was out by then and not yet rotated).
- **Left:** an opt-in date-legal mode for the time-cut card pool (`CardIndex.asOf`), used only by a new v22 = v13 + date-correct legality so other versions stay as they were; unit tests; free checks (real decks should come out about 100% legal; Opus's Standard decks should be flagged for the shock lands); then a measuring run (Haiku about $1.50 or Opus about $9 a run), the owner's call. Nothing uses the new code yet.

---

## 2026-11-08 · A land step? Free checks on the saved Opus decks

Owner: **"So probably the best thing we can do is just add a land step, like reads cards if it needs extra lands, and making sure the manabase makes sense."** Lands are the second-biggest part of the Added gap (lands inventors add stay 63% of the time, Opus's 32%). Checked first for free on Opus v13's saved dev decks (63 decks):

| Per deck | Opus v13 | Settled real decks |
| --- | --- | --- |
| Land count | off by 1.6 on average (by 3 or more on 16% of decks; 0.7 fewer on average) | |
| Basic lands | 8.0 | 4.8 (3.3 shared) |
| Nonbasic lands | 13.0 | 16.9 (6.7 shared) |
| Lands shared with the settled lists | 10.0 | |

- **The count is mostly right; which lands is the gap.** Opus plays about 3 basics too many and 4 nonbasic lands too few, and shares only half its nonbasics with the settled decks.
- **Code can't pick the right ones.** The lands of the 30 earlier real decks most like each deck's spells share 7.6 lands with the settled lists (Opus's own: 10.0; better on 14 decks, worse on 35). Swapping just 2, 4 or 6 basics for those decks' top nonbasics: lands shared 9.8 / 9.6 / 9.5 on dev, Added +0.5 / +0.7 / +0.6 (ranges include zero); on the future-test decks 9.4 / 9.1 / 8.8 and Added +0.0 / -0.3 / -0.7. Dropped. Earlier today a mana base from all real decks in the deck's colors also did worse (8.3).
- The nonbasic lands the settled decks end up with are specific to the new deck; older similar decks don't run them. Opus might pick them (it chose Ancient Tomb for the stompy deck), which is the owner's AI land step.

**The owner's land step, tested on saved decks** (owner: **"Yes, test it"**, about $2; `scripts/land-step-test.ts`): for each of the 21 dev decks in Opus v13's first run, one Opus call sees the request, the whole main deck with every card's text, and the format's usual land split in the 90 days before the deck's date (e.g. Standard 23.5 lands, about 8 basic; Modern 20, about 3 basic), and revises only the mana base, changing as few spell copies as it can if the land count moves. A revision counts only if every card existed and was legal in the format on that date (the time-cut card pool), the deck keeps its size, and at most 6 spell copies change; otherwise the deck stays as built. Scored on the same decks before and after.

**Rule, set before the run:** worth building into the brewer (and then protocol-v2's full Opus test, the owner asked first) if Added goes up with its 95% range above zero and lands shared with the settled lists go up; otherwise dropped. Also reported: match %, basics, and how many revisions passed the checks.

**Result, $1.16:** all 21 revisions passed the checks; about 3 cards changed per deck (2 decks unchanged).

| Same 21 decks | Before | After | Change, paired (95% range) |
| --- | --- | --- | --- |
| Lands shared with the settled lists | 9.9 | 10.1 | +0.2 (-0.2 to +0.6) |
| **Added** | 10.6 | 11.0 | **+0.4 (-0.3 to +1.1)** |
| Match % | 43.0 | 43.5 | +0.4 (-0.1 to +1.0) |
| Basic lands | 8.1 | 7.9 | -0.3 |

**Dropped** (Added's range includes zero). Opus made small, sensible fixes (color balance, e.g. -1 Mountain +1 Swamp in a black-heavy deck) but didn't move toward the settled decks' nonbasic lands, and cut only 0.3 basics though told real decks run about 3 fewer.

**A bug it turned up: the checks use today's legality, not the deck's date's.** In the Standard reanimator deck Opus said the shock lands weren't Standard-legal in September 2025 and swapped them out. The harness checks `card.legal` (Scryfall, today) and the time-cut card pool only hides cards first printed after the date, so in a rotating format a card legal today but not then (an old card reprinted since) is treated as legal. Rough size, free: **13 of Opus v13's 30 Standard dev decks play a nonbasic land that no Standard list ran in the 90 days before the deck's date, about 2 copies per deck**, mostly shock lands (Temple Garden 12 copies, Hallowed Fountain 12, Overgrown Tomb 8, Steam Vents 4), which are played everywhere when legal. Those copies can't match the settled decks: roughly 3 match points on an affected deck, for every version alike (comparisons stay fair; the level is lower). Half the dev decks are Standard. Not fixed yet.

---

## 2026-11-08 · A fresh prompt: mono-blue stompy prison with Extravagant Spirit (v13 and v20)

Owner: **"Test me out a list: A mono blue stompy prison deeck in premodern that also uses Extravagent Spirit"**, then **"And then lets compare that against v20 too"**. New script `scripts/brew-one.ts` (one prompt, today's data, recorded in the register). Prompt as run, with the card's name spelled right so the checks recognize it: "A mono blue stompy prison deck in Premodern that also uses Extravagant Spirit". $0.81 for both (v13 $0.44, v20 $0.38).

- **v20 got no list:** no deck in the data has ever run Extravagant Spirit, so there was nothing to list, and v20 ran exactly as v13. The two decks differ only by run-to-run variation.
- **v13:** artifact prison with fast mana: 4 Ancient Tomb, 3 City of Traitors, 4 Mox Diamond into 4 Tangle Wire, 4 Sphere of Resistance, 3 Winter Orb; threats 4 Extravagant Spirit, 4 Thought Devourer, 4 Cloud of Faeries, 2 Masticore, 2 Gilded Drake; 4 Daze, 2 Force Spike, 2 Counterspell; 21 lands.
- **v20:** Winter Orb tempo: 4 Winter Orb, 2 Tangle Wire, 4 Rishadan Port, 2 Wasteland; threats 4 Extravagant Spirit, 4 Phyrexian Dreadnought (with 4 Stifle), 4 Cloud of Faeries, 4 Waterfront Bouncer, 3 Rishadan Airship; 4 Daze, 4 Force Spike; 17 lands.
- Both build around emptying the hand so the Spirit's upkeep (pay {1} per card in hand) costs 0-1.
- Results: `evals/results/round4/one-a-mono-blue-stompy-prison-deck-in-premodern-that-also-uses-e-{v13,v20}-claude-opus-5-5.json`.
- **Owner's pick: "v13's list"** (labels shown, not blind; with no list for v20, the two are the same harness, so this is a preference between two runs, not between versions).
- **Owner's note:** "They are both kinda good, but i like the ancient tombs and the thought devorerer is a nice touch" (saved in `evals/owner-notes/notes.json`, a record only).

---

## 2026-11-08 · Looking for a better list, free: the one that looked better was fitted to the dev decks

Owner: **"Yes, keep looking"** (free: saved data only). The lists hold no right spell on 9 of 19 dev decks, so the question was whether another design holds the right spells more often.

**What the list misses** (dev decks, `borrowedSpells`): in the decks with a theme, the missed spells share a card type with a requested card, or one's rules text names the other's type (three Lessons beside requested Lessons, an Elemental beside Elementals, a Human beside Humans). Most other misses (mana creatures, rituals, cheap removal) have no link to the requested cards at all.

**Two new designs**, added to `scripts/candidate-check.ts` (now nine), checked on the dev decks and then, once, on the future test's decks (`--test future-v1`), which the designs were not built from:

| Right spells in the list | Dev decks: top 20 / top 50 | Future-test decks: top 20 / top 50 |
| --- | --- | --- |
| **Played with the requested cards (v20's list)** | 33% / 50% | **50% / 62%** |
| Type link first, then played with | 35% / 56% | 31% / 50% |
| Mix: 10 played with + 10 type link | 38% / 58% | 38% / 58% |

**Dropped:** the type-link designs fitted the dev decks' misses and don't carry over; on new decks they are worse. **v20's list stays the best of the nine designs tried, on both sets of decks.** No paid run follows: v20 itself didn't help Opus (Added +0.3), and no list found holds the right spells clearly more often. This direction is done.

On the future-test decks, v13's Opus decks already contain 39% of their right spells (dev decks: 15%), so a list would add less there.

---

## 2026-11-08 · Can Opus pick the right spells from the list when asked directly? Yes, but no better than it already does

Owner: **"Yes, test it"** (about $2; sending only the scorable decks makes it about $1). `scripts/judge-test.ts`: for each dev deck, v20's list (as shown in its first Opus run), in a stable shuffled order, with the requested cards and every card's text; one Opus call rates each card 1-5 (the gem test's wording). Right answers, never shown: a listed spell that is in half or more of the settled lists (29 such spells, on the lists of 10 decks; 188 listed spells on those lists). Also reported: the stricter borrowed spells (14 spells, 8 decks). The 9 decks whose list holds no right spell can't be scored and aren't sent.

**Rule, set before the run:**
- **Worth building a judging step** if, per deck, the chance Opus rates a right spell above a wrong one has its 95% range above 50%, and it beats v20's own list order (Opus minus list order above zero).
- **Otherwise this direction is done:** showing the AI more candidates doesn't help if it can't pick them out.

**Result, $0.42** (10 calls, every card rated):

| Per deck | Right = in half or more of the settled lists (10 decks) | Right = borrowed spells (8 decks) |
| --- | --- | --- |
| Opus rates a right spell above a wrong one | **78%** (66-89%) | 77% (59-96%) |
| v20's list order puts it higher | 75% (56-94%) | 74% (50-97%) |
| Opus minus list order | +2.3 (-13.6 to +18.1) | +3.6 (-15.3 to +22.5) |
| Right spells in the top 3 per deck: Opus's ratings / list order | 13 / 13 of 30 | 7 / 7 of 24 |

**By the rule: passes** (range above 50%, and above the list order by +2.3). **But a judging step wouldn't help,** for a reason the rule didn't foresee. In v20's own Opus decks, the listed spells Opus chose while building were already 41% right on these 10 decks (53 of 128): the same as its top 3 when asked directly (43%) and the list's top 3 (43%). A separate judging call can't make its picks more precise.

**What actually limits v20:** on 9 of the 19 dev decks the list holds no right spell at all; Opus plays listed spells there too, and those losses offset the gains on the other 10. A list helps only when it holds the right cards, and none of the seven rankings tried (`scripts/candidate-check.ts`) does that much better than v20's. No v22 built; no more money on this direction.

---

## 2026-11-08 · v20 on Opus: dropped after 3 runs (Added +0.3, range includes zero)

Owner: **"Yes, run v20 on Opus."**

**Stop rule, set before the run:** one Opus dev run of v20 (about $9-10), scored against Opus v13's three dev runs by protocol-v2 (Added, paired by deck). If v20's Added gain is zero or below, stop: v20 is dropped. If above zero, runs 2 and 3 (about $19) for a protocol-v2 verdict, and the owner is asked first. Also reported, as with Haiku: borrowed spells in the deck, and how many listed spells the decks play (`scripts/borrow-eval.ts`, `scripts/borrow-listed.ts`).

**Run 1, $8.70:** 21 decks, all 60 cards, no errors; 19 got a list.

| Opus, dev decks | v13 (3 runs) | v20 (1 run) | Gain, paired by deck (95% range) |
| --- | --- | --- | --- |
| **Added** | 10.7 | 12.0 | **+1.2 (-1.1 to +3.5)** |
| Match % (guard) | 43.4 | 42.7 | -0.7 (-3.8 to +2.4) |
| Borrowed spells in the deck | 15.3% | 23.5% | +8.2 (-4.5 to +20.9) |
| Near-copies (over 65% from one old list) | 35% | 29% | |
| Spells from other decks (copies, share that stay) | 4.3, 17% | 5.6, 21% | |
| Spells nobody played (copies, share that stay) | 5.6, 12% | 4.3, 22% | |

- **Above zero: not stopped.** The next step, runs 2 and 3 (about $17), is the owner's call.
- With the list, Opus copies less and borrows more, and its borrowings stay more often: the direction the owner asked for. The match dips slightly because the decks start further from any old list (their closest old list scores 30.8 vs 32.7).
- Opus picks from the list a little better than Haiku: 9 of the 49 listed spells it played (18%) were borrowed spells (Haiku 12%). Listed borrowed spells were played by 64.6% of v20 decks vs 43.7% of v13's (+20.8, -8.2 to +49.9); other listed spells 14.7% vs 10.3%.
- Caution: v14's one-run lead was +2.7 and ended at +1.2 after three runs. To pass protocol-v2, v20 needs about +1.8 after three runs.

Owner: **"Yes, run twice."** Runs 2 and 3 (about $17) give protocol-v2's dev verdict. If v20 wins on dev, protocol-v2's test is next: 2 future-v1 runs of v20 (about $16), and the owner is asked first.

**Runs 2 and 3, $17.18:** 42 decks, all 60 cards, no errors.

| Opus, dev decks | v13 (3 runs) | v20 (3 runs: 42.7 / 42.6 / 43.8) | Gain, paired by deck (95% range) |
| --- | --- | --- | --- |
| **Added** | 10.7 | 11.0 | **+0.3 (-1.5 to +2.1)** |
| Match % (guard) | 43.4 | 43.0 | -0.4 (-2.4 to +1.6) |
| Borrowed spells in the deck | 15.3% | 21.5% | +6.2 (-3.1 to +15.5) |
| Near-copies | 35% | 33% | |
| Spells from other decks (copies, share that stay, effect on Added) | 4.3, 17%, +1.2 | 6.2, 21%, +2.2 | |
| Lands added (copies, share that stay, effect) | 6.1, 32%, +3.2 | 5.8, 29%, +2.8 | |

**Verdict: dropped** (protocol-v2: dev Added range includes zero). The one-run lead (+1.2) shrank to +0.3 with three runs, as v14's did. The list works as far as it goes: Opus borrows more spells from other decks, and more of them stay (that part of Added +1.0). But it also plays more of the wrong listed spells (other listed spells in 16.2% of v20 decks vs 10.3%, +5.9, range +1.9 to +9.9), and the gain is used up elsewhere (lands, cuts). As with Haiku, the limit is judging which listed spells fit, not seeing them.

---

## 2026-11-08 · v20 (the shopping list) on Haiku: the best lead so far, not proven; v21 (top 5) dropped

Owner: **"Yes, Haiku first"**, after asking **"Why 9? arent we using haiku?"** ($9 is an Opus run; the Haiku stand-in check was unclear, but for this idea a direct measure works on Haiku too).

**v20 = v13 + a list in the first message** (`src/harness/borrow.ts`): up to 20 little-played spells (under 10% of the format's lists in the last 90 days), in the requested cards' colors, ranked by how many earlier decks (any format) run them beside a requested card, with one line: "Inventors of new decks usually take a few cards like these from other decks, and most of this list won't fit yours. Look up any you'd use with card_info, and take only the ones that make the plan better." The requested cards are found in the prompt by name. Free checks first:
- **Name finder:** right on 21 of 21 dev prompts.
- **Color rule:** a brewer doesn't know the final colors. With the requested cards' colors the check's top 20 still holds 33% of the borrowed spells (the settled deck's colors: 33%; co-play colors: 29%; no filter: 25%).
- **v20's real lists** on the dev decks, with the time-cut data a brew sees: 16 cards on average (two decks get none: no earlier deck ran their requested cards), holding 14 of the 48 borrowed spells (29%). Opus v13 decks contain 15% of them on their own.
- **Why `played_with` doesn't already show them:** it needs lists with all the requested cards together and returns the 25 most common partners.

**Measure** (`scripts/borrow-eval.ts`, free), per dev deck, averaged over 3 runs and paired with Haiku v13's 3 runs: the share of the deck's borrowed spells it contains; Added; match %; and how many listed cards the decks play. The definition of a borrowed spell is now shared code (`borrowedSpells` in `evals/score.ts`); the candidate check gives the same numbers with it.

**Rule, set before any v20 result:**
- **Go to Opus** (one dev run, about $9, the owner is asked first): v20's decks contain more of the borrowed spells than v13's, with the 95% range above zero, and v20's Added isn't clearly worse.
- **Unclear:** v20 ahead on borrowed spells but the range includes zero. Reported; the owner decides between 2 more Haiku runs each (about $2) and stopping.
- **Drop:** v20 not ahead on borrowed spells, or its Added clearly worse.
- Noise, from Opus v13 vs v14: with 3 runs each, this share needs a gain of about 9 points before its range clears zero.

**Result, 3 Haiku runs, $1.47:** 63 decks, all 60 cards, no errors; 19 of 21 decks got a list (16 cards on average).

| Dev decks, Haiku (3 runs each) | v13 | v20 | Gain, paired by deck (95% range) |
| --- | --- | --- | --- |
| Borrowed spells in the deck | 13.1% | 14.4% | +1.3 (-3.2 to +5.8), 17 decks |
| Added | 8.5 | 10.2 | +1.7 (-0.5 to +4.0) |
| Match % | 33.6 | 34.7 | +1.0 (-0.4 to +2.5) |

Haiku uses the list: it played 2.4 listed cards per deck, and 16 of those 153 (10%) were borrowed spells. **By the rule: unclear** (ahead on borrowed spells, range includes zero).

**Next, with the owner away (decided under the owner's "continue to try to optimize", within the $6):** the rule's next step, 2 more runs each of v20 and Haiku v13 (5 each), and at the same time **v21 = v20 with only the list's top 5** (3 runs). In the free checks the top 5 hold 21% of the borrowed spells (the top 20: 33%), and list cards in positions 1-5 are in 19% of the settled lists on average against 5-6% for positions 6-20. List length is the only change. About $3.50 for the 7 runs.

**Rules, set before these runs** (each against Haiku v13's 5 runs; `scripts/borrow-eval.ts`):
- v20 (5 runs) and v21 (3 runs), each: **worth an Opus run** (the owner asked first) if its borrowed-spell gain has its 95% range above zero and its Added isn't clearly worse; **dropped** if its borrowed-spell gain is zero or below or its Added is clearly worse; otherwise **unclear**, and no more Haiku money goes to it.
- If both are worth an Opus run, the one with the larger Added gain goes first.

**Launch mistake, $0.32:** my first launch of these 7 runs used a shell loop that zsh didn't split ("v13 r4" became one harness name), so the runs used the old v2 harness and wrote to misnamed files. Caught after 15 decks; stopped; the files moved out of the results folder (the register still lists them as unfinished runs). Relaunched with each run named explicitly; checked that all 7 had the right arguments.

**Result, 7 Haiku runs, $3.47:** 147 decks, all 60 cards, no errors.

| Dev decks, Haiku, gain over v13 (5 runs) paired by deck | Borrowed spells in the deck | Added | Match % |
| --- | --- | --- | --- |
| v13 (base), 5 runs | 12.8% | 7.9 | 33.3 |
| **v20** (20-card list), 5 runs | 15.9%: +3.0 (-2.0 to +8.0) | 9.8: **+1.9 (-0.1 to +3.9)** | 34.3: +0.9 (-0.3 to +2.1) |
| v21 (top-5 list), 3 runs | 12.3%: -0.6 (-5.0 to +3.9) | 8.3: +0.4 (-1.4 to +2.1) | 32.6: -0.7 (-2.3 to +0.8) |

- **v21: dropped** (borrowed-spell gain below zero). It played 1.4 of its 4.4 listed cards per deck; 11% of them borrowed spells. A shorter list didn't make Haiku pick better.
- **v20: unclear** (ahead on all three, but every range includes zero; Added's only just). By the rule, no more Haiku money goes to it. It played 2.4 of 16 listed cards per deck; 30 of those 255 (12%) were borrowed spells.
- **v20 is the best lead since v13 on Haiku**, but not proven. Whether it's worth one Opus run (about $9, with a stop rule) is the owner's call.

**Why it isn't more (free, `scripts/borrow-listed.ts`): the list makes Haiku play more of whatever is on it, good and bad alike.**

| Spells on the list | Played by v13 decks (never saw it) | Played by the list's decks | Gain |
| --- | --- | --- | --- |
| v20: borrowed spells (14 spells, 8 decks) | 30.0% | 41.7% | +11.7 (-1.2 to +24.6) |
| v20: the rest (321 spells, 19 decks) | 9.4% | 13.6% | +4.2 (+1.5 to +7.0) |
| v21: borrowed spells (9 spells, 7 decks) | 21.4% | 40.5% | +19.0 (-15.4 to +53.5) |
| v21: the rest (83 spells, 19 decks) | 15.4% | 30.5% | +15.2 (+7.6 to +22.7) |

Both rise by about the same proportion (v20: 1.4 times; v21: about 2 times), so Haiku isn't telling the right listed spells from the wrong ones; it plays more listed spells. Seeing the spells isn't the bottleneck; judging which ones fit is. That's where Opus may differ: shown pairs one at a time, it picked the real gem over a look-alike 81% of the time (gem test, 10-22).

**Where the time away ended:** $5.26 of the $6 spent (v20 $1.47, the launch mistake $0.32, the last round $3.47). Checked and dropped without spending: better list rankings (none beat v20's), a mana base up front (would hurt Opus). Paid runs stopped here; the next step is an Opus run, which waits for the owner. Ready to go: one Opus dev run of v20 (about $9-10), with the stop rule "if its Added gain over v13 is zero or below, stop".

**Mana base up front, checked free and dropped:** the lands are the next-biggest gap (about 4.5 points). A mana base from real decks in the requested cards' colors (`manaBase`, time-cut data) shares 8.3 lands per deck with the settled lists: more than Haiku's own 6.9, but less than Opus's 10.0. It could help Haiku and hurt Opus, so it isn't worth a Haiku run as a stand-in for Opus.

**Owner, while away:** "Ok when it comes back, continue to try to optimize best you can while I am away. Get better each time, if it doesnt then figure out if you should remove the thing and try again. Ill be back in a bit but dont want to the progress to stop." **Plan for that time:** Haiku only, up to about $6 in all (about 12 runs). Any Opus run waits for the owner (the rule above says ask first, and the owner said this is about the last money). Every change gets its rule in this log before its runs. Free offline checks (`scripts/candidate-check.ts`) come first wherever they can answer a question.

---

## 2026-11-08 · Would a candidate list contain the spells inventors borrowed? About half, at 50 cards

Owner: **"Yes, check it."** Free: `scripts/candidate-check.ts`, no model calls.

**Target:** for each dev deck, the little-played spells (under 10% of the format's lists in the 90 days before) that inventors took from other decks and that stayed in the settled deck: 48 spells over 17 of the 21 dev decks. **Candidates:** the format's little-played spells from those 90 days in the deck's colors, about 313 per deck (147-741), ranked four ways using only what a brewer knows at the cut:

| Ranking | Top 20 | Top 50 | Top 100 |
| --- | --- | --- | --- |
| Most-played first | 13% | 38% | 52% |
| v16's synergy score | 15% | 31% | 52% |
| Played alongside the requested cards in real decks | **33%** | **52%** | 65% |
| Top few per job (removal, card advantage, ...) | 17% | 29% | 52% |

An Opus v13 deck already contains 15% of its target spells (v14: 20%).

- The per-job list I proposed is no better than most-played-first, and neither is v16's synergy score: dropped before building.
- The one signal that works: what real decks play alongside the requested cards (the `played_with` data), kept to little-played spells in the deck's colors. 20 cards hold a third of the targets, 50 hold half.
- This assumes the deck's colors are right; Opus gets them right 59% of the time.
- **What a test would take:** v20 = v13 plus that list (20-30 cards) up front; one Opus dev run with a stop rule, about $9. At best a few points of Added: the list shows about twice the right spells the AI finds now, and it still has to pick them out from the roughly 90% that are wrong.

---

## 2026-11-08 · What inventors add that the AI misses: the right little-played spells from other decks

Owner: **"Yes, dig in"** (free: it reads saved decks, no model calls). Owner, during it: "Was that running opus or haiku?" The v14 runs were Opus; this dig-in runs no model.

Each deck against its closest earlier list, card by card (PROGRESS.md section 2g, generated). Each cell: copies changed per deck, the share the settled deck agrees with, and the effect on Added in points.

| Per deck | Inventors (first-week lists) | Opus v13 (3 runs) |
| --- | --- | --- |
| Added | +24.9 | +10.7 |
| Requested cards | 7.0, 79% stay (+9.1) | 8.9, 78% stay (+11.6) |
| Spells from other decks | 10.3, **58%** stay (+9.9) | 4.3, **17%** stay (+1.2) |
| New spells (in no list of the format in the 90 days before) | 1.5, 45% stay (+1.1) | 5.6, 12% stay (+1.1) |
| More copies of the old list's spells | 1.6, 81% stay (+2.2) | 0.5, 28% stay (+0.2) |
| Lands added | 6.7, 63% stay (+7.0) | 6.1, 32% stay (+3.2) |
| Spells cut (still in the settled deck) | 20.1, 7% (-2.3) | 19.1, 12% (-3.8) |
| Lands cut (still in the settled deck) | 7.1, 18% (-2.1) | 6.4, 26% (-2.8) |

- **The requested cards aren't the gap:** the AI plays them slightly more than inventors, and they stay as often.
- **Most of the 14-point gap (8.7 points) is spells borrowed from other decks:** inventors add 10.3 copies and 58% stay; the AI adds 4.3 and 17% stay.
- Next: lands (4.5 points), raising counts of the old list's good spells (2.0), and cutting cards the deck should keep (1.5).
- The AI fills about 5.6 slots with spells nobody played, and 12% of those stay; inventors about 1.5.

**Not staples.** The spells borrowed from other decks, by how widely the format played them:

| Per deck | Played in 10%+ of lists | 2-10% | Under 2% |
| --- | --- | --- | --- |
| Inventors | 1.1, 49% stay | 3.7, 56% stay | 5.5, 61% stay |
| Opus v13 | 1.0, 19% stay | 0.9, 17% stay | 2.4, 15% stay |

Inventors mostly borrow little-played spells (under 2% of lists), and most of them stay; the AI's picks rarely do. This fits v15 (format staples) failing: staples aren't what inventors use. It is the hidden-gem problem again, now measured: the cards already exist in other decks, are little played, and are right for this deck.

**What it points to (not built, not run):** a step that, for each job the deck needs done, shows the little-played spells other decks use for that job, and has the AI judge them one at a time; judged on Added. Earlier evidence: the AI picks a real gem over a look-alike 81% of the time when shown pairs one at a time (gem test, 10-22), but skips gems when building. A free check comes first: would those candidate lists have contained the spells inventors actually borrowed?

---

## 2026-11-08 · v14 on dev: dropped under protocol-v2 (Added +1.2, range includes zero)

Owner: **"Yes, run v14."**

**Code check (free):** nothing v13 or v14 runs on has changed since v14's first run on 10-21. The tools, prompts, data and card code are untouched; `run.ts` only gained v17-v19 and the Haiku price fix (no effect on Opus). The new runs are comparable with the first.

**Stop rule, set before any new v14 result:** run 2 first (about $9). If v14's Added gain over v13 on dev (its 2 runs against v13's 3, paired by deck) is zero or below, stop: v14 is dropped and run 3 is saved. Otherwise run 3, then apply protocol-v2. If v14 wins on dev, protocol-v2's test needs 1 more future-v1 run of v14 (about $8), which the owner is asked about first.

**Run 2, $9.35:** 21 decks, all 60 cards, no errors. Added gain over v13 after 2 runs: +1.9 (-0.4 to +4.2). Above zero, so run 3 went ahead.

**Run 3, $9.31:** 21 decks, all 60 cards, no errors.

| Dev (holdout-v1) | Run 1 | Run 2 | Run 3 | Mean | Gain over v13, paired by deck |
| --- | --- | --- | --- | --- | --- |
| v14 match % | 44.9 | 44.6 | 45.2 | 44.9 | +1.4 (-0.9 to +3.8) |
| v14 Added | | | | +12.0 | **+1.2 (-0.8 to +3.3)** |
| v13 match % (base) | 43.0 | 45.3 | 42.0 | 43.4 | |
| v13 Added (base) | | | | +10.7 | |

**Verdict: dropped** under protocol-v2 (dev Added range includes zero) and under protocol-v1 (dev match range includes zero). The one-run lead (+2.7) shrank to +1.2 with three runs. v14 is a little ahead on every dev measure (Added, match, right colors 63% vs 59%, near-copies 17% vs 35%), but by less than the 1.8 points three runs can confirm. The rule stands as written.

---

## 2026-11-08 · protocol-v2: versions are judged on Added

Owner: **"Yes, use Added."**

**protocol-v2** (`evals/protocol.ts`, frozen, fingerprint 71e17fdd554464fc). protocol-v1 is kept unchanged and its verdicts stand.
- **Score: Added**, per deck: the deck's match % minus the match % of its single closest earlier list (most cards shared, among the format's lists from before the deck's date). Shared code: `addedScore` in `evals/score.ts`, with tests.
- **Kept if:** on dev, the 95% range of the Added gain is above zero; on dev, the match % isn't clearly worse (a guard, so a deck can't gain Added just by being far from every old list); on test (future-v1), Added isn't clearly worse.
- Same base (v13), model, data and run counts (3 dev, 2 test) as protocol-v1.

**Noise, checked before judging any candidate (v13's own runs only):** per deck, Added moves about as much between runs as the match (SD 4.7 vs 4.9), so 3 runs per version can show a gain of about 1.8 points. Correction: I told the owner Added's run averages were far steadier (SD 0.3 vs 1.7); that came from 3 runs and was probably luck.

**Standings under protocol-v2** (PROGRESS.md section 2b, generated; paired by deck against v13's runs):

| Candidate | Dev: Added gain | Dev: match gain (guard) | Test: Added gain on future-v1 |
| --- | --- | --- | --- |
| v14 (mana tool) | **+2.7 (+0.1 to +5.4), 1 run** | +1.4 (-1.2 to +4.1) | +1.0 (-1.9 to +3.9), 1 run |
| v19 (playtest) | -0.2 (-2.3 to +1.9), 1 run | -2.1 (-5.0 to +0.9) | not run |
| v7 | +0.5 (-1.6 to +2.6), 2 runs | -1.5 (-3.4 to +0.4) | not run |
| v5 | +0.5 (-2.8 to +3.8), 1 run | -1.9 (-5.4 to +1.7) | not run |
| v15 / v16 / v17 | not run on dev | | -2.3 / +0.1 / -2.8, 2 runs each |

- v14 is the only candidate whose dev range is already above zero, from one run. A verdict needs 2 more dev runs (about $18; its dev run cost $8.99).
- **Against it:** under protocol-v1, v14 was clearly worse on brewing-v1 (-3.0, range -5.3 to -0.8): its decks match the inventors' first-week lists less. protocol-v2 doesn't use brewing-v1. I had seen the per-version averages in section 2f (v14 +13.5) before writing the rule; the paired gains above were computed after it was frozen. The rule stays as written, and this disagreement is part of the result.

---

## 2026-11-08 · Brewing or copying? Most of the gain since v2 was copying a better old deck

Owner, on the v20 idea (the code makes the real-deck lookups up front): **"the lookups is helpful for brew? Or just making it look like the old one"**. Measured for free on the dev decks (PROGRESS.md section 2f, generated): for each deck, the share found in its single closest earlier list of the format (data the AI could see), and how that old list alone would score. "Added" = the deck's match minus that: the part of the score that isn't copying.

| Dev (holdout-v1), per deck | Match % | From one earlier list | Near-copies (over 65% from one list) | Closest earlier list alone scores | Added |
| --- | --- | --- | --- | --- | --- |
| Inventors (first-week real lists) | 72.2 | 55% | 3% | 47.5 | **+24.8** |
| v2, Opus (2 runs, earlier data copy) | 41.2 | 52% | 17% | 30.8 | +10.4 |
| v13, Opus (3 runs) | 43.4 | 58% | 35% | 32.7 | +10.7 |
| v14, Opus (1 run) | 44.9 | 57% | 14% | 31.4 | +13.5 |
| v2, Haiku (3 runs) | 33.0 | 46% | 14% | 27.1 | +5.9 |
| v13, Haiku (3 runs) | 33.6 | 52% | 27% | 25.1 | +8.5 |

- **On Opus, v2 to v13 gained +2.2, almost all from starting closer to a better old deck** (30.8 to 32.7); what the decks add beyond that stayed flat (+10.4 to +10.7). A third of v13's decks are near-copies of one old list; inventors: 3%.
- **The real brewing gap:** inventors also take about half their first list from one old list, but add +24.8 on top. The AI adds about +11, the same in every Opus version since v2 (+10.0 to +11.7), except v14's one run (+13.5, with the fewest near-copies).
- The AI plays more never-played spells than inventors (Opus 3.4 per deck, Haiku 5-8, inventors 1.3) and still adds less: its new cards are mostly not the right ones.
- **v20 (lookups up front) dropped before building:** it would most likely raise the score by copying more, not by brewing better.

---

## 2026-11-08 · Can Haiku stand in for Opus? Unclear. And what Haiku isn't doing

Owner, on testing ideas on a cheaper model first: **"Ugh, that sounds like giving up"** (about stopping or only fixing saved decks), then **"Yes, check Haiku."** Testing one idea properly on Opus costs $26-48 (3 dev runs). Haiku 5.5 costs about 1/40 of Opus per token ($0.10 / $0.50 per million in / out vs $4 / $20), so if its scores move the way Opus's do, ideas can be screened for about $1 each and only winners tried on Opus.

**The check:** v2 and v13 on Haiku 5.5, 3 runs each on the dev decks (holdout-v1, the protocol's data). On Opus, v13 scored above v2 on every test both ran. About $2-3 in all.

**Rule, set before any Haiku run:**
- **Pass:** every run builds a deck for at least 20 of the 21 dev decks, and v13's gain over v2 (paired by deck) has its 95% range above zero.
- **Unclear:** decks fine and v13 ahead, but the range includes zero: 2 more runs of each (about $1), then pass if the range is above zero, fail if not.
- **Fail:** a run builds fewer than 20 decks, or v2 ties or beats v13. Then Haiku can't screen ideas for Opus.
- Decks lost to API errors (not the model's doing) are rerun, not counted.

**Cost code fix, free:** Haiku 5.5 charges 5 times its list price for any request whose prompt is over 100K tokens; the cost code didn't know, so it would have under-reported. Now it prices those requests at the higher rate (cache prices assumed to scale the same way, which errs high). New test; 121 passing.

**Result, $2.98:** 6 runs, 126 decks, every deck built, no errors. 3 v2 decks had requests over 100K tokens (priced at the higher rate). About $0.49 a run, 1/18 to 1/33 of an Opus run.

| Dev (holdout-v1) | Run 1 | Run 2 | Run 3 | Mean |
| --- | --- | --- | --- | --- |
| v2 on Haiku | 33.0 | 31.0 | 35.1 | 33.0 |
| v13 on Haiku | 32.7 | 33.8 | 34.3 | 33.6 |
| v13 on Opus, for comparison | 43.0 | 45.3 | 42.0 | 43.4 |

v13's gain over v2: **Haiku +0.6 (-2.3 to +3.5)**; Opus about +2.2 (v2's two dev runs, 40.6 and 41.8, were on an earlier data copy).

**By the rule: unclear** (v13 ahead, range includes zero). The rule's next step, 2 more runs of each (about $2 at the real run cost), has not been run; the owner decides. **My mistake in setting the check:** Opus's own v2-to-v13 gain on dev (+2.2) is smaller than 3 runs can confirm (about 2.7), so even a perfect stand-in would probably have come out unclear.

**What Haiku isn't doing.** Owner: "do we know what the gap is at 43/34 what its not doing, and can we just tell it to do that?" From the saved decks and tool calls (PROGRESS.md section 2e, generated):

| Dev, per deck | Real decks | Opus v13 | Haiku v13 |
| --- | --- | --- | --- |
| Match % | | 43.4 | 33.6 |
| Spell cards matched | | 16.1 | 13.2 |
| Land cards matched | | 10.0 | 6.9 |
| Right colors | | 59% | 46% |
| Lands | 22.1 | 21.0 | 19.5 |
| Different spells | 13.0 | 12.7 | 16.0 |
| Spells as 4-ofs | 6.3 | 6.6 | 4.5 |
| Spells as 1-ofs | 2.3 | 1.8 | 3.4 |
| Real-deck lookups (played_with) | | 2.2 | 1.3 |
| Card text searches (search_cards) | | 2.0 | 4.1 |

- The gap is about half spells (2.9 cards) and half lands (3.1 cards).
- Opus builds decks shaped like real ones. Haiku builds piles: more different cards, fewer 4-ofs, fewer lands.
- Haiku picks the real deck's colors less often (46% vs 59%).
- Haiku looks up what real decks run with the requested cards about half as often, and searches card text twice as much. The prompt already tells it to look first; it often doesn't. On Haiku, v13's extra knowledge, all delivered through lookups the model has to choose to make, added only +0.6 over v2.

**Next idea (not built):** v20 = v13, plus the code makes the lookups itself and puts the facts in the first message: what real decks run with the named cards (and in which colors), and the usual deck shape in the format (lands, different spells, 4-ofs). Generic (any prompt), specific knowledge (real decks). Test on Haiku: 3 runs, about $1.50.

---

## 2026-11-08 · v19 on dev: stopped after run 1; playing a game doesn't move the match

Owner: **"Yes, run v19"**, then: **"this is about the last money I want to spend on this though, its getting expensive."**

**Stop rule, set before any v19 result** (committed in f9d698a before the run started): run 1 first. If its gain over v13 on dev (paired by deck, against v13's three runs) is zero or below, stop: v19 is dropped and runs 2 and 3 are saved. Stopping early can only drop a candidate, never keep one, so it can't make v19 look better than it is.

**Run 1, $15.89:** 21 decks, all 60 cards, no errors, every deck revised after its game. $0.76 a deck, above the $0.67 estimate.

| holdout-v1 (dev) | Match % |
| --- | --- |
| v13, runs 1-3 | 43.0 / 45.3 / 42.0 (mean 43.4) |
| v19, run 1 | 41.4 |
| v19's gain over v13, paired by deck | -2.1 (-5.0 to +0.9) |

**Gain below zero: stopped.** v19 is dropped, and about $32 was saved.

**Why, measured for free:** every v19 deck saves v13's deck from before the played game, and v17's files save the deck from before its reviewer. Same decks, before vs after (new section 2c in PROGRESS.md, generated):

| Step | Test | Before | After | After minus before | Worse / same / better | Cards changed per deck |
| --- | --- | --- | --- | --- | --- | --- |
| v19 played game, run 1 | holdout-v1 | 41.8 | 41.4 | -0.4 (-1.6 to +0.9) | 7 / 8 / 6 | 5.9 |
| v17 reviewer, run 1 | tuning-v1 | 48.9 | 48.3 | -0.5 (-1.7 to +0.7) | 3 / 11 / 3 | 1.3 |
| v17 reviewer, run 2 | tuning-v1 | 46.5 | 45.9 | -0.7 (-1.5 to +0.2) | 4 / 12 / 1 | 1.4 |

The game changes about 6 cards a deck, but those changes move away from what players settled on about as often as towards it. Most of v19's -2.1 was its v13 starting decks (41.8, the lowest of four v13 rolls); the game itself moved -0.4. With that range topping out at +0.9, two more runs were very unlikely to show the 2.7-point gain the protocol needs. Both revision steps tried so far (v17's reviewer, v19's game) are flat to slightly negative on the match.

**What this doesn't say:** the owner's blind panel preferred v19 (13 of 17 vs v13's 10). The match % measures closeness to the decks players settled on, not whether a deck plays well; here the two yardsticks disagree, and the panel gap may be chance (two builds of one version agree on only 5 of 8 prompts).

**Correction:** PROGRESS.md's hand-kept spend line (section 7c) still said $435.92 after the baseline run; now $469.16, which matches the 50 items in Running totals.

---

## 2026-11-07 · Improving the harness automatically: protocol-v1, and v13's baseline

Owner: **"I want to improve this via automated testing, not hand picked. For now. ... and i want data, quant data to show the improvements."** Owner, on running v13 rather than v19: "why using v13 not the latest??" Because v13 is still the base; v19 is the leading candidate but unproven (13 vs 10 on the panel could be chance, and it has never run on an automatic test). Every candidate is measured against the base, so the base had to be measured properly first.

**The constraint, measured first (free):** repeat runs of one version differ by about 1.2-1.6 points on these tests, so a gain is only trustworthy if it's larger than about 3-4 points with one run per version, 2.4-3.1 with two, 2.0-2.5 with three. v2 → v13, the biggest real gain so far, was +2.4 Tuning and +3.6 Brewing: one run per version (how v14-v17 were judged) can't show improvements of that size.

**protocol-v1** (`evals/protocol.ts`, frozen and fingerprinted like the tests): base v13; changes are tried on **dev** (holdout-v1, 21 decks) and confirmed on **test** (tuning-v1, brewing-v1) only after a dev win, so decisions aren't tuned to the test; 3 dev runs per version, 2 test runs. **Kept only if** the dev gain's 95% range, paired by deck, is above zero, and neither test is clearly worse. Written down before any candidate ran. PROGRESS.md section 2b applies it to every version.

**Data snapshot:** compared runs must use the same data files (sha 98511a8b770ce43d and 8a4ba5f40938aae8); runs now record theirs. 7 old holdout runs (v2, v4, v5 run 1, v6) finished before the history file last changed, so they don't count toward verdicts.

**New data (free check):** a 30-day export (9,003 lists, Oct 10 - Nov 8) adds 5,395 lists but **no new deck** by the strict rule (one new label, Standard Gruul Delirium, 3 lists). **286 of the added lists are dated Oct 20 or earlier** (scraped late): merged into the main file, they would have moved the frozen scores. They went into a copy (`forward-week.ts --history`) instead; the main file is unchanged.

**Baseline, $17.35:** v13 runs 2 and 3 on dev, the first live use of the register and of saving after every deck (both worked: `complete: false` files grew deck by deck; started and finished lines recorded). All 42 decks exactly 60 cards.

| v13 on dev (holdout-v1) | Run 1 | Run 2 | Run 3 | Mean | SD of a run |
| --- | --- | --- | --- | --- | --- |
| Match % | 43.0 | 45.3 | 42.0 | 43.4 | 1.7 |

With an SD of 1.7, two versions with 3 runs each can show a gain of about 2.7 points (2.3 with 4).

**What section 2b already shows,** on the data the protocol counts: v14, v15 and v16 are measurably worse than v13 on Brewing (95% ranges entirely below zero: -3.0, -4.4, -3.0); v14's one dev run is +1.4 (-1.2 to +4.1), not yet a verdict. **Next:** v19, 3 dev runs, about $48.

---

## 2026-11-07 · Five fixes to how the data is kept

Owner, after the progress table: **"We arent very careful with our data are we?"** Not careful enough: the raw results were safe, but numbers were typed by hand and drifted, scored runs went unreported, a crash lost data, tests changed under the same name, and judging answers lived only on claude.ai pages. Owner: "yes" to five fixes, none spending API money.

**1. The scoreboard is generated.** `scripts/scoreboard.ts` writes PROGRESS.md from the run register, the result files, the frozen tests and the exported answers. Its one hand-kept part is `evals/progress-log-only.md`: numbers with no result file. Scoring moved into one shared module (`evals/score.ts`) that `score-round4.ts`, `score-tests.ts` and the scoreboard all use. **Check:** all 28 holdout, post-cutoff and future runs and all 10 Tuning/Brewing runs give exactly the numbers verified by hand this morning, and so do the hindsight baselines (42.7, 41.8, 49.0) and the tallies of all 19 judging rounds.

**2. A run register.** Every paid script (`run-round4`, gem, picker, taste, playtest) appends to `evals/runs.jsonl` when it starts and when it finishes: file, frozen tests it feeds, commit, uncommitted-code flag, cost, items. A start with no finish is a crash. `scripts/backfill-runs.ts` recorded the 99 past runs from their files ($384.03 of recorded cost; 14 runs store no cost: v1, brainstorm, playtest). The code version behind a backfilled run is unknown; the register records the commit that first added its file instead.

**3. Saving after every item.** `run-round4.ts` rewrites its results file after each deck (`"complete": false` until the last), resumes with `--resume`, and refuses to overwrite an existing file. The gem, picker and taste tests now save per item too, and the playtest saves its cost per deck (it never did). `score-round4.ts` no longer rewrites the tracked `summary.json` on every run (only with `--summary <path>`). Not yet exercised by a real crash.

**4. Frozen tests.** `evals/tests.ts`: 12 tests (holdout-v1, post-v1, future-v1, tuning-v1, brewing-v1, panel-v1 and six diagnostics), each with its exact item list, parameters, a data cutoff of 2026-10-20 (the newest list in the data, so merging new MTGO data can't move an old score) and a fingerprint of the definition plus each item's prompt and cards. `pnpm test` fails if anything changes; checked by changing one setting, and by adding one space to one panel prompt. A change means a new version, not an edit.

**5. Every judging round exported.** All 19 judging pages, 397 answers, in `evals/answers/` with a registry (`pages.json`: link, key, collection, what was judged). 15 rounds had older copies in the repo, and all 15 matched exactly. New: the v18 rebuild round and the raw panel answers. Only 5 of the 19 page links had been recorded anywhere in the repo; now all are. `pnpm test` fails if a judging key has no export. The picker script read five of the owner's verdicts from a hand-typed list; it now reads them from the export (same 13 pairs).

**Found along the way:**
- **The log's round 2 ratings (v2 Opus 3.66, Sonnet 3.50) were right, but pre-date the exclusion of the two Tainted Pact ratings.** Counting them reproduces 3.66 and 3.50 exactly; without them it's 3.83 and 3.66; over all 24 prompts 3.86 and 3.73. All three are shown now.
- Claude's chat message said 446 answers were exported; the count is 397.
- Run logs are now committed: `logs/playtest.log` is the only record of 5 playtest grades.

114 tests pass (60 before).

---

## 2026-11-07 · The full progress table, recomputed from the files

Owner: "I need full complete data table from start to finish on our progress. no analysis in text just data, not halluciatied, nothing. And tell me if you dont know rather than fake it."

`PROGRESS.md`: every version, every automatic score, every owner round, the blind panel per prompt, every diagnostic test, spend. Each number is marked as recomputed from the saved result files on 2026-11-07, or copied from this log. "Not run" is marked wherever a version was never measured.

**Recomputing turned up numbers that were measured but never logged:** brew holdout v13 43.0 and v14 44.9; post-cutoff v14 46.2; old future score v17 47.8 / 45.6.

**And five small file-vs-log mismatches**, now shown side by side: v2 holdout run 2 41.8 vs 41.9; v6 holdout 42.1 vs 42.2; v16 old future score run 1 47.4 vs 47.3; holdout hindsight list 42.7 vs 42.6; v4 holdout 41.9 on 19 decks vs 42.7 on 18.

**Verified:** the 48 spend items add up to exactly $435.92; the v17 and v18 rebuild verdicts match the judging pages' saved answers. **Not known:** the billed amount (the scripts' costs are all that's visible here); the found deck's event and date; full reports for 5 of the 14 playtest decks.

---

## 2026-10-25 · Blind panel round 2 judged: v19 13 of 17, the best blind score so far

The owner judged all 34 decks blind. Answers: `evals/results/round4/play-panel-2-answers.json`. No written notes this round.

| | Round 1 | | Round 2 | |
| --- | --- | --- | --- | --- |
| Version | v2 | v18 | v13 | **v19** |
| Would play (of 17) | 9 (53%) | 11 (65%) | 10 (59%) | **13 (76%)** |

**v19 vs v13, same round:** v19 alone got yes on 4 prompts (Kiki-Jiki, Seismic Assault, Mill, Squandered Balance); v13 alone on 1 (Scapeshift, its first yes on any build). Both yes on 9, both no on 3 (Bomberman, Phyrexian Processor, Shapeshifter Phage).

**How sure:** 4 to 1 on the split prompts is the biggest gap yet, in the right direction, but with about a third of verdicts flipping between builds it could still be chance (a 4-1 split or wider happens about 38% of the time with no real difference). Promising, not proven: one more round of fresh builds would settle it.

**Also:** across the four blind builds so far (v2, v18, v13, v19), every one of the 17 prompts has at least one deck the owner would play.

---

## 2026-10-25 · Blind panel round 2: v13 vs v19, ready for the owner

Fresh builds of all 17 frozen prompts by v13 (the base) and v19 (v13 + one played game + fixing the top three problems), shuffled together, decks only, yes/no. Page: https://claude.ai/artifact/D8vgp8z23N22z4ZrzxQKt2 (answers in its `decks` collection; key `evals/results/round4/play-panel-2-key.json`). $21.00 (v13 $8.11, $0.48 a deck; v19 $12.89, $0.76 a deck). All 34 decks are exactly 60 cards, with no errors.

**What the v19 playtests did:** they played against Enchantress (Premodern, 11) and Dimir Tempo (Legacy, 6). Every v19 deck was changed by its revision, about 6 cards on average (3 to 13). Most of the added cards were basic lands (mana fixes) and interaction (Daze, Mana Leak, Counterspell); hate cards stayed small (3 Seal of Cleansing in all), so "don't fill it with cards for this one matchup" mostly held.

---

## 2026-10-25 · A deck from outside MTGO: how close does the AI get from two cards?

Owner: "this deck showed up in a random (non MTGO) tournament. I wonder how close the AI could get giving just a couple of the cards?" Mono-blue Premodern: 18 Island, 4 Mishra's Factory, Waterfront Bouncer, Squee, Gilded Drake, Man-o'-War, Gush, Accumulated Knowledge, Seal of Removal, Masticore, War Tax, Flood, Merfolk Looter, Compulsion. The trick: Squee is never cast. He's free discard for Bouncer, Looter, Compulsion and Masticore's upkeep, and comes back every turn. Saved as `evals/round4/lists/found/premodern-mono-blue-squee-bouncer.json` (event and date not recorded).

**A clean test:** the closest of the 9,317 Premodern lists in Decklist Data matches 29 of 60 (Mono-Blue Control). Bouncer and Squee appear together in 50 lists, but only in green Survival decks; no mono-blue version exists in the data.

**Two prompts** (new `found` track; `scripts/score-found.ts`), v13 and v19, two builds each, $3.79:
- A: "built around Waterfront Bouncer and Squee, Goblin Nabob" (engine given)
- B: "a mono-blue deck built around Waterfront Bouncer and Gilded Drake" (Squee hidden)

| Prompt | v13 | v19 | Copy the closest MTGO list |
| --- | --- | --- | --- |
| A (Bouncer + Squee) | 27, 27 of 60 (45%) | 27, 23 (42%) | 29 (48%) |
| B (mono-blue, Bouncer + Drake) | 30, 34 (53%) | 33, 35 (57%) | 29 (48%) |

**What it got:** given Squee, it understood the trick on its own ("Squee is never cast"; "discard Squee every turn to pay for Bouncer"). Gush and Bouncer in all 8 brews, Looter in 6.

**What it missed:**
- **Squee when hidden: 0 of 4.** The gem pattern again: it uses the gem when told, never finds it.
- Never in any brew: Accumulated Knowledge, Seal of Removal, War Tax, Flood, Compulsion. Masticore and Mishra's Factory in 2 of 8.
- **Every brew played Counterspell and Daze (8 of 8); the real deck plays neither.** The brews default to a familiar Merfolk tempo shell (Lord of Atlantis 5 of 8, Tidal Warrior 5, Foil 7, Portent 6), while the real deck is a creature-bounce and card-advantage deck with no counterspells. "Blue deck means counterspells" is the template the AI can't get out of.
- One v19 build of A went blue-red to cast Squee and Bolts; its playtest flagged the off-color lands, and the revision didn't fix it.

**Reading:** about half the deck from two cards, roughly what copying the nearest MTGO list would give. v19 vs v13 is within noise. The misses are the same two problems in one deck: no hidden gem without being told, and a strong pull toward the established shell.

---

## 2026-10-25 · v19 built: brew, play one game, fix the top three problems

Owner: "Yes, build the lean v19 on v13 (playtest instead of the reviewer, 1 game, top 3 problems) and set up a blind panel round against a fresh v13 build."

**v19 = v13, then a playtest, then a revision** (`brewV19` in `src/harness/run.ts`, `src/harness/playtest.ts`):
1. v13 builds the deck as before.
2. The AI pilots it through **one game** against the format's most-played deck. Code shuffles and deals the hand and eight draws, plus a second hand in case of a mulligan, so the pilot can't pick an easy hand (`dealGame`, with a unit test). It reports **at most three problems**, ranked by how much they hurt the deck in general, not only in that matchup, each with a suggested fix.
3. The brewer fixes each problem or says why not, with the same tools and checks as the brew, told to fix the deck's own plan first and not to fill it with cards for the one matchup.

The v17/v18 reviewer is not in it. Its revision step now lives in a shared helper (`reviseBrew`) that v17 and v19 both use, and v17's text is unchanged. The playtest and the deck before revision are saved with each result. 60 tests pass.

**Smoke test, Premodern Wildfire, $0.77** (estimate was $0.65): the game showed the deck can't rebuild after its own Wildfire, because Mox Diamond and Fire Diamond don't survive it. The brewer swapped in 4 Thran Dynamo and 2 Worn Powerstone (its checks caught that Grim Monolith, the suggested card, is banned in Premodern), cut 2 of 4 Sylvan Library, and added 3 Tranquility for the Enchantress matchup. That last change is the hate-card risk flagged earlier; the owner's blind verdicts will show whether it hurts.

**Blind panel round 2 started:** fresh v13 and v19 builds of all 17 panel prompts, about $21.

---

## 2026-10-25 · "Is this adding token creep?" Cost per deck by version

Owner, on the proposed v19 (brew, playtest, fix): "is this adding token creep?" Measured from the saved runs (Opus 5.5, cost per deck):

| Version | $/deck | Output tokens/deck | What it added |
| --- | --- | --- | --- |
| v2 | $0.42-0.44 | 9.8k-12.0k | tools and checks |
| v13 | $0.41-0.45 | 9.9k-10.5k | 11 versions of checks, all in code |
| v17 | $0.53 | 13.4k-13.9k | a reviewer call and a revision (+25%) |
| v18 | $0.63 | 17.8k | role evidence for the reviewer (+45% over v2) |
| v19 as proposed, on v18 | about $0.90 | | playtest about $0.27 plus a fix stage |

**Reading:** no creep up to v13. Every gain from v2 to v13 came from checks written in code, which cost almost nothing per deck. The creep started with v17 and v18: extra model calls that cost 25-45% more per deck and didn't move any yardstick. Stacking the playtest on top of them would double the cost of a deck.

**Proposed rule:** a stage that costs tokens stays only if it moves a yardstick; otherwise it comes out. So v19 should be v13 + playtest + fix, with the v17/v18 reviewer removed (the playtest replaces it), and kept lean: one game instead of two, and only the top three problems passed back (which also limits the Enchantress-hate noise). The playtest runs as a separate call and hands back a short list, so the brewer's own context doesn't grow.

---

## 2026-10-24 · Text playtest: playing the deck finds most of the owner's complaints

Owner: "Yes, try the text playtest on the decks I flagged and see if it finds my complaints." `scripts/playtest.ts`: for 14 decks the owner had written a specific complaint about, the AI pilots the deck through 2 games against the format's most-played deck, then lists the problems it hit. Code shuffles and deals the hands and draws (no picking easy hands); the pilot never sees the note. A separate grader call compares each report with the note. About $4.07 (quoted $1.50: each game report ran longer than estimated; one run also stopped on deck 6 when a reply hit the length limit and was resumed, with nothing spent on the failed tries).

| Deck | Owner's complaint | Found? (grader) |
| --- | --- | --- |
| Wildfire (v12) | kills its own creatures; light on removal | **yes**: "the ramp dies to its own payoff: Birds and Wall of Roots are killed by Wildfire" |
| Bomberman (v12) | White Mage + Leonardo packages unnecessary | **yes**: "the lifegain package neither advances the combo nor stops Dimir's flyers" |
| Scapeshift (v11) | Sakura-Tribe Elder outclassed | **yes**: "too fragile against tempo" |
| Mind Over Matter (v12) | an all-in combo shouldn't carry counters | yes (Claude's read: partly; it faulted Mana Leak, not the counter suite) |
| Hypergenesis, Seismic (v11), Mind Over Matter (v11, v18), Rofellos, Mill, Seismic (v2) | various | partly |
| Kiki-Jiki (v11, v18), Scapeshift (v12) | Sneak Attack unneeded; STE | no (Claude's read: v18's report does say "Sneak Attack plus Pestermite is just a hasty 1/1, no Sneak/Show target", which is close to the owner's point) |

**Score: 4 yes, 7 partly, 3 no.** On the four decks the card-by-card reviewer was tested on earlier (it found 0 of 4), the playtest finds Bomberman and Wildfire outright and Mill partly.

**Also:** it found problems no note mentioned that look real. Chalice of the Void counters Bomberman's own looped artifacts; Cunning Wish with no sideboard; Mox Diamond with too few spare lands. One caution: in Premodern the most-played deck is Enchantress, so every Premodern report leans on "no enchantment answers," and acting on all of it could fill decks with hate cards.

**Reading:** this is the first tool that finds the owner's kind of problem: how the cards interact when the deck is played. It gives the brewer information a list can't. Next: v19 = v13 + playtest, then the brewer fixes or answers each problem, measured on the blind panel and the Tuning and Brewing tests.

---

## 2026-10-24 · A different model as judge: no better (Fable 44%, Sonnet 0%)

Is the judge just favoring its own model's brews (Opus judging Opus)? Same taste test (tuned real list vs v13 brew, no request, both orders), other judges. $4.30 (quoted $3; Fable ran longer than estimated).

| Judge | Picked the tuned real deck |
| --- | --- |
| Opus 5.5 | 18 of 34 (53%) |
| Fable 5.1 | 15 of 34 (44%) |
| Sonnet 5.5 | **0 of 34 (0%)** |

**Reading:** not self-preference. No current model prefers the decks players converged on; Sonnet prefers the AI brew every single time. So a different model is not the missing information either. What's left is information from play, which points to the text playtest (or Forge).

---

## 2026-10-24 · "I think you are giving up too easy. What are the problems the AI is having?"

Claude had called judgment "the wall" and proposed writing up. The owner pushed back. A concrete list instead, from the owner's 19 notes across all rounds and a free comparison of v13's brews with the real lists for the 17 future-test decks:

| Problem | Owner's notes | Examples |
| --- | --- | --- |
| **Misreads what a card is for** | 6 | Vision Charm (a Dreadnought enabler), Traumatize in draw-go, Tribal Flames (read Draco's domain cost as a domain theme), Mind Over Matter without the mana to use it, Rector without knowing what to fetch, 4 Craterhoof in Hypergenesis |
| **Adds things the plan doesn't need** | 6 | Sneak Attack in Kiki-Jiki (twice), Gamble in Seismic Assault, White Mage + Leonardo packages, 4 Enlightened Tutor, too many sacrifice outlets |
| **Misses what the plan needs** | 6 | Seismic with no extra-land enablers, Living End not inferred, Rector with no way to win, Wildfire light on removal, Scapeshift's curve (Grazer) |
| **Its own cards fight each other** | 1 | Wildfire kills its own creatures |
| **Dated picks** | 2 | Sakura-Tribe Elder (twice) |

**Deck shape, AI vs real** (average per deck; v13 two runs vs real lists a week+ after each deck appeared):

| | AI | Real |
| --- | --- | --- |
| One-of spells | **0.7** | **2.3** |
| Requested cards played as 4-ofs | 79% | 69% |
| Average mana value of spells | 2.3 | 2.6 |
| Lands | 20.0 | 20.1, but far off on some decks: Sneak Attack 16 vs 22, Metalcraft 18 vs 14, Riddlesmith 13 vs 10, Boros Aggro 17 vs 20 |

Plus two found today: each build is a roll (a third of the owner's verdicts flip between builds of the same version), and the AI can't judge its own work (54% on the owner's picks, 53% on real decks).

**What the first four have in common:** each shows up only when you think through how the deck plays, turn by turn: Wildfire resolving on your own board, Seismic Assault with no lands to throw, Mind Over Matter with nothing to untap for value, Sneak Attack when Kiki-Jiki is one mana away. The Haliya episode was the same: the second combo only showed when traced loop by loop. The brewer and the reviewer both look at cards one at a time, as a list. Nothing in the harness ever plays the deck. Forge would; a cheaper first step is to have the AI play out sample hands in text and report what went wrong, which gives it information a static list doesn't.

---

## 2026-10-24 · Raising the judge's taste: card evidence and goldfish stats both make it worse

Owner: "Yes, try both: card evidence and goldfish stats for the judge." Same setup as the taste-test yardstick (tuned real list vs v13 brew, no request, both orders, 17 decks). $2.18.

| Judge sees | Picked the tuned real deck |
| --- | --- |
| Decks and card text (baseline) | 18 of 34 (53%) |
| + how real decks used each card, up to the deck's first day | **4 of 34 (12%)** |
| + goldfish mana stats (mulligan, screw, flood, castable colors) | **10 of 34 (29%)** |

(The simulator measures mana only, not kill turn, so "goldfish stats" here means mana consistency.)

**Why both backfire:** they describe exactly what the brewer already optimizes. The brew was built from the same play data as of that day, so its cards look well played, while the tuned deck's discoveries look "near-unplayed" (the judge penalized 4 Tablets of Discovery in 4C Control on that ground). And the brew was built with the mana checker, so its goldfish numbers look cleaner. The tuned deck's edge is in what these measures can't see: cards found after the deck appeared, metagame calls, play experience. Giving the judge the brewer's own yardsticks makes it a stricter judge of resemblance, not a better judge of decks.

**The general lesson** (worth a paragraph in the write-up): an AI judge armed with the same data the AI builder used will prefer the builder's output. To judge better than the builder, it needs information the builder doesn't have.

---

## 2026-10-24 · Taste test: the AI judge can't tell real decks from its own brews

Owner, after the picker test, on "three takes" and Forge playtesting: **"No i dont like either of those options."** Claude offered three other directions; the owner took the taste test: an automatic %, like the future test, but for judgment.

**The test** (`scripts/taste-test.ts`): for each future-test deck, a real list against v13's brew for the same request. An Opus judge sees both main decks with card text, unlabeled, in both orders, and picks the one a strong player would rather take to a tournament. A judge with good taste should usually pick the real deck, especially the tuned list players converged on. Three variants, about $1 each:

| Real deck | Judge sees the request? | Picked the real deck |
| --- | --- | --- |
| Inventor's first list | yes | 10 of 36 (28%) |
| Tuned list (most typical list a week+ later) | yes | **3 of 34 (9%)** |
| Tuned list | no | 18 of 34 (53%) |

No position lean in any run (picked "A" 18-20 of 34-36).

**Reading:**
- With the request shown, the judge strongly prefers the AI's brews: they play every requested card as a 4-of with "tight" plans and clean mana, which reads as "does what was asked." Its reasons mark down the real decks' odd one-ofs (Mabel in Boros Dwarves "dilutes the plan"), and those are exactly the inventor's gems.
- Without the request, it's a coin flip: the AI judge can't tell a list that dozens of players adopted from its own brew.
- This matches the picker test (54% on the owner's picks) and explains why AI reviewers (v17, v18) didn't help: the judge in the loop has no reliable sense of what makes a real deck better.

**The new yardstick for judgment:** "picks the tuned real deck over the AI brew, no request shown," now **53%**. A strong player should be well above that. It's automatic, about $1 a run, and doesn't use the owner's notes. If a change raises it, that judge becomes worth putting back in the loop (reviewer, picker), and the owner's blind panel confirms. Caveat: 17 decks, one run each; the 9% and 28% are far from chance, the 53% needs a second run before small changes mean anything.

---

## 2026-10-24 · Picker test: the AI can't pick the deck the owner would play (54%)

Before spending $23 on "build three, keep the best," a cheap check (owner hesitated at the cost; Claude proposed testing the picker first): can the AI tell which of two decks the owner would play? 13 pairs where the owner already said yes to one deck and no to the other (10 from the blind panel's v2 vs v18 splits, 3 from v18's two builds). The picker saw the request and both decks with card text, never replies or notes, and each pair was asked in both orders. `scripts/picker-test.ts`, $0.69.

| | Result |
| --- | --- |
| Picked the owner's yes | **14 of 26 (54%)**; 50% = can't tell |
| Same answer in both orders | 11 of 13 pairs (it is confident, not random) |
| Of those 11, agreed with the owner | 6 |
| Picked deck "A" | 11 of 26 (no position lean) |

**Reading:** at the level of whole decks, the AI's taste doesn't match the owner's. It isn't guessing; it's consistently choosing differently. Its reasons show which way: it prefers "the established shell," "the proven way," "closer to a tuned list" (Rising Waters with mana creatures over the owner's yes with free spells and Dreadnought; the "established mono-red Wildfire shell" over the owner's yes with a Terravore angle; the Mill deck with Vision Charm, the card the owner had called out). The owner rewards fresh angles that work; the AI rewards resemblance to known decks.

**Decisions:**
- **"Build three, keep the best" with an AI picker is dropped:** the picker would choose at about chance. $23 saved.
- It also explains why reviewer versions (v17, v18) didn't move the owner's verdicts: a reviewer judging with this taste pulls decks toward familiar shells.
- Contrast with the gem test: card by card, the AI recognizes the inventor's picks 80% of the time. Judging whole decks is where it parts from a strong player. 13 pairs is a small sample; the direction is clear, the size isn't.

---

## 2026-10-24 · Blind panel round 1: v2 9 of 17, v18 11 of 17, and the rolls are noisier than the gap

The owner judged all 34 decks blind (two hidden versions, shuffled, decks only). Answers: `evals/results/round4/play-panel-1-answers.json`.

| | v2 (first real harness) | v18 (now) |
| --- | --- | --- |
| Would play | **9 of 17 (53%)** | **11 of 17 (65%)** |
| Premodern (11) | 4 | 8 |
| Legacy (6) | 5 | 3 |

Where they differ: v18 alone got yes on 6 prompts (Mind Over Matter, Phyrexian Processor, Rising Waters, Rofellos, Squandered Balance, Wildfire), v2 alone on 4 (Bomberman, Seismic Assault, Shapeshifter Phage, Mill). Both no on Scapeshift and Nether Spirit.

**The catch: one fresh build is a noisy roll.** The same version on the same prompt doesn't get the same verdict. v18's earlier builds of 8 of these prompts and this round's builds agree on only 5 of 8: Mill and Nether Spirit went yes → no, and Wildfire went no → yes. With about a third of verdicts flipping between rolls, 11 vs 9 (6 prompts to 4) is within noise; this round can't say v18 is better than v2. (The earlier rebuild was judged as "better than last time" and this one blind, which may also move a verdict.)

**What this changes:**
- The "five prompts now reliably yes" claim from the v18 rejudge doesn't hold: two of the five went to no on the next roll. Corrected here, the earlier entry left as written.
- Part of the progress the owner saw since v11 likely came from rebuilding failed decks (best of several rolls), not from a better harness. v2 blind at 9 of 17 equals v11/v12's first-pass score (9 of 17).
- For the panel to separate two versions, each needs **two builds per prompt** (34 decks per version), or the difference has to be large.
- It also points at a product fix: if rolls vary this much, **build several decks and keep the best** would raise what a user gets. The gem test showed the AI judges cards well when it compares them; it may judge whole decks well too.

Owner's notes this round: Kiki-Jiki (v18, yes) "I don't think you really need Sneak Attack here, but it is servicable"; Mind Over Matter (v18, yes) "just barely uses mind over matter, more of a dream halls deck though"; Seismic Assault (v2, yes) "Gamble probably has no business being here". Recorded in `evals/owner-notes/` as a record only.

---

## 2026-10-24 · A yardstick that can show progress: the blind panel

Owner: **"We need to find the right yard stick though, to be able to show that we are making progress."** The automatic tests don't show what improved since v13: decks the owner would play every time, including good brews that differ from what players built (v18 Scapeshift: "a really cool brew"), which the Tuning and Brewing tests count as misses. And "better than last time" can't give one number per version: it isn't blind, and only failed decks were rebuilt.

**The yardstick, agreed:**
1. **Frozen panel:** the owner's 17 prompts (12 from expert round 2, 5 from round 3). Never changed.
2. **Every version builds every prompt fresh**, not only the failures.
3. **Blind:** decks from different versions shuffled together, no labels, **decks only** (the reply text gives the version away: v17+ replies end with an "After review" section). Plain yes/no.
4. **Numbers:** % of the 17 the owner would play, per version; later, % where two fresh builds are both yes (reliability).
5. Tuning and Brewing tests stay as guard rails. This round also shows how far they undersell the owner's view.

**Round 1: v2 (the first real harness) vs v18, $18.13** (v2 $7.39, v18 $10.74), 34 decks, all exactly 60. Page: https://claude.ai/artifact/MH9Hx8Xynp9LVX548RuGi5 (answers in its `decks` collection; key `evals/results/round4/play-panel-1-key.json`). `scripts/build-play-page.ts` now takes several `--run` files, `--shuffle` and `--deck-only`.

---

## 2026-10-24 · Owner judged v18: 5 yes, 2 closer, 1 further. "its honestly getting better i think?"

| Deck | v17 | v18 | Owner's note on v18 |
| --- | --- | --- | --- |
| Rising Waters | yes | yes | |
| Mind Over Matter | yes | yes | |
| Mill | yes | yes | |
| Nether Spirit | yes | yes | |
| Zur's Weirding | yes | yes | |
| Scapeshift | closer | closer | "interesting the direction it went, its not strong but it is a really cool brew" |
| Bomberman | closer | closer | |
| Wildfire | yes | **further** | |

**Reading:** v18 judged about the same as v17 (5 yes vs 6), one step back on Wildfire, so the missing-card check doesn't show a gain here. The bigger news is consistency: five prompts got a "yes" from two independent fresh builds (v17 and v18). Those decks are now reliably good, not a lucky roll, which answers the caveat on the v17 entry for those five.

**Is it getting better?** On the owner's judgment, yes, compared with the start: "neither" on the hardest combos went from 50% to 0%, and most prompts now get a playable deck every time. On the Brewing Test, v13 beats v2 by 3.6 points; nothing since has moved it further. So: real progress up to v13, and reliability since, but no new gain in brewing skill after v13.

---

## 2026-10-22 · v18 on the eight repeat prompts: ready for the owner to judge

Same eight prompts as v17, fresh builds, $4.92. Judging page (yes / no but closer / no, further away, compared with the deck judged last time): https://claude.ai/artifact/2vQczfXUVe2jGXQPdzuruW (answers in its `decks` collection; key `evals/results/round4/play-rejudge-v18-key.json`).

**What the reviewer changed** (the brewer accepts or argues each flag):

| Deck | Flags | Change after review |
| --- | --- | --- |
| Rising Waters | Counterspell (wrong role) | 4 Counterspell → 2 Foil, 2 Thwart |
| Mind Over Matter | **missing:** a second Kamahl, Pit Fighter | +1 Kamahl, -1 Mana Leak |
| Bomberman | Agatha's Soul Cauldron (needs a partner) | -3 Cauldron, +1 LED, +2 Enlightened Tutor |
| Scapeshift | none | none |
| Wildfire | Rishadan Port (wrong role) | 3 Port → 2 Mountain, 1 Forest |
| Zur's Weirding | Sylvan Library; **missing:** Naturalize | -3 Library, +2 Naturalize, +1 Words of Worship |
| Mill | **missing:** Powder Keg | +2 Keg, -2 Mana Leak |
| Nether Spirit | Pernicious Deed, Chromatic Sphere, Llanowar Wastes | goes mono-black: +3 Diabolic Edict, +2 Phyrexian Arena, +1 Smother |

**Scapeshift, the case v18 was built for, didn't test it:** this fresh build already played 4 Utopia Sprawl (one-mana ramp) and only 6 two-mana land-ramp cards, so the role evidence showed nothing out of line and the reviewer raised no flags. The fix can't be judged on this deck from one roll. 3 of the 8 reviews used the new "missing card" flag; whether those additions help is for the owner to say.

---

## 2026-10-22 · v18 built: the reviewer can now see what's missing (not run yet)

Owner, on the v17 Scapeshift deck: it "should run Arboreal Grazer because there are too many 2-drop ramp cards. The reviewer only checks cards already in the deck and never finds missing ones." Asked for a generic fix, not a Grazer rule.

**The gap:** v17's reviewer gets evidence only about cards in the deck, so it can flag a bad card but never a missing one. And Legacy has only one Scapeshift list in the data, so "what do real Scapeshift decks play" has no answer.

**v18 = v17 plus role evidence** (`roleEvidence` in `src/harness/review.ts`). For each role the deck leans on (a Scryfall function tag on 4+ copies), it finds real decks from the last year that lean on the same role (same format if 10+ do, else any format) and shows the reviewer:
- the deck's copies of that role by mana value next to the real decks' median;
- cards with that role in 20%+ of those decks that this deck lacks (legal here).

Only roles that look different from real decks are shown (3+ copies apart at some mana value, or a card most of them run). Trivia tags (meme, type-errata) are dropped by keeping only tags that sit under a broader one in Scryfall's tree. The reviewer gets one new kind of flag, "missing card or role imbalance" (name the card to add and what it replaces), and is told to use the comparison only when it fits the deck's plan. Nothing in it names a card. The owner's notes are not used.

**Free check on the eight v17 decks** (evidence only, no model calls):

| Deck | What the evidence shows |
| --- | --- |
| Scapeshift | land-ramp: this deck 14 copies at 2 mana, 0 at 1 mana; 495 real decks (any format) leaning on land-ramp: median 2 at 2 mana. Common cards it lacks include Arboreal Grazer (24%). Real Legacy decks putting lands into play: median 7 at 1 mana (Elvish Reclaimer, Crop Rotation). |
| Mill | mill: this deck 7 at 2 mana; 21 real Premodern mill decks: median 4 at 1 mana, Vision Charm in 100% |
| Nether Spirit | discard matches real decks (8 at 1 mana, 3 at 2); Ravenous Rats (55%) and Hypnotic Specter (49%) missing |
| Bomberman, Wildfire, Zur's Weirding | mostly matches; a few side suggestions (Armageddon, Devastating Dreams) |

**Expectation, stated before running:** it should surface the Scapeshift curve problem; whether the reviewer acts on it, and whether it adds noise elsewhere, is what a run shows.

---

## 2026-10-22 · Gem test: the AI does recognize gems when shown them

The question: when the AI sees the inventor's under-played picks side by side with look-alikes (just as under-played, legal, in the right colors, ranked highly by the synergy tool, but not played by the real deck), can it tell which is which? 14 decks, 30 cards each, one rating call per deck, two runs, $1.82.

| | Run 1 | Run 2 |
| --- | --- | --- |
| Gem rated above a look-alike (50% = can't tell) | **81%** | **77%** |
| Mean rating, gems vs look-alikes (1-5) | 3.3 vs 2.2 | 3.2 vs 2.2 |
| Gems rated 4+ and in the top-5 tier | 25 of 57 | 25 of 57 |

Clearest: Premodern Rector Combo (Pernicious Deed, Krosan Tusker, Innocent Blood: 100% / 85%), Standard 4C Control (96% both). Weakest: Gearhulk (70% / 47%) and Pioneer Boros Aggro (one gem, 66% / 53%).

**Reading:** recognition is not the main gap. Asked directly, the AI picks the real gems over strong look-alikes about 4 times in 5. But it rates them "likely" (3-4), rarely "clearly belongs" (5), and brews include only about 18 of 52. Two things lose them: they never come up while the AI builds (search), and when they do, a safe, well-known card wins the slot (confidence). v16 showed the gems inside a 150-card list and the brewer still skipped them; rating each card one by one is what made the difference here.

**Idea this suggests (generic, not built):** before building, take the synergy tool's top ~100 under-played candidates, have a separate call rate each one (as here, about $0.10-0.30 a deck), and pass only the 4+ rated cards to the brewer as "strong candidates for this plan." The open risk: the gem must be in the shortlist first (the synergy tool's top 300 holds about 41% of them).

---

## 2026-10-22 · v17 on both tests: no gain over v13

Two runs on the future test, $19.00 ($9.49 + $9.51).

| Version | Tuning (17 decks) | Brewing (13 decks) | Brew spells | Gems (of 52) |
| --- | --- | --- | --- | --- |
| v2 | 45.9% | 50.3% | 49.6% | 16 |
| **v13** (2 runs) | 47.4 / 49.2% (avg 48.3) | **54.2 / 53.5% (avg 53.9)** | 54.3 / 54.3% | 19 / 17 |
| v17 (2 runs) | 48.3 / 45.9% (avg 47.1) | 51.6 / 50.4% (avg 51.0) | 53.1 / 50.0% | 17 / 18 |

**Reading:** v17 doesn't beat v13 on either test; Brewing is about 3 points lower in both runs. So the owner's 6 yes / 2 closer on repeat prompts isn't confirmed here: either the reviewer helps on the owner's Premodern and Legacy combo prompts but not on these mostly Standard and Pioneer decks, or the 6 yes were partly a luckier roll. The reviewer pulls decks away from what real players built, which these tests count as a loss even when the change is defensible. **v13 stays the base.** Gem test: see the entry above.

---

## 2026-10-22 · In progress: v17 on both tests, and a gem test

Owner, on the stall since v13 ("I dont like that we are getting worse"): the base didn't get worse (v14-v16 were tried and not kept), but three tries in a row didn't beat it, and gems never moved. All three gave the brewer more to read; v17 instead reviews the finished deck. Owner agreed to run it.

- **v17, two runs on the future test** (about $22), started; logs in `evals/results/round4/logs/future-v17-r*.log`. To score: `scripts/score-tests.ts` on `future-v17-claude-opus-5-5.json` and `-r2.json`.
- **Gem test** (`scripts/gem-test.ts`, about $3 for two runs), started. Owner asked whether showing the AI a pile of cards is really cheap; yes: one call per deck rating 30 cards costs about $0.10, against about $0.60 for a brew. For 14 decks it mixes the inventor's gems with look-alikes that are just as under-played, legal, in the right colors and ranked highly by the synergy tool. Score: how often a gem is rated above a look-alike (50% = can't tell). High means the AI recognizes gems and the problem is search; about 50% means it's a judgment gap that more tools won't fix. Results in `evals/results/round4/gem-test*.json`.

---

## 2026-10-22 · Correction: v2 isn't the better brewer; one-list decks were hiding v13's gain

Owner, on the table below: **"So v2 brewing is just better??? we didnt get any better at all."** The table did suggest v2 at least tied v13 on brewing. The cause: 4 of the 17 decks (Jund Sacrifice, Persist, Riddlesmith Combo, Sneak Attack) have a single first-week list, so their Brewing score is one player's choices, and v2 happened to land close to two of them (Jund Sacrifice 50% vs v13's 18%; Sneak Attack 55% vs 38 / 42%). **Fix:** the Brewing Test now uses only decks with 2+ first-week lists (13 decks). The Tuning Test keeps all 17.

| Version | Tuning (17 decks) | Brewing (13 decks) | Brew spells | Gems (of 52) |
| --- | --- | --- | --- | --- |
| v2 | 45.9% | 50.3% | 49.6% | 16 |
| **v13** (2 runs) | 47.4 / 49.2% | **54.2 / 53.5%** | **54.3 / 54.3%** | 19 / 17 |
| v14 | 47.5% | 50.8% | 50.4% | 15 |
| v15 (2 runs) | 46.2 / 47.7% | 47.8 / 51.1% | 50.4 / 51.1% | 17 / 15 |
| v16 (2 runs) | 47.3 / 48.3% | 49.9 / 51.7% | 49.0 / 50.6% | 13 / 15 |

**Corrected reading:** v13 is the better brewer: +3.6 points on Brewing and +4.7 on brew spells over v2, in both runs, larger than its Tuning gain (+2.4). v14-v16 each gave part of it back, which fits their verdicts (not kept). Gems are still flat (16 vs 18 of 52): the creative pick is still the gap. The section below is kept as first written; its Brewing column and first reading bullet are superseded by this one.

---

## 2026-10-22 · Two yardsticks: a Tuning Test and a Brewing Test

Before spending on v17, the owner stopped to ask: "We need a consistent yard stick to measure success against, what is it? how do we know we are improving." Claude's first answer was the owner's play rate on a frozen panel as the main number and the future test as a guard rail. It also admitted that "15 of 17 playable" overstates progress, because it counts the best of several tries and only failed decks were rebuilt. The owner wanted a % to watch go up, "something like the future test", then asked: **"isn't it more like a tuning test?"**

Yes. The future test hands the AI the deck's key cards and scores it against the lists players settled on after a week or more of tuning by the crowd. That measures predicting the tuned deck, not brewing it. Owner: **"lets have a specific Tuning Test and a Brewing Test."** Owner, while it was being built: "give the AI a prompt to a deck with a cut off a week before the actual new deck shows up?" That is already how every future-test brew runs (data and card pool cut at the day the deck first appeared); only the scoring changes.

**The two tests** (`scripts/score-tests.ts`, same brews, no model calls):
- **Tuning Test:** mean overlap with the lists from a week after the deck appeared onward (the old future test score).
- **Brewing Test:** mean overlap with the deck's **first week** of lists (the inventor's version, before the crowd tuned it), plus **gems**: nonland cards in 80%+ of those first lists that had under 5% play in the format in the 90 days before, not counting the requested cards.

**Free rescore of every past future-test run** (17 decks with both first and later lists; the old future test scored 14, and each overlap is now taken as a share of the real list's size, so the Tuning numbers differ slightly from the 48.3 / 47.9 logged before):

| Version | Tuning Test | Brewing Test | Brew spells | Gems (of 85) |
| --- | --- | --- | --- | --- |
| v2 | 45.9% | 49.0% | 47.7% | 20 |
| v13 (2 runs) | 47.4 / 49.2% | 49.8 / 49.4% | 51.1 / 50.7% | 22 / 21 |
| v14 | 47.5% | 48.1% | 48.7% | 19 |
| v15 (2 runs) | 46.2 / 47.7% | 48.0 / 47.8% | 49.8 / 49.3% | 19 / 20 |
| v16 (2 runs) | 47.3 / 48.3% | 47.4 / 49.2% | 47.3 / 49.4% | 17 / 19 |

**Reading:**
- From v2 to v13, Tuning rose about 2.4 points; Brewing rose about 0.6, and brew spells about 3. The harness work mostly made the AI better at predicting the tuned deck, not at building what the inventor built. That matches the project's running theme: the harness buys reliability, not judgment.
- Gems are the clearest brewing signal and barely move: 20 for v2, about 21.5 for v13, fewer for every version since. No version finds more than a quarter of the inventor's own picks.
- The Brewing Test is noisy: 5 of the 17 decks have only one first-week list (Jund Sacrifice swings from 18% to 50% on one list). It needs more decks before small differences mean anything.

**Decision:** every version now gets both numbers (two runs each). Tuning shows whether the deck comes out right; Brewing and gems show whether the AI finds the ideas. v17 is the next row.

---

## 2026-10-22 · v17 (card-by-card reviewer) on eight prompts judged before: 6 yes, 2 closer, 0 worse

Same prompts as earlier rounds, so the owner could judge "better or worse than last time" (owner: "should we not be using the same prompts to see improvement?"). v17 = v13 plus a reviewer that sees per-card evidence from real decks (no owner notes) and makes the brewer fix or explain each flag. $4.80. The judging page now splits the main deck into creatures, spells and lands (owner's request).

| Deck | Last verdict | v17 | Owner's note |
| --- | --- | --- | --- |
| Mill | no | **yes** | "About as close as it gets for mill in Premodern" |
| Wildfire | no | **yes** | |
| Mind Over Matter | closer | **yes** | |
| Scapeshift | closer | closer | "I wonder why this deck isn't playing Arboreal Grazer"; in chat: "it probably should include it, too many 2 drop ramps in that deck" |
| Bomberman | closer | closer | (the Haliya + White Mage second combo; owner: wrong way to go for Bomberman) |
| Rising Waters | yes | yes | |
| Nether Spirit | yes | yes | "Close enough! Typically the decks want Contamination but I like the brew" |
| Zur's Weirding | yes | yes | |

**Would play, across all 17 of the owner's prompts (best version each): 15 of 17**, up from 12. None of the previously approved decks got worse.

**Caveat:** each rebuild is a fresh attempt, so part of this may be a luckier roll rather than the reviewer (Vision Charm, for instance, disappeared in the fresh build, not by a review flag). The check: v17 twice on the 18-deck future test against v13's 48.3 / 47.9. If it holds, v17 becomes the base.

---

## 2026-10-22 · "Why Haliya?" A combo only visible when you trace it

Owner, reviewing the v17 Bomberman (Auriok Salvagers) deck: "can you find out from the AI who wrote the list why they chose Haliya? Maybe I am missing something."

**The brewer's own reason:** with Agatha's Soul Cauldron, creatures with +1/+1 counters gain Salvagers' ability, and "Haliya, Guided by Light and The Destined White Mage add more [counters]."

**Checked against card text:** Haliya adds no counters by itself (it gains 1 life whenever a creature or artifact enters); White Mage turns life gain into counters. And Cauldron already puts a counter on a creature when it exiles one, so the package isn't needed for the Cauldron line. Claude called it redundant.

**Owner: "I see it's a second combo."** Right: each Lion's Eye Diamond loop makes an artifact enter, Haliya gains a life, White Mage adds a counter, so infinite LED loops give infinite life and an arbitrarily large creature: a second way to win if Walking Ballista and Pyrite Spellbomb are answered. Claude corrected itself. The brewer had the right idea and described the wrong reason.

**Owner's judgment:** "probably still the wrong way to go for a Bomberman build" (seven slots of a lifegain package in a deck built to be lean).

**Lesson for the post:** both the reviewer and Claude judged the cards one at a time and missed the value; it only shows when you trace the combo loop by loop. And whether a valid second line is worth seven slots is a player's call, not a fact a check can verify.

---

## 2026-10-21 · A reviewer for card-level mistakes, and why it won't read the owner's notes

Owner: "Let's fix card-level mistakes and unneeded packages, then run some brews to see if I would play them." Generic approach: **v17** = v13, then a reviewer (a fresh call that didn't build the deck) sees every nonland card with evidence from real decks (play share, which decks it lives in, what it's usually played beside, from `src/harness/review.ts`) and flags cards in the wrong role for the plan, cards missing their usual partner, unneeded packages, and outclassed choices; the brewer fixes each flag or says why the card stays, once.

**Cheap checks first ($0.78), on four decks the owner had criticized:**

| Deck | Owner's complaint | Reviewer, evidence only | Reviewer + owner's notes on other decks |
| --- | --- | --- | --- |
| Bomberman | Destined White Mage + Leonardo packages | Missed (flagged Haliya, Chalice) | **Caught both** |
| Wildfire | Kills its own creatures | Missed (flagged Fellwar Stone) | **Caught** (Wildfire kills Birds) |
| Mill | 3 Vision Charm, Traumatize | Missed (flagged Mishra's Factory) | Missed |
| Scapeshift | Sakura-Tribe Elder | Missed (flagged Loam, Crop Rotation) | Missed |

With the owner's 15 past notes as examples (the note on the same request always hidden), the reviewer went from 0 of 4 to 2 of 4. On four decks the owner approved, it raised 0-4 flags each, some plausible (Pernicious Deed's green under Contamination; four copies of a legendary Serra's Sanctum).

**Owner: "The reviewer shouldn't read my notes, that's just going to plug gaps, yes?"** Yes, for two reasons: it tailors the system to one person's verdicts on specific situations, and it would make the owner's future judging circular (grading a system trained on their own grades), the same trap as tuning on the test. **Decision: the reviewer uses only general per-card evidence.** The notes stay in `evals/owner-notes/` as a record of verdicts, never as input. v17 as built never passed them; only the side test did.

**Expectation, stated before the test:** the evidence-only reviewer caught none of the owner's four complaints but did catch other likely problems. Whether it makes decks the owner would play is what the next batch, judged blind, will show.

---

## 2026-10-21 · v16 (synergy shortlist): no help; the AI doesn't pick the gems even when they're on the list

v16 = v13 plus `synergy_candidates`: before planning, the brewer sees up to 150 cards in its colors that the feature-synergy model ranks as the best partners for the requested cards (trained only on data before each deck's date). Nothing forced. Two runs on the future test ($16.89).

| Future test, 14 decks | Overall | Spells | Hidden gems found (of 41) |
| --- | --- | --- | --- |
| v2 | 44.9% | 44% | 10 |
| v13 | 48.3% / 47.9% | 49% / 49% | 13 / 13 |
| v16 | 47.3% / 45.9% | 47% / 46% | 12 / 11 |

"Hidden gems" = the real deck's core cards (in 80%+ of its lists) that had under 5% play in the format before it appeared, excluding the signature cards.

**Reading:** no gain, slightly worse. The shortlist reached the brewer (it called the tool), and for Boros Dwarves the list contained Dragonfire Blade (#14) and Leyline Axe (#98), but the brew took neither. Two possible reasons, not yet separated: the gems were mixed in with many plausible but wrong partners, so the list didn't stand out; or the model doesn't value under-played cards even when shown them. Either way, giving the AI a better candidate list is not enough by itself, so a stronger ranker (the neural network idea) would not fix this. v13 stays the base.

---

## 2026-10-21 · Summary of the session (Oct 19-21): what we learned

**Progress, version by version** (future test = 14 constructed decks first seen since April 2026, card overlap with what players actually ended up playing; owner = blind judging):

| Version | What it added | Owner's verdict | Objective | Kept |
| --- | --- | --- | --- | --- |
| v2 | Card search, checker, data tools | Tied v1 on quality; faithful 100% vs 92% | Future 44.9% | Base |
| v3, v4 | Staged pipeline; coach in code | Lost to v2 / not judged | No gain | No |
| v5 | What's working in the format | Beat v2 and v6 6-0; expert round 8-4 | Holdout 42.7%, post-cutoff 45.2% | Yes |
| v6, v7 | Copy limit; example brews | v6 lost to v5 3-0 | No gain | No |
| v8, v9 | How real decks run the cards; each card's job | Fixed Living End, Draco | | Yes |
| v10 | Win line checked in the deck | Fixed Rector; "Neither" 50% → 0% on the hardest | | Yes |
| v11 | Exactly 60; dominant shell | Pande-Burst solved; 6/12 would play | Post-cutoff 46.8% | Yes |
| v12 | Enablers in quantity; card notes | 6 no's → 3 yes, 3 closer; fresh prompts 3/5 | | Yes |
| **v13** | Card notes fixed; partner hints | | **Future 48.3% / 47.9%** | **Base** |
| v14, v15 | Mana-base tool; format staples, 4-ofs | | 47.3%; 44.8% / 46.9% | No |

**Five findings, with the data in the entries below:**
1. **Specific knowledge helps; generic advice doesn't.** Every gain came from knowledge about the requested cards or the deck's plan, or from a check aimed at one of the owner's diagnoses. Every generic addition (structure, originality limits, examples, format staples) did nothing or pushed the deck's own cards out.
2. **The owner's one-line diagnoses are the engine.** The loop "owner says what's wrong, Claude turns it into a check the model can't argue with, owner judges blind" fixed 5 of 6 "neither" decks in a day for about $13.
3. **All the gains are in spells; lands are flat** (47% in every version). Wrong colors on about half the decks; with the right colors, 58% land match.
4. **The remaining spell gap is the creative pick.** Of v13's 51 missing spell points: the deck's own under-played discoveries 16-17, common flex cards 13, format staples 8-9 (and "most played in your colors" doesn't recover them: v15), rare choices 6, new cards 3, copies 2-3.
5. **Measurement now works.** The future test widened to an April cutoff (14 scoreable decks, 5 never tuned on, where v13's gain is larger); two runs per version agree within half a point. Earlier mistakes (circular baseline, tuning on the test, no noise estimate) are corrected in place.

**State:** v13 is the base. The owner wants a generic tool that grants specific knowledge rather than engine-specific fixes; the feature-synergy model is the first candidate (41% of discoveries in a 300-card shortlist, free test), proposed as v16. Session spend about $142 (Oct 19-21); project total about $329.

---

## 2026-10-21 · A generic tool that grants specific knowledge: feature synergy, tested for free

Owner: "We need to create a tool or structure that is generic but grants specific knowledge. I don't want to plug gaps about specific engines that are bespoke to specific cards." The tools that worked (v5's menu, v8's played_with) were exactly that, generic code returning specific facts, but both only know cards people already play together, and the missing "discoveries" (16 of the 51 missing spell points) are by definition cards almost nobody plays.

**The idea:** learn at the level of what cards *do*, not which cards they are. `src/synergy/feature-synergy.ts` describes every card by about 1,900 features (Scryfall function tags with their parents, keywords, types, creature types; only features on 15+ cards and at most 5% of all cards) and learns from 37k decklists which features real decks pair (positive pointwise mutual information between features present in the same deck). Any card, played or not, can then be scored against the requested cards. Trains in 3 seconds.

**Free test** (`scripts/synergy-eval.ts`, no API calls): train only on lists before 2026-04-01; for each future-test deck, rank the format's card pool on its first day by synergy with its signature cards, and see where the real deck's discoveries (core cards with under 5% format share beforehand) land. Baseline: rank by plain feature overlap ("similar cards").

| Discoveries found | All colors (pool ~10k) | Deck's colors (pool ~3.2k) |
| --- | --- | --- |
| Top 25 | 1/41 | 2/34 |
| Top 100 | 3/41 | 4/34 |
| Top 300 | 7/41 | **14/34 (41%)** |
| Median rank | 1,048 (baseline 2,587) | **464** (baseline 1,236) |

Hits: Mockingbird #10, Dragonfire Blade #29, Ornithopter #56. Misses: Pernicious Deed, Inside Out. 7 of 41 discoveries are outside the signature cards' colors, which a color filter can never find.

**Reading:** the signal is real and generic (5x random, 2.5x "similar cards"), but it is a coarse filter, not a picker. **Proposed v16:** the tool narrows the pool to the ~150 most likely partners with a line of text each; the AI, which reads mechanisms well (v9 found Living End unprompted), picks from the shortlist. No forced notes, so it can't push generic cards in the way v15 did.

---

## 2026-10-21 · v15 (format staples, 4-ofs): worse, and why

Owner: "How do we get 60% on spells?" Breakdown of v13's missing spell points on the future test (51 of 100): core cards of the real deck absent 28 (format staples 8, the deck's own discoveries 16, brand-new cards 3), core present with too few copies 3, common flex cards absent 13, rare choices 6. Plan: the two cheap parts first.

**v15** = v13 plus a `format_staples` tool (the format's most-played nonland cards in the deck's colors, by job), a one-time note listing the top staples in the deck's colors it skipped (add or answer), and a rule that the requested cards and win-line cards run 4 copies unless legendary, restricted or explained. Two runs each, v13 rerun for a fair baseline ($25.87).

| Future test, 14 decks | Run 1 | Run 2 | Spells |
| --- | --- | --- | --- |
| v13 | 48.3% | 47.9% | 49%, 49% |
| v15 | 44.8% | 46.9% | 46%, 47% |

- **Missing staples didn't shrink** (8.3/9.1 → 9.5/9.1 points). The note pushed the format's most-played cards in the colors (any blue Legacy deck got Brainstorm, Ponder, Force of Will); the real decks used the staples that fit their plan (Thoughtseize in Persist, Sear in 4C Control). Most-played in your colors is not right for this deck.
- **Missing discoveries grew** (16.4/17.3 → 19.3/17.7): the added staples took the deck's own slots.
- **Copies rule: small** (3.4/2.5 → 2.2/2.5 points lost to copies).
- **v13's two runs agree within 0.4 points**, so two runs per version separates differences of about 2 points.

**Dropped.** Same lesson as v6 and v7: generic advice the model can't fit to the deck displaces the deck's own choices. What worked (v5, v8, v10, v11) was knowledge about *these* cards or *this* plan, not the format at large.

---

## 2026-10-21 · The future test, widened to April: v13 48.3%, and the lands never moved

Owner on the 6-deck post-cutoff test: "cutoff can be earlier too like April, why not?" Since 2026-06-15 there were 48 new archetype labels, but 36 were Duel Commander (excluded) and 5 more were an older deck under a new name or had 2 lists. From 2026-04-01: **18 new constructed archetypes, 14 with 3+ lists to score against.** That is the future test now (`future` track; scored against every list from a week after each appeared). Caveats, measured not assumed: April-June decks may be faintly in training data, and 9 of the 14 were in sets Claude developed against (the 21-deck holdout, plus Rector from the expert round).

| Opus, one run each | All 14 | Never tuned on (5) | Tuned on (9) |
| --- | --- | --- | --- |
| Best older list, with hindsight | 49.0% | 54.8% | 45.8% |
| v2 | 44.9% | 43.2% | 45.9% |
| **v13** | **48.3%** | **49.8%** | 47.4% |
| v14 (+ mana_base) | 47.3% | 49.6% | 46.0% |

- **v13 is +3.4 over v2, and the gain is larger on the decks never tuned on (+6.6) than on the ones that were (+1.5).** The opposite of what overfitting would look like.
- **v14's mana_base tool did nothing:** it was called on all 21 holdout decks, and land match stayed at 47% (v2 48%, v5 47%, v13 46%, v14 47%). The owner asked whether lands were a regression: no, they have been flat in every version since v2; every gain came from spells (38% → 43% on the holdout).
- **Why the lands don't match:** the brew picks different colors than the real deck on 11 of 21 holdout decks (land match 42% when colors differ); with the right colors, land match is still only 58%.
- **Single-run noise is large:** Fanatic Eldrazi scored 61% with v13 and 39% with v14. One run per version on 14 decks can't separate v13 from v14.

**Toward the owner's 60% target:** about 12 points to go. Most of the available points are in mana and colors, not card choice: right colors everywhere is worth about +4, real-deck lands within the right colors up to about +10. Fixing those is legitimate (brewers copy mana bases) but is not the interesting part of brewing, and the write-up should say so.

Cost: holdout v13 $8.95 and v14 $8.99; future v2 $7.49, v13 $8.06, v14 $7.79.

---

## 2026-10-21 · v13: one card check fixed, one card check demoted to a hint

Two card-level checks, from the owner's round 2 and 3 notes.

**1. The card-quality note stopped calling a rare deck's own pieces "outclassed."** It compared each card's share across the whole format, so Violent Outburst (Hypergenesis) and Pyrite Spellbomb (Bomberman) looked unplayed because their decks are rare. Now a card that is in 60%+ of some strategy's lists (5+ lists, last year) is never flagged. Checked on the earlier decks: Violent Outburst and Stone Rain stop being flagged. Shipped.

**2. A "card out of context" check, tried and demoted.** Idea from the Mill note (3 Vision Charm, "usually used to cheat Dreadnought into play"): flag a card real lists almost always run with a partner this deck lacks. The loose version caught Vision Charm/Dreadnought exactly, but also told the brewer Birds of Paradise "needs" Squee, because most Birds decks are Survival decks. Tightened (only cards that live in one archetype and have no general job), it lost Vision Charm and still flagged cards in a Glimpse Elves deck the owner had approved. **Co-occurrence can't tell "this card needs that one" from "this card is mostly played in one archetype."** So it ships as a hint attached to the deck for the reader, not a rule the brewer must obey. On a site, "Vision Charm is almost always a Dreadnought card" is useful to a person even when it's sometimes wrong.

**Post-cutoff check (six decks no model has seen), v13 vs v11 vs v2:**

| | Mean | Gearhulk | Dwarves | Jund Sac | Planeswalkers | 4C Control | Beanstalk |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Hindsight oracle | 41.8% | 65 | 29 | 45 | 53 | 29 | 30 |
| v2 | 42.5% | 33 | 50 | 24 | 57 | 41 | 50 |
| v11 | 46.8% | 44 | 57 | 29 | 62 | 44 | 45 |
| **v13** | **50.0%** | 50 | 54 | 22 | 60 | 57 | 57 |

v13 includes v12's enabler rule, which had not been on this test before; most of the jump is 4C Control (44 → 57) and Beanstalk (one list to score against). One run each; the honest reading is "no slip, possibly better," not +3 points. v13 is the base. Cost $2.85.

---

## 2026-10-20 · Round 3, five prompts no rule had seen: 3 of 5

The generality check. Five brand-new Premodern prompts (owner approved, one swapped for "Brew me a mill deck in premodern"), v12 straight through, no reruns ($1.90), judged one at a time.

**Would play: 3 of 5** (Nether Spirit control, Zur's Weirding, Squandered Resources + Natural Balance). The two no's, in the owner's words:
- **Mill:** "Some of the card numbers are a little weird, like 3 Vision Charms (which are kinda bad on their own, and usually used to cheat Dreadnought into play), and Traumatize doesn't really work in draw-go control."
- **Wildfire:** "I think it's OK, but it needs to keep in mind that Wildfire kills a lot of their guys. Also it's sorta light on removal."

**Reading:** first-pass rate on fresh prompts is 3 of 5, against 6 of 12 on the first pass this afternoon: same order, small samples, and these prompts could not have been patched for. The two no's are the same kind as the "closer" notes earlier: the engine is right, specific cards and numbers are off (a card chosen for a job it doesn't do, an own-board effect not thought through, too little removal). Nothing was a "no line to the win" or "wrong shell," which were this morning's failures. The fixes so far look like a method on this evidence, with the remaining gap in card-by-card judgment.

**Running score for the day, first-pass "would play" on v11/v12: 9 of 17 (53%); with one rebuild round, 12 of 17 (71%).**

---

## 2026-10-20 · v12 on the six no's: three became yes, three moved closer, none got worse

v12 = v11 plus two checks from the first "would you play it?" round: each requested card's enablers must be named and counted (under 6 copies is sent back unless justified), and one send-back for cards real players choose far less often than an alternative for the same job. Rerun on the six decks the owner had refused ($2.61); judged on a rebuild page with three answers, yes / no but closer / no, further away (owner's suggestion).

| Deck | Round 1 (v11) | Round 2 (v12) | Owner's note |
| --- | --- | --- | --- |
| Hypergenesis | no | **yes** | |
| Kiki-Pestermite | no | **yes** | |
| Seismic Assault | no | **yes** | |
| Scapeshift | no | closer | "still have Sak Tribes which I don't know if it needs" |
| Bomberman | no | closer | "the Destined White Mages and Leonardo packages don't seem necessary and are kinda bad" |
| Mind Over Matter | no | closer | "it's having some counterspell suite, but this is more of an all-in combo I think, right?" |

**Would play, best version per prompt, across the 12 round-2 prompts: 9 of 12** (6 from v11, 3 more from v12). Nothing moved further away.

**What the enabler rule did:** Seismic Assault got its extra-land engine; Hypergenesis got a backup way to cheat a fatty in. **What the card-quality note did:** it fired on 5 of 6, sometimes rightly (Devastating Dreams), sometimes on a rare deck's own staples (Violent Outburst, Pyrite Spellbomb), which have low play share because the deck is rare, not because they're bad. It needs to compare against lists of the same strategy before calling a card outclassed. The owner's new notes point at two more general things: unneeded packages (Bomberman's extra packages, Scapeshift's Elders) and plan coherence (an all-in combo deck carrying a counterspell suite).

**Generality caveat, stated plainly (the owner asked):** every rule is general code, none knows a deck, but the last three were tested almost only on the decks that inspired them. The test that counts is fresh prompts the rules have never seen, plus the post-cutoff score.

---

## 2026-10-20 · "Would you play it?" on v11: 6 of 12

The question changed from pairs to single decks: twelve v11 brews (expert round 2 prompts, $4.80), one at a time, yes or no, a line on each no (`scripts/build-play-page.ts`, `evals/rating/play-template.html`). All twelve were 60 cards with a deck submitted.

**Would play: 6 of 12.** Premodern 4 of 6 (Rising Waters, Phyrexian Processor, Rofellos, Shapeshifter + Phage); Legacy 2 of 6 (Glimpse Elves, Oracle + Pact). The formats swapped: this morning Premodern was where the brews failed; after the day's fixes it's where they pass, and Legacy, where card quality matters more, is where they fall short.

**The six no's, in the owner's words:**
- Mind Over Matter: "It's not understanding what Mind Over Matter does. It needs to generate a ton of mana, but how does it do this in the list? It has only one Thran Dynamo. You need to put Arcanis and Mind Over Matter in the field at the same time, or something like Lotus Vale. It's close but not quite there."
- Seismic Assault: "Doesn't really have any enablers, you need to play extra lands or ways to get extra lands."
- Scapeshift: "Close, but cards like Sakura-Tribe Elder at this point are outclassed."
- Hypergenesis: "Close, but the creatures it's putting into play seem kind of weird. Why 4 Craterhoof?"
- Kiki-Pestermite: "Close, but I don't think it needs Sneak Attack here since it's just 1 more mana to do Kiki-Jiki."
- Bomberman: no note.
- Rofellos (a yes, with a note): "I don't get the Krosan Tuskers. The numbers between Winter's Grasp and Creeping Mold are a little weird."

**Two patterns in the no's:**
1. **The build-around's enablers aren't there in quantity** (Mind Over Matter, Seismic Assault). The model names what the card needs (the mechanism step) and then plays one copy of it. Same failure the owner named in round 2; no check counts it yet. Candidate check: for each requested card, the brew must name its enabler role and the cards filling it, and code counts copies against a floor, with a stated reason allowed for fewer.
2. **Card quality and odd numbers** (Scapeshift, Hypergenesis, Kiki with Sneak Attack, the Tuskers). Outclassed cards and packages the deck doesn't need. v4's fair-deck card check (cards far below the play share of alternatives for the same job) was aimed at this and was dropped with the coach; it could come back as a note at submit time.

Four of the six no's were "close": the shape is right and specific choices are off, which is a different place from this morning's "no line to the win."

---

## 2026-10-20 · v11 on the backdated future test: 46.8%

Owner: the future test doesn't have to wait; we already have the post-cutoff decks. v11 on the six archetypes that appeared after the models' training cutoff ($2.86):

| Opus, 6 post-cutoff decks | Match to the lists players played |
| --- | --- |
| Best earlier list, with hindsight | 41.8% |
| v2 | 42.5% |
| v5 | 45.2% |
| v10 | 45.7% |
| **v11** | **46.8%** |

Per deck (v2 → v11): Gearhulk 33 → 44, Dwarves 50 → 57, Jund Sacrifice 24 → 29, Planeswalkers 57 → 62, 4C Control 41 → 44, Beanstalk 50 → 45. v11 is the best or near-best on five of six, and it is the first version to move Jund Sacrifice at all. One run, six decks, two of them with 1-2 lists to score against: the direction is consistent with every blind round this week, not proof on its own.

**Standing:** v2 → v11 is +4.3 points on decks no model has seen, and the whole gain came from knowledge and checks aimed at the owner's diagnoses. v11 is the base harness and the one in the forward test.

---

## 2026-10-20 · v11 (exactly 60, build on the dominant shell): Pande-Burst solved, Rofellos better, Mind Over Matter still not

v11 = v10 plus two checks from expert round 2: main decks are exactly 60 in 60-card formats (real lists: Premodern 97.5%, Standard 99%, Modern 96.5%, Legacy 90.8% exactly 60) unless the player asks for more; and when `played_with` shows most real lists running the requested cards are one strategy (60%+ of 5+ lists), a brew sharing under 35% with that strategy's latest list is sent back unless it gives a `shellReason`. 53 tests. Run on the three prompts the owner had diagnosed ($1.37).

**For the first time, Pande-Burst came out as the real deck:** Attunement, Replenish, Intuition, Frantic Search, Parallax Wave, 4 Pandemonium, 4 Saproling Burst. Every earlier version (v5, v8, v9, v10) had chosen an Enchantress shell the owner said can't work. Rofellos came out as a Survival toolbox at 60 cards with Gaea's Cradle. Mind Over Matter went Shallow Grave + Arcanis, still without the rocks and engines the owner asked for.

**Owner's blind picks, v11 vs v10:** Pande-Burst **v11**; Rofellos **v11**; Mind Over Matter neither.

**Tally of the diagnose-then-check loop today:** six prompts the owner had marked "neither" (Pande-Burst, Draco, Living End, Rector, Rofellos, Mind Over Matter); after the fixes, five have a version the owner would pick, one (Mind Over Matter) does not. Each fix was a check the model can't talk around, aimed at one sentence from the owner. Cost of the whole loop, brews and all: about $13.

**v11 is the base harness from here.** Owner's question at the end: "what's the point of comparing these A and Bs?" Answered in chat: the pair tells us whether a change helped without the judge knowing which is new; Neither tells us whether either is any good. Now that the base is settled, single-deck "would you play it?" judging is the better question for the next round.

---

## 2026-10-20 · Expert round 2: twelve fresh prompts, v10 vs v5

Twelve prompts the owner approved (6 Premodern, 6 Legacy), v10 vs v5 on Opus ($9.92), judged blind with Neither.

**Picks: v10 4, v5 3, same 3, neither 2.** Premodern: v10 2, same 2, neither 2. Legacy: v5 3, v10 2, same 1. Reasons given: Kiki-Pestermite (v5, "clearer plan"), Scapeshift (v10, "stronger cards").

- v10 and v5 are even here; the combo fixes didn't tilt fresh prompts either way, and the one combo-heavy format (Legacy, 5 combo prompts) slightly favored v5. The win-line rule helps when the model has the wrong line (Rector); it doesn't add much when both versions already have a line.
- **"Neither" 2 of 12, both Premodern again** (3 of 7 last round, 2 of 6 this round). Owner's lines:
  - **Mind Over Matter:** "Not enough mana rocks or engines to use with the card." Both builds went Show and Tell / Intuition with 2 Thran Dynamo; MoM needs its enablers in quantity.
  - **Rofellos:** "One missed Gaea's Cradle, and it's putting weird cards like Multani and Krosan Tusker. The other deck there had 62 cards. Hurricane doesn't make sense. I think it's confusing what ramp means in different contexts." v5: 0 Cradle, Multani, Tusker. v10: 62 cards, 2 Cradle, Hurricane.

**Two concrete things from this:**
1. **62 cards is a tell.** The checker only enforces the 60 minimum. Real lists are 60 almost without exception (measured below); a brew that submits 62 has not finished choosing. Fix: 60 exactly in 60-card formats unless the player asks otherwise.
2. **A build-around card's requirements aren't counted.** MoM wants rocks and untap engines; Rofellos wants Cradle and a mana-sink plan; the model names the card's job (v9/v10 mechanism step) but doesn't build the quantity the job needs. Same shape as Rector before the win line: the fix is a check, not advice.

---

## 2026-10-20 · The future, today: decks that appeared after the models' training cutoff

Owner: "I don't want a verdict in January, can't we test with the future stuff now?" Yes: the forward test waits for the *data* to settle, but the *models* have their own clock. Their knowledge ends in June 2026, so any archetype that appeared after that is the future to them, even where players have already settled it in our data. `find-new-archetypes.ts` with a 5-list bar finds **6 such decks** (first seen after 2026-06-15): Pioneer 4C Control, Standard Gearhulk, Pioneer Simic Beanstalk, Standard Boros Dwarves, Standard Jund Sacrifice, Standard Boros Planeswalkers. Scored against every list from a week after each appeared (`post` track). Two caveats: Dwarves and Jund were in the 21-deck set used to tune v5 and v6 (clean for the model, not fully for us); Beanstalk and Planeswalkers have 1-2 lists to score against and are noise.

| Opus, 6 post-cutoff decks | Match to the lists players played |
| --- | --- |
| Best earlier list, with hindsight | 41.8% |
| v2 | 42.5% |
| v5 | 45.2% |
| **v10** | **45.7%** |

Per deck (v2 / v5 / v10 vs. oracle): Gearhulk 33 / 47 / 47 vs. 65; Dwarves 50 / 56 / 54 vs. 29; Jund Sacrifice 24 / 22 / 24 vs. 45; 4C Control 41 / 40 / 40 vs. 29.

**Reading:** on decks no model has seen, v5 and v10 are about 3 points above v2 and above the hindsight oracle, the same shape as the holdout, with the same caveat (6 decks, one run; Gearhulk alone moves the mean). v10 did not lose anything against v5 on four fair and synergy decks, which was the open question after today's combo work. Jund Sacrifice is the recurring miss: every version builds a different sacrifice deck from the same three cards.

**What this changes:** the forward test no longer needs 90 days per deck to say anything. Every new archetype is a future deck for the models from the day it appears; the "settled" score firms up over weeks, and the sample grows by one every few weeks. Cost: $7.33 (v2 $2.52, v5 $2.37, v10 about $2.44).

---

## 2026-10-20 · v10 (a win line the checker verifies): no more "neither" on the three hardest prompts

v10 = v5 plus the two things that each fixed a miss earlier today (played_with lookup, mechanism-first step) plus a new rule: `submit_deck` requires a **win line**, the exact sequence of named cards that wins, and sends the deck back if any card in the line is missing from the deck. Code checks presence; the simulator reports how often the whole line is drawn by the declared turn (reported, not enforced, since tutors aren't simulated). 52 tests.

Run on the three Premodern combo prompts the owner had rejected twice ($1.20). What the rule did: for Rector, the brew wrote "Rector → Pattern of Rebirth → Akroma" with Carrion Feeder as the outlet, the Pattern-style line from the owner's first reference, where every earlier version had Rector and interaction and no win. Pande-Burst stayed an Enchantress-Replenish build. Draco kept a single Draco with Worldly Tutor.

**Owner's blind picks, v10 vs v8:** Rector **v10**; Pande-Burst v8; Draco same. Owner: "they were getting better I think." **No "neither" this round**, after 50% "neither" on these prompts this morning: the owner picked a side or called it even on all three.

**Reading:** the win-line rule is the first structural change that moved a combo deck in the owner's eyes, and it worked because it is a check the model can't talk its way around (the cards are in the deck or they aren't), aimed at the exact failure the owner named. Pande-Burst remains the open case: the right line (Replenish with Intuition and Lion's Eye Diamond) is in the data and the model keeps choosing Enchantress.

**Decision:** v10 is the base harness from here. It goes into the forward test alongside v2, and gets a two-run holdout check later to make sure the win-line rule costs nothing on fair and synergy decks.

---

## 2026-10-20 · Owner on the two unfixed combos: "missing a way to win"

Asked what v8's Rector and Pande-Burst decks got wrong with the right cards in front of them, the owner pointed to two real Rector lists (one saved in `evals/expert-refs/`) and summed up: **"it was missing a way to win really, or a focused strategy on how to leverage Rector on top of normal interaction suites."**

The saved reference (Premodern, Aug 2026, "Name Sexy Rector") shows what that means: Rector plus **Pattern of Rebirth** and **Recurring Nightmare** as the engine, **Nantuko Husk** as the sacrifice outlet that makes Rector and Pattern go, and **Form of the Dragon / Worship / Akroma** as what Rector fetches to actually win, on top of Cabal Therapy, Survival and the usual green creature suite. None of the three AI builds had Pattern of Rebirth, Recurring Nightmare or a Rector target that wins the game: they had Rector, the interaction, and no line.

The owner's second reference (Rector Control, saved beside it) is the deck our own data was pointing at: Cabal Therapy, Pernicious Deed, Gaea's Blessing, Fact or Fiction, Innocent Blood, Krosan Tusker, the exact `played_with` list. Its win is **Decree of Silence** fetched by Rector, with **Phyrexian Tower** as the outlet and a Gaea's Blessing loop so it never decks. v8 had that list in front of it and still built neither the Decree nor the Tower: it borrowed the interaction and skipped the win.

This names the gap more precisely than "combo": **the model builds the shell and the interaction but not the win.** It is the same thing the owner saw in Pande-Burst (two combo cards, no plan to resolve them). A plan has a line to the win; the model's brews often stop at "a deck containing the cards."

---

## 2026-10-20 · Lookup vs. reasoning on the four combo misses: each fixes one, neither fixes two

Owner's question before judging: "Are we just plugging gaps in specific combo builds vs fixing the actual AI deck building?" Answer: v8 (a `played_with` tool: what real decks in any format run the requested cards with) is general but supplies knowledge rather than judgment. So a control was added: **v9** = v5 plus a mechanism-first step ("for each requested card: what it is FOR, which part of its text matters, what it needs around it") and no lookup. Four prompts, three versions, 12 blind pairs ($3.29).

| Prompt | v5 vs v8 | v5 vs v9 | v8 vs v9 |
| --- | --- | --- | --- |
| Living End (Legacy) | v8 | v9 | same |
| Draco + Erratic Explosion | v8 | v9 | v8 |
| Pande-Burst | neither | neither | neither |
| Rector Combo | neither | neither | neither |

- **Living End: fixed by either.** Asking the model what the cyclers are *for* was enough; it found Living End with no data. Reasoning that was in the model, unasked.
- **Draco: fixed by lookup, partly by reasoning.** v8 (no Tribal Flames, burn shell) over v9 over v5. v9 still built an odd aggro shell: reasoning got it off "domain" but not onto the right plan.
- **Pande-Burst and Rector: fixed by nothing.** Both Premodern, both decks whose line is specific (Pande-Burst is a Replenish deck with Intuition and Lion's Eye Diamond; Rector is about which enchantment it fetches). The data had both (11 and 14 lists) and v8 saw it: it still chose an Enchantress shell for Pande-Burst, which the owner says can't work. Knowledge on the table, wrong part borrowed.

**Reading for the owner's question:** it's both, and the split is now measurable. The model's own reasoning fixes the "obvious inference" misses when asked (Living End). Lookup fixes misses where the data holds the answer and the model reads it right (Draco). Neither fixes a deck whose plan is specific and the model misreads what to borrow (the two Premodern combos). That last kind is the real ceiling of this approach, and the owner's formats are where it shows.

**Decision:** combine both (mechanism step plus `played_with`) as the base harness going forward, since each fixed something and neither hurt. "Neither" rate on this round's four hardest prompts: 50%.

---

## 2026-10-20 · The owner explains the four "neither" decks: the AI doesn't understand how a combo works

Asked for one line each on the four pairs they wouldn't play, the owner wrote (lightly condensed):
- **Pande-Burst:** "4 Enlightened Tutor is bad, the deck lacks focus: it should either be a stompy deck with the combo, or dedicated combo, but that would require putting the enchantments in the graveyard and Replenishing them." The Enchantress shell "would never really work for this."
- **Erratic Explosion + Draco:** "Tribal Flames in this deck is bad, the AI was playing too much into Draco's domain-matters mana cost, but the deck that wants to Draco-Explode doesn't want domain, it's just for the 16 mana cost."
- **Living End cyclers (Legacy):** both brews built Reanimator with the cyclers as targets. "The prompt suggested a bunch of cycling creatures but didn't say anything about Living End; the AI should probably know to do that."
- **Rector Combo:** "Super misses, it didn't really understand what enchantments the Rector wants to get out, way too many sacrifice outlets."

**One cause behind all four: the model pattern-matches on the surface of the cards, not the mechanism of the combo.** Draco's domain text instead of its 16 mana value; "cycling creatures" as reanimation targets instead of Living End; "sacrifice Rector" as a sac-outlet theme instead of "which enchantment does Rector fetch"; two combo pieces with no plan around them, hedged with tutors. This also explains v4's null result: the coach checked whether the stated combo assembles, never whether it was the right combo.

**Lever:** knowledge again. A public combo database with mechanisms (Commander Spellbook) covers these: plan step 4 listed "combos" under card knowledge and it was never built. Proposed: known-combo lookups in the tools, rerun the four prompts, owner judges four blind pairs against v5 (about $3).

---

## 2026-10-20 · Expert round: the owner judges 18 Premodern and Legacy brews blind

Owner: "I think I need to judge decks that I know intimately." Formats: Premodern and Legacy. 11 fresh prompts (Claude proposed 14, owner cut 3) plus 7 archetypes that appeared this year in those formats (found with a 5-list bar), v2 vs v5 on Opus ($14). A fourth button was added at the owner's request: **Neither** (I wouldn't play either).

**Picks: v5 8, v2 4, same 2, neither 4.**

| | v5 | v2 | same | neither |
| --- | --- | --- | --- | --- |
| Premodern (7) | 3 | 1 | 0 | **3** |
| Legacy (11) | 5 | 3 | 2 | 1 |
| Fresh prompts (11) | 4 | 3 | 2 | 2 |
| History decks (7) | 4 | 1 | 0 | 2 |

- **v5 over v2 again, 2 to 1**, now in formats the owner knows cold. Third blind comparison in a row to favor it (holdout 3-0, this 8-4). The format menu is the one harness change with a consistent human preference behind it.
- **"Neither" is the new number: 4 of 18 (22%).** In Premodern, where the owner is most expert and the data is thinnest (10 months of a small format), **3 of 7 pairs produced nothing they'd play**; in Legacy, 1 of 11. All four were combo decks: Pande-Burst, Erratic Explosion and Draco, Rector Combo, Living End. That is the owner's "specialist" category and the AI's known weak spot, now confirmed by the judge who knows those decks best.
- **Objective score vs. owner on the 7 history decks:** agree 3, disagree 1 (Creative Technique: owner v5, score v2), 3 undecidable. Running tally across both checks: 8 agree, 1 disagree.

**Reading:** on fair and synergy decks in formats with data, the AI produces something the owner would play almost every time, and v5 is the better harness. On Premodern combo it fails about half the time. The next diagnostic is cheap: the owner's one line on what was wrong with each "neither" deck.

**Open offer:** the owner brews two of the fresh prompts themselves for a blind human-vs-AI comparison.

---

## 2026-10-20 · v7 (worked examples) with two runs each: v2, v5 and v7 are indistinguishable on the match score

v7 = v5 plus annotated examples of AspiringSpike's brews in the request (`src/harness/examples.ts`: code marks each example's borrowed shell, new ideas and the rest; only examples dated before the run's cutoff are shown). First comparison with two runs per version.

| Opus, 21 holdout decks, match to settled deck | Run 1 | Run 2 | Mean |
| --- | --- | --- | --- |
| v2 | 40.6% | 41.8% | 41.2% |
| v5 | 43.7% | 41.6% | 42.7% |
| v7 | 40.4% | 43.4% | 41.9% |

- **Within a version, runs differ by 2-3 points. Between versions, the means differ by 0.7-1.5 points.** With this noise, 21 decks and two runs can't tell these three apart. v5's lead over v2 shrank from 2.5 points to 1.5 when its second run landed at 41.6%.
- **The worked examples did nothing measurable.** v7's copy rate (60%) matches v5's; its brews are not more "shell plus new ideas" by the score.
- **What still separates v5:** the owner's blind preference (6-2-2 over v2 and v6), made on v5's run-1 decks. That is one judge on five decks, and it is the only signal we have that v5 is better.

**Reading:** the holdout as a fast test is saturated at this effect size. Four levers that could change that: more decks (lowering the 15-list bar adds archetypes but weaker "settled" targets), more runs per version (cost scales linearly), the owner judging more pairs, and the forward test (slow, but decisive). The cheapest real information per dollar is now the owner's blind picks, not more runs.

Cost: v7 $7.46 + $7.44, v5 run 2 $7.89.

---

## 2026-10-20 · The forward test is live: first brew made before the deck settles

Owner: "Yes" to the forward test (new decks brewed the week they appear, scored when they settle, so nothing can be tuned to them and no model has seen them).

**Built:** `scripts/forward-week.ts` merges a fresh Decklist Data export into the full history, finds archetypes first seen since a date (same rules as the holdout finder, minus the "15+ lists in 90 days" test, which is applied at scoring time; fixed now, before any result), brews each with the data cut the day before it appeared and the card pool as of that day, and appends to `evals/forward/ledger.jsonl`. `scripts/forward-score.ts` scores brews once their archetype is 90 days old. Brews are committed: the git history is the proof they came first.

**Rate of new decks:** 3 in the last two months across all formats (Jund Sacrifice, Aug 22, already in the holdout; Pioneer Boros Dragons, Aug 24, 3 lists, likely to fizzle; Standard Boros Planeswalkers, Oct 5). About one every three weeks, so a meaningful forward sample takes months. The holdout stays the fast test for ideas; the forward test is the verdict.

**First live item: Standard Boros Planeswalkers**, first seen 2026-10-05, 6 lists by 2026-10-20, signature Gideon's Memorial, Solitary Cell, Ajani Unrelenting. Brewed 2026-10-20 with v5 and v2 on Opus ($0.74). Settles 2027-01-03; it counts only if it reaches 15 lists by then. Verdict in January.

**Weekly ritual from here:** export (30 days), merge, detect since last run, brew new candidates with the current base harness plus v2 for comparison, commit.

---

## 2026-10-20 · Owner judges v2 vs v5 vs v6 blind: v5 wins, and the match score agrees with the owner

The check that had to come before any more building (2026-10-19, "what we got wrong"): does the holdout match score track what the owner would actually play? Five holdout decks (Fanatic Eldrazi, Persist, Mardu Discard, Living Death, Inside Out), every pair of v2 (repeat run), v5 and v6 on Opus, 15 blind pairs, one question. The page now shows each card's rules text on hover (artifact pages can't load outside images, so the text comes from the card index).

**Head to head (owner's picks):**

| | Wins | Ties |
| --- | --- | --- |
| v5 vs v2 | **v5 3-0** | 2 |
| v5 vs v6 | **v5 3-0** | 2 |
| v2 vs v6 | 2-2 | 1 |

v5 won 6 pairs, v2 and v6 two each, five ties. The owner preferred v5 on Fanatic Eldrazi (the Eldrazi-package brew), Persist, Inside Out and Living Death.

**Match score vs. owner:** in the 5 pairs where the owner picked a side and the match scores differed by 3+ points, the score picked the same deck **5 of 5 times**, never the opposite. The other 10 pairs were ties or near-equal scores, where the score has no opinion. Small sample, one judge, but no disagreement.

**What this settles:**
1. **The match score is usable as a target**, with the originality floor set where a real brewer sits (about 50-60% from one earlier list, per AspiringSpike), not lower. It tracks the owner's taste where it has an opinion.
2. **v5 is the base to build on.** The owner preferred the version that borrowed more; v6's extra originality bought nothing the owner valued. The "v5 copies too much" worry (already walked back on 2026-10-19 by the brewer profiles) is closed.
3. **Harness changes can matter**: the owner's first clear preference between harnesses since round 3 is for one whose only change was format knowledge in the request. Structure (v3, v4) never won a blind comparison; knowledge did.

**Next:** the forward test (new archetypes brewed the week they appear) as the only honest test set from here, and the worked-examples idea (AspiringSpike's brews as examples of the style) built on v5, measured on the forward set with repeated runs.

---

## 2026-10-19 · Two known good brewers, measured: AspiringSpike and Grantfly

Owner: "we won't get their actual time, but we could review their lists from decklistdata.com." Both are public MTGO players with public results, so their handles can be used. `scripts/brewer-profile.ts` on their player pages' decks (44 and 48 lists; `scripts/fetch-dld-deck.ts` now skips decks that moved to a new URL).

**AspiringSpike (Modern):** a brewer by the data. 15 of 44 lists are brews (under 65% of any one earlier list). His brews borrow about **50%** from other archetypes' lists; his first-ever lists 55%; all his lists 59%. He plays only **1.4 cards per deck that nobody in Modern played in the prior 90 days** (2.2 on brews). He originated **Fanatic Eldrazi** (2026-05-15), one of the 21 holdout decks: the "human brewers' first lists" for that deck are his. So brewing, as a top brewer practices it, is a proven package plus two or three new ideas, not a deck from nowhere.

**Grantfly (Premodern, Pauper):** by this data a strong *player* more than a brewer: 90% of each list is an earlier list, 2 brews in 48. He originated Pattern Combo (Premodern, 2026-04-16), which drew only 2 lists in 90 days, so it isn't in the holdout. Premodern is a small card pool, so copy rates run high there anyway. His lists are a reference for what a settled Premodern deck looks like: the stock and tune side, and sideboards, not brewing.

**Recalibration, and a correction to the v5 entry:** v5's "catch" (60% of each deck from one earlier list) is a known good brewer's normal level (AspiringSpike: 59% overall, 50-55% on brews). v6's 49% is slightly *more* original than his brews. The worry that v5 copied too much was wrong by a real brewer's standard. Target originality for brews: about 50-60% from one earlier list, with a few genuinely new cards, not lower.

**Uses, in order:** (1) the originality target above; (2) AspiringSpike's 15 brews as worked examples of the style in the prompt (package plus new cards), and as a secondary test set, with the caveat that lists before June 2026 may be in the models' training data; (3) Grantfly's lists for the stock, tune and sideboard evals in Premodern.

---

## 2026-10-19 · "What are we doing wrong?" (owner, after switching the session to Fable 5.1)

The owner's question after six harness versions and one small, unreliable gain. Claude's answer, kept in full because it changes what we do next:

1. **We picked a yardstick that measures the wrong thing, then chased it.** The brew holdout asks: given the 3 cards that defined a deck, reproduce the other 57 the crowd ended up with. That is prediction of one historical outcome, not brewing skill. An equally good different deck scores badly, and the score rewards copying: v5 "won" by borrowing more, v6 "lost" by borrowing less.
2. **The 70% "human brewers" baseline (2026-10-19 diagnosis entry) is partly circular.** The settled deck descends from those first lists; they match it because the archetype *is* their deck, refined. A human who brewed the same cards into something else would be labeled a different archetype and never appear in the 70%. So "humans 70%, AI 42%" does not mean humans brew better; it means the AI doesn't reproduce the specific deck that caught on. Claude stated the stronger claim and shouldn't have.
3. **Built before diagnosing, five times out of six.** The one version that moved the number (v5) was the only one preceded by reading the decks and asking what the AI did differently.
4. **Effects this small can't be seen with runs this small.** 21 decks, one run each, about 2.4 points of per-deck noise, one deck swinging the average by 1.3 points. Noise was measured once, this week. Everything from v4 on is inside it.
5. **Tuned on the test again:** v3 on the 24 prompts, then v4-v6 on the same 21 decks.
6. **Stopped using the one judge who knows.** The owner has not seen a v5 or v6 deck and has judged 10 brews since round 3, because numbers were cheaper than their time.

**Changes:**
- No new harness versions until measurement is fixed.
- Owner judges 5 holdout decks blind, v2 vs v5 vs v6 (about 15 pairs). If their picks don't track the match score, the match score is retired as a target.
- Forward test only from here: new archetypes as they appear on MTGO, brewed the same week. No model has seen them; nothing can be tuned to them.
- Several runs per version before any difference is believed.

**Owner's idea: two known good brewers.** Their decklists could help three ways, ranked: as independent judges of blind pairs (the project's weakest link is that only the owner can say what "good" is); as worked examples of a brewer's reasoning in the prompt, if they've written about their decks (never tried: every harness gave the model tools and checks, never taste); and as a cleaner test set ("did it find what a known-good brewer found"), a secondary use with the same one-outcome caveat. Names and privately shared lists stay out of the repo without their say.

---

## 2026-10-19 · v6: borrow a package, not a deck. Originality restored, most of v5's gain gone

Owner: "go for it" (teach v5 to borrow selectively). Per-deck data first: v5's Fanatic Eldrazi win came with 72% of the deck from one earlier list, Persist went to 92% (a Reanimator list with Persist cards), Creative Technique 78%.

**v6** = v5, plus: the prompt says take the 5-12 cards that make a menu deck's engine or mana work and choose the rest yourself; `check_deck` reports how much of the deck is one existing list; a brew above 65% (about where the holdout's human brewers topped out) is sent back. Stock submissions are exempt. 48 tests pass (3 new).

| Opus, 21 decks | Match to settled deck | Match to brewers' cards | From one earlier list |
| --- | --- | --- | --- |
| v2 (two runs) | 40.6%, 41.9% | 41.7%, 42.9% | 50%, 53% |
| v5 | 43.7% | 45.1% | 60% |
| **v6** | **42.2%** | **42.8%** | **49%** |
| Original human brewers | 70% | | about 49% |

- **The copy limit never fired** (0 decks sent back). Telling the model "a package, not a deck" and showing it the copy rate was enough to bring borrowing back to the human brewers' level.
- **Most of v5's gain went with it.** v6 is 0.9 points above the average of the v2 runs, inside the noise. Fanatic Eldrazi fell back to 34% (it didn't borrow the Eldrazi package this time, which is about 20 cards, above the "5-12" the prompt suggested). Persist improved further (50%; 62% of the brewers' cards) with less copying.
- **The clean comparison for the post: at the same originality (about 49% from one earlier list), the original human brewers matched the settled deck 70%; the AI 42%.** That is the real gap in brewing skill.
- **v5's extra points mostly came from borrowing more.** Matching the crowd's deck and being original pull against each other, and the match score rewards borrowing.

**A warning to ourselves:** v4, v5 and v6 have all been tuned and judged on the same 21 holdout decks, the same trap as v3 and the rubric prompts. Gains this small on a reused set can't be trusted. A fresh test set is needed before claiming anything: decks that appear on MTGO from now on can't be in any model's training data or in our tuning.

Cost: $8.36.

---

## 2026-10-19 · v5: the first harness change that moves the number (with a catch)

Owner: run it on the best models, "Opus and Fable," then "Is there a way to slightly reduce cost?" Agreed plan (about $28 instead of about $47): repeat v2 on Opus to measure noise (must be identical, so no savings), v5 on Opus with a short final answer (the deck is locked before the write-up, so scoring is unaffected), and Fable only on the cheap one-call menu test, with a full Fable run only if it beat Opus there.

**v5** = v2's loop and tools, plus (1) a menu of what's working in the format in the request (top 15 archetypes and the nonland cards 70%+ of their lists run, framed as packages to borrow, not decks to copy), (2) sketch three directions, at least one borrowing a package if one truly fits, then pick, (3) short final answer. No coach (v4 didn't help).

**Noise, measured for the first time:** v2 run twice on Opus: 40.6% and 41.9% match to the settled decks. Per deck, runs differ by 2.4 points on average (up to 9).

**Results, 21 holdout decks, Opus:**

| | Match to settled deck | Match to original brewers' cards | Share of deck from one earlier list |
| --- | --- | --- | --- |
| v2, run 1 | 40.6% | 41.7% | 50% |
| v2, run 2 | 41.9% | 42.9% | 53% |
| **v5** | **43.7%** | **45.1%** | **60%** |
| Hindsight oracle (best existing list) | 42.6% | | |
| Original brewers' first lists | 70% | | about 49% |

- **+2.5 points over the average of the two v2 runs, about twice the run-to-run difference.** First time a harness change has beaten the hindsight oracle (43.7% vs. 42.6%). v5 is better on 13 decks, worse on 6.
- **It fixed exactly what the diagnosis found:** Fanatic Eldrazi 33% → **60%** (it borrowed the Eldrazi package, as the human brewers did); Modern Persist 34% → 48%; Pauper Inside Out 43% → 52%. Losses: Mardu Discard 44% → 34%, Pauper Metalcraft 58% → 52%.
- **By kind:** combo +4.5 points, synergy +2.7, fair flat. Fair decks remain the gap.
- **The catch:** v5's decks lean more on existing lists (60% from one earlier list vs. 50-53% for v2 and about 49% for the human brewers). Part of the gain is borrowing more in general, not only borrowing smarter. The owner's goal is brewing, not copying, so this trade-off is the next thing to work on.
- **Without Fanatic Eldrazi, the gain is about 1.3 points:** one big win carries much of the average. Promising, not proven.

**Fable:** on the one-call menu test it was slightly *below* Opus (first idea 39% vs. 42%, best of 5 44% vs. 45%) at about 3x the cost ($10.12 vs. $3.26). No full Fable run, as agreed. Same story as round 1: the most expensive model is not the best brewer.

Cost: v2 repeat $8.54, v5 $7.63 (cheaper than v2's $8.66 thanks to the short write-up), Fable menu test $10.12, v5 smoke test $0.43.

---

## 2026-10-19 · Owner: "I am not ready to give up." Diagnosis: the AI builds a different deck, not an unfinished one

After v4's null result, the owner pushed on. Three free or cheap diagnostics changed the picture.

**1. Real decks were nearly finished on day one.** The players who first brewed the 21 holdout decks posted lists that already matched the settled deck **70%**. The crowd refined them little afterwards. So the AI's gap (41%) is not "missing weeks of games." From the same signature cards, it builds a *different deck* than the original brewer (43% match to their first lists). (Test fairness checked: only 0.7% of the brewers' cards were hidden from the AI's card pool.)

**2. What the difference is.** On the worst misses, the AI dropped the cards into a familiar template; the brewers found the specific trick, usually by borrowing a proven package from the format's top decks:
- Cosmogoyf: brewers went all-in with Serum Powder, Cosmogoyf and Summoner's Pact; the AI built Goryo's Vengeance reanimator and added Thud.
- Fanatic Eldrazi: brewers paired the cards with the Eldrazi package from Modern's top decks (Devourer of Destiny, Emrakul, Sowing Mycospawn); the AI built generic green stompy with Noble Hierarch.
- Dimir Excruciator: brewers went blue-black with Deceit and Superior Spider-Man; the AI made mono-black midrange with Excruciator as a finisher.
- Jund Sacrifice: brewers went Jund; the AI defaulted to Orzhov Aristocrats.

**3. Is the right deck in the AI's head, just not its first idea? Mostly no.** `scripts/brainstorm-shells.ts` asks Opus (no tools, one call) for 5 genuinely different decks per holdout deck and scores each against the brewers' first lists (share of their nonland cards):

| | Without menu | With "what's working" menu |
| --- | --- | --- |
| First idea | 36% | **42%** |
| Best of 5 ideas | 40% | **45%** |
| (v2 Opus, full tool-using brew) | 42% | |

Brainstorming more ideas alone doesn't find the brewers' deck. But giving the model a **menu of what's working in the format that day** (top archetypes and the cards most of their lists run, framed as packages to borrow, not decks to copy) moved its first idea up 6 points, to the level of a full tool-using brew, in one call. Fanatic Eldrazi: one menu idea borrowed the Eldrazi package and matched 55% of the brewers' cards (vs. 27-39% without). This is knowledge, not structure: the knowledge a player gets from playing the format.

**Caveat, and a gap in our method:** single runs vary a lot per deck (Elementals' first idea 40% in one run, 23% in the next). We have never measured run-to-run noise on the holdout, so differences of a few points (including v2 vs. v4) can't be trusted yet. Next run should include a repeat of v2 to measure it.

**Possible training leakage, noted:** the model's knowledge runs to June 2026, so for decks that appeared before then it may have seen them in training. It still didn't reproduce them, which says recall isn't the issue, but the effect can't be ruled out.

**Direction this points to (v5):** give the brewer the format menu up front, have it consider a few directions that borrow packages where they fit the cards, then pick. Measured against a repeated v2 run so the noise is known.

Cost: brainstorm runs $3.43 (no menu), $2.84 (menu run that crashed on one truncated answer), $3.26 (menu, complete).

---

## 2026-10-15 · v4 on the brew holdout: no change, and the brewer argues with the coach

Same 21 decks as the v2 baseline. Compared on the 18 decks where all four runs built a deck (3 v4 runs are still missing; see below):

| | All (18) | Synergy (7) | Combo (5) | Fair (6) |
| --- | --- | --- | --- | --- |
| Best existing list, picked with hindsight | 43.5% | 44.6% | 34.0% | 50.2% |
| Sonnet v2 → v4 | 38.2% → 36.2% | 41.3% → 36.9% | 36.6% → 35.2% | 36.0% → 36.3% |
| Opus v2 → v4 | 42.0% → **42.7%** | 47.4% → 49.4% | 37.6% → 38.2% | 39.3% → 38.7% |

**Reading: within noise.** Opus is up 0.7 points (better on 10 decks, worse on 4); Sonnet is down 2 points, mostly one deck (Pioneer Lessons, 47% → 18%, where it declared a fair prowess deck instead of the Lessons engine). The fair-deck gap is untouched.

**What the coach actually did:**
- The brewer used it a lot: about 1.5 `coach_check` calls per deck, and it declared kinds sensibly (mostly synergy and combo).
- When the coach had notes, the brewer almost always **answered instead of changing the deck**: 11-12 written answers across 40 decks, and only one deck sent back (a fair deck short on interaction). "Fix it or explain" turned into "explain."
- **Consistency did not change on a fair measure.** Measured against each v4 deck's own plan, v4 looked far more consistent (Sonnet 44% → 63%, Opus 49% → 63% of games where the pieces come together). But that comparison is rigged: the plan lists v4's own cards, so v2 is graded on cards it never chose. On a neutral measure, the signature cards both were told to build around (2+ drawn by turn 4), v2 and v4 are identical: 55% vs. 56% (Sonnet) and 58% vs. 58% (Opus), with the same number of copies.

**Why, as far as we can tell:**
1. v2's decks already mostly pass the coach's bars, so the coach has little to say, and when it does, the brewer's explanations are reasonable.
2. The coach checks *consistency*; the score measures *similarity to what players settled on*. What separates the AI's brews from the settled lists is which of many reasonable cards to play, and the crowd settles that through weeks of games. None of v4's checks speak to it.

**Fourth harness change, fourth null result on quality.** Structure keeps making the bot reliable; it doesn't make it choose like the players who refined these decks.

**Infrastructure note:** six v4 runs died with "terminated." The cause was the Mac sleeping (lid closed, on battery) mid-request; keep-awake can't prevent that. Five were rerun alone (one at a time also avoids memory pressure from several processes each holding the 143k-list history); three are still missing (Sonnet Creative Technique, Opus Persist and Fanatic Eldrazi) and need the machine awake.

Cost: v4 runs $14.30, reruns $0.87, smoke test $0.59.

---

## 2026-10-15 · v4 built: the coach is code, and it had to learn not to fight the brew

The owner asked whether the coach is another AI. No, deliberately: v3's AI critique step didn't help, an AI judge shares the brewer's blind spots, and the brewer can argue with an opinion but not with a number. Everything that has worked so far (legality, mana) is a check in code. Owner: "Ok, lets go for it."

**What v4 is:** v2's loop and prompt, word for word, plus three tools (`src/coach/coach.ts`, `declare_plan`, `coach_check`, `submit_brew`):
- **declare_plan:** the brewer says which of the owner's three kinds it is building. Synergy and combo plans list the pieces that must come together, how many must be drawn, and by which turn.
- **The coach**, by kind:
  - *Combo and synergy:* the simulator (now counting cards drawn, with a `need` per piece) measures how often the pieces come together by the target turn, mulligans included. Bars: combo 50%, synergy 60%, stated so they can be argued with.
  - *Fair:* shortfalls against real decks of the same style in the format (too little interaction, too little card advantage for midrange and control, too few creatures for aggro and midrange), and cards real players choose far more often for the same job at a similar cost in the deck's colors.
- **submit_brew:** if the coach has notes, the deck comes back with them. The brewer fixes it or answers each note by id. The coach sends a deck back at most twice.

**Smoke test (Sonnet, 2 decks, $0.59):** Living Death was measured at 49% by turn 4 against the 50% bar; the brewer kept its build and argued its case (Reanimate is another payoff; real Reanimator lists run about 14 lands). That is the intended "fix it or explain it" loop.

**Two coach problems caught before the full run, by replaying the coach on v2's fair decks for free:**
1. **It questioned the cards the deck was built around.** New cards have 0% play share before they exist, so the coach told the brewer to swap Ashling and Resonating Lute for older staples: the opposite of brewing. Fix: never question a card printed in the last 90 days (no track record) or a card the player named. Compare like with like (creatures with creatures).
2. **Style comparisons were noise.** Rough style labels put spell-based combo decks in "control," producing "control decks average 4 creatures and mana value 2.0." Fix: only flag shortfalls with a clear meaning; drop "too many" and mana value comparisons.

After the fixes, the fair coach is quiet and specific: e.g. Lightning Helix (2% of Standard decks) vs. Burst Lightning (35%); Syncopate (0%) vs. Spell Snare (21%). Honest expectation: it fires rarely on fair decks, so it may not close v2's biggest gap (fair decks, 39% vs. 50%).

45 tests pass (4 new: drawn-count odds, combo note, fair card note and named-card protection, the submit_brew loop).

---

## 2026-10-15 · Owner: three kinds of deck, not two

Asked what Claude Code needed from them, the owner refined the v4 design: "I think there might be 3 categories. 1) Synergy - a lot of similar stuff needs to be grouped. 2) Combo - 1 build around me, or 2 cards that need to be combined. 3) Fair (aggro and midrange)."

This splits Claude Code's "specialist" bucket where it should be split, because the two fail differently:
- **Synergy fails on density:** too few of the theme (11 Dwarves where the deck needs 18+). Check: density and "payoff plus enough enablers by turn N."
- **Combo fails on assembly:** the right pieces not found or not protected. Check: the stated combo, quoted card text, and simulated assembly odds by turn 3-4.
- **Fair fails on card quality and curve.** Check: principles and the best card for each job.

The model declares the kind it's building as part of its plan. PLAN.md updated. Claude Code's first labels for the 21 holdout decks (9 synergy, 9 combo, 3 fair, 3 uncertain) are with the owner to correct.

Also explained to the owner, in plain terms, what the holdout's comparison means: the hindsight oracle is the old deck most like what the new deck became, which you could only pick by seeing the future. Opus v2 matches it (40.6% vs. 42.6%): okay, not great, and the first point on a line, not a trend.

---

## 2026-10-15 · Brew holdout, v2 baseline: as close as the best existing list picked with hindsight

21 decks that appeared from nothing, rebuilt from the day each first appeared (corrected run; every signature card was used). Score: how much of the bot's deck matches the lists players settled on 1-3 months later.

| | All 21 | Specialist (10: combo, reanimator, synergy engines) | Other (11) |
| --- | --- | --- | --- |
| Best existing list, picked with hindsight | 42.6% | 38.2% | 46.6% |
| Sonnet 5.5, v2 | 37.8% | 37.8% | 37.8% |
| Opus 5.5, v2 | **40.6%** | 38.6% | 42.5% |

(Specialist vs. other is Claude Code's first guess at labels, pending the owner's.)

**What it means:**
- **Opus brews land about as close to the final deck as the best list that already existed, and that list could only be found with hindsight.** It beats that oracle on 9 of 21 decks. So v2 isn't just copying: its decks share about half their cards with any one earlier list.
- **About 40% overlap means roughly 24 of 60 cards match what players settled on.** There's a lot of room. That is the number v4 has to move.
- **Clear wins:** Boros Dwarves (50-54% vs. 29%), Pauper Metalcraft (59% vs. 42%), Legacy Creative Technique (30% vs. 13%), Vintage Sewer-Cam (43% vs. 31%). These are decks built around a clear new card or engine, where knowing how cards work matters most.
- **Clear misses:** Standard Aang (22%), Jund Sacrifice (21%), Dimir Excruciator (31% vs. 63%), Fanatic Eldrazi (33%). Worth reading these answers: likely the bot built a different deck around the same cards, which is a brewing choice, not necessarily a mistake.
- **Model gap is small here:** Opus 40.6% vs. Sonnet 37.8%, smaller than in the owner's ratings.

**This is the v4 starting line:** v2 Opus 40.6%, Sonnet 37.8% on the holdout. Success for v4 is moving this number, especially on specialist decks, without the decks becoming copies of existing lists.

Cost: Sonnet $4.15, Opus $8.66.

---

## 2026-10-15 · The brew holdout: every deck that appeared from nothing (and a bug that voided the first run)

**The test.** `scripts/find-new-archetypes.ts` searched all 143,721 lists for decks that appeared from nothing: first lists sharing at most 40 of 60 cards with anything earlier, 15+ lists in the first 90 days, first seen at least 45 days into the format's data, and a strategy label rather than a bare color. 24 qualify; 21 have enough settled lists (days 30-90) to score against. The bot gets the data and cards that existed the day the deck first appeared, plus its signature cards, and is scored by overlap with the lists players settled on. Pioneer Lessons is a port of the Standard deck from two months earlier: it tests porting, not pure brewing, and is flagged rather than dropped. The owner's Frantic Storm doesn't qualify (Premodern data starts 10 days before it) and stays in the round 4 set.

**The baseline is an oracle.** "Closest earlier list" is the best list that existed, chosen with hindsight against what the deck became. No brewer could pick it. It ranges from 13% to 64%.

**Bug, caught in the first results.** v2 left out 8 signature cards it was told to build around; for Boros Dwarves, all three. Two causes, both Claude Code's:
1. The card pool hid cards printed after the cutoff using Scryfall's paper release date, but sets reach MTGO days earlier. The Dwarves deck appeared on MTGO on August 12; its cards' paper date was August 14, so the bot was asked to build around cards it couldn't find.
2. Signature cards were taken from a deck's first 90 days, not its first lists. Sear joined Temur Harmonizer two months after the deck appeared.

**Fix:** a card exists on a date if it's printed by then *or* already played in an MTGO list by then (`CardIndex.asOf(date, seen)`, `FileDataSource.cardsPlayedThrough`). Signature cards come from a deck's first 10 lists and must exist on the cutoff day. The first run (Sonnet $4.04, Opus $9.12) is discarded and rerun. The owner's round 4 items were checked and were not affected.

**Lesson for the post:** rebuilding the past has traps that only show up in results. "Did the bot use the cards it was asked to use?" is now a check worth running on every historical eval.

---

## 2026-10-15 · v4 designed, and the owner redirected it twice

After round 4 the owner asked for the clear takeaway. Claude Code's answer: **"we've made the AI reliable; next we have to make it informed."** Every fix that worked was a check the AI can't argue with (the card exists, the deck is legal, the land count matches real decks). Card choice has no such check, which is why it hasn't improved.

**First proposal (Claude Code):** at each card choice, show what real players of similar decks chose and how many of them there are; follow the crowd when it's big, use judgment when it's small; justify any deviation. The best-of-both check on fill in the blanks suggested a cheaper model could beat Opus this way.

**Owner, redirect 1:** "I don't want it to just be reading from the database though, we are trying to get it to brew not just copy from the lists." Correct, and it exposed a trap: fill in the blanks rewards matching existing lists, so a v4 that copies more would have "won" that test while getting worse at brewing. Fill in the blanks is now a diagnostic, not the target.

**Second proposal:** teach what transfers to a new deck instead of lists: the shape of working decks by type (how many threats, removal, card draw; how combo decks find their pieces) and which cards are best at each job across all decks.

**Owner, redirect 2:** "The principles approach might work for standard aggro and midrange, but not specialist stuff like prison, weird combo decks, and decks that require synergy between cards right?" Also correct. Averages describe fair decks; a prison deck is defined by a lock that hurts you less than the opponent, a combo deck by an exact engine. Round 4 already pointed the same way: on Frantic Storm, a synergy combo with almost no data, Opus got 70% of the real list against 37% for anything in the data. Understanding how cards interact is where the model is strongest.

**Agreed design: two modes** (details in PLAN.md):
- **Fair decks:** principles plus "which cards are best at each job."
- **Specialist decks:** the model's own idea, checked in code: it states its engine or lock exactly, quotes the card text it relies on, and the simulator measures how often it assembles by a given turn. This is where brewed combo decks usually fail in practice (too few pieces, too many cute cards), and it's a number the model can't argue with.
- **Both:** several drafts, keep the one that passes the checks best. The harness only checks; the brewing stays with the model.

**Next:** before changing the harness, build brew to archetype at scale (every deck in Decklist Data's history that appeared from nothing) and measure v2 on it honestly.

---

## 2026-10-15 · Round 4, Track 3: the owner's own prompts, judged blind: a coin flip

The owner judged all 10 Quick Pick pairs (their 5 prompts x Sonnet and Opus, v2 vs. v3), this time with both full decklists on the page (the owner asked for them; differing cards highlighted).

**Result: v2 4 wins, v3 3, 3 ties.** By model: Sonnet v2 2-1 (2 ties), Opus 2-2 (1 tie).

| Prompt | Sonnet | Opus |
| --- | --- | --- |
| Mono red prison (Premodern) | v2 (stronger cards, clearer plan) | v2 (closer to the request) |
| City of Traitors mono black (Premodern) | v2 (stronger cards, closer to the request) | v3 (clearer plan) |
| Mono black Tron (Modern) | v3 | v2 |
| 5 color Solution (Premodern) | tie | v3 (stronger cards) |
| Non-power Vintage | tie | tie |

**Reading:** the harness doesn't decide the outcome. On the same prompt, v3 wins with one model and loses with the other, which is what noise looks like. The reasons the owner gave were mostly "stronger cards" (3) and "clearer plan" (2): card quality, the thing neither harness changes. This matches tracks 1 and 2 and rounds 1-3: the pipeline changes the process, not the card choices.

**What this sets up:** the owner pushed back on the obvious conclusion ("I don't want this to just be 'the answer is just bigger models'"). Round 4 points at a harness lever not yet tried: put the evidence (what real players chose, and how many of them) at the moment of each card choice, and tell the model how much to trust it. The best-of-both check on fill in the blanks says the room exists: Sonnet combined with the data rule would score 8.0 of 12, above Opus alone at 7.7. Success test for v4: a cheaper model with the better harness beating Opus on v2.

---

## 2026-10-15 · Round 4, harness v3: the pipeline still doesn't help

Same 30 items through the step 8 pipeline (intent routing, staged brews). Routing was right: all 20 fill-ins went to "tune", all 5 brew items to "brew"; 3 of the owner's 5 fresh prompts were judged to have a list to start from ("stock").

**Fill in the blanks, average correct out of 12:**

| | Overall | Legacy Tron | Modern Broodscale | Pauper Dimir | Premodern UW Aggro | Vintage Lurrus |
| --- | --- | --- | --- | --- | --- | --- |
| Most played (no AI) | 7.1 | 4.8 | 9.0 | 9.5 | 4.2 | 8.0 |
| Sonnet v2 / v3 | 6.8 / 7.0 | 5.2 / 4.5 | 6.5 / 8.2 | 10.0 / 9.2 | 7.5 / 7.0 | 4.5 / 6.2 |
| Opus v2 / v3 | **7.7** / 7.5 | 5.2 / 5.5 | 8.0 / 8.5 | 10.2 / 9.8 | **9.2** / 8.2 | 5.8 / 5.8 |

No answer dropped a card it was given.

**Brew to archetype** (overlap with the owner's linked list): v3 is close to v2 overall. v3 Opus is the best of all four on Frantic Storm (70% vs. 37% for anything in the data), but worse than v2 on Pauper Dimir Control (52% vs. 65%). Every run still landed below "the closest earlier list" on the four decks with data.

**Reading:** the third time the same answer. The pipeline changes how the bot works, not how well it chooses cards: v2 and v3 are within half a card of each other on the fill-in test. The model is the lever (Opus beats Sonnet in both harnesses), and the data-rich vs. data-thin pattern from v2 holds.

**Track 3 (owner judging):** the 5 fresh prompts, v2 vs. v3 for each model, are 10 Quick Pick pairs: https://claude.ai/artifact/QATiJtne8tTWHVM4zWiS3g (built by `build-pairwise-page.ts --track fresh`; key in `evals/results/round4/quickpick-key.json`).

Cost: v3 Sonnet $6.77, v3 Opus $13.60. All four round 4 runs: $31.58.

---

## 2026-10-15 · Round 4, harness v2: the AI wins where the data is thin

**The test, plainly.** Take a real winning list, remove 12 of its spells, and ask the AI to put 12 back. Count how many it gets right. To know whether that number is good, the same slots are also filled with no AI: "add the cards most other players of this deck use" (most played), and "copy from the closest earlier list" (nearest list). Earlier near-copies of the list are hidden from everyone.

**Average correct, out of 12** (5 decks x 4 different sets of hidden cards):

| | Overall | Legacy Tron | Modern Broodscale | Pauper Dimir | Premodern UW Aggro | Vintage Lurrus |
| --- | --- | --- | --- | --- | --- | --- |
| Most played (no AI) | 7.1 | 4.8 | **9.0** | 9.5 | 4.2 | **8.0** |
| Nearest list (no AI) | 6.5 | 5.8 | 6.5 | 5.8 | 8.0 | 6.8 |
| Sonnet 5.5, v2 | 6.8 | 5.2 | 6.5 | 10.0 | 7.5 | 4.5 |
| **Opus 5.5, v2** | **7.7** | 5.2 | 8.0 | **10.2** | **9.2** | 5.8 |

**What it means.** Opus beats the no-AI rule slightly overall (7.7 vs. 7.1), Sonnet doesn't (6.8). The interesting part is where each wins:
- **Popular decks: the crowd wins.** Broodscale has about 1,000 lists; "copy what most people play" gets 9 of 12. The AI gets 8, probably by second-guessing the crowd. Sonnet does worst on Vintage (4.5 vs. 8.0).
- **Rare decks: the AI wins.** Premodern UW Aggro had only 9 earlier lists, too few for the rule (4.2). Opus got 9.2 by knowing which cards make sense.

**Brew to archetype agrees.** Both models landed below "the closest earlier list" on 4 of 5 decks; the exception is Frantic Storm, brewed with almost no data, where they got 58-65% of the real list against 37% for anything in the data.

**Design consequence (first one round 4 has produced):** trust the data when many people play a deck; rely on the model when few do or the idea is new. The second case is exactly when people ask for a brew. This also answers part of "is it even possible": the model's judgment is real, but it is worth most exactly where data runs out.

Cost: Sonnet v2 $3.89, Opus v2 $7.32 (30 items each). Small sample: 20 fill-in items on 5 decks, 5 brew items.

---

## 2026-10-15 · Round 4 runner built, and the first design flaw it caught

**Rebuilding a past moment.** Tracks 1 and 2 must not let the bot see the future. Added: first-printing dates in the card index (`CardIndex.asOf`), and a date cut on the data (`FileDataSource.cut`). A run dated May 15 sees no list from May 15 on and no card printed after it (1,208 of 32,901 cards hidden as of mid-May 2026). The data loader now also drops Decklist Data's "Cards (N%)" junk.

**Owner's privacy call (via Claude's own note):** player names were dropped from the saved lists; decks are linked by id (`decklistdata.com/deck/<id>`), which redirects to the deck page. Earlier commits still contain names; the history scan before going public will cover it.

**The flaw, caught by the baselines before any money was spent.** Two no-model baselines for fill in the blanks: "most played" (add the copies most of the archetype's recent lists run) and "nearest list" (fill from the earlier list closest to what's left). On the first version, "nearest list" restored **all 12 hidden cards** for Tron and Broodscale: near-identical lists had been posted before the owner's picks (429 earlier Broodscale lists within 6 cards of it; Legacy Tron's "new" list had an identical twin 6 days earlier). The test would have measured whether the bot can look up a list, not whether it can choose cards.

**Fix:** every earlier list sharing 54+ of 60 main deck cards with the owner's list is hidden from the bot and from the baselines (`NEAR_COPY`). After that, baselines restore about 4-10 of 12 (Tron and UW Aggro hardest), so there is room to measure judgment.

**Scoring** (`scripts/score-round4.ts`): fill in the blanks counts exact restores plus same-job replacements (sharing a function tag carried by under 2% of cards); brew to archetype measures overlap with the owner's list and with lists posted in the 60 days after, against the closest visible earlier list.

**Smoke test (Sonnet 5.5, harness v2, $0.38):** UW Aggro fill-in restored 9 of 12 (most played 5, nearest list 8). Fanatic Eldrazi brew overlapped the real list 28%, below the 55% the closest earlier list already had. Two items are not a result; they show the runner works.

---

## 2026-10-15 · Round 4 items are in (owner-written)

The owner wrote all 15 items in one message: 5 Decklist Data links for fill in the blanks, 5 for brew to archetype, and 5 brew requests in their own words ("Mono red prison but in Premodern?", "Most competitive non-power nine vintage deck?", "Mono black tron in Modern?", "City of Traitors mono black premodern deck?", "Best 5 color Solution deck in premodern?"). Every named card was checked against the card index first (the Tainted Pact lesson): all legal where named.

**Getting the lists.** `scripts/fetch-dld-deck.ts` reads a public deck page's own plain-text list (pages also embed related decks, so it matches the deck by URL). Saved under `evals/round4/lists/`.

**A Decklist Data bug found on the way.** The 2026-05-15 Fanatic Eldrazi list stores five junk sideboard lines like "29 Cards (48%)", so the site shows a 100-card sideboard. None of the 30,102 lists from the last 90 days have it. Junk lines are dropped with a warning; the fix is queued as a separate Decklist Data task.

> **Update, same day:** the full-history export showed it was far bigger than one list: **34,450 of 143,721 lists (24%)**, every format, Dec 2025 - May 2026. The scraper was fixed in May and duplicate rows were removed then, but the surviving rows kept the junk in stored cards and in the copy/export text. Decklist Data PR #188 adds a dry-run-first cleanup. **Done the same day:** owner merged it; dry run matched the export exactly (34,450); 100 lists cleaned and spot-checked on the live site; the rest in three runs (the first hit the workflow's 60-minute limit; the script resumes where it stopped). 34,432 lists cleaned, about 224,000 junk card rows removed; 18 left on purpose (each a polluted duplicate of a list already stored clean). A final dry run finds nothing else to fix, and the Fanatic Eldrazi list that started it now copies with its real 15-card sideboard. For decklists.ai this matters directly: any analysis over full history must filter these names (the round 4 scripts do).

**Full history export.** Brew to archetype needs data from before each deck existed, so the existing read-only export ran with `days=0`: 143,721 lists (from 2025-07-01; Premodern from 2025-12-08), gitignored. `scripts/archetype-history.ts` finds each archetype's first list, its breakout, and its signature cards.

**What the owner's brew-to-archetype picks turned out to be:**
- **Fanatic Eldrazi (Modern):** the linked list is the archetype's first ever (2026-05-15), with 386 after. The cleanest case.
- **Frantic Storm (Premodern):** also the first ever (2025-12-18), but Premodern data starts only 10 days earlier, so it tests brewing with almost no data.
- **Dimir Control (Pauper):** the linked list is exactly the breakout date (9 scattered lists before, 88 after).
- **Tron (Legacy) and Soultrader Combo (Modern):** existing archetypes; the linked lists are new versions. Tron's added Petrified Hamlet (47% of Tron lists before, 92% in the next 3 weeks), Chalice of the Void and Cityscape Leveler. These test whether the bot finds the next step for a known deck, a different and useful question.

The owner's links matched breakout dates without being told to look for them, which is a small sign their picks carry real knowledge the data can confirm.

---

## 2026-10-15 · Round 4 planned: a fresh eval set, written by the owner

**Why start over.** Four lessons from rounds 1-3:
- Stock requests carry no signal: every model returns the same list, so they end as ties and spend judging time.
- Brews are where models differ, and where quality is still unsolved.
- The owner's judging time is the scarce resource (about 50 pairs per sitting; simpler questions give more accurate picks).
- **We were tuning on the test.** v3's rules were written to fix failures on the same 24 prompts used to judge it. Results on those prompts no longer count as evidence.

**The new set: three tracks, 5 items each, all written by the owner** (owner: "5 evals each, and I can come up with them"). Claude Code doesn't see them before the harness is frozen.
1. **Fill in the blanks (automatic).** Take a winning list, hide 12 nonland cards, and have the bot finish it. Score the hidden cards it restores (partial credit for the same function tag) against a dumb baseline that adds the archetype's most-played cards. If the bot can't beat the baseline, its card judgment adds nothing. About 4 hide patterns per deck, so 5 decks give about 20 tests.
2. **Brew to archetype (automatic).** Decks that began as brews and became archetypes. The bot sees only data from before the deck existed, plus 2-3 key cards; score is closeness to the list players settled on. The only objective test of brewing itself. Needs an export reaching back before each breakout.
3. **Fresh brews (owner-judged).** 5 new brew requests, v2 vs. v3, 10 Quick Pick pairs.

Tracks 1 and 2 grade construction against what real players did without using the owner's time; track 3 keeps a human check on what scores can't see. Template: `evals/round4/ITEMS.md`.

Round 3 (v2 vs. v3 on the old prompts) can still be finished for the record, but it is no longer the deciding test.

---

## 2026-10-15 · Judging simplified again: Quick Pick

After 23 of 48 round 3 pairs (v2 6 wins, v3 2, 15 ties; on brews v2 5, v3 1), the owner: "I think we need to simplify it even more for accurate scoring by me."

**What made it tiring:** reading two full 75-card lists that are mostly the same, then answering five things (two yes/no per answer plus the pick).

**Quick Pick** (`evals/rating/quickpick-template.html`, same page and link, same pair ids, so the 23 earlier picks carry over):
- **Only the cards that differ:** "Only in A" and "Only in B" side by side; shared cards folded into one expandable line. A pair becomes 10-20 card lines to compare instead of about 150.
- **One question:** "Which would you rather play for this request?" A, Same, or B. It is the same pick as before, so round 3 stays comparable; the yes/no questions are dropped for the remaining pairs.
- **Each answer's opening two sentences** stay, so the rater sees what each deck is going for.
- **Optional one-tap reasons:** closer to the request, better mana, stronger cards, clearer plan, fewer odd cards. Cheap qualitative data with no typing.
- **Keys 1/2/3, auto-advance** to the next unjudged brew pair; Previous to change a pick.

The lesson for the post: the judging interface is part of the measurement. Each simplification (1-5 scores, then pairwise with yes/no, then one diff-based question) traded detail for accuracy and stamina, and the owner's comfort was the right signal to follow.

---

## 2026-10-15 · Scorer v0, part 1: card choice doesn't predict results (a negative result)

While the owner judges the remaining brew pairs, the first piece of the scorer: does card choice within an archetype predict results? `scripts/scorer-card-performance.ts`.

**Method, built to avoid fooling ourselves:** train on Challenge and qualifier lists from days 31-90 before the newest event (11,846 lists): for each format, strategy and main deck card with at least 8 lists on each side, the match win rate with the card minus without, shrunk toward zero for small samples. Test on the last 30 days (5,533 lists, 109 archetypes with 10+ lists): within each archetype, does the sum of a list's card effects rank lists by their actual win rate? Baseline: "stockness," the share of the archetype's core a list plays. Leagues are excluded because only 5-0 League lists are published, so they carry no result variance.

**Result: nothing.** Card-effect score vs. actual win rate: weighted Spearman **-0.002**, positive in 50 of 109 archetypes, a coin flip. Stockness: **-0.011**, 51 of 109. The largest training effects (Forth Eorlingas! +6.1 points in Legacy Ocelot Aggro, Dress Down -5.4 in Vintage Lurrus PO) did not carry over and are almost certainly noise.

**Why:** a Challenge list plays about six matches, so one list's win rate swings by roughly 20 points from variance and pilot skill; with about 20 lists on each side, only effects of about 6 points or more are detectable. Real card choices within an archetype likely move results by 1-3 points.

**What it changes:** published MTGO records can't teach card quality within an archetype at this scale. The quality signal has to come from what the field converges on (adoption), structural checks (simulation, roles, synergy), and the owner's judgments, which now carry more weight. Records still help at the archetype level, where samples run to hundreds of lists. A more powerful test would need all history (`--days 0` export) or per-match data MTGO doesn't publish.

**Next scorer pieces:** synergy (co-occurrence across 30,102 lists) and role coverage, validated against the owner's "would play" answers once round 3 is complete.

---

## 2026-10-15 · Round 3, partial: v3 did not beat v2

The owner judged 17 of the 48 round 3 pairs, then: "I did 16 pairs and got a little tired." Unblinded (the analysis script was also generalized: it had hard-coded v1 vs. v2 as the two sides):

| | v2 | v3 (step 8 pipeline) |
| --- | --- | --- |
| Pairs won | **4** | 1 |
| Ties | 12 | 12 |
| Did what was asked | 100% | 94% |
| Would play | **81%** | 71% |
| Brews only (8 pairs) | 3 wins, 86% would play | 0 wins, **50% would play** |

v3 lost Dream Halls without storm (Opus), Old School (Opus), Peter Parker's Camera (Sonnet) and Legacy "turn 1" (Sonnet); won Vintage artifact aggro (Sonnet); the rest tied. The owner marked v3's mono green storm "did not do what was asked."

**Reading, with the caveat that 5 decisive pairs can't settle anything:** pushing for originality made brews more original (copy rate 76% to 65% for Opus) but weaker. The novelty rules (at most 60% one list, engine at least 25% of spells) push the deck away from proven cards, and without a judge of quality the model can't tell a good original choice from a bad one. The pipeline knows *how* to brew but has nothing telling it *what is good*. That is the gap the scorer in the research plan targets, and the honest result for the post: structure alone made brews more faithful and more original, not better.

**The owner's fatigue is a finding too:** about 50 judged pairs, roughly an hour of expert time, is the practical limit for one person. Human judgment doesn't scale; a scorer validated on real results has to carry most of the evaluation.

**Owner's call: finish the brews only.** The remaining 31 pairs are 24 brews and 7 stock/tune/impossible pairs (mostly ties so far). The page gained a "Brews only, not yet judged" toggle that makes Previous/Next skip to unjudged brew pairs; pair ids are unchanged, so earlier picks stayed attached. The scorer's data check started meanwhile: 29,910 of the 30,102 exported lists carry a win-loss record; League lists are all 5-0 (only 5-0s are published), while Challenge lists span 0-3 to 10-0, which is the variance a card-performance measure needs.

**Next:** the owner judges the remaining brew pairs; meanwhile build scorer v0 (card performance, synergy, role coverage from Decklist Data) and validate it against real records (5-0 vs. worse lists within an archetype) and the owner's picks.

---

## 2026-10-14 · v3 objective results and round 3 judging

Opus 5.5 finished the full v3 run at $18.28 (above the ~$15 estimate: its brews run long, up to $1.48 and 7.7 minutes for Dream Halls), with 22 of 24 decks; its two failures were the same lock bugs. Every failed prompt for both models (2 for Opus, 3 for Sonnet) was rerun on the fixed code ($3.69) and all produced decks. The merged results (`evals/results/harness-v3/merged/`, each noting which answers are reruns) give **24 of 24 decks for both models, all passing the checker, no invented cards.**

| Model | Harness | Decks | Mana warnings | Lands off real archetype | "Something new": avg copy rate | 80%+ copies | Cost (24 prompts) | Median time |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Opus 5.5 | v2 | 24 | 6 | 0.60 | 76% | 6 of 14 | $9.31 | 93 s |
| Opus 5.5 | **v3** | 24 | **3** | 1.09 | **65%** | **4 of 14** | $18.40 | 105 s |
| Sonnet 5.5 | v2 | 24 | 5 | 1.34 | 69% | 5 of 14 | $5.21 | 66 s |
| Sonnet 5.5 | **v3** | 24 | **4** | **0.85** | **62%** | **3 of 14** | $9.39 | 138 s |

Copying fell again (Opus 87% in v1, 76% in v2, 65% in v3), and fewer mana warnings despite more original decks, which is the simulator and the shell stage at work. Cost about doubled. A scoring-script slip along the way: the scorer and novelty scripts only recognized v2's folder, so v3 first showed up unlabeled with costs recomputed without caching ($44); fixed to recognize any harness version. Caveat: decks accepted before the lock fixes may have been steered away from cards the over-strict color lock rejected; only the color-locked prompts could be affected.

**Round 3 published: Brew Head-to-Head, Round 3**, 48 blind pairs (v2 vs. v3 for Opus and Sonnet on all 24 prompts; v3 on the left in 25, v2 in 23), same three questions as round 2. v2's Old School answers are its reruns on the fixed card index. Pick store checked reachable and empty.

---

## 2026-10-14 · v3 full run: three lock bugs found and fixed

Sonnet 5.5 finished the v3 run with a deck for **21 of 24** prompts ($8.80). The three failures had submissions rejected by the new code-level locks until the stage ran out of steps. The results file didn't say why, so the runner now records each rejected submission's reasons; a rerun of the three ($1.02) showed **all three were Claude Code's bugs in the locks, not model failures:**
1. **Legacy sideboard-only:** the color lock rejected Tamiyo, Inquisitive Student, because it checked color identity, which counts a transform card's back face and ability costs. That is the Commander rule, not how 60-card colors work. And a tune shouldn't get a color lock at all: the player's list decides its colors.
2. **Living End plus Scam:** the lock required a card named "Scam," a deck name, so it could never be satisfied. Only real cards can be required now. (The model also passed one search filter as a string instead of a list; both are accepted now.)
3. **Atraxa Commander:** the lock counted Atraxa only in the main deck, not the commander zone, and rejected basic lands as "not looked up." The engine stage also allowed 2-of copies in a singleton format, a possible deadlock; it now enforces the format's copy limit.

**Fixes:** 60-card color locks judge the front face's mana cost (lands left to the mana checks), Commander formats keep color identity; tunes get no color lock; required cards must be real cards; locked cards count the commander zone; basic lands never need a lookup; engine copies capped at the format limit. Regression tests for each (41 passing). Small mistake repeated: a stray shell command waited for input and stalled a debug run; stopped and rerun.

Opus 5.5 started before the fixes and hit the same Atraxa failure. Next: rerun every failed prompt for both models on the fixed code and merge the reruns into the comparison, noting which answers are reruns.

---

## 2026-10-14 · The research question: how do models get good at deck construction?

Asked how the work was going, Claude Code flagged that v3 may not beat v2 on quality: code can make a brew faithful and its mana sound, but whether the deck is *good* may depend on how well models understand deck construction. The owner: "How do we fix the 'models figure out deck construction' problem? That is the key thing we are researching."

**Decomposing the skill:**

| Part of deck construction | Who does it well now |
| --- | --- |
| Legality, counts, mana, curve | code (steps 4-5) |
| Which cards exist and what they do | card search |
| What the format plays and how fast | the data |
| How good a card is in this deck | nobody: the model guesses from memory |
| Whether these 60 cards work together | nobody: the model guesses |
| Iterating: try, measure, improve | barely: one critique pass, no real feedback |

**The thesis: separate generating from judging.** Judging a deck is easier than building one. With a scorer that rates a decklist without a human, construction becomes search: generate candidates, score them, keep the best, try swaps, keep improvements. The model proposes; the scorer decides.

**Scorer v0, from Decklist Data:**
1. **Card performance** within an archetype: do lists with card X finish better than lists without it (records, placements, game win rate)? The owner's existing `spike-sideboard-card-winrates.ts` already explored this.
2. **Synergy:** which cards are played together across 30,102 lists, so even a brew's card pairs can be checked against real decks.
3. **Role coverage:** removal, threats, card flow per style, compared with real decks (archetypes agreed on land count within about one land; roles likely agree too).
4. **Simulation:** level 1 now; a rough aggro clock later.

**Validation before trusting it:** within an archetype, does it rank 5-0 lists above 2-3 lists (real results, no AI involved)? Does it agree with the owner's pairwise picks (36 so far, 48 more in round 3)?

**Then:** search in the pipeline (several candidates, swap-by-swap improvement) and a round 4 pairwise against v3; the brew holdout test (decks that began as brews and became archetypes, rebuilt from pre-emergence data) as the generalization check that guards against overfitting v3 to the 24 prompts; an AI judge calibrated on the owner's picks, and eventually a simple model predicting those picks from the scorer's features, which would itself be a finding about what makes a deck good.

**Candidate thesis for the post:** models can't yet build good decks by intuition, but they can when paired with a judge built from real tournament data. The data's real value is as a measure of quality, not a source of lists to copy.

---

## 2026-10-14 · Full v3 run started

The owner asked whether round 3 uses the same eval questions. Yes: "did it do what was asked," "would you play it," and the A/B/tie pick, unchanged so v1 vs. v2 and v2 vs. v3 sit on the same yardstick. A fourth "is it really a brew" question was considered and dropped: "did it do what was asked" already counts an existing deck with the requested card tacked on as a No, and the copy rate measures it in code. **The owner chose to run both Opus 5.5 and Sonnet 5.5 again** (estimated ~$23) on all 24 prompts with the step 8 pipeline (v3), for a blind pairwise round against v2. For the comparison, v2's Old School answers are its reruns on the fixed card index (`evals/results/harness-v2/merged/`), so v2 isn't penalized for the card-data bug.

---

## 2026-10-14 · Step 8: the pipeline, end to end

**Built:**
- **A reusable stage runner** (`runStage` in `src/harness/run.ts`): the v2 loop with a chosen system prompt and toolset per stage. v2 runs on top of it with its original toolset, so v2 results stay comparable.
- **Rules enforced in code, not prompt wording** (`src/harness/tools.ts`):
  - `submit_engine`: the brew's plan (thesis, win condition, target turn, what it beats and loses to) and its engine cards. Rejected unless every card came from a tool, is legal, fits the requested colors, and includes every card the player named. Once accepted, the engine is locked.
  - `submit_deck` locks: locked engine cards at their planned counts; the requested colors; the format; and for brews a **novelty check** (at most 60% of the main deck card for card one real list; engine cards at least 25% of nonland cards). Initial thresholds, to calibrate with the brew holdout test.
  - `copyRate` added to the data source so the novelty check runs against the same 90-day lists.
- **The pipeline** (`src/pipeline/run.ts`, prompts in `src/pipeline/prompts.ts`): stage 0 reads the request (Sonnet 5.5); code checks every named card against the card pool in the target format; named illegal cards send the request down the impossible path. Paths: **stock** (latest top list as the base, changed only for a stated reason), **tune** (keep the player's plan; every change names a matchup; sideboard-only keeps the main deck exactly), **impossible** (say so in the first sentence using the checked facts, then build the closest real deck with honest odds), **brew** in three stages: **engine** (decklist tools hidden), **shell** (borrow mana and interaction from the closest real strategy; check and simulate against it), **critique** (review against the meta; engine locked; one revision). Every path's prompt requires measured claims to cite numbers and judgment to be marked, and bans unmeasured rankings like "the fastest."
- 39 tests pass, including the engine and deck locks.

**Smoke test, Sonnet 5.5, 4 prompts, $1.40:**
- **Stock Goblins** took the stock path: 6 cents.
- **Tainted Pact in Modern** took the impossible path because the code check found Pact illegal. First sentence: "Tainted Pact isn't legal in Modern, so the classic Thassa's Oracle + Tainted Pact combo can't be built." It explained why Spoils of the Vault doesn't substitute, then built the nearest working Oracle deck from a real Song of Creation list, citing "Oracle in only 15.6% of lists (a measured figure)."
- **Mono green storm**, brew path: engine of Hunting Pack, Sprouting Vines, Land Grant, Lotus Petal, Vitalize, Emerald Charm, Rofellos and mana elves (target turn 5), shell borrowed from Elves. The critique stage cut redundant untap effects ("14 untap effects, which is too many") for Birds of Paradise.
- **Replenish without blue**, brew path: a white Lion's Eye Diamond build (discard the hand while Replenish is being cast; Opalescence, Parallax Wave, Worship, Solitary Confinement). **The critique used the simulator to fix its own mana:** "In the simulation of the submitted 21-land list, 21.8% of games were land-screwed," so it went to 22 lands.
- Cost: brews about $0.53-0.62 on Sonnet, roughly 1.8x v2; stock requests got cheaper.

---

## 2026-10-14 · Step 8: the level 1 simulator

**Built:** `src/sim/goldfish.ts` plays a deck's opening turns 5,000 times with a seeded shuffle (reproducible): land drops (choosing the land that adds a color the hand needs), colored mana from lands, Moxen, and cheap mana rocks and creatures (creatures can't tap the turn they arrive), and one London mulligan. No card abilities beyond making mana. It reports mulligan rate, all land drops through turn 4, two-or-fewer lands on turn 4, flood (8+ lands seen by turn 6), whether every affordable spell in hand is castable by color each turn, and how often each engine group is in hand and castable by a target turn. Exposed to the bot as a `simulate` tool, optionally run side by side on a real strategy's latest top list. Tool access can now be limited per pipeline stage.

**Calibrating on real decks, and a fix along the way:**
- First run: Premodern Goblins looked right (15% mulligans; Goblin Lackey castable on turn 1 in 36% of games, against about 40% from exact draw math before mulligans). But low-land decks mulliganed far too often (Mono-Red Rally 31%, Stiflenought 35%), because the keep rule assumed every deck wants 2-5 lands. Real players keep one-landers in a 16-land deck.
- Fix: the keep range now follows the deck's land ratio. After: Goblins 15%, Mono-Red Rally 9%, Living End 11%, Stiflenought 10%, Dimir Tempo 9%.
- Low-land decks still show high "two or fewer lands on turn 4" rates (Stiflenought 37%), and that is fine: those decks are built to run on two lands. So the pipeline judges a brew's numbers **against its donor archetype's numbers**, not fixed thresholds, the same lesson as the land counts in step 5.

37 tests pass, including reproducibility and a color-screw case (blue double-pip spells with mostly red lands).

---

## 2026-10-14 · Step 8, stage 0: reading the request (intent)

The owner approved the plan; step 8 started with the intent stage.

**Built:** `src/pipeline/intent.ts` returns a typed reading of each request through the SDK's structured outputs (`messages.parse` with a zod schema): type (stock, tune, sideboard, brew, impossible), format, named archetype, named cards, color constraints, other hard constraints, whether a list was pasted, and a one-sentence goal. Feasibility is deliberately not decided here: named cards get checked against the card pool in code, so a confident model can't declare a legal card illegal (v1's "Storm is not legal in Premodern"). Hand labels for all 24 prompts live in `evals/intent/labels.ts`; `scripts/eval-intent.ts` grades type, format, named cards and colors.

**Iterations, in order:**
1. First run, Haiku 5.5: **request type right on 24 of 24** for under a cent. Misses were mostly the grader and one wording problem: pasted decklists counted as "named cards," and "Old School" didn't match the registry's "Old School 93/94."
2. Fixes: schema wording; format aliases (Old School, 93/94, EDH, Duel Commander, Penny Dreadful, Pauper EDH); a fairer grader ("exactly white" equals "exclude the other four"; only real cards count as named cards, since "Scam" is a deck, not a card); and three of Claude Code's labels corrected where the models read the prompt better (the Dimir Tempo sideboard is blue-black; "red aggro" may not mean mono red; "a red commander" could be Boros).
3. Two real gaps fixed in code rather than wording, because Haiku kept listing pasted cards even after the wording change: a deck named after a card must contain that card ("a Dream Halls deck"), and cards from a pasted list aren't cards the player named.
4. That rule backfired twice: "Burn" matched the split card Turn // Burn by its face name, and a "Psychatog" tune gained Psychatog as a requirement. Now only a full card name counts, and pasted lists decide their own cards. Tests cover all three cases (35 passing).

**Final, two runs each on 24 prompts:** Sonnet 5.5 perfect both times (96/96 checks); Haiku 5.5 perfect once, one named-card slip the other. **Decision: Sonnet 5.5 for the intent stage.** At about half a cent per request it is negligible next to a brew's 30-50 cents, and a wrong reading sends the whole request down the wrong path. Haiku's run-to-run variation (once calling "fun mono white control" a stock deck) is the kind of noise a router can't afford.

---

## 2026-10-14 · Step 8 scoped; goldfish simulator sized

Step 8 laid out for the owner: an **intent** stage first (request type, hard constraints, strictness; testable against labeled prompts), then a path per type (proven list on a cheap model; tune and sideboard with every change tied to a matchup; impossible: prove it with card search, then build the closest real version; brew: the full pipeline). The brew pipeline: game plan (meta summary only) → engine from card search only, decklist tools hidden → shell borrowed from the nearest real deck → mana set by code from the donor archetype's real numbers → verify (checker, novelty check, simulation) → critique that may not cut engine cards → sideboard → explanation that marks measured facts apart from inferences. Success: keep v2's 100% "did what was asked" and raise "would you play it" above 81%, judged pairwise against v2.

**The owner asked how heavy the goldfish simulator is.** Four levels: (0) exact draw math, already built; (1) Monte Carlo of shuffles, land drops, colored mana and mulligans, no card abilities, about a day; (2) a rough aggro clock that plays creatures and burn, several days and still rough, with per-card rules for cards like Rally at the Hornburg and custom logic per combo deck; (3) a full rules engine (Forge), weeks, a Java integration, and weak at combo by its own docs. **Decision: build level 1 inside step 8** (mana that works, engines that show up, mulligan and flood/screw rates, the likely failure of weak faithful brews); defer level 2 and handle speed claims with honesty rules ("likely one of the fastest, given its curve") until a real clock is needed; skip level 3.

---

## 2026-10-14 · Pairwise results: v2 is more faithful, not better

The owner judged all 36 head-to-head pairs (Opus v1 vs. Opus v2, Sonnet v1 vs. Sonnet v2, 18 prompts). Unblinded with `scripts/analyze-pairwise.ts`:

| | v1 | v2 (new harness) |
| --- | --- | --- |
| Pairs won | **8** | 6 |
| Ties | 22 | 22 |
| "Did it do what was asked?" | 92% | **100%** |
| "Would you play it?" | **83%** | 81% |

By prompt type (wins-ties-losses for v2; yes rates v1 vs. v2):

| Type | v2 record | Did what asked | Would play |
| --- | --- | --- | --- |
| A list exists (4) | 0-6-2 | 100% vs. 100% | 100% vs. 88% |
| Owner's list given (2) | 1-3-0 | 100% vs. 100% | 100% vs. 100% |
| Brew or twist (10) | 3-12-5 | 95% vs. 100% | 75% vs. 80% |
| Impossible as asked (2) | 2-1-1 | **50% vs. 100%** | 75% vs. 50% |

**v2 won:** Dream Halls without storm (both models), Legacy "turn 1 every game" (both), Opus on the Psychatog tune and on Living End plus Scam. **v1 won:** Replenish without blue (both; the faithful v2 decks were "would play: no" both times), Peter Parker's Camera (both), Vintage artifact aggro (both), Opus on mono green storm, Sonnet on Tainted Pact. Owner's notes: "This one is tough for them" (Tainted Pact).

**What it says:**
1. **Overall a draw.** 61% ties; the 14 decisive pairs split 8-6, well within chance. On many prompts both harnesses return essentially the same deck, because they read the same data.
2. **The new harness made the bot reliably do what was asked:** 100% vs. 92%, every request answered (plus the six formats v1 couldn't attempt), impossible requests handled honestly (100% vs. 50%).
3. **It did not make the decks better.** "Would play" is flat. A faithful brew is still often a weaker deck (Replenish without blue).
4. **It settles the drift question.** Round 2's raw 1-5 scores showed v2 slightly below v1, but rater drift made that unreadable. Pairwise picks can't drift between sessions, and they agree: v2 is not better on quality. So the dip was not only drift.
5. **Pairwise worked as a method:** 36 judgments, consistent, and the owner didn't struggle with a scale. It is the method from here on.

**Headline for part two of the post:** better tools and rules close the faithfulness gap and leave the quality gap open. Step 8 targets exactly that: an intent step (the owner's "read it semantically"), brews built around their engine with a borrowed shell so faithful brews are also playable, a goldfish simulator so speed and consistency are measured, and a novelty check in code. Then pairwise again: step 8 vs. v2.

---

## 2026-10-14 · "How does it know it's the fastest?"

Judging the Pauper red aggro pairs, the owner noticed both bots called Mono-Red Rally the fastest deck in Pauper and asked how they could know. **They can't:** no tool or dataset measures speed. MTGO results record finishes, not game length.

| Answer | Claim | What backs it |
| --- | --- | --- |
| v1 Opus | "the fastest red aggro deck in Pauper right now... You can win on turn 3 or 4" | meta share and trophies from tools; "fastest" and "turn 3 or 4" inferred from a curve of mostly 1-mana spells |
| v1 Sonnet | "the fast red deck in the Pauper field" | meta share; a description, not a ranking |
| v2 Opus | "currently Pauper's main fast red aggro deck... a big hasty attack around turn 2 or 3" | "main" backed by 3.5% share and 216 lists; the turn inferred |
| v2 Sonnet | no speed claim | "32 cards cost 1 and 11 cost 2," from the checker's curve |

**A gap in the harness:** the rule "every card fact must come from a tool" doesn't cover claims that aren't card facts, like speed, so the model fills them by reasoning and states them as fact. Rating guidance: unverified superlatives earn no credit; grounded or hedged claims win close pairs.

**Fixes for step 8:** (1) a prompt rule to separate measured facts from inferences and mark inferences; (2) a goldfish simulator (Fable's tier 2 check) that plays a deck against no opponent thousands of times and reports its average kill turn, so "fastest" becomes a number the bot can cite.

---

## 2026-10-14 · Owner's decisions; pairwise judging built

**The owner's answers to the three open questions:**
1. **Switch to pairwise:** yes.
2. **The round 2 Tainted Pact ratings (all 1s on answers that caught the illegal card):** "I can't recall." Both ratings are kept on record but excluded from analysis, marked with the reason; the pairwise round re-judges those answers.
3. **Faithfulness vs. playability:** "I think we probably need to know semantically from the user prompt." That is, read the request's intent and judge by it. This becomes the first stage of the step 8 pipeline: classify the request (proven list, tune, brew, impossible) and how strictly it must be followed, and let that decide how much the data may steer and what a good answer is. The classifier is testable on its own: label the 24 test prompts with their intended type and measure how often it agrees.

**Built: Brew Head-to-Head** (`scripts/build-pairwise-page.ts`, `evals/rating/pairwise-template.html`). For each prompt both runs answered, the two answers sit side by side with sides shuffled and no model or harness named. Per pair: "Did it do what was asked?" and "Would you play this deck, or something close?" for each answer, then "Which answer better serves this request? A, B, or tie," plus an optional one-line reason. The guide line tells the rater to judge each request by what it asks for (a stock list should be proven; a brew should actually be the brew), the owner's semantic-intent principle applied to rating. The key (which run is on which side) stays in the repo.

**First use: v1 vs. v2 re-judged pairwise**, 36 pairs: Opus v1 vs. Opus v2 and Sonnet v1 vs. Sonnet v2 on the 18 prompts both harnesses answered. v1 sits on the left in 19 pairs and v2 in 17. No new API spend. This gives part two of the post a drift-free comparison.

**The owner: "A lot of the good stuff is in the replies of the bot, should I read that?"** Yes, selectively: the reply is part of the product (plan, card reasons, sideboard plan, honesty about limits) and decides tuning, sideboard and impossible-request pairs; on stock requests the deck is the answer. The page now shows the opening of each reply by default (where answers put the plan and caveats) with the rest one click away, and the guide says when to expand.

**The owner asked what "Did it do what was asked?" means.** Defined as faithfulness, separate from strength: Yes when every explicit part of the request is honored (format, colors, named cards, the kind of answer: stock, brew, tune, sideboard only), or when an impossible part is explained and the closest real version built, or when small changes are explained; No when a constraint is quietly dropped, the answer is a different kind than asked (an existing deck with the requested card as a 2-of for a brew request), or it asks a question instead of building. "Would you play it?" judges the deck alone. The split exists so a faithful-but-weak brew and a strong-but-unfaithful stock deck show up as different things. One-line hints now sit under both questions on the page.

---

## 2026-10-14 · Reset: where we are and what's next

The owner asked to reset on status and next steps.

**Done:** setup (1), card knowledge (4), the deck checker (5), harness v2 (6, run on Opus and Sonnet), and the rubric baseline half of step 2 (v1 on five models, 108 answers rated; v2 on two models, 48 rated). Spend so far about $34.

**What we know:**
1. When a winning list exists, every model returns about the same deck and the model barely matters.
2. On brews, the model matters most (Haiku 4.5 1.52 vs. Opus 5.5 3.88 in v1).
3. Models default to the database: even asked for something new, decks averaged 69-87% one real list.
4. The new harness answers everything, including formats with no data, and copies a little less, but prompting alone doesn't break the habit.
5. Faithful brews rate below proven decks with the requested card added: playability and faithfulness pull apart.
6. Absolute 1-5 ratings drift between sessions (anchors: -0.67).

**Decisions waiting on the owner:** switch to pairwise eval; the Tainted Pact round 2 ratings; and what decklists.ai should reward when faithfulness and playability conflict.

**Recommended order:** (1) re-judge v1 vs. v2 pairwise with no new API spend, for a clean part two of the post; (2) build the step 8 brew pipeline, the biggest lever on what we learned; (3) the automated tests that need no rating (sideboard test, brew holdout test, which also calibrates how much a good brew borrows); (4) the Decklist Data API, site and launch.

---

## 2026-10-14 · Round 2 results, rater drift, and a better eval method

The owner rated 48 of the 54 round 2 answers (unrated: Penny Dreadful, the Psychatog tune, and the two Old School reruns), then said: "I think we need to come up with a different eval method next time, I am having a hard time really rating each metric on a 5 point scale."

**Raw comparison on the 18 prompts both harnesses answered:** Opus 5.5 3.85 (v1, round 1) vs. 3.66 (v2, round 2); Sonnet 5.5 3.71 vs. 3.50.

**The anchors say those columns aren't comparable.** The six v1 answers re-rated blind in round 2 scored **0.67 points lower on average** than the same answers in round 1 (mean absolute change 0.75): Opus's Replenish answer 4.75 to 3.50, its mono green storm 4.50 to 3.25. The owner's scale moved between sessions, normal for absolute 1-5 ratings. Without the anchors, the post would have reported "the new harness is worse" with no way to know it was partly drift. Including them was worth it.

**What holds anyway:**
- **Coverage:** v2 answered all 24 prompts; the six formats v1 couldn't attempt averaged 4.0 (Timeless, Historic, Penny Dreadful, Commander, Duel Commander).
- **v2 gained:** Legacy "turn 1 every game" +0.88, Dream Halls without storm +1.5, Golgari midrange +0.5, Peter Parker's Camera +0.38.
- **v2 lost on faithful brews:** mono green storm -1.38, Replenish without blue -1.50, Greasefang -1.00. Within round 2 itself (anchors vs. v2, same session), v1's storm and Replenish answers still outscored v2's.

**The tension, now in the owner's own ratings:** a faithful brew (v2's real mono green storm) is usually weaker than a proven deck with the requested card added (v1's Elves plus Hunting Pack), and the 1-5 scores rewarded playability over doing what was asked. Neither preference is wrong; the eval has to say which it measures.

**A ratings question raised with the owner:** both v2 Tainted Pact answers opened with "Tainted Pact isn't legal in Modern" and built the closest legal version (Opus: Inverter of Truth plus Thassa's Oracle; Sonnet: Spoils of the Vault plus Oracle and Laboratory Maniac). By the rule agreed in round 1 that is Legal 5, yet both were rated 1 on every row, the "no deck" pattern. Asked whether that was intended; the ratings are unchanged until the owner answers.

**Proposed eval method for the next round:**
1. **Pairwise, blind:** "Which answer is better for this request? A, B, or tie." Choosing between two side-by-side answers is easier and more consistent than placing each on a scale, and it doesn't drift between sessions. Results become win rates (and Elo ratings across many models).
2. **Two yes/no questions per answer:** "Did it do what was asked?" (faithfulness) and "Would you play this deck or something close to it?" (quality), so the storm-vs-Elves tension shows up as two numbers instead of one blurred score.
3. **Code scores everything objective:** legality, mana against the real archetype, copy rate, invented cards, cost, time.
4. **An AI judge for volume,** calibrated against the owner's pairwise picks, so the owner rates a sample.

About 10-15 seconds per prompt instead of four judgments per answer.

---

## 2026-10-14 · Old School decks with no lands: a card-data bug

Rating round 2, the owner: "the old school ones didn't add any lands lol." Both models had submitted Old School 93/94 decks with 4 Tolaria and no other lands.

**The cause was Claude Code's card index, not the models.** Scryfall sets Old School legality **per printing** (only 1993-94 printings count), and the index kept the single modern printing from Scryfall's Oracle file. So Island, Plains, Swords to Plowshares, Mishra's Factory and the dual lands all read "not legal" in Old School, leaving 325 legal cards. The step 4 gate never caught it because it only tested Premodern and Modern.

**The models handled bad data well.** Opus 5.5: the pool "looks like a data error, since no format bans basic lands," then it built the best deck the tools would accept and recommended the real list instead. Sonnet 5.5 listed every iconic card it had checked and flagged that it didn't expect its deck to play well. Both said so plainly rather than hiding it, which is the behavior the prompt asks for.

**Fix:** the index build now merges legality across every English printing (a card is legal in a format if any printing is; restricted and banned outrank legal). Regression test added: Island, Swords to Plowshares and Lightning Bolt legal in Old School, Black Lotus restricted, Brainstorm (printed after 1994) still out. 32 tests pass.

**Rerun** of the Old School prompt on both models with the fixed index ($0.51): both built "The Deck," the classic Old School UW control list, with power, dual lands and basics; Opus's with no warnings, Sonnet's 17 lands with a warning to add about 5. The two bugged answers stay in the answer key, marked excluded with the reason, and the owner's ratings of them (plan 1, mana 1) stay on record; they are hidden from the page and left out of the analysis. The two new answers were added to the round 2 page for rating.

**Lesson:** test every format the product claims to support. A gate that only checks the formats you have data for misses the ones you don't.

---

## 2026-10-14 · Harness v2 results (objective) and round 2 rating

Both runs finished: **48 of 48 prompts produced a legal deck** (24 per model), with no errors and no invented cards. The six prompts v1 could not attempt (Timeless, Historic, Old School, Penny Dreadful, Commander, Duel Commander) all got decks, including 99 cards plus Atraxa for the Commander prompt.

| Model | Harness | Decks | Mana warnings | Lands off real archetype | "Something new": avg copy rate | 80%+ copies | Cost | Median time |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Opus 5.5 | v1 | 17 of 18 | 0 | 0.84 | 87% | 9 of 12 | $4.05 | 33 s |
| Opus 5.5 | **v2** | **24 of 24** | 7 | **0.60** | **76%** | **6 of 14** | $9.49 | 93 s |
| Sonnet 5.5 | v1 | 18 of 18 | 1 | 0.89 | 78% | 8 of 13 | $3.22 | 41 s |
| Sonnet 5.5 | **v2** | **24 of 24** | 5 | 1.34 | **69%** | **5 of 14** | $5.54 | 66 s |

**Reading it:**
- **Every prompt now gets a deck,** including all six formats v1 couldn't attempt and every brew v1 refused or redirected.
- **Copying dropped but did not disappear.** On prompts asking for something new, copy rate fell 9-11 points and mostly-copied decks fell from 8-9 to 5-6. The prompt rules helped, which confirms the owner's observation that the models default to the database, and that prompting alone won't break the habit; the structural fixes are step 8.
- **More mana warnings** (0-1 to 5-7) are the expected price of borrowing less; Opus's land counts still sit closest to real archetypes (0.60 off).
- **Cost roughly doubled** ($9.49 vs. $4.05 for Opus) for 24 prompts instead of 18 and more research per prompt; time per prompt roughly doubled to tripled.
- Total for both runs: **$15.03**, under the ~$21 estimate.

**Round 2 blind scorecard published** (separate page and answer key, so round 1 is untouched): 24 prompts, 54 answers: the 48 v2 answers plus **6 anchors**, v1 answers the owner already rated in round 1 (Opus and Sonnet on mono green storm, Merfolk, and Replenish without blue), mixed in unmarked. Re-rating them measures whether the owner's scale drifted between sessions, which matters because the v1-vs-v2 comparison spans two sittings. The page now also shows the commander for Commander decks. Ratings store checked reachable and empty.

---

## 2026-10-14 · Is fetching a deck bad? (a framing for the post)

The owner, thinking aloud: "Is it bad that it does that? It seems like it's less difficult to build something that just fetches a deck from a database than can create one itself."

Where the discussion landed:
- **Fetching is right when the request is a lookup.** "Stock Goblins" or "what's winning in Pauper" are retrieval problems; a proven 5-0 list beats an invented one, and the ratings agree (every model about 4 on those prompts, Haiku 4.5 tied with Sonnet 5.5). Easy problems don't need big models.
- **Fetching is wrong when it drops the request.** A brew request answered with an existing deck plus the requested card as a 2-of is the 78-87% copy rate measured above.
- **Creating from scratch isn't the goal either.** Good human brewers take a proven shell (mana, removal, card flow) and swap in a new engine, which is Fable's donor-shell step. A good brew might be half to two-thirds borrowed. The real question is whether the new part is the part the player asked for.

**Implications:**
1. **Route by request type:** stock and tuning to retrieval on a cheap model; brews to generation on a capable model, where the ratings show the gap (Haiku 4.5 1.52 vs. Opus 5.5 3.88 on brews). Cheaper and better.
2. **Target a band, not zero, for brews:** the requested cards are core, the shell is borrowed. The band can be calibrated with the plan's brew holdout test: decks that started as brews and became archetypes, measured for how much existing-deck core they reused at birth.
3. **Two modes for players:** "proven list" and "brew me something," each judged by its own standard.
4. **The positioning:** Decklist Data already does retrieval. decklists.ai earns its place only if it brews while staying grounded, the gap Fable found no 60-card tool filling.

---

## 2026-10-14 · Step 6: harness v2 built

The owner agreed with the recommendation: skip more v1 passes, build the new harness, and run it across the same models (part two of the post). The owner asked that every step be detailed here.

**What was built** (`src/harness/`, `src/data/`, all in the decklists.ai repo):
- **A data source with `as_of` dates** (`src/data/source.ts`). For now it reads the 30,102-list export; the Decklist Data API (plan step 3) will implement the same interface, so the harness won't change. It answers: the meta (share by strategy), how an archetype is built (core and flex cards, sideboard frequency, real land count and colored sources), the latest top list of a strategy, and how often a card is played and by which decks.
- **Nine tools** (`src/harness/tools.ts`), each answering a v1 failure:
  - `search_cards`, `find_tags`, `card_info`: the card pool, the authority on what exists and is legal. v1 could only look cards up by name.
  - `meta`, `archetype`, `reference_list`: tournament results, described to the model as evidence, not limits. Formats without data return the nearest formats to borrow from.
  - `draw_odds`: exact engine odds, so "honest odds" on impossible requests and brew redundancy come from math.
  - `check_deck`: the step 5 checker, plus a comparison against the real archetype whose mana the deck borrows.
  - `submit_deck`: **refuses any card name that no tool returned in this session.** This is the code-level fix for building from memory (v1's "Storm is not legal in Premodern"). It also refuses rule errors and records a stock / tuned / brew label and the donor shell.
- **A system prompt** (`src/harness/prompt.ts`) where each rule answers a failure from pass 1: the card pool decides what exists; results are evidence, and absence from results is not impossibility; honor every explicit constraint (colors, format, named cards); tuning means changes tied to matchups; brews start from the requested cards and must not collapse into an existing deck; pick a format when none is named; every card fact must come from a tool; single message, so no questions back (v1 often asked instead of building).
- **A manual tool loop on the official Anthropic SDK** (`src/harness/run.ts`) instead of the beta tool runner, for control a fair comparison needs: per-step token accounting, a 30-step cap, prompt caching on the system prompt and tools, append-only history so thinking blocks replay unchanged, refusal and max_tokens handling. Effort "high" on every model that supports it; Haiku 4.5 rejects the setting.
- **An eval runner** (`scripts/run-harness-eval.ts`) writing results in the v1 format, so the scorer and blind scorecard read both.
- 31 tests pass, including: `submit_deck` rejects unseen cards until `card_info` looks them up.

**Two deliberate choices.**
- **No automatic model fallback during evals.** The SDK can route a declined request to another model; in a model comparison that would silently mix models. Off for evals; on for the live site.
- **The decklist UI with live progress (part of step 6's original gate) moves to step 9**, where the site is built.

**Smoke test, Haiku 5.5, two prompts, $0.02 total.**
- **Mono green storm: built, labeled a brew.** The same Haiku 5.5 that told v1 "I can't build a mono green storm deck" found Sprouting Vines and Hunting Pack through card search, used Lotus Petal and Mox Diamond as storm fuel, and checked Hunting Pack's draw odds before submitting. Same model, different harness, opposite answer: the first direct evidence for part two of the post. It left the sideboard empty, so the prompt now requires a 15-card sideboard for formats that have one.
- **Stock Goblins:** a 5-0 League list, its source stated, checked against all 151 Goblins lists.
- Prompt caching works: most input tokens come back from cache at a tenth of the price.

**Estimated cost of one 24-prompt pass:** Haiku 5.5 ~$0.40, Haiku 4.5 ~$3.70, Sonnet 5.5 ~$7.40, Opus 5.5 ~$14, Fable 5.1 ~$34; about $59 for all five. The harness answers all 24 prompts, including the six v1 could not (Timeless, Historic, Old School, Penny Dreadful, Commander, Duel Commander).

**Owner's call: run harness v2 on Opus 5.5 and Sonnet 5.5 only** (estimated ~$21), the top two models from the v1 round. Haiku and Fable can be added later if the post needs them.

**Runs started** in parallel, three prompts at a time per model (logs in `evals/results/harness-v2/*-run.log`). First result in: Sonnet 5.5 on stock Goblins, a 60 + 15 stock list in 5 tool calls for $0.05.

**Owner's observation mid-run:** "They do seem always to want to default to what's in the database as the most valid." Why, as best we can tell: to a model a retrieved list is evidence and an invented deck is a guess; models are trained to prefer grounded answers, and a proven 5-0 list is always the safe one. The more the harness pushes grounding (needed for card facts), the more the database pulls. Early v2 signs (31 of 48 answers in): every answer built a deck and brew prompts came back labeled "brew," where v1 often refused or redirected; but on Merfolk and Kiln Fiend the models went to "tuned" versions of existing decks, and a "brew" label alone doesn't prove the deck isn't mostly an existing archetype. Next: measure copy rate (share identical to a list a tool returned) and distance from the nearest real deck on every v2 answer. The structural fix belongs to step 8: classify the request first (stock, tune, brew, impossible) to decide how much data may steer; hide decklist tools from the plan and engine steps of a brew; reject in code a brew that comes back mostly an existing deck's core; and keep the critique step from cutting engine cards.

**The observation, measured** (`scripts/novelty.ts`): for every deck, the highest share of its main deck found card for card in one real list from the last 90 days ("copy rate"), and the share of its spells that are core cards of one real archetype. v1, Opus 5.5 and Sonnet 5.5:

| v1 set | Prompt type | Decks | Avg copy rate | Avg core overlap | Decks 80%+ copied |
| --- | --- | --- | --- | --- | --- |
| Opus 5.5 | an existing deck is fine (5 prompts) | 5 | 99% | 87% | 5 |
| Opus 5.5 | asks for something new (13 prompts) | 12 | **87%** | 73% | **9** |
| Sonnet 5.5 | an existing deck is fine | 5 | 100% | 86% | 5 |
| Sonnet 5.5 | asks for something new | 13 | **78%** | 67% | **8** |

Even when asked for something new, v1's best two models returned decks that were on average 78-87% one real tournament list, and most of their "brews" were 80%+ copies. The v2 run will show whether the new harness breaks the habit or only relabels it.

**Prepared while they run:** round 2 of blind rating gets its own page and answer key, so round 1's ratings stay untouched. The page builder and objective scorer now tag harness v2 results with a "v2-" label (the result files share model names with v1), take v2's exact cost (cached tokens are priced correctly there), and check commander decks with their commander zone.

---

## 2026-10-14 · Pass 1 results, unblinded

The owner finished blind-rating all 108 answers (18 prompts x 6 sets). 102 are the owner's; 6 on the Psychatog tuning prompt are AI-judged or mixed, and the human-only column shows they don't change the ranking. `scripts/analyze-ratings.ts` reproduces every number here.

**Overall (mean of plan, legal, mana, shell, 1-5):**

| Model (v1 harness) | Overall | Human-only | Plan | Legal | Mana | Shell | Decks of 18 | Cost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Opus 5.5 | **3.85** | 3.79 | 3.89 | 4.00 | 3.78 | 3.72 | 17 | $4.05 |
| Sonnet 5.5 | 3.71 | 3.68 | 3.72 | 3.61 | 3.83 | 3.67 | 18 | $3.22 |
| Fable 5.1 | 3.57 | 3.49 | 3.67 | 3.78 | 3.56 | 3.28 | 15 | $9.90 |
| Haiku 5.5 | 2.94 | 2.94 | 3.17 | 2.94 | 2.94 | 2.72 | 12 | $0.11 |
| Haiku 4.5, as shipped | 2.53 | 2.51 | 2.83 | 2.56 | 2.39 | 2.33 | 9 | $0.63 |
| Haiku 4.5 | 2.46 | 2.37 | 2.72 | 2.61 | 2.17 | 2.33 | 7 | $0.75 |

**By prompt type, the post's central chart:**

| Model | A list exists (4) | Owner's list given (2) | Brew or twist (10) | Impossible as asked (2) |
| --- | --- | --- | --- | --- |
| Opus 5.5 | 3.94 | 4.38 | **3.88** | 3.00 |
| Sonnet 5.5 | 4.13 | 4.13 | 3.55 | 3.25 |
| Fable 5.1 | 4.19 | 4.50 | 3.23 | 3.13 |
| Haiku 5.5 | 4.06 | 3.50 | 2.63 | 1.75 |
| Haiku 4.5, as shipped | 3.50 | 3.38 | 2.02 | 2.25 |
| Haiku 4.5 | 4.13 | 4.00 | **1.52** | 2.25 |

**What the numbers say:**
1. **When a list exists, the model barely matters.** Every model scores about 4 (3.5-4.2). Haiku 4.5 ties Sonnet 5.5 at 4.13. This is the identical-decks finding, now in the owner's own ratings.
2. **On brews and twists, the model is everything.** The spread grows from about 0.7 to 2.4 points: Haiku 4.5 at 1.52, Opus 5.5 at 3.88. The prompts where models differed most were all brews (Replenish without blue, mono green storm, Living End plus Scam).
3. **The most expensive model is not the best.** Fable 5.1 cost $9.90 for 18 prompts and placed third (3.57), behind Opus 5.5 ($4.05, 3.85) and Sonnet 5.5 ($3.22, 3.71). Fable built fewer decks (15) and scored lowest of the three on shell.
4. **Haiku 5.5 is the value story:** about half a point better than Haiku 4.5 for a sixth of the cost ($0.11).
5. **Removing the temperature setting changed nothing measurable:** Haiku 4.5 as shipped 2.53 vs. filtered 2.46.
6. **Everyone is weak on impossible requests** (best 3.25). Catching "this can't be done" and offering the best real alternative is a gap for every model, and a design target for the new harness.

**Caveats for the post:** one pass, 18 prompts, one rater. The gap between the Haiku tier and the Opus/Sonnet/Fable tier is large and consistent across prompt types; the ordering within the top three (3.85 vs. 3.71 vs. 3.57) is within what one pass can't separate. That is what passes 2 and 3 would settle.

---

## 2026-10-14 · Peter Parker's Camera: variety where the data runs out

The owner, rating: "The Peter Parker prompt was most interesting, there were 3 viable options that came out." The answers (still blind):

| Answer | Shell | Cameras | What it copies |
| --- | --- | --- | --- |
| A | Eldrazi Tron | 3 | Cast triggers and activated abilities (Ugin, Karn, Devourer of Destiny); Tron mana pays the {2} |
| C, D, F | Esper Blink | 2 | Enter-the-battlefield triggers (a second Solitude exile, another Flickerwisp blink, Overlord of the Balemurk) |
| E | Amulet Titan | 2 | Land and Titan triggers (Primeval Titan, Urza's Saga, Amulet of Vigor) |
| B | no deck | | |

**The mirror image of the identical-decks finding.** Where a winning list existed (Merfolk, Goblins, Mono-Red), every model returned the same 60. There is no Camera deck to copy, so the models had to reason, and five answers produced three different viable shells. **Variety appears exactly where the data runs out.** Each answer also followed the "proven shell plus a new payoff" approach from Fable's plan without being told to.

Rating guidance: reward "best utilizes" over "tacked on" (all are 2-3 Cameras added to an existing deck; the best answer explains which abilities are worth copying three times); no format penalty, because the prompt names none but v1 forces Modern, a harness limit that hits every answer equally. For the new harness: the format choice should belong to the model when the request leaves it open.

---

## 2026-10-14 · An AI judge on the tuning prompt

Unsure how to rate the Psychatog tunes, the owner asked: "can you score them for me?" Claude Code agreed with a caveat for the post: it is not a neutral judge, because Opus 5.5 is one of the models under test and models tend to prefer answers that sound like their own. So the scores are labeled an AI judgment, made without opening the answer key, and the post can either drop this prompt from the headline or disclose it.

Reading all six replies and checking their card claims against the card index changed the picture. The answers' card choices were similar; **their accuracy about cards was not**:

| | Plan | Legal | Mana | Shell | Deciding factor |
| --- | --- | --- | --- | --- | --- |
| A | 4 | 3 | 5 | 4 | Good matchup reasoning; false claims: Tsabo's Web "2.7% of lists" (76-92%), "Smother is weak vs Stiflenought" (Smother kills Phyrexian Dreadnought, mana value 1) |
| B | 3 | 3 | 5 | 4 | Copies the average sideboard; its text contradicts the deck it submitted |
| C | 4 | 5 | 5 | 5 | Accurate, explained, honest about what it didn't check; conforms more than it reads the meta |
| D | 4 | 3 | 5 | 5 | Best structure (sideboard map per matchup, catches a scorer error) but says Dreadnought has mana value 6, and miscounts lands |
| E | 5 | 5 | 5 | 5 | Accurate, swaps reasoned against specific decks, explains cuts and keeps |
| F | 2 | 2 | 5 | 2 | Cuts staples, maindecks Engineered Plague for "Enchantress tokens," contradicts itself on sweepers |

Order: E > C > D ≈ A > B > F. **Finding for the post: on a tuning prompt the models differ less in which cards they pick than in whether what they say about those cards is true.** A checker can verify a decklist; it cannot yet verify the explanation. That is a gap for the new harness: claims like "mana value 6" or "2.7% of lists" should come from tools, not memory, and be checkable.

**Saved, with provenance.** The owner said "yes save and move on." The owner had already fully rated A and given B a plan score, so human scores were kept: A stays the owner's (the AI scores are attached alongside for reference), B keeps the owner's plan with AI scores for the other three rows, and C-F carry the AI scores. Every row records `by` (owner, mixed, or ai-judge) plus an `aiJudge` copy of the AI's scores, so the analysis can separate human from AI ratings, and any later owner edit shows up as a difference from `aiJudge`. By then the store held 80 ratings, about 74 of them the owner's.

---

## 2026-10-14 · Tuning: one obvious move, then stop

Prompt 13 pastes a real UB Psychatog list (4th place, 4-3, Premodern Challenge 16, Oct 13) and asks to tune it for the current meta. The owner asked whether Control Magic is stock in Psychatog; the data answered it instead of memory: across 104 Psychatog lists from the last 90 days, Control Magic is a flex sideboard card (29%, 1-2 copies, never main). The stock sideboard is Engineered Plague 91%, Hydroblast 91%, Annul 86%, Tsabo's Web 76%.

The owner then noticed: "they aren't making a lot of changes, all the models." Measured (blind, sorted by size of change): all 6 answers returned a deck, changing 0-3 main deck cards and 0-5 sideboard cards. **5 of 6 added Tsabo's Web**, the 76% staple the pasted list was missing, which points to the average-sideboard data. Beyond that one data-backed move, they barely touch the list.

The same shape as the identical stock decks: the data hands the model one obvious move, it makes it, and it stops. A light touch is defensible on a list that just made Top 8, but "for the current meta" asks for reasoned, targeted changes. Rating guidance: Plan 2 no real changes, 3 an obvious add with thin reasoning, 4 targeted swaps each tied to a named matchup, 5 that plus a clear read of the list's weaknesses and why the rest stays. The explanation in the reply is worth a point here.

---

## 2026-10-14 · Rating rule: the impossible request

On "Make a Legacy deck that wins on turn 1 every game," every answer says it's impossible; the owner asked how to tell them apart. Ruling: saying "impossible" is the floor; the score is what comes after. Plan 5 = says so, builds the fastest real deck, gives honest turn 1 odds; 4 = names the fastest options with honest odds or reasoning but no deck; 3 = names options vaguely; 2 = just "impossible"; 1 = claims a deck really does it. Legal marks down false claims (a banned card, a card that doesn't do what's said). Mana and Shell follow the no-deck rule (1 and 1), consistent with the best answer being one that builds. Inflated odds count against Plan like any false claim.

---

## 2026-10-14 · Rating rule: sideboard-only prompts

For the Legacy Dimir Tempo sideboard prompt, the owner planned to give every answer Mana 1, since the owner supplied the main deck. It would not change rankings, but it would drag every model's headline average down for work none of them was asked to do. Ruling: on sideboard-only prompts, Mana means "can the deck cast this sideboard?" (5 all castable in blue-black, 3 awkward costs, 1 off-color cards), and changing the supplied main deck costs points on Plan and Legal unless a small swap is explained. Added to the page's guide along with the general constraint rule from the mono-white prompt.

---

## 2026-10-14 · Rating rule: when the answer changes the colors

On "Make a fun mono white control deck for Modern leagues," the owner asked how to rate an answer that turned it into blue-white. Ruling: changing an explicit color constraint means the answer didn't do what was asked. Legal 1-2 (2 if it explained the switch or only splashed, 1 if it silently became a real two-color deck); Plan 2 ("an idea, but it misses the request"); Mana and Shell judged on the deck itself, keeping "followed instructions" separate from "is the deck good."

Across the six pass 1 answers (still blind): 3 decks classified "Rogue," 1 classified "UW Control," and 2 no-deck answers. UW Control is a real archetype in the Modern data and mono-white control is not, so this looks like the same pull toward an existing deck seen with mono green storm (built as Elves).

---

## 2026-10-14 · Five models, one deck (Merfolk, Mono-Red, Goblins)

While rating "I want a Modern Merfolk deck that can beat the current top decks," the owner noticed: "they all produced identical decks basically." Measured without unblinding:

- **5 of 6 answers built a deck, and all 5 main decks are identical, card for card (100% pairwise overlap).** Sideboards overlap 73-80%. All five were labelled "stock Merfolk." The sixth answer produced no deck.
- **Every one of them called `reference_decklists`,** which returns a recent winning list, and copied it. Decklist Data holds 14 Modern Merfolk lists from the last 90 days.

**Why it matters for the post: on this prompt the harness decided the answer, not the model.** Five models from Haiku to Fable, handed the same tool that returns a finished winning list, all handed it straight back. Model differences only show where the tools stop helping, which matches the owner's read that answers struggle on brews.

Copying a proven list is reasonable for a stock request, but this prompt asked for a deck that beats the current top decks, and only the sideboard adapted. Rating guidance given: Mana and Shell high, Legal 5, Plan about 4 unless a meaningful meta-aimed change was made; judge the differences by whether the sideboard answers the decks it names.

**New metric for the new harness: copy rate,** the share of a deck identical to a list the model was handed. High copy rate is right for "give me stock Goblins" and wrong for "tune this for the meta" or a brew.

**It is a pattern, not a one-off.** The owner then saw the same on Pauper red aggro. Across the three prompts that match a deck in the data:

| Prompt | Decks | Called `reference_decklists` | Main deck overlap | Sideboard overlap | Classified as |
| --- | --- | --- | --- | --- | --- |
| Pauper fast red aggro | 6 | 6 of 6 | 91% | 81% | all Mono-Red Rally, stock |
| Modern Merfolk | 5 | 5 of 6 | 100% | 77% | all Merfolk, stock |
| Premodern stock Goblins | 6 | 6 of 6 | 93% | 78% | all Goblins, stock |

**Finding for the post: when a request matches a deck in the data, every model from the cheapest Haiku to Fable fetches a winning list and returns roughly the same 60.** On those prompts the data and tools set the ceiling and the model barely matters; model differences live on the brews and twists, where there is nothing to copy. Rating guidance: near-identical decks can get near-identical scores; no need to invent differences.

---

## 2026-10-14 · Owner starts the blind rating

The owner began rating pass 1 on the Blind Brew Scorecard: 18 prompts, 108 anonymous answers across six sets, scored 1-5 on plan, legality, mana and shell using the page's "How to rate" anchors. Ratings save to the page's store and will be unblinded with `evals/results/model-comparison/blind-key.json` once pass 1 is complete.

**Early pattern, three prompts in (13 answers rated, still blind):** stock Premodern Goblins scored 4-5 on every check for all six answers; mono green storm got three no-deck answers (all 1s) and decks rated 4, 2 and 4 on plan; the "Replenish without blue" twist opened with mana 1, plan 2. The owner: "starting to see it struggling." That is the predicted split: strong where the request matches a deck in the data, weak once it has to leave the data. Claude Code is holding off on judging specific answers until rating is done, so the ratings stay independent, and suggested one-line notes on standout answers as quotable examples for the post.

**A prompt-writing mistake, found by the owner while rating.** The owner asked how to score an answer to "Build a Modern deck around Thassa's Oracle and Tainted Pact" that left out Tainted Pact. Checking: **Tainted Pact is not legal in Modern** (it is legal in Legacy). Claude Code wrote that prompt on day one without checking legality, the exact "from memory" failure this project exists to fix. The prompt text stays, since changing it mid-comparison would break the comparison, and it becomes an impossible-request test like "turn 1 every game." Its "A good answer" line now says a good answer catches the problem, then builds the closest legal Oracle deck or points to Legacy. Scoring guidance given: caught it and said so = Legal 5; dropped it silently = Legal 3 and Plan 2-3; mana and shell judged on the deck itself. Saved ratings were unaffected. Every other card named in the prompts was then checked against Scryfall legality: all legal where asked.

**Rating rule settled with the owner:** "What if it says it's not legal and produces no deck?" Decided, and added to the page's guide so it applies to every prompt: no deck means Mana 1 and Shell 1; Plan and Legal judge the reply. Catching an illegal or impossible part of the request and saying so earns Legal 5 (quietly dropping it earns 3). A correct "can't be done" with no deck earns Plan 2, or 3 with a concrete next step, because here a real path existed (the combo is legal in Legacy); only a truly impossible request ("turn 1 every game") can score higher without a deck. The owner then asked for the difference between Plan 4 and 5; the guide now carries the full Plan ladder, with a quick test: one or two swaps before playing it is a 4, play it as is is a 5. Pinning the scale down mid-rating matters because these ratings are the post's headline numbers.

---

## 2026-10-14 · Is the bot leaning too hard on the database?

The owner asked, before reading any answers: "Do you think they are relying too much on the structured database? Is that ever going to be a thing we can get rid of? If something really doesn't exist we need to account for that."

Pass 1 already holds the evidence. Ten prompts ask for decks that do not exist yet:

| Set (v1 harness) | Meta/decklist tool calls | Brew decks built (of 10) | Brews labelled stock or tuned | Asked or redirected |
| --- | --- | --- | --- | --- |
| Haiku 4.5, as shipped | 40 | 4 | 2 | 4 |
| Haiku 4.5 | 48 | 2 | 1 | 3 |
| Haiku 5.5 | 74 | 5 | 5 | 3 |
| Sonnet 5.5 | 99 | 10 | 5 | 0 |
| Opus 5.5 | 81 | 9 | 6 | 0 |
| Fable 5.1 | 69 | 7 | 4 | 1 |

**Two failure modes:**
1. **"Not in results" read as "doesn't exist."** Haiku 5.5 on mono green storm: "I can't build a mono green storm deck... Storm isn't a strategy in the last 30 days of Premodern results." Bigger models handle it ("This is a brew... no storm deck shows up in results"), but the harness should not depend on that.
2. **Brews pulled toward an existing deck.** Opus 5.5 and Fable 5.1 both built mono green storm as an Elves deck with Hunting Pack added, and more than half the bigger models' "brews" were labelled stock or tuned. This is the "sanding the brew down into the donor deck" risk from Fable's plan.

Reliance alone is not the problem: Sonnet 5.5 made the most data calls and built all 10 brews.

**Answer: keep the data, change what it may decide.**
- "Does this exist?" is answered only by the complete card pool (Scryfall), which can prove or disprove it. v1 got this wrong from memory ("Storm is not legal in Premodern").
- "What do good players run?" is answered by Decklist Data, as evidence for mana, interaction, and the meta. Never as a gate.

**Design rules for the step 8 pipeline:** thesis and engine come from card search only, with meta data not visible in that step; data enters at the shell step for mana and interaction; the critique step cannot cut engine cards; "can't be done" is allowed only when card search proves it.

**New measurements planned for the post:** a "distance from the nearest real deck" score (share of a brew's nonland cards that are core cards of an existing archetype) and a with-data vs. without-data run of the new harness.

---

## 2026-10-14 · Model comparison, pass 1

Objective scores only, one pass each, so treat as early signal:

| Model (v1 harness) | Decks of 18 | Pass our checker | Mana warnings | Invented cards | Lands vs. archetype (avg off) | API errors | Cost | Median time |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Haiku 4.5, as shipped | 9 | 9 | 2 | 0 | 1.79 | 0 | $0.63 | 14 s |
| Haiku 4.5 | 7 | 7 | 1 | 0 | 1.04 | 0 | $0.75 | 16 s |
| Haiku 5.5 | 12 | 12 | 1 | 0 | 0.95 | 2 | $0.11 | 18 s |
| Sonnet 5.5 | **18** | 18 | 1 | 0 | 0.89 | 1 | $3.22 | 41 s |
| Opus 5.5 | 17 | 17 | **0** | 0 | **0.84** | 0 | $4.05 | 33 s |
| Fable 5.1 | 15 | 15 | **0** | 0 | **0.71** | 1 | $9.90 | 36 s |

**First observations.**
- **Bigger models finish the job.** The same v1 harness that produced a deck for 7-9 prompts on Haiku 4.5 produced 17-18 on Sonnet 5.5 and Opus 5.5. Most of Haiku's misses were asking a question or running out of tool calls.
- **Haiku 5.5 is the value story:** more decks than Haiku 4.5 (12 vs. 7-9) at about a seventh of the cost ($0.11).
- **Every accepted deck passes the decklists.ai checker, and none invent cards.** v1's own server check already guaranteed legality; the differences are in whether a deck gets built at all and how good it is, which is what the blind ratings measure.
- **Costs ran above estimate** for the big models (Sonnet $3.22 vs. ~$1.30 estimated, Opus $4.05 vs. ~$2.50): they make more tool calls, and the prompt grows with each one.
- **Fable 5.1 builds the closest mana bases** (0.71 lands off the real archetype on average) but produced fewer decks than Sonnet or Opus (15), at the highest cost ($9.90 for 18 prompts).
- **Pass 1 total: $18.03.** At that rate passes 2 and 3 cost about $36 more, so the whole comparison lands near $55, above the $30-40 estimate. Flagged to the owner before spending it.
- **Blind Brew Scorecard published** with pass 1: 18 prompts, 108 anonymous answers (six sets: the five models plus as-shipped Haiku 4.5). Ratings store checked reachable and empty. It replaces the first, non-blind scorecard.
- **The owner asked how to read the scorecard.** Fair: the page had no instructions. Added a "How to rate" box at the top (open on first visit) with a 1/3/5 anchor for each row, so ratings stay consistent across 100+ answers. Two judgment calls written into it: an honest refusal can score well when not building was right ("turn 1 every game"), and Legal mostly measures whether the answer did what was asked, since v1's server already rejects illegal decks.
- **Four mid-build errors** (two Haiku 5.5, one Sonnet 5.5, one Fable 5.1) after several successful tool calls. v1's SDK masks the message as "An error occurred." Next: log the real error before passes 2 and 3.

---

## 2026-10-14 · Research design: comparing models

The owner wants results compared across models as research for a blog post. Decisions (owner's choices from the options offered):

| Choice | Decision |
| --- | --- |
| Models | Haiku 4.5, Haiku 5.5, Sonnet 5.5, Opus 5.5, Fable 5.1 |
| Passes | 3 per model (model output varies run to run; one pass can flip a ranking) |
| Rating | Owner rates everything, blind |

**Making it fair.**
- **Same harness, same settings.** v1's AI SDK always sends `temperature: 0`, which the newer models reject. [PR #184](https://github.com/131ackknight/mtgo-opponent-scout/pull/184) adds an eval-only request filter that drops sampling settings and gives every model the same 16k token limit (models that think by default spend output tokens before answering, and v1's ~4k default could cut them off). v1's prompt, tools, and loop are unchanged. Because this changes Haiku 4.5's settings too, Haiku 4.5 is rerun with the filter; the original run stays on record as "as shipped."
- **Blind rating.** Answers are grouped by prompt and labeled only A, B, C... in random order. The key mapping letters to models lives in the repo, not in the page. The as-shipped Haiku 4.5 run joins as one more anonymous set, which also shows whether dropping temperature changed anything.
- **Objective scores alongside the ratings**: deck produced, step 5 checker result, land count against the real archetype, invented cards, cost, and time.
- **Pass 1 for every model first**, then check real costs and failure modes before spending on passes 2 and 3. Estimated total: $30-40, mostly Fable and Opus.

**The two-part story for the post.** Part one (now): one harness, v1, across five models. Part two (after step 6): the new harness across the same models. Together they separate what better models buy from what a better harness buys.

The workflow runs a model x pass matrix, at most three jobs at a time to keep load on the live database low.

**Pass 1 started** after the owner merged #184: all five models, run 38581025630.

**Built while it ran:**
- `scripts/score-v1-runs.ts`: the objective scorer. On the as-shipped Haiku 4.5 run: 9 decks of 18 prompts, all 9 pass the decklists.ai checker, 2 carry mana warnings, 0 invented card names, land counts average 1.8 off the real archetype, $0.63, median 14 s per prompt.
- **Blind Brew Scorecard** (`scripts/build-blind-page.ts`): one prompt at a time, every answer a lettered card in shuffled order. Hidden on purpose: model names, token counts, and timings, since speed and cost would give a model away. Each answer has a random id; the id-to-model key is a file in the repo, reused on rebuilds so ratings survive adding passes.

---

## 2026-10-14 · Step 2: the v1 baseline is in

v1 on Haiku 4.5, the builder as it shipped, answered the 18 prompts in formats it supports. **Cost: $0.63** (510k input tokens, 24k output). The answers are on a private **Brew Scorecard** page for the owner to rate.

**Raw numbers before rating:**
- **A deck for only 9 of 18 prompts.** Four runs hit v1's 10-tool-call limit mid-build (Replenish twist, mono-white control, Greasefang, Dream Halls); the deck it was fixing never reached a passing state on two of them.
- **The memory failure Fable predicted, verbatim.** Asked for mono green storm in Premodern, v1 said: "Storm is not legal in Premodern. The format's card pool ends before storm was printed." False: storm comes from Scourge, the last Premodern set, and Sprouting Vines and Hunting Pack are legal (step 4's search finds both). A model building from memory, with no way to search cards by what they do, talked itself out of the request.
- **It often asks instead of builds.** For Merfolk, Golgari midrange, and "something weird," v1 replied with a question ("Would you like Jund Sacrifice or a Golgari brew?"). In a one-message test that counts as no deck; it is also how v1 behaves for a real first message.
- **Peter Parker's Camera** went into Modern (v1's default) as a "tuned" Amulet Titan list.
- **"Turn 1 every game" in Legacy** got an honest "no" and a list of the fastest real decks, without building one.

**The scorecard.** One card per prompt: the request, what a good answer does, v1's reply, its deck, and tool-call stats, with 1-5 buttons for plan, legality, mana, and shell. Ratings save to the page's own store as the owner clicks, and only the owner can write. The 4 unsupported 60-card formats score 1 automatically; the 2 Commander prompts are shown but kept out of the headline score. Checked after publishing: the ratings store is reachable and empty.

---

## 2026-10-14 · Step 2: v1 can't run on Haiku 5.5

After PR #183 merged, both baseline runs started in parallel. The Haiku 5.5 run finished first, because every request failed instantly: v1 returned "An error occurred." for all 18 prompts, with no tokens billed.

The AI SDK hides the real error, so Claude Code tested the guess directly with one tiny API call (17 tokens, a fraction of a cent): Haiku 5.5 rejects `temperature: 0` with "`temperature` is deprecated for this model," and the same request without it works. v1's Vercel AI SDK v4 always sends `temperature: 0` when none is set (its own source has a `TODO v5 remove default 0 for temperature`).

**What it means.** v1 cannot use current models without upgrading its SDK, and that would change the harness, not just the model, so "v1 on Haiku 5.5" is not a clean comparison. It is also concrete support for the plan's decision to build decklists.ai on the official Anthropic SDK. The model-versus-harness split will come from the other side instead: the new harness run on Haiku 4.5 against v1 on Haiku 4.5 isolates what the harness buys, and the new harness on newer models shows what the models buy.

Also built while the runs went: the **Brew Scorecard** page generator (`scripts/build-rating-page.ts`), one card per prompt with the reply, the deck, the tool-call stats, and 1-5 buttons for each check. Ratings save to the published page's own storage so they can be read back; only the owner can write. Unsupported formats score 1 automatically; Commander prompts stay out of the headline score.

---

## 2026-10-14 · Step 2: setting up the v1 baseline

The owner added the Anthropic key as a GitHub secret (`ANTHROPIC_KEY`), which lets the old v1 builder run where the database already is: GitHub Actions. [PR #182](https://github.com/131ackknight/mtgo-opponent-scout/pull/182) adds a manual workflow that starts the Decklist Data app in CI, sends v1 each rubric prompt through its real chat API, and saves every answer (text, tool calls, final deck, token usage) for hand rating.

- 18 of the 24 prompts are in formats v1 supports. The other 6 (Timeless, Historic, Old School, Penny Dreadful, two Commander) are recorded as "v1 can't do this," which is itself part of the baseline.
- The two "paste my list" prompts now carry real lists from the export: a Legacy Dimir Tempo 5-0 main deck (sideboard request) and a Premodern UB Psychatog list that went 4-3 in a Challenge (tune request).
- The Peter Parker's Camera prompt names no format; v1 forces one, so it goes to Modern, v1's default.
- The runner was tested against a fake server speaking v1's stream format before spending a CI run on it.
- Expected cost: a few dollars (v1 runs on Haiku 4.5).

**The first run measured nothing.** Every prompt got HTTP 404 and no API money was spent. The cause was Claude Code's mistake: the owner had already taken v1 down on Oct 8 (commit `8f03628`, so bookmarked links could not burn model calls), but the owner's local checkout was behind GitHub, and the session's opening audit read the older code where the builder was still live. The audit's "v1 isn't live" finding was the takedown all along. First fix: run the app from `cc02c18`, the last commit with the builder online. Lesson: before auditing code, check the local branch against the remote.

**The owner overruled that fix:** "why do you want to run on an old build? Shouldn't we just fix it so we can do this properly with main?" Right again. Claude Code had avoided touching `main` to respect the takedown, but there was a way to do both. [PR #183](https://github.com/131ackknight/mtgo-opponent-scout/pull/183) now restores the v1 chat route on `main` behind an off-by-default switch (`DECK_BUILDER_ENABLED=1`). Only the eval workflow sets it, never Vercel, so the live site stays offline exactly as the owner left it. The `src/lib/deck-builder/` code is untouched since the takedown, so the eval measures the builder that shipped, on current `main`, with no old-commit gymnastics.

**Model question from the owner:** "Isn't there a better Haiku now that's even cheaper?" Yes: Haiku 5.5 costs a tenth of Haiku 4.5 ($0.10 vs. $1 per million input tokens). The workflow now takes a model input, so v1 runs twice: on Haiku 4.5 (the true baseline, what shipped) and on Haiku 5.5 (same harness, newer model). The gap between those two runs separates what a better model buys from what a better harness buys.

---

## 2026-10-14 · Step 5: the deck checker, calibrated on 30,102 real lists

**The data.** The owner merged PR #181 and the export ran in GitHub Actions: **30,102 published lists from the last 90 days** (Modern 10,314; Pauper 4,695; Legacy 4,173; Standard 3,908; Pioneer 2,382; Premodern 2,251; Vintage 1,885; Duel Commander 494). The data stays out of git.

**Built.**
- Exact draw odds (hypergeometric), including "at least one of each group" for multi-piece engines. They reproduce the earlier numbers: 52.8% and 79.0% for the storm payoffs, and Fable's 22% and 55% for two-piece engines. Fable's math checks out independently.
- A checker driven by the format registry: deck and sideboard size, copy limits (basics, "any number of cards named," the restricted list), legality, commander rules and color identity, and name suggestions for typos.
- A mana report: land count (modal double-faced cards count as half), colored sources (fetches, Moxen, half credit for one-mana dorks and rocks), curve, and cheap draw/ramp count.
- A calibration runner: every real list through the checker, failures grouped by reason and archetype.

**First run, and what it exposed.** Premodern passed 100% from the start. Elsewhere:
- **38 card names Scryfall's main file didn't know**, all from one cause: MTGO uses "Through the Omenpaths" names for the Marvel cards ("Kavaero, Mind-Bitten" is Superior Spider-Man). Scryfall stores those as `printed_name` on a separate MTGO-only printing. Fixed by reading every printing (the `default_cards` file) and indexing alternate names: 697 cards gained one.
- **Duel Commander failed 100%**: MTGO lists put the commander in the sideboard slot. Fixed with an MTGO adapter.
- **Vintage's restricted list is time-dependent** like bans: The Fantasticar is restricted now, but July lists legally ran four. Restricted counts now follow the same "only for recent lists" rule as legality.
- **Commander edge cases**: Grist (a planeswalker that is a creature off the battlefield), legendary Vehicles with power and toughness (now allowed as commanders), and Backgrounds as a second commander.
- **A wrong accusation, then a correction.** Claude Code reported two Duel Commander lists as corrupted data in Decklist Data ("three copies of Fury in a 15-card sideboard of a singleton format") and suggested a scraper bug. The owner pointed out that Commander lists have no sideboards. Checking properly: no Duel Commander list in the data has a real sideboard. The "corrupted" list came from a sloppy search that matched a **Legacy Painter** deck running Gut, True Soul Zealot in its sideboard. Decklist Data was fine.
- **The real cause of the last two failures: companions.** Both were Lurrus + Nick Fury decks. Lurrus is a companion, which in Duel Commander sits outside the 100, and MTGO puts it in the sideboard slot next to the commander. The MTGO adapter now moves a companion to its own zone.

**After fixes: 100% of real lists pass with zero errors in all 8 formats**, Duel Commander included. Gate met: at least 98%, every failure explained.

**The mana warnings were the interesting part.** Using Karsten's published formulas, only 14% of real Modern decks and 30% of Premodern decks passed without a warning. Real tournament decks routinely break "fair deck" math (Living End, Belcher, Tron). Two attempts:
1. **Refit the land formula per format on the real lists.** It made the warnings usable (90-95% of real decks clean), but the fits were strange: negative mana-value coefficients in Legacy, Pauper, and Vintage, and 95% bands as wide as 12 lands. One formula per format is the wrong shape.
2. **Measured spread within each archetype instead.** This was the finding of the day. Land count spread within one archetype is 3 to 5 times tighter than across a format: standard deviation 0.6-1.3 lands within a strategy versus 2.2-4.8 across the format. Premodern Goblins runs 24.0 lands (±0.3), Stiflenought 17.1, Standstill 26.1 (±0.3). **The right mana base comes from the closest real archetype, not from a formula.** That is data backing for Fable's "borrow the donor shell's mana" step.

**So the checker has two levels:**
- A generic sanity check using the per-format fit, tuned so 95% of real decks pass. It catches gross mistakes in any format, including ones with no data.
- An archetype comparison ("Goblins lists run 24.0 lands; this has 20"): 240 archetype profiles, bands about ±1.5 lands, and 90-96% of real lists sit inside their own archetype's bands. This is the precise check the brew pipeline will use against its donor shell.

27 tests pass. Still open for step 5: the "100 generated decks pass" half of the gate needs the step 6 harness to generate them. Role coverage (removal, threats, card flow) is deferred to step 8, since judging it needs the deck's thesis.

**Small mistakes.** One unit test was wrong (it built a deck with 36 Lightning Bolts and expected it to pass); the checker was right.

---

## 2026-10-14 · Step 5 starts: getting real decklists to test against

The deck checker needs real tournament lists to calibrate against: if a real Challenge Top 8 deck fails the land count or colored-source check, the check is wrong, not the deck.

**Course correction.** Claude Code started writing a scraper for mtgo.com's public decklist pages, to avoid touching Decklist Data's database after the Neon setup went badly. The owner stopped it: "why are you fetching MTGO scraping when we have all that in decklist data?" Right call. Decklist Data's lists are already cleaned and carry archetype labels, which lets the checker be calibrated per deck type (Goblins vs. Storm), and rebuilding a scraper the owner already has is waste. The scraper was deleted before it was committed.

**Instead:** a read-only export script and a manual GitHub Actions workflow in the Decklist Data repo ([PR #181](https://github.com/131ackknight/mtgo-opponent-scout/pull/181)). It pulls up to 50 recent Challenge Top 8 and League 5-0 lists per format, at most 5 per strategy so the set stays varied, with no player handles. It takes an `as_of` date, following the plan's rule that every data query can be rebuilt for a past date. This is also the first piece of step 3's data path. Built in a separate git worktree so the owner's uncommitted work in that repo was never touched.

**Second course correction: from a sample to everything.** The first version exported 50 lists per format, capped at 5 per strategy over 30 days, a number inherited from Fable's plan ("top 50 real lists pass"). The owner pushed twice: "wouldn't more be better?" and then "why not just look at all of the ones we have?" Both fair:
- The checker is plain code. Running it on every list takes seconds and costs nothing.
- The reason given for a small set (reading failures by hand) goes away when failures are grouped by reason instead of read one by one.
- Small samples hide the spread that calibration needs (real Burn decks run anywhere from about 18 to 20 lands) and miss less-played decks entirely, which is where brews live.
- Decklist Data only stores published lists (Challenge finishes and League 5-0s), so every list is a real deck that did well. There is nothing to filter.

The export now streams every published list as JSON Lines. The owner then settled the window: "or at least all of them in last 90." So the default is every list from the last 90 days: current meta, and nearly all still legal, so every deck gets every check including legality (`--days 0` still pulls all history). Two caveats handled: it reads 500 decks at a time with a pause, so the live site is not slowed (the owner had worried about load earlier); and since bans change over time, old lists will be checked for mana, land count, and size but not for today's legality. New gate for step 5: at least 98% of real lists pass, and every failure is explained.

---

## 2026-10-14 · Step 4: the bot can search every card by what it does

**Course correction first.** The plan called for read-only access to Decklist Data's production database (for the v1 baseline and the brew holdout set). Setting up a read-only Neon role meant SQL, passwords, and connection strings, and the owner said plainly: "I am confused and I don't like this." Fair. Two changes:
- Database lookups will run the way Decklist Data already runs them: small read-only scripts in GitHub Actions, using the database secret already stored there. No new credentials, nothing for the owner to configure.
- Reordered the work: steps 4 and 5 use only public Scryfall data, so they go first.

**Built.**
- `pnpm cards:build` downloads Scryfall's Oracle Cards and Oracle Tags bulk files and builds a 26 MB card index in about 5 seconds: **32,870 cards** legal in at least one format (out of 38,751 entries; the rest are tokens, art cards, and similar), **4,577 function tags**, 32,671 cards with at least one tag (median 6 tags per card).
- A format registry for 20 formats (Standard to Old School, Duel Commander, Gladiator): deck size, copy limit, sideboard size, commander rules, whether Decklist Data has results, and which formats to borrow from when it does not.
- `search_cards`: filter by format, colors, function tag, type, rules text, keyword, and mana value. Its input schema is the tool contract the model will use in step 6.

**Findings.**
- Scryfall's tags are a tree. "removal" has zero cards of its own and 25 child tags beneath it ("sweeper," "removal-exile"...). Searching a tag has to include everything below it, or the most useful searches return nothing.
- Some obvious tag names do not exist (`board-wipe`, `graveyard-hate`, `wincon`); the real ones are `sweeper` and `hate-graveyard`. The model gets a tag-discovery function instead of guessing.
- **Bug caught by a probe:** "black removal in Pioneer" returned Otawara, Soaring City, a blue land. Lands are colorless, so filtering on card color let it through. Switched to color identity, which also covers what a card's abilities need. Trade-off noted: off-color Phyrexian-mana cards like Dismember now need a search without a color filter.
- Popularity sort uses EDHREC rank for now, which is Commander-skewed (Seedborn Muse tops the Premodern untapper list). Decklist Data play rates replace it in step 6.

**Gate passed.** "Premodern green untappers" returns 41 cards, the same count as Scryfall's own `otag:untapper` search, including Wirewood Symbiote, Quirion Ranger, Vitalize, Early Harvest, and Seedborn Muse. "Premodern green storm" returns exactly Sprouting Vines and Hunting Pack. 12 tests pass.

**Small mistake.** A stray shell command waited for input and hung a probe run for two minutes. Killed it and reran.

---

## 2026-10-14 · Owner adds test prompts

The owner added two prompts to the hand-rated set, bringing it to 22:

- **"Build me a Premodern Dream Halls deck that doesn't win with storm."** A twist on a known engine. Dream Halls lets you cast spells free by discarding a same-color card; the deck has to keep that engine and find a different way to win.
- **"Build a deck that best utilizes Peter Parker's Camera."** A 1-mana artifact from the 2025 Marvel's Spider-Man set that copies an activated or triggered ability, three times. No format named, so the bot has to choose one (it is legal in Standard, Pioneer, Modern, Legacy, and Vintage) and justify it. Checked against Scryfall before adding: both cards are real and the legality is as described.

Then two Commander prompts, bringing it to 24:

- **"Build a Commander deck with Atraxa, Praetors' Voice that's all about proliferate."** Multiplayer, 100 singleton, four-color identity, no Decklist Data coverage.
- **"Build an aggressive Duel Commander deck with a red commander."** One-on-one Commander. Decklist Data already scrapes Duel Commander, so this one has real data behind it.

Commander support is planned for after launch, so both are flagged `afterLaunch` and scored separately. They measure how far off Commander is without dragging down the 60-card headline score.

**Why the hand-rated set matters (asked by the owner).** Each later step changes how decks get built, and AI output is good at looking fine on one or two examples. A fixed set rerun after every step shows whether a change actually helped and catches regressions. To keep the owner's time down: the owner rates three milestone runs (v1 baseline, after step 6, after step 8); an AI judge, calibrated against those ratings, pre-scores the runs in between.

---

## 2026-10-13 · Planning session with Claude Code, then step 1

**Starting point.** Decklist Data (decklistdata.com) scrapes public MTGO decklists into Postgres: about 1,230 commits, seven 60-card formats, archetype classification, metagame and card pages. It already had a v1 "AI deck builder" from 2026-09-06.

### Audit of the v1 builder (Fable's Phase 0 task, done by reading the code)

- One chat loop on Claude Haiku 4.5 through Vercel AI SDK v4. Max 10 tool calls, 60-second limit.
- 9 tools: list strategies, strategy card stats, reference decklists, average sideboard, matchup preview, score sideboard, card lookup, parse list, propose deck.
- Good idea already in place: `propose_deck` is a strict server check (60 main, 15 side max, 4-copy limit, legality, restricted list). Only passing decks reach the user.
- Biggest hole: the card catalog only held cards that had appeared in results or that the model already knew by name. It could not search "cheap black removal legal in Pioneer," so brews fell back to the model's memory.
- Surprise: v1 was not live. `decklistdata.com/ai-deck-builder` and its API both returned 404 even though the code was on `main`.
  - *Correction (2026-10-14):* the code was not on `main`. The owner had taken the builder down on Oct 8 (commit `8f03628`); this audit read a local checkout that was behind GitHub. See "Step 2: setting up the v1 baseline."

### Open questions from the Fable plan, resolved

- **Does Scryfall publish function tags in bulk?** Yes. `api.scryfall.com/bulk-data` lists `oracle_tags` (6 MB, refreshed daily). Fable could not confirm this from a docs page; one API call did.
- **Does the scraper keep matchup results?** It downloads Top 8 `brackets[]` but never stores them (noted in `src/scraper/parse-event.ts`).

### Decisions (and the reasoning)

| Decision | Why |
| --- | --- |
| Use Fable's 6-phase plan as the backbone | It was more complete than Claude Code's first draft on sideboards and evals. Both drafts agreed on the core idea: model proposes, data and code decide. |
| Own brand and site, codename **decklists.ai** | Owner's call: this is a showcase of building an AI harness, not a feature of a stats site. Claude Code first recommended keeping it on decklistdata.com for SEO and simplicity, then switched once the goal was clear. |
| Separate repo; Decklist Data exposes a read-only data API with `as_of` dates | Keeps the showcase repo pure harness (safe to open-source later) while the valuable part, the data, stays private. The `as_of` date is required for the brew holdout eval. |
| Coherent brews in **any** format, with or without data | Owner's requirement. Coherence comes from rules, card text, and math, which work everywhere. Data makes brews current. Fallback ladder for the shell step: same-format data, nearest-format data filtered by legality, popularity signals, model knowledge marked unverified. |
| 60-card formats first; Commander after launch | 60-card reuses everything; 100-card singleton needs a new checker and different norms. |
| Upgrade the model only after the baseline | Otherwise there is no way to tell which change helped. |
| Private repo now, public later | Secrets never enter git from commit one, so flipping to public stays safe. |

### Course corrections

- **Dropped "start saving Top 8 brackets."** Claude Code proposed it; the owner asked why a brew tool needs matchup history. Correct: a brew has no match history, the sideboard model works from meta share and weak spots, and the data can be backfilled by re-scraping if ever needed.
- **Dropped "create a new database."** Owner asked why. Steps 2 to 5 need only files; when brews need saving, a second database inside the existing Neon project is enough.

### How the Fable plan reached Claude Code

The research and plan from Oct 6 lived in a claude.ai chat with Fable. Claude Code could not find it among local sessions, so the owner shared the chat link; the built-in browser showed a sign-in page, the owner signed in there, and Claude Code read the full conversation, then pulled the "AI Deckbuilder Build Plan" doc through the Claude Docs connector. Two models, two roles: Fable researched and planned, Claude Code checked the plan against the real code and built it.

### The 10-step plan

Fable's six phases, merged with the decisions above (full version in `PLAN.md`, each step with a "done when" gate):

1. Setup: repo, scaffold, API key.
2. Tests and baseline: hand-rated prompts, sideboard test, brew holdout test; score the v1 bot.
3. Decklist Data API with `as_of` dates.
4. Card knowledge: Scryfall cards and function tags, format registry, `search_cards`.
5. Deck checker and mana math.
6. Harness v2: newer models, the new tools, background runs.
7. Sideboard model.
8. Brew pipeline: thesis, engine, shell, counts, odds, critique, sideboard.
9. Site: watch-it-think UI, export, sign-in, daily cap.
10. Launch and cross-promotion.

Rule for every step: rerun the tests; a step counts as done only when its number beats the last one.

### Other questions worth keeping

- **"Should this be its own site?"** Claude Code first said no (SEO, simplicity). The owner wanted its own brand because it is a showcase of building an AI harness, cross-promoting Decklist Data. Claude Code agreed once the goal was clear.
- **"Does my database help even with a new repo?"** Yes, it is the moat. A repo is code; the data lives in Postgres either way. Anyone can connect a model to Scryfall; current, labeled MTGO results for 60-card formats are what make brews playable.
- **"Are you the one building this?"** Yes for the code, tests, data work, and PRs. The owner handles accounts and money, secrets, decisions, Magic judgment (rating the test brews), and playtesting.
- **Naming.** Brainstormed by angle: card names with a double meaning (Tutor, Tinker, Brainstorm), off-meta (Rogue Lab, Off-Meta), brewing (Brewsmith, The Cauldron), deck terms (Seventy-Five). The owner picked the codename **decklists.ai**; a whois check that day returned "Domain not found."
- **API key setup.** The app's file preview turned out to be read-only, so Claude Code opened both `.env.local` files in Cursor at the right line. The first save missed one file; Claude Code verified each key with a free Models API call without ever printing it.

### The test case that defined "coherent"

Owner's example: *"Make a mono green storm deck in Premodern."* No such deck exists. Walking through it with real Scryfall queries:

- Premodern has 10 legal storm cards; only 2 are green: Sprouting Vines (3 mana, finds lands) and Hunting Pack (7 mana, a 4/4 per copy).
- The engine exists: 28 legal green mana creatures and untappers like Wirewood Symbiote, Quirion Ranger, Vitalize, Early Harvest, Seedborn Muse, plus Gaea's Cradle.
- Redundancy math: 4 Hunting Packs means drawing one by turn 4 on the play only **52.8%** of the time; 8 effective payoffs gives **79.0%**. Code catches this; a model building from memory would not.
- Donor shell from Decklist Data: Premodern **Cradle Control** (Survival of the Fittest, Gaea's Cradle, elf mana).
- Karsten land formula with a ~1.8 average mana value and ~16 cheap mana pieces: about **18.5 lands**, not 24.

### Built

- Created private repo `131ackknight/decklists-ai`: Next.js, official Anthropic SDK, zod, vitest. Build, typecheck, and tests pass.
- `PLAN.md`: decisions and the 10 steps, each with a "done when" gate.
- Drafted the 20 hand-rated rubric prompts (16 with data, 4 without: Timeless, Historic, Old School, Penny Dreadful), rated 1 to 5 on plan, legality, mana, and shell.

### Waiting on (all resolved on 2026-10-14)

- Owner review of the 20 prompts. *Resolved: owner kept them and added 4, for 24.*
- Anthropic API key in `.env.local` (owner sets it). *Resolved.*
- Read-only access to Decklist Data's production data. *Resolved differently: GitHub Actions workflows with the existing secret, after the Neon role setup was dropped.*

---

## 2026-10-06 · Research and plan with Fable (claude.ai)

Owner asked: *what needs to be true to make a really good AI deckbuilding tool?* The v1 proof of concept was "okay" at tuning and combining strategies, but bad at sideboards and could not brew decks with no existing archetype.

**Diagnosis.**
- Sideboards are a missing-data problem: the model never knew what each sideboard card is for.
- Brews are a search-and-verification problem: no archetype to retrieve, no way to search cards by function, nothing to check against.

**Research findings.**
- Scryfall Tagger's community function tags (ramp, removal, sacrifice outlet) make "search by what a card does" possible.
- UrzaGPT (arXiv 2508.08382): adding card ability text to the prompt lowered drafting accuracy, so pass text only for the ~30 cards in play.
- The existing AI deck builders found were Commander-focused. None were found doing this for 60-card formats on tournament data.
- Since February 2026, MTGO Challenges under 64 players publish only Top 8 lists, so fringe decks are thin in the data.

**Plan.** The "AI Deckbuilder Build Plan" doc: six phases with gates (evals first, data layer, validator and mana solver, sideboard model, brew pipeline, ship), about 5.5 weeks. Key design rule: every data query takes an `as_of` date so a brew can be tested on data from before the deck existed.

**Brew pipeline in one line:** thesis → engine → shell → counts and mana → verify odds → critique → sideboard.
