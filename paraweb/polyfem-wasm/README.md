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

The default `NeoHookean` uses upstream PolyFEM. With deformation gradient F and det F > 0 its energy is μ/2 · (tr(FᵀF) − 2) − μ log(det F) + λ/2 · (log(det F))². The optional 2D materials register in PolyFEM’s GenericElastic assembler. It differentiates their energy densities to compute stress and the Newton Hessian.

- `SpectralLog2D` replaces the last term with λ/8 · tr([log(FᵀF)]²). The matrix square is inside the trace.
- `SquaredStrainLog2D` uses ‖FᵀF − I‖²_F + μ log(det F). The squared Frobenius norm sums the squares of all four entries. Its coefficient is one. Only μ (shear modulus) enters the energy, with μ = E / [2(1 + ν)]. At F = I the stress is μI. For positive μ the energy decreases without bound along F = diag(s, 1) as s approaches zero from above.

Apply `spectral-log.patch` and `squared-strain.patch` to the same pinned upstream revision to build these materials into the desktop CLI.

`self-contact.patch` adds an optional `contact.self_contact` input, enabled by default. When false, the IPC collision mesh accepts pairs with one obstacle vertex and one deformable vertex. This filters contact candidates for both barrier assembly and continuous collision detection. The editor includes the stationary ground obstacle only when ground contact is selected. An unpatched desktop solver can run mesh-only scenes by omitting the ground obstacle. Ground-only scenes require this patch.

Statics uses PolyFEM’s nonlinear static elasticity formulation. The input omits the time block and the velocity field. `static-trace.patch` initializes Newton from the supplied displacement field and reports the static solve through the same replay callbacks as a transient step. The static result represents one minimization at time zero.

Both formulations read constant world-space nodal forces using PolyFEM’s standard `boundary_conditions.nodal_neumann_boundary` text file. Each row gives the input vertex index and force components. PolyFEM assembles their work as −Σ fᵢ · (xᵢ − Xᵢ), where Xᵢ is the rest position. The editor omits loads on pinned vertices. Gravity uses the density-weighted body load.
