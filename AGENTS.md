# IPC playground

The browser editor, workers, compact engines, and shared-link codec are in `paraweb/playground/`. The upstream C++ build recipes, trace hooks, and portability patches are in `paraweb/polyfem-wasm/`.

Run `npm --prefix paraweb ci`, `npm --prefix paraweb test`, and `node paraweb/tests/reference/compare-upstream.mjs` after changing solver behavior. The native reference fixture inputs and regeneration instructions are in `paraweb/tests/reference/`. Update the C/C++ source guide in `paraweb/polyfem-wasm/README.md` when changing upstream revisions or numerical behavior.

To share an experiment, edit the scene, run a backend, select the desired time step, Newton iteration, trial and range, and use **Copy scene link**. To add a reproducible solver regression, register a scene in `paraweb/tests/playground-backend-fixtures.mjs` or add a native CLI fixture under `paraweb/tests/reference/`.

## Playground versions

Archive a playground version only when the user explicitly requests it. Keep the active editor, scene codec and solvers on the current format. When these change, update the documented example links and tests in the same change. The requested v1 snapshot is the Git tag `v1` and the published directory `/paraweb/v1/`. When deploying to Pages or Harvest with rsync, pass `--exclude=/v1/` so ordinary updates preserve that directory.
