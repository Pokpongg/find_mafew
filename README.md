# Finding maFew 🐾

An original orange-cat logic puzzle inspired by one-star Star Battle. Built with vanilla HTML, CSS and JavaScript, no dependencies or backend.

## Play
- Open `index.html` in a browser, or enable GitHub Pages in Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
- Expected Pages URL: https://pokpongg.github.io/finding_mafew/ (once Pages is enabled and deployed).
- One cat per row, column and colored region. Cats cannot touch, even diagonally.
- Tap/click once to toggle an X, drag across cells to paint or erase marks, and double-tap/double-click a cell to place a cat. A drag is one undoable action. Desktop right-click also toggles marks; keyboard Space marks and Enter places a cat. Automatic blocked squares are optional.
- Original felt-key background theme starts after the first interaction; music and sound effects have separate toggles. Auto-mark is optional and defaults off. All players have three fish.
- Three fish per attempt, undo, hints, sounds, scoring, restart and selection of 600 campaign levels. Progress is saved locally in the browser. Export Save / Import Save transfer a versioned JSON backup between devices, including MAIE and preferences; imports replace local progress only after validation and confirmation, with no automatic sync. Temporary Sandbox, Undo and open hint pages are not transferred. Thai/English switching, independent high-contrast and color-vision aids, and a temporary hypothesis sandbox are available.
- Logical hints explain deductions without reading the stored answer, with contextual region focus, progressive disclosure, high-contrast double frames and a player-only Triple Intersection technique. Each attempt starts at 100 per cat plus 150 for three fish. A new hint immediately deducts 25, and a lost fish deducts 50; the live score is floored at zero. Paging, cached hints and diagnostics are free. A win updates the level best, including zero-point completions. Restart resets the attempt but retains the best. Scores never accumulate across levels; old bests are retained without recalculation. The bilingual mathematical handbook groups techniques by stars with interactive replays of actual verified game-board states.

## Campaign 3 — six difficulty campaigns
- 600 new verified boards: exactly 100 in each of Relaxing (1★), Easy (2★), Normal (3★), Hard (4★), Expert (5★), Nightmare (6★). None is equivalent to a legacy board under rotations, reflections or region relabeling.
- Choose difficulty before play or switch using the board's level button; real board state and best score are preserved per board. Completed boards can be replayed. Reset All Game clears all campaign/Legacy progress, bests, generated Endless boards and adaptive statistics, then starts at Relaxing 1 without shuffling; preferences stay. Reset Difficulty affects only its 100 boards. Reset Endless in the intelligence panel clears only Endless boards, scores and model state.
- Surprise Me selects an unfinished campaign board without replacement per cycle (all boards after completion) and hides its difficulty. Endless Mode resumes the most recent unfinished board or generates a new one if none is pending. Endless uses the MAIE adaptive policy to request board size and tier; a Web Worker mutates connected region layouts, independently checks exactly one solution and rates it using the frozen canonical solver (separate from player-only hint extensions). It rejects known layouts and any answer already in the loaded pool; generation is bounded and can be retried.
- Campaign 3 data are stored in `campaign-v3.json` and embedded in `index.html`. Save key `mafew-v3` migrates the old save; legacy 500 boards are retained as hidden generator seeds and for old-save compatibility. New campaign layouts are fixed, while Endless boards are browser-local.
- All six campaigns use a fixed, seeded learning order: introduce smaller boards first, progress through larger sizes, mix reserved smaller boards back into later waves, and vary workload within each size band. Stable puzzle IDs preserve existing progress and bests; displayed level numbers may change. Reset does not reshuffle. Each of the 600 boards has a different sequence of cat columns across rows. The unique-600-v1 migration clears attempts and scores only on the 269 replaced IDs.
- Ratings remain the maximum technique on a deterministic hint path, not proven minimum difficulty or calibrated human difficulty. Higher tiers have larger boards more often.

## Endless — maFew Adaptive Intelligence Engine (MAIE)
- Only finished or failed Endless attempts update a local 21×21 joint Bayesian skill posterior (logic and board scale). MIRT-style logistic likelihood, grid state-space transition, and a high-quality-win threshold of 85% of maximum score.
- EWMA performance/load proxies, an eight-attempt wave, Shannon entropy, expected information gain, novelty and load costs determine a multi-objective utility. A 20% Thompson-style exploration branch and entropy-adaptive softmax choose a requested size/star pair.
- After consecutive losses the target success chance increases, Thompson exploration is disabled, and the eligible pool is restricted toward lower stars and/or smaller sizes when possible. Generation fallback still prevents a guarantee about the actual next board.
- The worker attempts an exact size/tier match, then returns its closest verified candidate. On timeout, worker failure or an empty result, the page retries in short cancellable steps with smaller verified puzzles and a final singleton-region construction. It reports failure only after both searches are exhausted. No relaxation of uniqueness, novelty or the canonical rating solver. Actual board metadata, not requested metadata, are used for learning.
- The game menu includes a local skill dashboard, marginal 90% credible intervals, posterior heatmap, difficulty history and last requested type probabilities. The bilingual handbook documents the actual formulas, input/output architecture, 13 numerical stage examples, a full worked comparison, a notation glossary and a production-model simulation.
- Dashboard display only: latent logic skill θ ∈ [−3,3] maps to 1–6★ via 1+5(θ+3)/6 (one decimal); board-handling skill maps to 0–100 via 100(θ+3)/6. Apply the same monotone transformations to the 90% credible interval endpoints. Recommended Board Size is the non-exploratory policy expectation ∑nᵢPr(i), displayed as a decimal side length × itself, not a latent skill conversion. These are not calibrated solvable tiers; the underlying posterior and saved values are unchanged.
- Coefficients and rating features are design heuristics, not calibrated psychometric measurements; no backend or external AI API. The model and history are browser-local. Campaign and Surprise Me are unchanged.

## Campaign 2 — legacy progressive logic
- All 500 boards replaced with distinct, connected, uniquely solvable region layouts generated by mutating and screening earlier puzzles; zero canonical overlaps with the previous campaign.
- Cat counts rise from 5 to 12 by bands. Within each band, difficulty generally rises, with local zigzags and easier breather levels.
- Technique and board ratings use a 1–6-star scale. A board's rating is the maximum technique rating on a deterministic hint path; weighted workload helps order boards. This is not calibrated human difficulty or minimum necessary difficulty.
- Ratings in this campaign: 1★ 74, 2★ 313, 3★ 61, 4★ 47, 5★ 1, 6★ 4. Extended strip matching is rated six stars for seven unresolved lines with at least two candidates each and 30 total candidates. This is a complexity heuristic; nested contradiction and extended forcing nets were not used on the tested path. Level 500 is a newly verified harder board.
- New save key `mafew-v2-campaign-r2` migrates campaign-2 progress except the changed final board; the original `mafew-v1` remains untouched and only its display/audio preferences migrate.

## Mathematical foundations
- [English technical notes](https://pokpongg.github.io/finding_mafew/math-en.html) · [ภาษาไทย](https://pokpongg.github.io/finding_mafew/math-th.html)
- Includes Hall-type subsets, compatible configurations, mixed-unit exact cover, strip matching, forcing nets, nested contradiction, bounded search and per-technique star ratings. Both language documents include actual illustrated board states and deductions from the legacy and new campaigns.
- Independent audit: 1,100 supplied boards, including all 600 new boards, with unique solutions, connected regions and distinct layouts. Run `node verify-puzzles.cjs`.
- Hint regression: 1,100/1,100 solved, 21,926 deductions, 37,479 target checks, zero mismatches. Run `node verify-hints.cjs`. Tests one path per board, not every possible player state.
- Run `node verify-modes.cjs` for migration, Surprise cycles and six Endless generation requests.
- Run `node verify-play.cjs` for all campaign transitions, replay saves, hint costs, Undo, Sandbox, Endless outcomes and resets with a simulated DOM. Run `node verify-hints.cjs --player` and `node verify-hints.cjs --player --manual` for focused hints with automatic marking on and off.

## Assets
The game uses an original inline SVG orange-cat mascot and synthesized audio; no third-party game assets are included.
