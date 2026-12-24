# ParaWeb IPC playground

The [dynamics gallery](https://lemma-farm.github.io/paraweb/gallery/) compares neo-Hookean elasticity with trace-corrected squared strain. Explore paired replays, time refinement and 10–20% perturbations. The [experiment guide](paraweb/gallery/README.md) includes the derivations, datasets and reproduction commands.

Open the [public playground](https://lemma-farm.github.io/paraweb/) and choose **Resting**, **Initial**, **Velocity**, or **Force**. In Resting, click three corners to add a triangle. Corners near existing vertices snap to them. Use **Remove element** to preview a vertex or triangle on hover and remove it with a click. Drag empty space to pan in any canvas view. In Initial, drag vertices to set their starting positions. Click a vertex or choose it from the list, then use **Pinned** to fix or release it. In Velocity, drag an unpinned vertex’s arrow to set its velocity. Select **Physics & Solver** beside **Force** to open the full-width settings menu for material, gravity and collision. Editing and replay controls sit in the upper-right corner of the board on wide screens. The grid below the controls is interactive. On phones the controls sit below the canvas. Pinned vertices appear as rust-colored squares with a white cross. Either collision switch reveals the barrier parameters. New scenes start with zero gravity and ground contact off. Enabling ground contact adds the floor at y = 0. Density is fixed at 1. At the top of **Solver**, select **Dynamics** to set the number of steps and step size, or **Statics** for equilibrium. The backend, Newton controls and line-search settings are below.

In **Force**, drag a vertex or its arrow to set a constant load, or enter its X and Y components. The global force multiplier scales every nodal force in statics and dynamics. Changing the multiplier keeps the drawn lengths fixed. Zooming scales the arrows with the mesh. A maximum-length arrow spans one mesh unit, and the inspector shows the scaled force. V1 links with no force multiplier use 1×. **Solver → Dynamics** applies that force throughout the time integration. **Solver → Statics** starts at the initial positions and minimizes the total potential energy in a single solve. Pins hold selected vertices at their initial positions. Static replay shows the Newton and line-search history. A shared scene records the forces and simulation mode.

Initial positions use the same mesh coordinates as resting positions. Shared links retain compact E4M3FN offsets when they represent the position exactly. The velocity multiplier scales all velocities sent to the solver. Velocity arrows use a logarithmic drawing scale. A full-length arrow spans about half the shorter drawing dimension in any direction and represents 448 mesh units/s at 1×. Panning moves force and velocity arrows with their vertices. Drawn velocities store an E4M3FN speed and a one-byte heading. The inspector accepts full-precision components and shows the scaled values. Resizing or zooming only changes the drawing. A shared scene supplies the same velocities to PolyFEM on every screen. **Copy scene link** encodes the rest mesh, connectivity, pinned nodes, initial data, solver controls, backend and replay selection in a compressed hex URL fragment. Opening the link regenerates the simulation in the browser.

In the menu bar, choose **Solve equilibrium** for statics or **Run simulation** for dynamics. The default engine is upstream PolyFEM compiled to WebAssembly. The same button opens **Replay** once the current inputs have a result. **Copy scene link** sits beside it. **Show Newton steps** traces each vertex through the accepted updates. Set the first and last visible updates with the two handles, then drag **Highlighted Newton step** to move the mesh. Step 0 is the starting mesh. **Show Newton and Line Steps** marks every evaluated trial on its search line and identifies the step the solver took. A separate trial range filters the markers and trial playback. In replay, **Track CoM** follows the highlighted mesh’s center of mass using the original triangle areas as weights. You can pan and zoom while tracking. The scene link saves the camera, tracking toggle, ranges and highlighted pose. The objective and free-gradient infinity-norm plots use evaluations from the solver. The C/C++ source guide on GitHub identifies the original C++ routines, portability patches, trace hooks, compact implementations and desktop comparison fixtures.

In **Physics → Elastic energy**, the default is PolyFEM’s neo-Hookean material. **Squared strain − log determinant** uses W(F) = ‖FᵀF − I‖²_F − μ log(det F) for det F > 0. It resists collapse and favors expansion at rest. **Squared strain + trace − log determinant** adds (μ/2)[tr(FᵀF) − 2], giving a zero-energy, stress-free minimum at every rotation. Both squared-strain models use one editable coefficient, μ (shear modulus). For neo-Hookean elasticity the panel shows E (Young’s modulus), ν (Poisson’s ratio), and the corresponding Lamé coefficients μ and λ. Scene links save the material choice. The **C/C++ source** link opens the GitHub guide explaining the added materials.

In **Physics & Solver**, enable **1D minimization** to refine each accepted Armijo step. Replay shows the tested step lengths and their energies. A scene link saves the setting. The default uses the original Armijo search. Existing v1 links omit the option and run ordinary Armijo.

The [playground homepage](https://lemma-farm.github.io/paraweb/) opens the current release, now [v1](https://lemma-farm.github.io/paraweb/v1/). Copied links include the release in both the path and the scene fragment, for example `/paraweb/v1/#scene=v1.…`. This opens the same solver when the homepage advances to a later release. Changes that preserve the saved scene format update v1 in place. A change to how scenes are saved or read starts v2.

The browser also offers a JavaScript build from the same upstream C++ objects and two smaller 2D implementations. Each pair has a comparison mode that checks the complete trace and reports the first differing field. The mesh editor supports 24 nodes, 40 triangles and 1,000 physical time steps.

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
