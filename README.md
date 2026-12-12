# Find Mafew 🐾

An original orange-cat logic puzzle inspired by one-star Star Battle. Built with vanilla HTML, CSS and JavaScript, no dependencies or backend.

## Play
- Open `index.html` in a browser, or enable GitHub Pages in Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
- Expected Pages URL: https://pokpongg.github.io/find_mafew/ (once Pages is enabled and deployed).
- One cat per row, column and colored region. Cats cannot touch, even diagonally.
- Tap/click once to toggle an X, drag across cells to paint or erase marks, and double-tap/double-click a cell to place a cat. A drag is one undoable action. Desktop right-click also toggles marks; keyboard Space marks and Enter places a cat. Automatic blocked squares are optional.
- Original synthesized meow melody starts after the first interaction; music and sound effects have separate toggles.
- Three fish per attempt, undo, hints, sounds, scoring, restart and unlocked level selection. Progress is saved locally in the browser.

## Puzzle engine
48 original boards, eight each from 5×5 to 10×10. Each board has connected color regions and was verified by exhaustive backtracking to have exactly one solution. Larger boards were created using connected region growth and uniqueness-preserving boundary mutations. Grid size increases with level; human-rated difficulty and a deduction-only solution path have not yet been established.

## Assets
The game uses an original inline SVG orange-cat mascot and synthesized audio; no third-party game assets are included.
