# IPC playground

Open the [public playground](https://lemma-farm.github.io/ipc-playground/playground/) and choose **Resting**, **Initial**, or **Velocity**. In Resting, click three corners to add a triangle. Corners near existing vertices snap to them. Use **Remove triangle** to remove a face. In Initial, drag vertices to set their starting positions. In Velocity, click a vertex to pin or release it, or drag an unpinned vertex’s arrow. Solver parameters include the contact toggle, time step, step count, material constants, Newton tolerance and line-search settings.

Drag-edited initial offsets and velocities use E4M3FN, a signed eight-bit float. The initial offset scale adjusts dragged offsets from the rest mesh. The independent velocity multiplier scales all velocities. The coordinate inspector accepts full-precision values. **Copy scene link** encodes the rest mesh, connectivity, pinned nodes, initial data, solver controls, backend and replay selection in a versioned hex URL fragment. Opening the link regenerates the simulation in the browser.

**Run simulation** uses the upstream PolyFEM solver compiled to WebAssembly. Select a step in **Replay** to inspect the Newton direction and the shape reached at each tested step length. The two handles restrict the visible trial interval and playback. The objective and free-gradient infinity-norm plots use evaluations from the solver. The source tab identifies the original C++ routines, portability patches, trace hooks, compact implementations and desktop comparison fixtures.

The browser also offers a JavaScript build from the same upstream C++ objects and two smaller 2D implementations. Each pair has a comparison mode that checks the complete trace and reports the first differing field. The mesh editor supports 24 nodes, 40 triangles and 120 physical time steps.

The published engines live under `paraweb/public/polyfem-engine/`. To rebuild the upstream WebAssembly and JavaScript engines from the pinned sources, run the following from the repository root.

```bash
./paraweb/polyfem-wasm/build.sh
python3 paraweb/polyfem-wasm/build-js.py
node --test paraweb/tests/*.test.mjs paraweb/tests/reference/*.test.mjs
node paraweb/tests/reference/compare-upstream.mjs
```

The compact WebAssembly build uses Zig 0.13.0 and can be rebuilt with `paraweb/playground/native/build.sh`.  The upstream method and corresponding desktop solvers are documented by the [IPC Toolkit](https://ipctk.xyz/) and [PolyFEM](https://polyfem.github.io/).

## Run locally

The checked-in solver builds let you start the playground with Node 22 and npm.

```bash
npm --prefix paraweb ci
npm --prefix paraweb run build
npm --prefix paraweb run preview
```

Open the preview URL. The public website serves the same static build from the `gh-pages` branch. Scene data and solver traces stay in the browser.
