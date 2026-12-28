# From Studio to Mashhad 0.6

Each existing workspace owns its runtime. Keep it intact to continue using it offline. `node mashhad.mjs doctor ../my-project` reads Studio 0.2–0.5 manifests in place. It never upgrades files. Studio 0.1 requires its original CLI.

To adopt Mashhad, create a sibling workspace, copy your own assets and scene sources, and port one scene at a time. Keep the new runtime, stylesheets and manifest together.

| Studio | Mashhad |
| --- | --- |
| `node studio.mjs` | `node mashhad.mjs` |
| `studio/player/` | `mashhad/player/` |
| `Studio.mount` | `Mashhad.mount` |
| `StudioGuided`, `StudioMotion` | `MashhadGuided`, `MashhadMotion` |
| `presenterLed` | `manual` |
| `.studio-*`, `data-studio-*` | `.mashhad-*`, `data-mashhad-*` |
| `STUDIO_*` test variables | `MASHHAD_*` |

Check custom CSS, selectors and saved pacing settings. Reopen the copy offline and verify keyboard input, reset, checkpoints and layout before distributing it. The [navigation API](player.md#optional-interactive-navigation) is opt-in.
