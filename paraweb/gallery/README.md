# [Dynamics gallery](https://lemma-farm.github.io/paraweb/gallery/)

These paired experiments ask when a difficult neo-Hookean example stays difficult under trace-corrected squared strain. Every gallery replay uses the upstream WebAssembly engine, implicit Euler, P1 triangles of unit density, lumped mass, SparseLU and ordinary Armijo halving. The Newton cap is 50. Gravity is off. The two-tip and planar studies use contact. Only the converging loads family applies external forces.

We separate three questions.

* How small a fraction α of a Newton direction can the line search accept?
* Is a stationary frame a sensible solution of the discrete minimization?
* How small a physical step h does the motion need?

The numerical search is finite. A single triangle already exhibits all three problems. Taking a parameter close to cancellation or increasing the kick can make the sample extremes arbitrarily misleading as estimates of a universal worst case.

## [Newton steps in moving triangles](https://lemma-farm.github.io/paraweb/gallery/?case=affine)

Compare upstream Newton with relative deformation bounds, local corrections and [matrix exponential updates](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=spin) inside PolySolve. The [method, benchmark tables and reproduction guide](affine/README.md) cover shared vertices, time refinement, repeated timings and iteration counts. Try the four-triangle strip with both upstream limits and the sliding tip under both materials.

## [Press and wring in 2D](https://lemma-farm.github.io/paraweb/gallery/?case=planar)

The [IPC squeeze-out](https://ipc-sim.github.io/) suggests a planar slot. The [C-IPC twisted cylinder](https://ipc-sim.github.io/C-IPC/) combines shear, layer contact and out-of-plane buckling. Here the annulus and curled strip isolate two parts of that motion. We model elastic solids in the plane, with free motion after an initial kick, frictionless IPC contact and fixed supports where shown. There is no shell bending or prescribed rotation. We match the full tangent at rest using neo-Hookean G = 5, ν = 0 and corrected squared strain μ = 1.

* [Flat press](https://lemma-farm.github.io/paraweb/gallery/?case=planar&demo=press) has four triangles. The plate deforms too. We measure the block’s mean top height minus mean bottom height.
* [Slot](https://lemma-farm.github.io/paraweb/gallery/?case=planar&demo=slot) has 14 triangles including four in the fixed supports. Depth is the farthest any block vertex descends below their top plane. The plate and block share a competing choice between spreading horizontally and stretching into the slot. The regular triangulation has a preferred diagonal, so asymmetry alone is no evidence for spontaneous symmetry breaking.
* [Twist](https://lemma-farm.github.io/paraweb/gallery/?case=planar&demo=ring) has 12 triangles. The angle follows one inner vertex about the center. This discretization allows the inner rim to shrink as well as rotate.
* [Winding](https://lemma-farm.github.io/paraweb/gallery/?case=planar&demo=coil) has 18 triangles in a strip and two in an optional fixed post. Curling a straight strip through 340° produces an initial strain. One end is fixed. The rest starts with inward speed 1.2 times its tangential speed. At each saved frame we measure the closest strip–post gap and the smallest distance from a strip vertex to a strip boundary edge whose endpoints are both at least three stations away along the strip. A green circle marks a minimum below the barrier activation distance of 0.026. These are geometric measurements. A close approach does not imply sticking or give a force.

At slot width 0.44 the ordering of maximum depths holds on all six grids. The depths themselves change substantially. Each column pair below covers the same 0.35 seconds.

| Step | Neo-Hookean depth | Corrected depth | Peak directions, neo | Peak directions, corrected |
| --- | ---: | ---: | ---: | ---: |
| h = 0.35/18 | 0.742 | 0.202 | 12 | 12 |
| h/2 | 0.679 | 0.202 | 6 | 10 |
| h/4 | 0.584 | 0.209 | 10 | 12 |
| h/8 | 0.502 | 0.201 | 3 | 4 |
| h/16 | 0.458 | 0.374 | 2 | 2 |
| h/32 | 0.916 | 0.519 | 2 | 3 |

At tolerance 10⁻⁹, neo-Hookean still jumps from 0.459 to 0.922 on the last halving. Corrected strain reaches 0.589 at h/32. The sensitivity of the trajectory warrants caution even when Newton takes very few steps. These experiments establish neither a converged time history nor a spatial convergence result.

### Reproduce the planar studies

Run from the repository root with the checked-in WebAssembly engine.

```sh
node paraweb/gallery/planar/record.mjs
node paraweb/gallery/planar/neighbors.mjs
node paraweb/gallery/planar/tolerance.mjs
node --test paraweb/tests/planar.test.mjs
```

[Saved trajectories](planar/results.bin) contain 144 runs as gzip-compressed JSON. The first stored frame is at one step. The initial pose comes from [scenes.js](planar/scenes.js). The factor divides the base step and multiplies the step count. The change field is the maximum Frobenius difference between deformation gradients at coincident times across all elements and the preceding grid. Peak counts Newton directions in the busiest physical step. The replay link opens the smallest accepted fraction α above a residual of 10⁻⁶, defaulting to the first trial when every such update used a full step. [Tighter tolerance results](planar/tolerance.json) cover the two finest slot grids.

For each default scene, [the sampler](planar/neighbors.mjs) makes 24 paired variants on h and h/2 using identical draws for both laws. It adds independent uniform velocity offsets in disks of radius 15% of each vertex speed. Independent displacements of free vertices in the rest and initial meshes are scaled together. For each triangle both relative shape maps A satisfy ‖A − I‖₂ ≤ 0.15 and the relative deformation S = F′F⁻¹ satisfies ‖SᵀS − I‖₂ ≤ 0.15. Vertex displacements are also capped at 0.01 for the strip and 0.02 elsewhere to preserve gaps. The same strip variants are rerun with the post removed. Index −1 in the control is the unperturbed strip.

Data for the [press](planar/press.json), [slot](planar/slot.json), [ring](planar/ring.json), [winding](planar/coil.json) and [winding without a post](planar/no-post.json) support the observations on the page. These are local samples around fixed settings. The 24 pairs reuse the same draws across time grids.

## [Two tips collide](https://lemma-farm.github.io/paraweb/gallery/?case=contact)

Two triangles have one movable vertex between them. The upper tip starts directly above the fixed lower tip. The head-on step has a stationary solution by symmetry. For h = 0.1 this solution has negative sideways curvature in both laws, with two distinct lower local minima. At h = 0.05 all three starts reach the same local minimum. The comparison varies the length of one time step. It does not certify time accuracy or global minimality.

Run `node paraweb/gallery/contact/measure.mjs` to regenerate the [Newton paths and diagnostics](contact/results.json). In the common-objective study we vary the initial tip and compensate with velocity so the predictor Y is fixed. With zero friction and fixed barrier stiffness the single-step objective depends on the initial state through Y. We estimate the two Hessian eigenvalues using energy differences with displacements 10⁻⁵ and 5×10⁻⁶ at each centered and right-hand solution. The left-hand curvatures use reflection symmetry. A separate control varies the sideways velocity by ±0.001 from a common pose at h = 0.1. Those are different objectives. The displayed outcomes can depend on the Newton tolerance.

## [Static potential map](https://lemma-farm.github.io/paraweb/gallery/?case=potential)

Clamp the base of one equilateral triangle and drag the free corner. The plot shows level curves of the total elastic energy. The sliders use the playground’s E and ν ranges, with logarithmic spacing for E. Wheel or pinch to zoom about a point and drag the background to pan. Plus and minus zoom about the selected corner when visible. The URL preserves the plot settings. **Open in playground** transfers the geometry, material and selected initial pose to a static v1 scene.

For H = √3/2, s = x/H and q = y/H, the deformation gradient is [[1,s],[0,q]]. With two fixed nodes, neo-Hookean density is linear in s² and corrected squared-strain density is quadratic in s². [potential.js](potential.js) inverts those expressions at fixed y and multiplies the density by H/2 for total energy. The terms in the two laws are defined below. The map uses the same E, ν inputs as the editor for either law. This control does not impose the full tangent match used in the dynamics study. For neo-Hookean, changing E rescales the values at fixed ν and leaves the contour shapes unchanged. The corrected law uses only μ = E/[2(1 + ν)] in addition to the fixed squared-strain term.

Visible energy samples and their gradients determine the levels. Integrating dU/‖∇U‖ in screen coordinates approximates the distance across neighboring contours. The target spacing is 22 CSS pixels on large plots and 17 on small plots. Individual gaps vary with the local gradient, especially near collapse. The colors and numeric key update with the visible range. The tests compare the analytic energy and slope with static PolyFEM traces for both materials, and check isovalues and spacing through 10,000× zoom.

## Normalization

Write L = (tr C − 2)/2 − log J, C = FᵀF and J = det F > 0. Compare ‖C − I‖² + μL against GL + λ(log J)²/2. For small symmetric strain e, the leading terms are (4 + μ)‖e‖² and G‖e‖² + λ(tr e)²/2. Thus G = 4 + μ, ν = 0 matches the full linearized tensor. The axial control uses ν = 0.3 and G = (8 + 2μ)/3.5. This keeps 2G + λ unchanged. The strict-tolerance CSV also has an equal-μ control at ν = 0.3, labeled `neo`.

For F = diag(1,q), write B, M and A for the corrected, full-match and axial-match energies. For 0 < q < 1,

* (B − M)′ = 4(q² − 1)²/q > 0.
* (A − M)′ = λ<sub>A</sub>(2 log q − q² + 1)/(2q) < 0.

They all vanish at 1, so B < M < A in compression. For identical vertical kicks from rest the corrected model always reaches a deeper true turn than either neo-Hookean comparison. This result alone says nothing about Newton step length.

## What transfers?

| Experiment | Observation |
| --- | --- |
| [Same depth](https://lemma-farm.github.io/paraweb/gallery/?case=depth) | Matching the turn q* and local time τ = 1/√(3W″(q*)) gives a common 10% minimum-height transition near h/τ = 0.081 for q* ≤ 0.01. At q* = 0.0001 we found adjacent fail/pass crossings at h ≈ 4.69×10⁻⁶ for corrected strain and 2.09×10⁻⁶ for matched neo. See the [necessary bound and scalar extension](refinement/README.md). |
| [Off-axis kicks](https://lemma-farm.github.io/paraweb/gallery/?case=oblique) | Across 128 pairs around the depth match q* = 0.001, both models passed at 0.075τ and missed at 0.085τ, with τ recomputed for the perturbed trajectory. At equal nominal speed and fixed h the two outcomes differed in all 128 pairs. See [reference integration and checks](refinement/neighbors.md). |
| [Converging vertices](https://lemma-farm.github.io/paraweb/gallery/?case=focus) | Near a common predictor with p = 10⁻⁵ and h = 0.1, the central pair accepted α = 1/16384. Both needed α ≤ 1/8192 on all nine original positive twist and aspect combinations. When independently changing positions and velocities by up to 10% or 20%, no completed pair retained α ≤ 0.0001 in both laws. See the [rotation argument and zero-twist control](transfer/README.md). |
| [Compressed spin](https://lemma-farm.github.io/paraweb/gallery/?case=nearby&name=spin&mode=vectors&cut=0.0001) | Across both radii all 96 velocity-only draws gave α = 2⁻²⁴ for neo and 1 for corrected strain. With geometry changes, none of the 96 neo runs retained α ≤ 0.0001. |
| [Narrow clamped strip](https://lemma-farm.github.io/paraweb/gallery/?case=nearby&name=strip) | Both needed α ≤ 1/8 on 48/48 joint draws at 10% and 45/48 at 20%. For the split square the same threshold held for corrected strain alone on 47/48 draws at each radius. |

The full survey compares 768 seeded inputs. For the full tangent match, 213/243 neo runs with a deformation change of at least 0.25 upon halving h also met that threshold in corrected strain. At threshold 1 it was 10/20. Among pairs with both coarse runs complete, 42/50 with any significant neo backtracking also backtracked under corrected strain. Only four had neo α ≤ 1/8, with two also meeting that threshold under corrected strain. Counts depend on the input distribution, stopping criteria and cutoffs.

## What stopped the full Newton move?

For each completed pair, take the earliest update reaching that run’s smallest significant α, and inspect its original full proposal. In the [full tangent survey](https://lemma-farm.github.io/paraweb/gallery/?case=survey&metric=alpha&cut=0.125), 767 pairs completed both coarse solves. Counting each law separately gives the following breakdown at α ≤ 1/8.

| Material | Severe cuts | Full proposal had negative J | Positive J but insufficient decrease |
| --- | ---: | ---: | ---: |
| Neo-Hookean | 4 | 1 | 3 |
| Corrected squared strain | 78 | 72 | 6 |

The groups overlap on two pairs. These are counts on the sampled grid. The rejected endpoints belong to Newton’s line search. The minimum chord determinant between accepted physical frames is a separate measurement.

**Clamped strip and split square.** The short span next to the clamp is 1/8, so a fixed relative displacement of its two ends gives eight times the displacement gradient across a unit span. At the unperturbed strip’s first update both full directions would invert both elements along the clamp. The worst full-trial J was −12.6 for neo-Hookean and −16.9 for corrected strain. Of 192 strip solves across both radii with joint perturbations, 189 met α ≤ 1/8. All 189 had a negative J in the corresponding full proposal. The square also produced a consistent mechanism but only for corrected strain. The log barrier coefficients are 0.01 and 4.01, despite equal stiffness near rest. Its second triangle compressed to 0.046% of rest area in the unperturbed corrected run. All 94 severe corrected cuts in the joint neighbors had negative full-trial J.

**Free triangle in shear.** In [the free triangle](https://lemma-farm.github.io/paraweb/gallery/?case=survey&pair=free-15&metric=alpha&cut=0.125&group=1) the second Newton move in the first physical step costs ten halvings for neo-Hookean. Its full endpoint has J ≈ 138,000. The largest proposed displacement is 240.8 base lengths, reduced to 0.235. To check the mechanism use the saved trace before that update. For an unshifted Newton direction d, divide −slope by (area/3)‖d‖². This gives its incremental curvature relative to a translation, since the free triangle has equal lumped masses and the elastic energy is translation invariant. The ratios are 0.0002735 and 0.2910 for neo-Hookean and corrected strain at their respective second directions. The absolute cosine with the infinitesimal rotation of the centered current vertices is 0.986 for neo-Hookean. This is a soft, nearly rotational direction. The initial shapes agree but the first updates have already separated the two iterates.

## Two useful diagnostics

**Soft apex.** Write F = [[a,s],[0,z]], q = (μ/12)^(1/4), a = √5 q, A = H²/(3h²). The apex starts at s = 0, z = q. Dividing by reference area, the two diagonal curvatures of the corrected incremental potential in (s,z) are A + 4(a² + q² − 1) + μ and A + 12q² − 4 + μ + μ/q². They coincide, with zero off-diagonal. Set A = 4 − μ − 2√(12μ) + ε. The initial matrix is εI. Its condition number is one while its inverse norm is 1/ε. The nonzero vertical gradient produces an enormous initial direction, so a decreasing trial needs α = O(ε). Here μ = 0.1. At ε = 10⁻⁸ the accepted fraction is 2⁻²⁸. A 1% height increase raises the curvature by about 0.034. At ε = 10⁻¹⁰ the very first direction has no accepted trial and the solver falls back. This is a tuned line-search stress test.

**Radial collapse.** The free unit equilateral has circumradius R = 1/√3. For exactly radial velocities conservation of energy and symmetry require a positive scale throughout continuous motion. A negative signed scale is a half-turn, with positive endpoint J = c². The straight chord passes through J = 0. Write the predictor as bI. At the first step b = 1 − hV/R, then b = 2cₙ − cₙ₋₁. In the rotational path F = cR(θ), the inertial potential per area is R²(c² + b² − 2bc cos θ)/(2h²). Its angular curvature is R²bc/h². A stationary frame with bc < 0 is unstable to rotation. The gallery checks all physical steps and reports the first sign change, or a saddle if there is no sign change. With spin, only the signed components and minimum chord determinant are shown. Physical rotation is then possible.

## Corpus and measurement files

* [families.csv](families.csv) has 1,401 dynamical runs. [families.js](families.js) sets all parameters. The time series for uniform refinement use T = 3/ω, ω² = 3(8 + 2μ). At fixed normalized kick the two neo controls repeat dimensionless dynamics across μ. The near-turn windows start at 5q* and run for 8τ. They dilate lengths and time by the same power of two to fit the editor. The CSV h is in unit-height coordinates, and the window tolerance is 10⁻⁹ times the squared scale. Other tolerances are 10⁻⁸, except 10⁻¹⁰ for the soft apex.
* [survey.csv](survey.csv) has 2,304 rows from 4,608 solves at tolerance 10⁻⁶. Six shapes each use 128 draws. Even indices start undeformed and odd indices start with affine prestrain. [scenes.js](scenes.js) specifies the generator, speed and geometry choices. The difference is the maximum Frobenius distance between deformation gradients at corresponding physical times over six steps versus twelve half steps. This measures sensitivity. It cannot certify time accuracy. One coarse and one refined solve stopped early. Only comparisons requiring the missing values exclude those pairs.
* [strict.csv](strict.csv) contains 3,072 coarse runs at tolerance 10⁻¹⁰. Of 293 early stops, 292 had a last recorded pre-update gradient below 10⁻⁶. Raw minimum fractions include tiny numerical corrections. The filtered α uses only directions with initial free-gradient infinity norm above 10⁻⁶, defaulting to 1 when no qualifying step shortened. Only completed frames contribute. Peak counts search directions, including fallback attempts. The replay columns use one-based physical steps and zero-based iteration and trial indices.
* [nearby.csv](nearby.csv) has 2,896 rows from 4,448 solves. Eight centers have 48 draws for each of two relative radii. Seven have vector-only controls. Zero velocity and force vectors stay zero, so the unloaded stationary soft apex has only joint draws. Free triangle 15, square 17 and strip 5 use the survey settings. Focus and loads use tolerance 10⁻⁹. Spin, soft apex and radial collapse use 10⁻⁸. The force variant replaces each focus velocity by a constant load mv/h, matching the first predictor. Of 31 incomplete runs, 23 still stopped at tolerance 10⁻⁶. At that tolerance and half the failed step all 31 completed. At a quarter step one stopped again. These 93 retries keep the original duration.
* [transfer/results.csv](transfer/results.csv) has 462 additional runs. [refinement/neighbors.csv](refinement/neighbors.csv) contains independent reference calculations with 16 fixed-step PolyFEM cross-checks. The scalar and two-coordinate reference runs are kept separate from upstream solver measurements.

### What counts as a neighbor?

For each velocity and applied load v draw a uniform disk offset with radius r‖v‖, using a uniform angle and square-root radial sampling. Reuse the same draws across materials, radii and vector-only controls. In the joint test, also draw vertex displacement directions for the rest and initial meshes. Scale all displacements together along that ray by bisection. On each element the affine map between the old and new rest triangles, and separately the map between old and new initial triangles, must differ from identity by at most r in operator norm. Also require

$$
\|(F'F^{-1})^T (F'F^{-1})-I\|_2 \le r .
$$

This bounds the relative change in the squared stretch of every material direction. Equivalently, (1−r)C ≤ C′ ≤ (1+r)C. The actual maximum of these constraints is targeted to r√U for uniform U. This is a specified distribution on perturbation rays. It is not uniform in the full mesh configuration space. The off-axis experiment instead varies width and height independently with zero initial strain.

## Saved previews

[The gallery](https://lemma-farm.github.io/paraweb/gallery/) initially fetches a small set of paired poses for the featured cards. Opening an experiment loads one measurements file and one pack of saved solutions. The parameter controls then browse that pack locally. Motion scrubs physical time. Newton scrubs accepted updates for the selected step and opens on the smallest significant fraction there. Half h switches grids at corresponding physical times, rounding to a coarse frame on the way back. Replay opens the original scene in the upstream v1 engine with all trials.

The files in `stored/` are gzip-compressed JSON. The four PolyFEM packs contain 10,919 records including refined grids and the completed portions of early stops. Keys come from [archive.js](archive.js). Within each record, each completed step lists accepted updates in order. An update contains α and the free vertex coordinates in scene order, rounded to eight significant digits. A null α stores the final pose for a step without updates. Shortened updates append the full proposal’s minimum J, maximum vertex travel, rejection reason and significance flag. Measurements and rejection diagnostics use the original solver values before coordinate rounding. A failed search without an accepted update is visible in the full replay.

The off-axis pack contains 512 independent two-coordinate cases on three grids. It samples backward Euler positions through the first minimum, keeping the step number and the last sample. The two players align by progress to the turn. The continuous RK4 reference provides the target height. The Replay link uses the fixed-step PolyFEM cross-check scene.

Run `node paraweb/gallery/covers.mjs` after changing the featured selection in [stories.js](stories.js). It reads the saved packs and needs no solver run.

## Reproduce

From the repository root with Node 20.19+ and g++ available, run the following. Batch jobs cache individual compressed traces under `.tools/search/`. Use an empty cache to remeasure after changing a generator or engine. For parallel execution the batch and transfer scripts accept a zero-based shard number and a common shard count as the last two arguments. Wait for every shard before reporting.

```bash
npm --prefix paraweb ci
for group in survey resolution experiments windows robustness; do
  node paraweb/gallery/run.mjs "$group"
done
node paraweb/gallery/retry.mjs
node paraweb/gallery/summarize.mjs
node paraweb/gallery/transfer/sweep.mjs
node paraweb/gallery/transfer/sweep.mjs report > paraweb/gallery/transfer/results.csv
node paraweb/gallery/refinement/refine.mjs --check-polyfem > paraweb/gallery/refinement/results.json
g++ -std=c++17 -O3 paraweb/gallery/refinement/neighbors.cpp -o .tools/apex-neighbors
.tools/apex-neighbors .tools/oblique-poses.txt > paraweb/gallery/refinement/neighbors.csv
node paraweb/gallery/refinement/check-neighbors.mjs
node paraweb/gallery/store.mjs
node paraweb/gallery/covers.mjs
node --test paraweb/tests/*.test.mjs paraweb/tests/reference/*.test.mjs
node paraweb/tests/reference/compare-upstream.mjs
npm --prefix paraweb run build
npm --prefix paraweb run preview
```

Open `/gallery/`. The v1 link stores the original experiment inputs and replay selection. No scene format or solver change is needed.
