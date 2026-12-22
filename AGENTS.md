# IPC playground

The browser editor, workers, compact engines, and shared-link codec are in `paraweb/playground/`. The upstream C++ build recipes, trace hooks, and portability patches are in `paraweb/polyfem-wasm/`.

Run `npm --prefix paraweb ci`, `npm --prefix paraweb test`, and `node paraweb/tests/reference/compare-upstream.mjs` after changing solver behavior. The native reference fixture inputs and regeneration instructions are in `paraweb/tests/reference/`. Update the C/C++ source guide in `paraweb/polyfem-wasm/README.md` when changing upstream revisions or numerical behavior.

To share an experiment, edit the scene, run a backend, select the desired time step, Newton iteration, trial and range, and use **Copy scene link**. To add a reproducible solver regression, register a scene in `paraweb/tests/playground-backend-fixtures.mjs` or add a native CLI fixture under `paraweb/tests/reference/`.

## Playground versions

**Does this change how scenes are saved or read?**

- **No.** Stay on the current major version (now `v1`). Publish the update in its existing directory, `/paraweb/v1/`. UI, visualization and solver changes can ship there when they preserve the stored format and the meaning of its fields.
- **Yes.** Advance to the next major version (`v1` → `v2`). This includes changing the encoding, stored fields, or defaults used to reconstruct omitted fields. Leave the last build of the previous version at its own URL with its solver assets.

Set the active version in `paraweb/playground/release.js` and keep previously published majors in `publishedVersions`. The unversioned playground entry opens the active version; a versioned scene fragment selects its published major. Copy scene links from the version directory and include the major in the fragment (for example `/paraweb/v1/#scene=v1.…`). Update the documented examples and test both a copied link and the homepage redirect. When deploying, sync the active version directory and the landing pages; protect earlier major directories from overwrite or deletion.

The 1D minimization toggle is an approved v1 exception. Omitted values use the original Armijo search.
