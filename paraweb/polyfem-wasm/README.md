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

For a desktop build, apply the [squared-strain material patch](balanced-squared-strain.patch) to the pinned PolyFEM revision.

`self-contact.patch` adds an optional `contact.self_contact` input, enabled by default. When false, the IPC collision mesh accepts pairs with one obstacle vertex and one deformable vertex. This filters contact candidates for both barrier assembly and continuous collision detection. The editor includes the stationary ground obstacle only when ground contact is selected. An unpatched desktop solver can run mesh-only scenes by omitting the ground obstacle. Ground-only scenes require this patch.

Statics uses PolyFEM’s nonlinear static elasticity formulation. The input omits the time block and the velocity field. `static-trace.patch` initializes Newton from the supplied displacement field and reports the static solve through the same replay callbacks as a transient step. The static result represents one minimization at time zero.

Both formulations read constant world-space nodal forces using PolyFEM’s standard `boundary_conditions.nodal_neumann_boundary` text file. Each row gives the input vertex index and force components. PolyFEM assembles their work as −Σ fᵢ · (xᵢ − Xᵢ), where Xᵢ is the rest position. The editor omits loads on pinned vertices. Gravity uses the density-weighted body load.

## Optional 1D minimization

ParaWeb adds an opt-in refinement to PolySolve’s Armijo search. The default follows the upstream search. With refinement enabled, normal backtracking first finds an acceptable step α. The solver tries α/2. If a larger trial was rejected, it also probes toward that trial, including when the larger step inverted an element or gave a nonfinite energy. For example, an invalid step of 1/32 followed by an acceptable 1/64 gives an upper midpoint of 3/128. The original Armijo step stays eligible throughout. The backtracking limit applies to the initial search. Refinement adds objective evaluations only after that search succeeds. [Refinement implementation](armijo-refinement.patch) · [Finite-energy backtracking and collision bounds](armijo-preflight-bracket.patch).

From the lowest-energy passing sample, the solver compares its immediate sampled neighbors and uses the lower-energy neighbor to set the interval width δ. It checks one δ past the winner on the opposite side. If that point passes Armijo and strictly lowers the energy, it advances by the same δ and repeats. It reuses samples and stops at an uphill or invalid trial or the search boundary. The full Newton step and the upstream collision-safe step bound limit the search. To probe above the first finite step, the full engine rebuilds the collision candidates for the longer swept path and computes its collision-safe step bound. If that bound lies before the proposed midpoint, the solver clips the upper probe to it. Each probe uses the same validity and sufficient-decrease tests as the line search. Replay records the energy and length of each evaluation and marks the one step used for the Newton update.

Both full browser backends use this C++ implementation. The compact C and JavaScript solvers implement the same sampling rule with their own feasibility checks.

The loaded-triangle replay shows the first update accepting α = 0.375 after testing the next point at 0.5. [Open the example](https://lemma-farm.github.io/paraweb/v1/#scene=v1.01358e5b0a83301444bb96fb3d95243ea06e45fc883642216a1a9522a56bed563a3eca854c4e384ceef7f296464a09a35f3bd75fdbb10f363a814429ab4a41d5a8f47e2ae8ba86ccc7bb86d9a82319103342206c16a4e54d6f0e4c52e086cefac941b3283139740a69acb743ebeed7e9b9f043e61ced631036fded1c735c98c59e6c7dedfd125df076a5c94991710e4f9da9cf4cb9cae707).

## Experimental affine updates

[Build the research solver](../gallery/affine/README.md) after the standard browser build. The separate [relink script](affine/build.py) compiles temporary copies of the pinned PolySolve Newton, Solver, LineSearch and Backtracking translation units with [the relative update rules](affine/affine.hpp) and [timing hooks](affine/hooks.hpp). The [nonlinear chart](affine/chart.hpp) adds the gradient-dependent Hessian term, a compatible exponential or polynomial endpoint at each trial and fresh chord checks before the upstream Armijo criterion. It reuses the upstream FE, material, contact and linear solver objects from the build above. The linear methods retain the ordinary line search path. The experimental module and executable stay in the local tools directory. Published v1 scenes keep the regular engine and encoding. The gallery reads precomputed comparisons.

## C/C++ sources and reference scenes

The full engines run upstream [PolyFEM elasticity](https://github.com/polyfem/polyfem/blob/76205bfd1247570abbb9e552347b8b44cc62b0b2/src/polyfem/assembler/NeoHookeanElasticity.cpp), [implicit Euler](https://github.com/polyfem/polyfem/blob/76205bfd1247570abbb9e552347b8b44cc62b0b2/src/polyfem/time_integrator/ImplicitEuler.cpp), and [PolySolve line search](https://github.com/polyfem/polysolve/blob/2c110641867c01de40418b56f2586f590c17c862/src/polysolve/nonlinear/line_search/LineSearch.cpp). Inspect the browser adaptations in the [PolyFEM patch](polyfem.patch), [PolySolve patch](polysolve.patch), [trace adapter](trace.cpp), and [single-worker scheduler](serial/serial.hpp).

The compact engines use the [IPC Toolkit barrier templates](../playground/upstream/barrier-functions.inc). The playground implements P1 assembly, contact pair enumeration, continuous collision checks, the dense shifted Cholesky solve, time stepping and trace collection. [Compact C solver](../playground/native/solver.c) · [Armijo wrapper](../playground/upstream/backtracking.cpp) · [Compact JavaScript solver](../playground/solver.js) · [Third-party notices](../public/polyfem-engine/THIRD-PARTY-NOTICES.txt).

The [desktop reference fixtures](../tests/reference) record positions and accepted Newton step lengths. Open a scene to inspect its Newton and line-search history in the browser. The browser examples use unit density. For native fixtures with a different density, the example scales Young’s modulus and nodal forces by the same factor as density.

- [clamped triangle](https://lemma-farm.github.io/paraweb/v1/#scene=v1.01258c410e83301003fb963d9b683722a2f42b510ea84a4f1c504a8b10e20d7c19132e6b8fd7f2f1d8a4c82b46852644ab575d80a50499ef8fc15f349108747f3a0f751d1aef02833703c3131d82522c373d7a7c86f19b61ed6d585bea82943c8dc32adc35b498cb8f25ab9af613)
- [ground impact](https://lemma-farm.github.io/paraweb/v1/#scene=v1.01358b390a803014443dcbaf47c90483cb55420a917416125c10b1f6da7e23566fd6bb382549efbd81a9e8023c7f612a07be3240966f42d8d76dea748fd26a926133b41ab5225a347046c158769aeef92029ced370889e881a4b5a23c8cc703d)
- [ccd ground impact](https://lemma-farm.github.io/paraweb/v1/#scene=v1.01358b4b0a80300c443d4bd66349c4e2e72aa50b91ee5c48f1838867f0caa62daede4cdee4ad6e8a343ac76023d6c3c91fd858488a1eb49589a049edd0a67bd4ad5e329a0c55735186ad3ea34707cb0a09f5a0f6cc96625897e9221d085a6c710f10c9f4cf07)
- [interior pin and detached island](https://lemma-farm.github.io/paraweb/v1/#scene=v1.014d50414ec3400c145fd9f3d45a7b77932c5f8972a85090907aa8420121c443f82d63a7944a893db6c7334e7e1ebed2961ee739232f98f51a9531ef511af81259cc4a4463579705e9e2bb86821a7b16b961c0b82b44cd1d66b2cf64b3915e9869289913c9b4834aae3844615e44c775bde7acde51fd10c7ada1c14435a646b7f25f8c9c0cfc0ee9139ddeaf4e3c5e0a7dc889506843fae4bcdd65f450072aff61eadee07883147da2a8fa09b02ac5eaddc31f812e9372a1654cd0f5d0d1f17c3cbdaed0ba034a7cc45d695bcfa7e367f21fc0c5cbf64692465ebe7f01)
- [squared strain − log determinant · expansion from rest](https://lemma-farm.github.io/paraweb/v1/#scene=v1.01358c5d0ac23010843dcb3e4f241b8d5aaf12f210742d42a835491111efe2514d5acac2323f1ff3db7c28d1d9390dede178fe1aec3da82c39c3343756d70ad0a52a868581d91e7084d538814575e8700b310b7807cacf2924b9aa5c52b80f6a905ec5474fe0fd0a599434491d7ccdd394648ce15d8976bc50fefb07)
- [balanced squared strain · unloaded shear relaxation](https://lemma-farm.github.io/paraweb/v1/#scene=v1.01358d610ac2300c853d4b7ebf8da65ab77995d11f7156189431bb0e11f1561ed07443022f792f1fc9f7f0a64497be37301e3d6f6ac0de83f29e336c71b3bab2008d3a5998da3a95b6711a0d1a311c2c6c7d460367d08243d5a1c35de212c047d055a24c43b855cb6395547a4e324e043efd29879cd6a0179fdb3b4a618ef252a214ef94fffc00)
- [static loaded shear](https://lemma-farm.github.io/paraweb/v1/#scene=v1.015d4e5b0ac23010c40378897c4fc36ed2975ea5f4a3480a423f4aad8a88777736c58fba9030333b3bbbc7c3db2deedc7502e9d169fe05daf770eba62b82b1914c100545e9e3be68d1dad7bb6af1af3408105fd963dc9ce394e84a145088d760cdb6b1f6238b91cb482ed92b5e2a6e8a8c511e424e7f49d0d8552d3415d44f1887e996a0e50f5458977b62cc33c7b825cdd3f0727634c7ad07d5cdf3f902)
- [dynamic loaded translation](https://lemma-farm.github.io/paraweb/v1/#scene=v1.018d8e310ec2300c45c5553c1b64270d05ae1265a8503a7540a18010e2eefcb861e9540ff6b7f3bee3b0fb50a14b8cc29238aa65614d89695ee6caae76233a4007bf0a8cf4b80a7836826e2388039eed001790fa607ffc755dd334c86b23a5421e8f2a284674103d7be1136bde637ee67198ee99b55b04ec2fb353c9b769781356286c73790052abe9fb03)
