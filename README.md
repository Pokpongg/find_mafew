# Find Mafew 🐾

An original orange-cat logic puzzle inspired by one-star Star Battle. Built with vanilla HTML, CSS and JavaScript, no dependencies or backend.

## Play
- Open `index.html` in a browser, or enable GitHub Pages in Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
- Expected Pages URL: https://pokpongg.github.io/find_mafew/ (once Pages is enabled and deployed).
- One cat per row, column and colored region. Cats cannot touch, even diagonally.
- Tap/click once to toggle an X, drag across cells to paint or erase marks, and double-tap/double-click a cell to place a cat. A drag is one undoable action. Desktop right-click also toggles marks; keyboard Space marks and Enter places a cat. Automatic blocked squares are optional.
- Original felt-key background theme starts after the first interaction; music and sound effects have separate toggles. Auto-mark is optional and defaults off. All players have three fish.
- Three fish per attempt, undo, hints, sounds, scoring, restart and unlocked level selection. Progress is saved locally in the browser.

## Puzzle engine
500 original boards from 5×5 to 12×12. The first 48 boards are preserved for existing saves. From level 49 onward, smaller, medium and larger boards appear in a fixed shuffled sequence rather than increasing monotonically. Every board was verified by exhaustive bounded backtracking to have exactly one solution and connected color regions; new boards are distinct even under rotations, reflections and color relabeling. Board size is a rough difficulty proxy, not a calibrated human difficulty rating. A deduction-only solution path is not guaranteed for every board.

## Assets
The game uses an original inline SVG orange-cat mascot and synthesized audio; no third-party game assets are included.
