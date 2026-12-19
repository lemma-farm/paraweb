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

- `SquaredStrainNegLog2D` uses ‖FᵀF − I‖²_F − μ log(det F). Both squared-strain models use a unit coefficient on the squared Frobenius norm and μ = E / [2(1 + ν)]. The negative log gives a barrier against collapse. The stress at F = I is −μI, so an unloaded body can expand.
- `BalancedSquaredStrain2D` uses ‖FᵀF − I‖²_F + (μ/2)[tr(FᵀF) − 2 − 2 log(det F)] on det F > 0. Its first Piola stress is 4F(FᵀF − I) + μ(F − F⁻ᵀ), which is zero at every rotation. In terms of the eigenvalues s of FᵀF, the added energy sums (μ/2)(s − 1 − log s). Each summand is nonnegative for μ > 0, vanishes at s = 1, and grows without bound as s approaches zero.

Equivalently, if x₁ and x₂ are the eigenvalues of FᵀF, both models sum (xᵢ − 1)² + (μ/2)φ(xᵢ) over i. The standalone model uses φ(x) = −log x. The stress-free model uses φ(x) = x − 1 − log x.

Older links may use `SquaredStrainLog2D` with +μ log(det F). Its stress at F = I is μI and its energy tends to −∞ as det F approaches zero along F = diag(s, 1). Older links may also specify `SpectralLog2D`, which uses λ/8 · tr([log(FᵀF)]²) in the neo-Hookean formula. The editor identifies that material when restoring a saved scene.

For a desktop build, apply `spectral-log.patch`, `squared-strain.patch`, then [the balanced squared-strain patch](balanced-squared-strain.patch) to the pinned PolyFEM revision.

`self-contact.patch` adds an optional `contact.self_contact` input, enabled by default. When false, the IPC collision mesh accepts pairs with one obstacle vertex and one deformable vertex. This filters contact candidates for both barrier assembly and continuous collision detection. The editor includes the stationary ground obstacle only when ground contact is selected. An unpatched desktop solver can run mesh-only scenes by omitting the ground obstacle. Ground-only scenes require this patch.

Statics uses PolyFEM’s nonlinear static elasticity formulation. The input omits the time block and the velocity field. `static-trace.patch` initializes Newton from the supplied displacement field and reports the static solve through the same replay callbacks as a transient step. The static result represents one minimization at time zero.

Both formulations read constant world-space nodal forces using PolyFEM’s standard `boundary_conditions.nodal_neumann_boundary` text file. Each row gives the input vertex index and force components. PolyFEM assembles their work as −Σ fᵢ · (xᵢ − Xᵢ), where Xᵢ is the rest position. The editor omits loads on pinned vertices. Gravity uses the density-weighted body load.

## C/C++ sources and reference scenes

The full engines run upstream [PolyFEM elasticity](https://github.com/polyfem/polyfem/blob/76205bfd1247570abbb9e552347b8b44cc62b0b2/src/polyfem/assembler/NeoHookeanElasticity.cpp), [implicit Euler](https://github.com/polyfem/polyfem/blob/76205bfd1247570abbb9e552347b8b44cc62b0b2/src/polyfem/time_integrator/ImplicitEuler.cpp), and [PolySolve line search](https://github.com/polyfem/polysolve/blob/2c110641867c01de40418b56f2586f590c17c862/src/polysolve/nonlinear/line_search/LineSearch.cpp). Inspect the browser adaptations in the [PolyFEM patch](polyfem.patch), [PolySolve patch](polysolve.patch), [trace adapter](trace.cpp), and [single-worker scheduler](serial/serial.hpp).

The compact engines use the [IPC Toolkit barrier templates](../playground/upstream/barrier-functions.inc). The playground implements P1 assembly, contact pair enumeration, continuous collision checks, the dense shifted Cholesky solve, time stepping and trace collection. [Compact C solver](../playground/native/solver.c) · [Armijo wrapper](../playground/upstream/backtracking.cpp) · [Compact JavaScript solver](../playground/solver.js) · [Third-party notices](../public/polyfem-engine/THIRD-PARTY-NOTICES.txt).

The [desktop reference fixtures](../tests/reference) record positions and accepted Newton step lengths. Open a scene to inspect its Newton and line-search history in the browser.

- [clamped triangle](https://lemma-farm.github.io/paraweb/#ipc3=01258ccd0a84300c84f759721e4b52b6ecbaaf527a90a59e3c48fd43c49b0feea810c27c93c91caf4d8afc62546842b47bab0bb09420e37331f88b7a12816aa6f250f741e55da0f1a761f82240512330c5c9550d33b44d37646696fb5d4aeebb6615961ade18cb94d37e02)
- [ground impact](https://lemma-farm.github.io/paraweb/#ipc3=01354b390a803010f42d5b8f920d06d4af841422e92c24782062e7c39d448481b99fea922483f706a65117e0f517a671d02c0364fd260a9bdd4ec73d6acba4902dc46a62a5e8e018f470bc10b1ee591de525292ef3780a9f8a166bda62b85f)
- [ccd ground impact](https://lemma-farm.github.io/paraweb/#ipc3=01358b4d0a85301083df59661d4b471c787a95d28548772ea4f8838837f0d0c68a309064f2e5fa1d92a50bc1c33bb588a09ff1cea08f8d90f94514f5935626f2a81a7e8ad445580d6fe5bc718c3f8c450be39497aa96c85610c9691afb5d48291acc7949f1bc01)
- [interior pin and detached island](https://lemma-farm.github.io/paraweb/#ipc3=01458fdb6ac3400c44e9afecb3b2ecd59bedaf183f84e242210fc1751b42c8bfe748ce05ec595d4633d2fa71758bfb1cc7206192313e308261435f859f28592f1b26aa719ac4ad3a9b244bb1b9646f9541daa6603933bcb04fb029b81f5e0c7da0e30376127d28b2b324696215d5d59ab27a97a28b685cab54493e46eb26dcf23b697406eef07d8fd3ffc389e57dc6078e41c606fa5e799b4b532803cacf18dd57d85e21a25f88468805df265d2a87f2cdbb2eacf17d38feceb0ce66ed96f9743c5c9cdec8c0bafccdd3ed0e)
- [squared strain − log determinant · expansion from rest](https://lemma-farm.github.io/paraweb/#ipc4=01258d510a02310c443d4bbea7d214aaac5729fd281a17a1ac6bda4544bc850736bb424832f360e6bb7b93d229250f9f9178db1e9c33a8ff7d4658d56c6a05a0b37d8c8880b03fd8f518100dd9881bc08c6ba94dc011d41e4b51b9b8d6b5dc2637c9e8ea7d24f0115d17b1b4e7964b2a732d2f0356f1f901)
- [balanced squared strain · unloaded shear relaxation](https://lemma-farm.github.io/paraweb/#ipc4=01254dd10a83300cdcb7e4f994a6d039f72ba50f99eb4028e26a658cb1fff1334d15c25dee2ee4b6cb8f32ddbd3730019e0f34e01040e5f419b6aa59550d40a36e16a6b54ee1d639b506b5180e16b6bd2a1bf4707aad139b1ecc78495a22d8811e92641ae2b359deabe4ca25cb3811b843c96bd4779fa38b729c937c35d0daff0e)
- [static loaded shear](https://lemma-farm.github.io/paraweb/#ipc4=01254c5b0ac23010f42cf99e84ddb4a1d6ab947c144941e847895511f1961ec8c916f631333b3bbfd3c75577992681644c6a53a039c3ed87ae888d2d648251e0b5a3960491050da9350d9b1994e84614e125684c90701edaf9696207df935ccd2b41f84c8dba7049a0bf2748ecb169ca2abe4dc532aff7021db0d74761c6cb325c2ddb3abf1d7394bf76fbfe01)
- [dynamic loaded translation](https://lemma-farm.github.io/paraweb/#ipc4=01454edb0ac2300cf55bf21c47d2ad0cfd95d28721ddd31ea44e45c47ff49376920e06edb9e41c42fea72f55baa6242c99933a0a6bce4c6b9b2b0773339c19e922b071688cf4e5a9742102466b1c3a1c1acddbde142bf5087b0179638088f8179b295e391b2acfd3f228ac631358f2f62554cb7d993ee4f70cbcd667c9bf0d)
