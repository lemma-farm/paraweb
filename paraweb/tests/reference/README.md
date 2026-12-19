# Native PolyFEM trajectory reference

The fixtures record native PolyFEM VTU displacements sampled at all three P1 vertices, converted to world positions and reordered to match the browser mesh. Both cases use eight implicit Euler steps of 0.025, a lumped mass matrix, density 1 and a logarithmic neo-Hookean material with explicit plane-strain Lamé coefficients derived from E = 90 and ν = 0.3. Gravity and friction are zero.

- **Clamped triangle.** Two base vertices are fixed. The free apex starts at velocity (0.7, −2.5), producing combined shear and compression.
- **Ground impact.** The whole triangle starts 0.15 units above the ground at vertical velocity −2. A long stationary triangular obstacle presents a single horizontal edge under the sheet. The activation distance is 0.08. The browser's normalized barrier uses stiffness 200. Its dimensional multiplier for the native squared-distance barrier is 200 / 0.08² = 31250. The lower vertices enter the barrier region and rebound.

The JSON contains one frame at t = 0 and one frame after every step. Each frame stores native coordinates and the maximum absolute difference in any coordinate against the compact JavaScript solver at generation time. The comparison test checks every coordinate of each compact backend using absolute tolerance 10⁻⁶ in mesh units. This comparison covers trajectories for the two specified discretizations. The native sparse and browser dense solvers can take different directions and line searches.

From the project root, regenerate using the native CLI at commit `76205bfd1247570abbb9e552347b8b44cc62b0b2` and the project environment.

```bash
./.polyfem-env/bin/python paraweb/tests/reference/generate.py --keep-inputs .tools/playground-check/native
node --test paraweb/tests/reference/polyfem.test.mjs
```

The optional `--keep-inputs` directory receives each mesh, `input.json`, solver log and native VTU frames. Supply `--binary` to select another PolyFEM executable built at the reference revision.

## Upstream WebAssembly against the native CLI

The separate `polyfem-upstream.json` uses identical, adapter-generated JSON/OBJ inputs for the desktop executable and the browser build. It records every native vertex position from VTU and every accepted step length from the native SparseNewton/Armijo log. The test compares these against the upstream WebAssembly module's instrumented solver events.

Two additional cases exercise interactions between the mesh editor and the solver. A faster impact crosses the floor on its unconstrained Newton step and activates the native continuous collision bound. A disconnected mesh has a displaced fixed interior vertex, independent nodal initial fields and a freely falling island at density 3.7. The generator verifies the fixed vertex and the island's analytic implicit Euler gravity trajectory at every frame.

```bash
./.polyfem-env/bin/python paraweb/tests/reference/generate_upstream.py --keep-inputs .tools/playground-check/native-upstream
paraweb/polyfem-wasm/build.sh
node --test paraweb/tests/reference/upstream.test.mjs
```

## Spectral material

`polyfem-spectral.json` records five native steps from a unit triangle initially stretched by factors 1.25 and 0.8, with its origin pinned. The native CLI used the same pinned revision plus `paraweb/polyfem-wasm/spectral-log.patch`. Regenerate with `generate_upstream.py --spectral --binary /path/to/patched/PolyFEM_bin` using the project Python. Both upstream comparison commands include this fixture. The material tests separately check the potential and first Newton direction against closed-form principal-stretch expressions.

## Squared strain and log determinant

`polyfem-squared-strain.json` records five native steps of a sheared, compressed unit triangle with two pinned vertices. Build the pinned desktop CLI with `paraweb/polyfem-wasm/squared-strain.patch`, then run `./.polyfem-env/bin/python paraweb/tests/reference/generate_upstream.py --squared-strain --binary /path/to/PolyFEM_bin` from the repository root. The analytic tests also check energy and Newton direction at identity, where the positive log-determinant term gives nonzero stress.

`polyfem-negative-log.json` uses the standalone negative-log alternative, ‖FᵀF − I‖² − μ log(det F). An initially undeformed unit triangle with two pinned base vertices and no loads expands along its free altitude. Regenerate with `generate_upstream.py --negative-log --binary /path/to/PolyFEM_bin` using the pinned desktop CLI with the balanced squared-strain patch.

## Nodal forces and static equilibrium

`polyfem-loads.json` includes a free triangle under gravity and uniform nodal forces in dynamics, and a supported triangle under tip loading in statics. The static reference contains the supplied first iterate and the native equilibrium from `solution.txt`. Its frame indices denote solve states. Both cases include the accepted native line-search lengths.

Apply `paraweb/polyfem-wasm/static-trace.patch` to the pinned desktop source to initialize static Newton from the supplied displacement. Regenerate with `./.polyfem-env/bin/python paraweb/tests/reference/generate_upstream.py --loads --binary /path/to/PolyFEM_bin`. The analytic expectations for both cases and their replay checks are in `paraweb/tests/nodal-loads.test.mjs`.

## Balanced squared strain

`polyfem-balanced.json` records two desktop runs. A sheared and compressed triangle with its base fixed moves toward its rest shape. A translated triangle rotated by 90° has no pins, loads, or initial velocity and stays stationary without Newton updates. The generator checks both conditions. Use the same pinned revision and material patches as the full browser engine, then run `./.polyfem-env/bin/python paraweb/tests/reference/generate_upstream.py --balanced --binary /path/to/PolyFEM_bin`.
