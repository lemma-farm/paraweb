# [Newton steps in moving triangles](https://lemma-farm.github.io/paraweb/gallery/?case=affine)

A research solver for small dynamic P1 meshes. The gallery holds saved iterations. The regular v1 playground still uses upstream PolyFEM. All runs use Neo-Hookean or trace-corrected squared strain, including the same lumped inertia, pins, collision geometry, descent checks and Armijo search as the corresponding reference run.

## What the coordinates buy us

Write the current map on triangle T as x = A X + b. Let its three vertex displacements be d₀,d₁,d₂. The proposed relative coordinates are

    E = [d₁ − d₀, d₂ − d₀] [x₁ − x₀, x₂ − x₀]⁻¹
    δb = d₀ − E A X₀
    x⁺ = (I + E) A X + b + δb.

On a nondegenerate triangle these six scalars are in one-to-one linear correspondence with the six vertex displacements. At every incident triangle impose E A Xᵢ + δb = dᵢ, using one dᵢ per vertex and zero on pins. The implementation eliminates E and δb by substitution. This is a null-space parametrization of the exact matching constraints. Translation remains free. There are no seam penalties or averaging passes.

For an invertible linear change d = P z on the compatible subspace, Newton in z solves Pᵀ H P z = −Pᵀ g. Multiplying back gives H d = −g. The coordinate change alone therefore leaves the exact direction unchanged at a nonsingular solve. Changing the admissible relative step or its metric is what can change behavior.

### Optimizers

The [C++ implementation](../../polyfem-wasm/affine/affine.hpp) modifies proposed Newton directions inside PolySolve. All variants keep the upstream objective, finite-energy and contact checks, line search and termination rules. Bounds apply to solver updates within a physical step. There is no bound on the cumulative deformation over the whole step.

* **newton** is the control with the same timing instrumentation. **cap** takes the largest uniform fraction such that λmin(sym E) ≥ −ρ on every triangle, with ρ = 0.8. For any vector v, Cauchy–Schwarz gives ‖(I+tE)v‖ ≥ (1−tρ)‖v‖ for 0 ≤ t ≤ 1. This also throttles shear. For a pinned base and tip height y, a horizontal tip increment u alone has λmin = −|u|/(2y).
* **area** takes the largest fraction preserving at least 1−ρ of each current area along the entire move. It checks the quadratic q(t) = det(I+tE) = 1+t tr E + t² det E, including its interior minimum, then bisects the first crossing if necessary. A pure shear has q = 1 throughout. The default floor is 20%. The sweep also tries 5% and 50%.
* **pressure** is the local area correction. At the first active area boundary t d, form the outward normal a = −∇q(t d) in shared vertex variables. Using the existing LU factors, solve H z = a and replace d by d − z (1−t) aᵀd/(aᵀz). This is the minimizer of the Newton quadratic with that one tangent-plane constraint when H is positive definite and d is the unconstrained Newton solution. Recompute the worst violation up to six times. The area region can be nonconvex and H can be indefinite. A nonpositive denominator stops projection, a non-descent result reverts to the scaled original, and the final exact quadratic path check clips any remaining violation. This is an inexact constrained solve.
* **inverse** performs supporting-plane corrections for the compression cap using H⁻¹. **euclidean** uses identity instead. **smooth** targets ρ tanh(v/ρ) when compression v exceeds ρ. **hybrid** follows inverse with a Frobenius cap of 1.5. **norm** and **local-norm** use ‖E‖F ≤ ρ via uniform scaling or local Hessian corrections. **fraction** and **safety** combine the area floor with norm caps of 2 and 6.
* **ridge** re-solves with H + λR when the compression cap is violated. Here dᵀRd = ∑ |Trest| ‖Eₜ‖F² and λ = 0.15 min(100,v/ρ − 1) ∑|Hᵢᵢ|/tr R for peak compression v. This costs a second factorization. The final compression cap remains in force.

### Results and limitations

[Compare the sliding tip](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=sliding). The compression cap stalled in 18 of 24 corrected-strain perturbations of this tip. All corresponding neo-Hookean runs finished. The two area variants finished every one.

[Compare the four-triangle strip](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=release&budget=200). All 24 corrected-strain perturbations finished with local area correction. Standard Newton stopped in 11 at the usual limit of 50. Raising its limit to 200 recovered all of them at the same h, with maximum deformation-gradient difference below 0.000028 over those 11. At the default settings the first of those difficult solves took 16 searched directions with correction and 103 with the higher-budget control. [Per-grid checks](refinement.json) compare up to eight times as many steps over the same duration.

[The radial case](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=collapse) avoids the signed half-turn but lands at a saddle. [Another strip](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=skip) has positive area along the Newton updates and a negative minimum area ratio on the straight chord between physical frames. [A third strip](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=branch) shows distinct discrete trajectories at the same h. Finer grids are additional comparisons. We do not know a ground-truth trajectory in these examples.

In 143 close pairs on the selected difficult subset, local area correction reduced Hessian requests from 3,654 to 3,372 and trial events from 4,683 to 3,485. It required 696 additional right-hand sides. Summed median optimizer time fell from 1.970 s to 1.823 s. Total time including module setup and CLI work was 38.13 s and 38.08 s. The full seeded survey had a smaller effect. On 1,534 close pairs, 25,554 Hessian requests fell to 25,104, with 1,393 additional solves. The one-pass solver time increased by 0.3%. These measurements support trying the method on difficult strips. They provide little evidence for a general speedup.

## Reproduction

Build the [standard engine](../../polyfem-wasm/README.md) once to populate the pinned Ninja build, then from the repository root run

```bash
source .tools/emsdk/emsdk_env.sh
python3 paraweb/polyfem-wasm/affine/build.py
node paraweb/gallery/affine/verify.mjs
```

The script compiles temporary copies of two PolySolve translation units, relinks the same PolyFEM archives, and writes a separate module under .tools/affine. One WebAssembly instance is used per simulation. To try a playground link, supply its full URL or a path to a scene JSON file. The optional second argument specifies variants and relative limits. The optional last argument writes traces.

```bash
node paraweb/gallery/affine/compare-scene.mjs "$SCENE_URL" newton,pressure,area:0.95,cap /tmp/traces.json
```

[Verification](verify.mjs) compares whole control traces to the unmodified browser module and independently reconstructs compatible triangle updates from the traces. The checked run verified 42 reference traces and 22,193 directions. The engine is specific to ParaWeb's planar, translational P1 degrees of freedom and fixed Dirichlet pins.

To rerun measurements, use a fresh output directory for each campaign under .tools/affine. Interrupted runs resume at completed scene IDs with unchanged worker count. JOBS sets the worker count. The gallery data are regenerated by the last three scripts.

```bash
for suite in first broad local limits timing speed; do
  JOBS=6 bash paraweb/gallery/affine/campaign.sh "$suite"
done
node paraweb/gallery/affine/collect.mjs
node paraweb/gallery/affine/stories.mjs
node paraweb/gallery/affine/refine.mjs
node --test paraweb/tests/affine.test.mjs
```

### Data guide

[Summary CSV](summary.csv) and [gzip-compressed JSON](bench.bin) include the following overlapping cohorts. Select a cohort before aggregating. Rows are keyed by group and scene ID. The [case generator](cases.mjs) reconstructs each scene. The limits and speed cohorts retain the original source IDs. The two laws have matched tangent tensors at rest. Within each paired experiment their geometry, velocities and loads are identical.

| Group | Runs per method | Selection |
| --- | ---: | --- |
| survey | 1,536 | All 128 seeds × 6 geometries × 2 laws, tolerance 10⁻⁶ |
| hard | 144 | 12 pairs per geometry ranked by earlier upstream failures, short accepted fractions, peak iterations and time sensitivity |
| strict | 144 | Separate selection from the 10⁻¹⁰ sweep, including near-tolerance stalls |
| analytic | 186 | Compression, matched turn depths, rebound windows, shear, spin, radial collapse, converging motion and forces, soft apex and two-tip contact |
| planar | 132 | Flat press, slot, twisted annulus and wound strips with and without a post at h, h/2 and h/4 |
| nearby | 384 | Eight stress cases × 12 joint draws × two radii (10%, 20%) × two laws |
| contacts | 192 | 24 paired perturbations per default planar scene |
| local | 192 | 24 paired perturbations of the sliding tip and three outlying strips, selected after inspecting the survey |
| limits | 330 | Hard and analytic cases with extra cutoffs and local correction |
| timing | 40 | Mixed cases, five repetitions |
| speed | 144 | Hard subset, three repetitions |

Perturbations use uniform velocity offsets within disks proportional to each speed, with analogous force perturbations for applied loads. Vertex offsets in rest and initial meshes are scaled to bound each triangle's relative shape and squared stretch changes. The planar and outlier draws use 15% bounds and leave pins in place. See [the general sampler](../neighbors.js) and [the planar sampler](../planar/perturb.js).

* A close comparison requires both runs to finish with maximum absolute vertex displacement difference and maximum Frobenius difference of F at matching times each ≤ 0.001. Rescued and lost count a change in completion. Different means both finished but exceeded one of those thresholds. Costs compare only the same close pairs for each method. Agreement with the control measures reproducibility of the motion, without certifying physical accuracy.
* The Hessian counter counts sparse Newton Hessian requests including fallback strategies and failed attempts. A regularized strategy can reuse cached entries. Factors counts LU factorization attempts. Extra counts extra right-hand sides, including the new solve in a damped update. Directions count line-search calls with a recorded iteration, trials include rejected and CCD-bound events. A cap of 50 accepted iterations can still involve more Hessian requests.
* Arc measures minimum relative determinant along the proposed, unscaled-by-Armijo direction for searches that accepted a trial. Chord instead checks linear interpolation between physical frames. Both use the quadratic interior extremum. Gap and position compare with the nominal time grid. Fine compares F with an upstream h/4 trajectory when available.
* Timings use Node 20 on a shared Ryzen 7 7700 running single-threaded WebAssembly per worker. The harness warms each method and rotates and reverses the order. The ms field covers PolySolve minimization including trace callbacks. Wall covers the whole invocation after module compilation. The repeated groups use the median per case and method, with raw pairs of milliseconds in samples. Other groups are noisy single observations. Hardware and concurrent load affect timings. The GPU and a native desktop solver were not benchmarked.
