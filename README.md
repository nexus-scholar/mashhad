<div align="center">
<img src="site/mark.svg" width="88" alt="">

# Mashhad · مَشْهَد

**Build interactive scenes that travel with their own player.**

<p dir="rtl">أنشئ مشاهد تفاعلية ورسومًا متحركة تعمل في المتصفح دون اتصال بالإنترنت.</p>

من تطوير [معاذ بخوش](https://mouadh.info/ar/) · Created by Mouadh Bekhouche · [Portfolio](https://mouadh.info/) · [السيرة الذاتية · CV](https://mouadh.info/cv/)

[الموقع بالعربية](https://mashhad.mouadh.info/) · [Website in English](https://mashhad.mouadh.info/?lang=en) · [Live demo](https://mashhad.mouadh.info/demo/) · [Guides](docs/README.md) · [العربية](docs/ar.md)

[![Workspace tests](https://github.com/nexus-scholar/mashhad/actions/workflows/test.yml/badge.svg)](https://github.com/nexus-scholar/mashhad/actions/workflows/test.yml)

</div>

Use HTML, CSS and JavaScript to build a product walkthrough, animate a diagram or let someone explore data by dragging a point. Mashhad provides playback, keyboard controls, step navigation and optional checkpoints. Your scene decides what each action means.

The CLI uses Node.js built-ins and has no runtime dependencies. Once created, a project can move to another machine without a link back to Mashhad.

## Guides

**[Start with the visual guide](docs/README.md)** or jump to a specific task:

1. [Build your first scene](docs/first-scene.md) — create a workspace and run an eight-second SVG animation offline.
2. [Understand the player](docs/player.md) — choose a mode, connect controls and keep gestures accessible.
3. [Design a guided experience](docs/checkpoints.md) — follow a participant through three checkpoints with the guided player.
4. [Understand the runtime](docs/runtime.md) — trace state, seeking, pacing and the implementation plan.

## Create a project

Use Node.js 24. Git is optional unless you pass `--git`.

```sh
git clone https://github.com/nexus-scholar/mashhad.git
cd mashhad
node mashhad.mjs create orbit --parent ..
node mashhad.mjs doctor ../orbit
```

Open `../orbit/mashhad/examples/animation.html` directly in your browser. Edit the scene and refresh. To share it offline, copy the entire `orbit/` folder. The viewer only needs a browser.

**Coming from Studio?** See the [0.6 migration guide](docs/migration.md). Existing workspaces keep their bundled players.

## Browser player

Mashhad includes a local CSS and JavaScript player with optional guided checkpoints. The scene owns the drawing and direct input. The player adds controls over the artwork.

Open a featured learning experience directly in a browser:

- [Taylor Lab](https://mashhad.mouadh.info/taylor-lab-en/) · [Arabic](https://mashhad.mouadh.info/taylor-lab/): a responsive, portable example of direct interaction. Change the Taylor order, expansion point and error probe. The published article version is embedded in [Beyond the video lecture](https://mouadh.info/blog/beyond-the-video-lecture/).
- [Oscillations Lab](https://mashhad.mouadh.info/oscillations/?lang=en) · [Arabic](https://mashhad.mouadh.info/oscillations/): a mass–spring–damper simulation with animation playback, time seeking, fullscreen, parameter controls and optional guided checkpoints. It uses an ideal linear viscous-damping model, not measured experimental data.

- [RC Circuit Lab](https://mashhad.mouadh.info/rc-circuit/?lang=en) · [Arabic](https://mashhad.mouadh.info/rc-circuit/): a switched ideal RC circuit with native playback, parameter experiments, synchronized current direction, stored charge, capacitor voltage and energy, and optional guided checkpoints. The charge-to-discharge transition uses a continuous capacitor voltage and reverses conventional current.
- [Monty Hall Lab](https://mashhad.mouadh.info/monty-hall/?lang=en) · [Arabic](https://mashhad.mouadh.info/monty-hall/): stateful learner decisions act as native interaction checkpoints, followed by the host reveal, outcome, a response checkpoint and a reproducibly seeded, paired Monte Carlo comparison of staying versus switching. The exact probabilities depend on the stated host rule.
- [Algeria 1962](https://mashhad.mouadh.info/history-1962/?lang=en) · [Arabic](https://mashhad.mouadh.info/history-1962/): use linked historical records, arrange evidence cards through native interaction checkpoints and distinguish political milestones.
- [French narrative lab](https://mashhad.mouadh.info/french-story/?lang=en) · [Arabic](https://mashhad.mouadh.info/french-story/): construct a sentence in an illustrated scene, with feedback and a transfer checkpoint on the imparfait and passé composé.
- [3D Rain Shadow Lab](https://mashhad.mouadh.info/rain-shadow/?lang=en) · [Arabic](https://mashhad.mouadh.info/rain-shadow/): actual Three.js terrain, animated air streams, reversible wind and view presets, native guided checkpoints with a qualitative 2D fallback. Three.js is pinned as a dev dependency and bundled locally (MIT). Run `npm run build:rain-shadow` after changing its scene source; the generated bundle and license are checked by `build:check`.

The labs are also usable from the repository's examples directory without a network connection. They are richer authored examples, not additional default workspace template files.

Try the smaller API-oriented starters:

- [Canvas animation](https://mashhad.mouadh.info/animation/): seek through a 12-second sequence or switch between system, smooth and reduced motion.
- [Interactive grid](https://mashhad.mouadh.info/interactive/): drag the point or move it with the arrow keys. The Arabic layout uses reset and fullscreen controls without a timeline.
- [Guided triangle](https://mashhad.mouadh.info/guided/): pause, answer and move the apex through three checkpoints, switching between self-paced and manual.
- [Navigation](https://mashhad.mouadh.info/demo/): let the scene control previous/next actions and the progress counter.
- [Manual sequence](https://mashhad.mouadh.info/step-sequence/): explore an Arabic sequence with nested steps and custom controls using the standalone [stepSequence helper](examples/step-sequence.js).

The full examples stay in this repository. Each new 0.6 workspace includes a [player quickstart](template/mashhad/player/README.md) and three small offline starters in `mashhad/examples/`. Open `interactive.html` for direct manipulation, `animation.html` for timed playback or `guided.html` for checkpoints. `doctor` validates 0.2 through 0.6 workspaces; older 0.1 projects need their original CLI.

## CLI reference

`create <name>` requires an existing parent directory outside the Mashhad checkout. The default parent is the current directory. An existing destination, including an empty folder, is left untouched.

| Option | Default | Purpose |
| --- | --- | --- |
| `--parent <path>` | Current directory | Location for the new folder |
| `--title <text>` | Folder name | Heading in the project brief |
| `--subject <text>` | Undecided | Topic |
| `--audience <text>` | Undecided | Intended audience |
| `--language <text>` | Undecided | Display language |
| `--git` | Off | Initialize `main` without making a commit |

`doctor [path]` checks the required files, directories and template version. It exits with a nonzero status if a check fails and leaves the project unchanged. Git omits empty directories, so recreate `assets/` and `content/` after cloning an empty project.

## Development

Mashhad's source is strict TypeScript. Node 24 runs the sources and tests directly; npm is only needed for the pinned development tools.

```sh
npm ci         # install the development dependencies once
npm run check  # typecheck, verify generated files, run the tests
```

| Command | What it does |
| --- | --- |
| `npm run build` | Regenerate the checked-in portable scripts and `mashhad.mjs` |
| `npm run build:check` | Fail if any generated file is stale |
| `npm run typecheck` | Check `src/`, `scripts/` and `tests/` with `tsc` |
| `npm test` | Run `node --test "tests/*.test.mts"` |
| `npm run test:browser` | Run the player, guided and scene verifier browser suites |
| `npm run check:scene -- path/to/scene.html` | [Check a local scene](docs/check-scene.md) at three viewport sizes |
| `npm run test:portability` | Run the workspace portability suite |
| `npm run build:site` | Assemble the bilingual site and offline scenes in `build/site/` |
| `npm run test:site` | Verify both languages, local links and the example scenes in Chrome |
| `npm run check` | `typecheck` + `build:check` + `test` |

`src/` is the source of truth for the CLI, player and bundled demos. Edit TypeScript, then run `npm run build`. CI checks for stale outputs. `examples/step-sequence.js` is a hand-authored, standalone helper.

```text
src/cli/        CLI: arguments, create, doctor, manifest, template substitution
src/player/     Browser player: mount, clock, controls, keyboard, lifecycle
src/guided/     Guided engine, progress snapshots, validation and prompt panel
src/examples/   Demo scenes and the typed player API they use
scripts/        build.mts: esbuild targets and the --check mode
tests/          Node .mts tests, browser checks and portability checks
template/       Files copied into a new workspace
examples/       Demo pages, bundled scripts and the standalone step helper
site/           Arabic and English GitHub Pages website
```

The browser files stay classic scripts so a workspace can load them with plain `<script>` tags. `guided.js` and `motion.js` also keep a CommonJS export for the Node tests, which is why `package.json` has no `"type": "module"`: `.js` stays CommonJS while `.mts` tests and the `.mjs` CLI are ESM by extension.

The suite covers the CLI, templates, player, guided checkpoints, Markdown links and portability. Portability tests generate disposable workspaces in the system temporary directory. Browser checks need Chrome and Playwright:

```sh
npm run test:browser
MASHHAD_REQUIRE_BROWSER=1 npm run test:portability
```

Set `MASHHAD_PLAYWRIGHT` to an absolute Playwright module path if it is installed elsewhere. Set `MASHHAD_REQUIRE_BROWSER=1` to fail instead of skipping when the portability suite cannot launch a browser.

CI runs three tiers: documentation-only pull requests validate Markdown links and run the workspace generator tests (template Markdown ships to creators); code pull requests install from the lockfile, then run the type check, the bundle check and the Node suite on Linux plus the Chrome checks; pushes to `main` and manual runs also include Windows. Run the documentation tier locally with `node --test tests/docs.test.mts tests/create.test.mts`. Screenshots go into a fresh directory under `build/`.

The generator copies an explicit list of files from [`template/`](template/). When changing that list, update `src/cli/manifest.ts`, regenerate `mashhad.mjs` with `npm run build`, and update the independent expected list in the tests together.

Only contributors need `npm ci`. The bundled `mashhad.mjs` and the generated workspaces have no runtime dependencies, so creating and opening a project stays offline.

See [Design principles](PHILOSOPHY.md) for the thinking behind Mashhad.
