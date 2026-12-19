# Upstream PolyFEM browser engines

From the repository root, build the original PolyFEM CLI with the official Emscripten 3.1.74 SDK. The build downloads sources into `.tools/` and reuses the CPM dependency cache. It requires Git, Python 3, CMake 3.25 or newer, Ninja, and the Unix `patch` utility.

```bash
paraweb/polyfem-wasm/build.sh
python3 paraweb/polyfem-wasm/build-js.py
node --test paraweb/tests/reference/upstream.test.mjs
```

The first command compiles PolyFEM at `76205bfd1247570abbb9e552347b8b44cc62b0b2`, PolySolve at `2c110641867c01de40418b56f2586f590c17c862`, and IPC Toolkit at `dff05854`. The second command relinks the same object files with Emscripten's JavaScript output mode. The distributables go to `paraweb/public/polyfem-engine/`. Set `BUILD_JOBS` to change the number of compilation jobs.

The worker makes a fresh module, places the PolyFEM inputs into its in-memory filesystem and calls the upstream CLI. PolyFEM assembles the material, lumped mass, and contact forms and advances its implicit integrator. PolySolve computes its search directions and restricted free-DOF solves. IPC Toolkit runs continuous collision detection. Eigen supplies the sparse direct solver. Serial loop adapters run parallel library operations on the worker's single thread.

`polyfem.patch` and `polysolve.patch` add inspection events and adapt platform-specific operations. WebAssembly has fixed rounding and no underflow flag. The CCD step bound uses a fused multiply-add to detect when rounding to nearest exceeds the exact product and rounds down in that case, and libigl uses its SVD fallback for polar decomposition. The trace reports full nodal displacements, directions, actual finite/CCD/Armijo trial steps, energy, free-gradient infinity norm and descent slope. The viewer restores input node order using PolyFEM's FE mapping. Individual failed steps retain their diagnostic events.

The cross-build omits Python, MPI, OpenMP, optimization, MISO and external vendor sparse solvers. Solver sources and their patches stay under `.tools/polyfem-web/` so rebuilding the browser engines leaves the desktop installation available for numerical cross-checks.

The optional 2D `SpectralLog2D` material is registered by `spectral-log.patch`. It keeps the neo-Hookean μ term and replaces λ/8 times the squared trace of log C with λ/8 times the trace of (log C)², for C = FᵀF. PolyFEM’s GenericElastic assembler automatically differentiates this density. The default `NeoHookean` takes the original upstream path. To use the spectral option on desktop, apply `spectral-log.patch` to the same pinned upstream revision before building the CLI.
