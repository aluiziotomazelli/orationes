# AGENTS.md — Orationes

Work instructions for agents in this repository.

## 1. Cache-busting in `index.html`

- **Always** when you modify any file loaded by `index.html` (`data/prayers/*.js`, `app.js`, `style.css`), bump the version parameter `?v=X.Y.Z` on the corresponding `<script>` or `<link>` tag in `index.html`.
- This prevents browsers (especially on mobile) from continuing to serve cached versions after deployment to GitHub Pages.

## 2. Prayer data structure (`.json` and `.js`)

Each prayer in `data/prayers/` has two files that must remain in exact parity:

- **`data/prayers/<id>.json`**: pure JSON with the structured data, used by scripts (`scripts/`), validation, and automated tests.
- **`data/prayers/<id>.js`**: wraps exactly the same object in `window.ORATIONES_DATA.<id> = { ... };`, loaded via `<script>` in `index.html`. This lets the application work offline/locally via `file://` without relying on `fetch()` (avoiding CORS blocks).
- **Mandatory Latin source**: every `<id>` in `data/prayers/` must have a corresponding file in `data/latin/<id>.md`.

## 3. How to run the tests

- **Full suite (JS + Python):**
  ```bash
  npm test
  ```
- **JS tests only (Vitest):**
  ```bash
  npm run test:js
  # or: npx vitest run
  ```
- **Python tests only (no npm/Node):**
  ```bash
  python3 -m unittest discover -s tests -v
  ```
  *(Validates the JSON schema, `.js`/`.json` parity, integration in `index.html`, HTML tag balance, presence of `data/latin/<id>.md`, CSS variables, and links).*
