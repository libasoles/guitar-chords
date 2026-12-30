# Agent workflow

When an agent finishes a coding task in this repo:

1. Commit the changes.
2. Merge the worktree's branch into `main` locally (run `git merge` from the main checkout; do not just open a PR and stop — merge it).
3. Bump the version following semantic versioning before pushing (patch for fixes, minor for new features, major for breaking changes): `version` in `src/extensions/chords/manifest.json` and the matching assertion in `test/extension-build.unit.js`, in the same commit, then tag `vX.Y.Z` and push the tag.
4. Push `main`.
5. Delete the worktree used for the task (`ExitWorktree` with `action: "remove"`, or `git worktree remove`) and delete the now-merged branch.

Read this file before starting any task, and do not report the task as finished until steps 1–5 are done. Reporting "committed on branch X" is not completion.

Sessions that entered a worktree cannot run git against the main checkout (the harness refuses `cd` to it). So after committing: call `ExitWorktree` with `action: "keep"` to return to the main checkout, run the merge, push and cleanup from there, then remove the worktree and branch.

This repo does not require draft PRs for routine agent work — merge directly to `main` once the change is verified (tests/build pass, or manual verification done). Only stop to ask the user first if the change is risky, destructive, or ambiguous in scope.

## Lab

Everything for the lab (its editor, server, tests, scores and notes) lives under `lab/`, including `lab/folklore-editor/`. `lab/` is local and git-ignored: never version it and never put lab code in `scripts/`, `src/` or elsewhere in the tracked tree. A worktree does not contain `lab/`, so edit it in the main checkout; there is nothing to commit, merge or push for it. Shared tooling the lab needs (e.g. `scripts/lib/chrome-path.js`) stays in the repo and the lab reaches it by relative path.

## Browser tooling (offline)

Playwright and Lighthouse are dev dependencies, so `npm ci` is the only install step. Don't download browsers or install tools from the web.

- Chromium is resolved by `scripts/lib/chrome-path.js`: `$CHROME_PATH`, then Playwright's own browser, then any preinstalled `chromium-*` under `$PLAYWRIGHT_BROWSERS_PATH` or `/opt/pw-browsers` (cloud sandboxes ship one). The e2e tests and screenshot scripts already use it.
- `npm run lighthouse [-- /path] [--desktop] [--runs 3] [--skip-build]` builds the site, serves it locally and audits it (mobile by default). Reports go to `dist/lighthouse/`. Sandbox scores are noisy, so compare before/after on the same machine with `--runs 3` rather than trusting absolute thresholds.

## Tests

- Avoid running the full test suite (`npm test`) or the e2e suite (`npm run test:e2e`) locally; e2e tests take ~10 minutes. Run unit tests (`npm run test:unit`) or target the specific test file (`node --test test/<file>.unit.js`). Only run e2e tests when adding a new e2e test or when diagnosing a suspected breakage, and then run only that specific test file (e.g. `node test/<file>.e2e.js`), never the full suite. Articles are split into one suite per article (`test/articles-<name>.e2e.js`); run only the one you touched, or `node scripts/run-e2e.js articles` for all of them in parallel.
- Keep manual review screenshots in a separate, untracked script or invocation. Commit screenshots in tests only when an assertion consumes them or CI explicitly collects them.
- Resolve test fixtures from the repository. For temporary artifacts, use `os.tmpdir()` with `fs.mkdtemp()` and create output directories before writing; never assume a developer's absolute path exists on the Linux CI runner.
- Before committing test changes, inspect their file reads and writes for machine-specific paths and leftover review artifacts. Local test success alone does not verify filesystem portability; check the pushed CI result before reporting CI as passing.

## New pages

Every new page registers its slug in Spanish and English in `scripts/lib/slugs.js` (see `docs/adr/0003-slugs-por-idioma-y-redireccion-de-urls-viejas.md`). New pages get no redirect.

Each score of a collection also has its own page under the collection's URL (`/partituras/<collection>/<piece>`, slug from the piece title in each language). `scripts/lib/score-collection.js` registers them with `registerPiecePage` in `slugs.js`, and the build writes them and lists them in the sitemap: a new score needs no slug entry. Old `#<score id>` links to a collection redirect to the piece page from the collection's head.

## Modals

Full-screen modals (`modal-full` in `scripts/lib/modal.js`) always show the home logo top left; pass `locale` and `strings` to `modal()` and it renders it. Do not add per-page logo code.

## Icons

Every icon must be a [Lucide](https://lucide.dev) icon whenever one exists (inline its SVG paths). Only draw a custom icon when Lucide has no equivalent.

## Editor marks

The user marks some scores with editor marks (their own picks) and will ask for more in later sessions. Four exist: **favorite** ("favorita del editor", filled black Lucide `star`), **insightful** (Lucide `square-star`), **effort** (Lucide `square-activity`) and **bookmark** (Lucide `bookmark`). Each shows as an icon with no visible text left of the title in its card and, in the full-score modal, on the score title line flush with the staff left edge (`.modal-pages > .editor-marks`). To mark one, add its number to the collection list in `scripts/lib/editor-marks.js`; if that collection card builder does not yet call `editorMarks(...)` in the `prelude-card-title` h2 and in its modal `.modal-pages` (only Sagreras and Carcassi's progressive pieces do), add it. Each icon shows a black Radix-style tooltip on hover/focus (`.tooltip` + `data-tooltip` in `11-articles.css`; reuse it for any other tooltip). Mark every new one the same way; do not invent another style. The Carcassi waltzes are only on the waltzes page (`carcassi-valses`, with the book's piece numbers); the progressive pieces page lists the other pieces. Adding scores to editor marks is a trivial data edit in `scripts/lib/editor-marks.js`: do not run local builds or tests when only updating these lists.

## Voces y conducción

- Cambios de digitación o posición: calcula la altura sonante de cada cuerda y traste propuestos según la afinación de la pieza y comprueba que coincida con la nota original, incluida la octava. Tras regenerar, verifica que la tablatura entregue esas mismas alturas en sus ataques originales.
- Fundamentación, fuentes, reglas y límites: `docs/voice-leading.md`.
- No inferir una única voz porque dos notas coincidan en inicio y duración. Conservar la continuidad de las líneas y las voces explícitas, incluidos cruces de registro.
- Formar un acorde de notación es una decisión explícita; no equivale a analizar las voces contrapuntísticas del acorde.
- Recalcular voces no debe fusionarlas para hacerlas caber ni cambiar los inicios o las duraciones. Verificar homorritmia, cruces, independencia del bajo y persistencia.

## Editor compartido con Partitura

- La implementación del editor de `/partitura` viene de la dependencia de build `partitura`, fijada a un commit de GitHub. Los fixes del motor se hacen en libasoles/partitura y luego se actualizan `package.json` y `package-lock.json` aquí.
- `src/site/score-editor.js` solo adapta los controles de la barra lateral. El HTML, CSS y traducciones son locales; conservar esa presentación y los defaults de clave de guitarra y guardado inmediato.
- No reintroducir copias de modelo, digitación, persistencia o importación/exportación. Los pequeños adaptadores CommonJS de `src/site/score-{model,fingering,io}.js` delegan a la dependencia para builds y tests.
- El build empaqueta y publica todos los módulos, chunks y vendors localmente. No agregar dependencias de GitHub/CDN en el navegador para el editor.

- `update-partitura.yml` detecta revisiones nuevas una vez por día (09:07 UTC; también se dispara a mano con `gh workflow run update-partitura.yml`). Tras un pull que cambie `package-lock.json`, correr `npm install` para actualizar `node_modules`. La CI completa se dispara explícitamente y `merge-partitura-update` solo integra el PR del bot, con cambios limitados a los manifests y sobre el mismo commit que pasó todos los controles. Conservar estas condiciones al modificar la automatización.
