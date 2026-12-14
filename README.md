# Archon Tetris

![Archon Tetris](img/intro.jpg)

**A browser-based Tetris game with cascade gravity, POW blasts, Big Pieces, a Piece Picker, Friends, and deep customization.**

Built with zero build steps using vanilla JavaScript, HTML, CSS, and jQuery, Archon Tetris expands classic falling-block gameplay with original chain-reaction mechanics, seeded runs, customizable goals, 397 block textures, and full theme/control editors.

---

## Original Mechanics

- **Block Independence & Cascade Gravity** — Clearing a line separates every piece touching that line into independent `1×1` blocks, causing unsupported blocks and pieces above to drop into gaps and trigger chain clears and combos. You can also disable Independence in Options to split pieces into connected clusters instead.
- **POW Power-Ups** — Earned by clearing lines (default: every 50 lines). Activating a POW charges your active piece; when placed, it shatters *all* placed pieces on the board into loose independent blocks that immediately cascade downward.
- **Piece Picker** — Clearing enough lines in a single move or cascade (default: 5+ lines) opens a picker wheel to choose the next batch of pieces to place (default: 4 pieces; configurable to Normal, Big, or Normal & Big including `1×1` independent blocks).
- **Big Pieces** — After a configurable number of pieces are placed (default: 50), an oversized 8-block variant of one of the 7 tetrominoes spawns into the playfield.
- **Friends** — Every configurable number of lines cleared (default: 25), one of 102 Friends appears for the next several pieces (default: 10), applying a random buff or debuff: multiplying or dividing fall speed (`×2`–`×5` / `÷2`–`÷5`), multiplying or dividing score (`×2`–`×5` / `÷2`–`÷5`), or awarding a Free POW.
- **Hold** — Swap the active piece into the Hold slot once per piece drop while keeping your position.
- **Seeded Runs & Goals** — Play with custom or auto-generated RNG seeds for repeatable piece, big piece, and friend sequences, and optionally set a **Score**, **Level**, or **Minutes** goal.

---

## Customization

All settings are persisted locally in `localStorage` and configurable in-game through the **Menu**:

- **Options** — Tune board dimensions (rows/columns), block size (shrunk automatically when the board would not fit the window, unless Fit To Window is disabled), preview count, ghost piece visibility, square/rounded/circle block shapes, **397 built-in block textures** (or custom URL), **7 animated backgrounds** (or custom URL), music/SFX, descent speed curve, lock delays (standard and hard drop), and every original mechanic's toggle and threshold.
- **Theme Editor** — Customize colors for every piece type (including independent blocks), block gradients, ghost/grid/background transparency, grid line contrast, and page background.
- **Controls** — Rebind every gameplay and Piece Picker key from the Controls window.

---

## Default Controls

| Action | Default Key |
| :--- | :--- |
| Move Left / Right | `ArrowLeft` / `ArrowRight` |
| Move Down | `ArrowDown` |
| Soft Drop (toggle) | `Shift` |
| Hard Drop | `Spacebar` |
| Rotate Right / Left | `ArrowUp` / `Control` |
| Activate POW | `Enter` |
| Hold Piece | `Backspace` |
| Piece Picker Previous / Next | `ArrowLeft` / `ArrowRight` |
| Piece Picker Select | `Enter` |
| Piece Picker (mouse) | Click the arrows / the piece |
| Pause / Resume | `F1` |
| Menu | `Escape` |

---

## Running Locally

Archon Tetris is a static web app with no build step. Open `index.html` directly in a browser, or serve the repository with any static HTTP server:

```bash
git clone https://github.com/merkoba/archon-tetris.git
cd archon-tetris
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

---

## Development & Linting

ESLint check and autofix scripts live in `utils/`:

### With Nix Flakes

```bash
nix develop --command ./utils/check.sh
nix develop --command ./utils/fix.sh
```

### With Node.js / npm

```bash
npm install
./utils/check.sh
./utils/fix.sh
```

---

## License

Archon Tetris is **dual-licensed**:

### 1. Open Source — GNU AGPLv3

Archon Tetris is free and open-source software licensed under the **GNU Affero General Public License v3.0** ([LICENSE](LICENSE)).

You are free to use, study, modify, and self-host it. If you distribute a modified version or run a modified instance over a network for others to interact with, you **must** release your full modified source code under the AGPL-3.0 license.

### 2. Commercial License

If you wish to host a modified proprietary instance, integrate Archon Tetris into a closed-source product, or deploy it commercially without the source-disclosure obligations of AGPL-3.0, a **commercial license** is available.

For commercial licensing inquiries, contact **Merkoba** at [merkoba.com](https://merkoba.com) or via [GitHub](https://github.com/Merkoba/Archon-Tetris).
