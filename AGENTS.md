# IPC playground

The browser editor, workers, compact engines, and shared-link codec are in `paraweb/playground/`. The upstream C++ build recipes, trace hooks, and portability patches are in `paraweb/polyfem-wasm/`. Preserve old shared link versions when changing formats.

Run `npm --prefix paraweb ci`, `npm --prefix paraweb test`, and `node paraweb/tests/reference/compare-upstream.mjs` after changing solver behavior. The native reference fixture inputs and regeneration instructions are in `paraweb/tests/reference/`. Update the C/C++ source guide in `paraweb/polyfem-wasm/README.md` when changing upstream revisions or numerical behavior.

To share an experiment, edit the scene, run a backend, select the desired time step, Newton iteration, trial and range, and use **Copy scene link**. To add a reproducible solver regression, register a scene in `paraweb/tests/playground-backend-fixtures.mjs` or add a native CLI fixture under `paraweb/tests/reference/`.
