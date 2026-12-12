# Finding maFew 🐾

An original orange-cat logic puzzle inspired by one-star Star Battle. Built with vanilla HTML, CSS and JavaScript, no dependencies or backend.

## Play
- Open `index.html` in a browser, or enable GitHub Pages in Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
- Expected Pages URL: https://pokpongg.github.io/find_mafew/ (once Pages is enabled and deployed).
- One cat per row, column and colored region. Cats cannot touch, even diagonally.
- Tap/click once to toggle an X, drag across cells to paint or erase marks, and double-tap/double-click a cell to place a cat. A drag is one undoable action. Desktop right-click also toggles marks; keyboard Space marks and Enter places a cat. Automatic blocked squares are optional.
- Original felt-key background theme starts after the first interaction; music and sound effects have separate toggles. Auto-mark is optional and defaults off. All players have three fish.
- Three fish per attempt, undo, hints, sounds, scoring, restart and selection of any of the 500 levels. Progress is saved locally in the browser. Thai/English switching, independent high-contrast and color-vision aids, and a temporary hypothesis sandbox are available.
- Logical hints explain deductions without reading the stored answer, highlighting all eliminations supported by one reason and only the relevant rows, columns or color regions.

## Puzzle engine
500 original boards from 5×5 to 12×12. The first 48 boards are preserved for existing saves. From level 49 onward, smaller, medium and larger boards appear in a fixed shuffled sequence rather than increasing monotonically. Every board was verified by exhaustive bounded backtracking to have exactly one solution and connected color regions; new boards are distinct even under rotations, reflections and color relabeling. Board size is a rough difficulty proxy, not a calibrated human difficulty rating. A deduction-only solution path is not guaranteed for every board.

## Mathematical foundations
- [English technical notes](https://pokpongg.github.io/find_mafew/math-en.html) · [ภาษาไทย](https://pokpongg.github.io/find_mafew/math-th.html)
- Binary feasibility, permutation matrices, conflict graphs, exact cover, Hall-type locked sets, propagation, bounded search, cross diagnosis, and scoring.
- Independent audit: all 500 boards have exactly one solution matching the stored answer, all regions are orthogonally connected, and all boards are distinct under square symmetry and color relabeling. Reproduce using `node verify-puzzles.cjs` (no dependencies).

## Advanced logic engine
- Hall-tight locked sets of every useful size; compatible pair and 3–4-unit configurations; common consequences across propagated hypotheses before deeper contradiction search.
- Incomplete enumeration cannot prove a move. Bilingual hint steps highlight the relevant candidates and targets. All 500 boards, their order and the `mafew-v1` save format are unchanged.

- Full deterministic hint regression: 500/500 boards solved from empty states with automatic blocking, 7,810 hint steps and 12,717 checked targets, no mismatched targets. Reproduce with `node verify-hints.cjs`. This tests one path per board, not all possible player states.

## Assets
The game uses an original inline SVG orange-cat mascot and synthesized audio; no third-party game assets are included.
