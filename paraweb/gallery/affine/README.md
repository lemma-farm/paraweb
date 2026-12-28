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

## [Matrix exponential and polynomial charts](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=spin)

The [nonlinear implementation](../../polyfem-wasm/affine/chart.hpp) takes one free displacement per vertex. Freeze the current positions and shape gradients at each Newton iterate. On each triangle use E = grad_x d as before. Let c be its centroid, or its first pin if it has one. Let d_c be the corresponding mean displacement or zero. The predicted position at fraction t is

    c + t d_c + P(t E) (x_i − c).

With a pinned edge, E annihilates that edge. For a free triangle this convention keeps centroid translation independent of deformation. For one triangle the formula gives exactly A⁺ = P(t E) A. For a mesh, independently exponentiating all the matrices generally breaks agreement. Fit one point per free vertex by least squares over its incident predictions, weighted by rest area, and keep pins fixed. This defines the actual chart R. Every resulting trial is compatible, although the fitted maps may differ from the individual exponentials. This particular fit is a modeling choice.

**Newton in the chart.** The first derivative of R at zero is the identity. Its second derivative acting twice on d averages E (d_i − d_c) with the same weights. For the incremental potential f with gradient g and Hessian H, the quadratic term in the Newton system is

    dᵀ H_chart d = dᵀ H d + g · D²R(0)[d,d].

The implementation assembles the symmetric contribution before factorization on ordinary Newton attempts. A stationary point has g = 0, so its Hessian signature is unchanged. For projected or regularized fallbacks we retain the upstream direction metric and still apply the chart. On a rotating triangle the straight tangent stretches it at second order. The extra term cancels the elastic contribution along a pure rotation, leaving inertia and any external terms. Mixing rotation and stretch can still make the new Hessian indefinite.

**Trials.** Each Armijo trial evaluates R(t d) afresh with the initial tangent slope. Before a move, require the fitted, straight chord to the candidate to retain at least 10⁻⁹ of each current area. Run validity, energy and continuous collision checks for this chord. A failed CCD query backtracks and recomputes the endpoint. The accepted motion uses that exact endpoint. This tests each actual chord, without certifying a continuous exponential arc or the segment between physical time frames. The optional 1D refinement of a linear search is unsupported for these methods. In a saved trace, direction is the tangent and update is the observed displacement after acceptance.

| Name | P(Z) | Matrix products for P |
| --- | --- | ---: |
| exp | exp(Z) via the real 2×2 formula, with a small-argument Taylor branch | varies |
| poly2, t4, t8 | T₂(Z), T₄(Z), T₈(Z) | 1, 3, 7 |
| cube | T₂(Z / 3)³ | 3 |
| poly8 | T₂(Z / 4)⁴ | 3 |
| s16 | T₂(Z / 16)¹⁶ | 5 |
| s64 | T₄(Z / 16)¹⁶ | 7 |
| exp-floor, poly8-floor, s64-floor | respective chart with a 20% fitted area floor | same as base |
| path | same as poly8, omit the chart Hessian term | 3 |
| straight | I + Z, use the same per-trial checks | 0 |

Tₖ is the degree-k Taylor polynomial of exp. Counts are for this recurrence, excluding geometry, Hessian assembly and solving. The substeps are matrix products at one trial, with one shared-vertex fit at the end. Use successive squaring for powers of two. Cubing and raising to the fourth power each cost two products after the base polynomial. All these nonlinear maps have the same second derivative, so the approximation affects finite steps and later iterates. For a vertical squeeze of magnitude s, T₂(−s/n)ⁿ rebounds after s = n. Moreover, even though the exponential has positive determinant, a Taylor polynomial can be singular. For example T₂ vanishes on the complex pair −1 ± i.

### Examples to replay

* [Spin near a singular Hessian](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=spin). The rotational part of the upstream tangent is about 9.13 × 10⁷. The first fraction is 2⁻²⁷. On this neo-Hookean example the Hessian correction drops the rotation to 0.147 and cuts 33 trials to 5. Using the four-piece curve alone takes 134 trials. For 24 nearby neo-Hookean runs, poly8 takes 120 trials against 195. Corrected strain reverses this comparison, with 120 against 72.
* [One pin, two outcomes](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=hinge&left=exp&method=poly8). At the second step of the corrected-strain run the initial generator has eigenvalues near −5.86 and 0.45. The exponential accepts a half step and drops J from 0.101 to 0.0068. The next steps become very small. The quadratic rebounds in the compressive direction, accepts a full step and reaches J ≈ 1.94. For 24 perturbations the stop counts are 0 for poly2 and cube, 1 for poly8, 14 for s16, 18 for s64 and 15 for exp. The neo-Hookean versions all finish.
* [A strip defeats every degree](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=jam). For all 24 corrected-strain perturbations, every curved method in the replicas cohort stopped. Ordinary Newton and local area correction both finished all 24. All methods finished the 24 matched neo-Hookean runs.

On the full survey there were 25 exponential stops and all were corrected strain. Adding a 20% floor to the chart recovered 5 of those 25. This variant backtracks on the fitted chord, while the earlier local area correction changes the Newton direction. The latter completed all 25. On 1,498 scenes where every surveyed method finished close to upstream, the exponential took 32,537 search directions, upstream took 24,249 and local area correction took 23,947. In the 192 perturbed contact cases, 66 exponential runs ended on trajectories more than 0.001 from the reference and one stopped. With the 132 press, slot, ring and strip runs, the exponential stopped twice and 72 completed trajectories exceeded that threshold.

The hard subset had 16 exponential stops, all corrected strain. On 128 joint completions, s64 matched the exponential trajectory within the stated threshold 128 times and reproduced its Hessian count 124 times. On the separate strict subset at tolerance 10⁻¹⁰, upstream stopped 77 times and the exponential stopped 29 times. The latter rescued 61 and lost 13. These subsets were selected for upstream difficulty. Different rounding near termination and different directions both affect completion. The straight control helps isolate how much work changes with the modified trial loop itself.

### [Three or four substeps?](https://lemma-farm.github.io/paraweb/gallery/?case=affine&demo=spin&group=repeat&costs=counts#measurements)

For the clamped triangle, a vertical generator of −4 multiplies height by 0.018316 with exp, 0.171468 with three quadratic pieces, 0.062500 with four, and 0.019259 with sixteen. Four is more accurate than three here for the same product count. Across the difficult subset, four was faster than three in 59 of 118 comparable solves. The two timing totals were within 2%. On a shared machine this is weak evidence for any speed difference.

Costs below use the intersection of 118 cases out of 144 where all twelve methods of the repeat cohort finished close to upstream. Stops use all 144. Seconds sum the median of three single-threaded WebAssembly timings inside PolySolve for each case. The straight control uses the new trial loop, which has different evaluation costs from the upstream search.

| Method | Stops | Directions | Hessian requests | Trials | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: |
| Upstream | 1 | 2,636 | 2,658 | 3,047 | 1.445 |
| Local area correction | 0 | 2,530 | 2,550 | 2,622 | 1.401 |
| Straight control | 1 | 2,636 | 2,658 | 3,047 | 1.294 |
| Exponential | 16 | 3,546 | 3,707 | 4,716 | 1.617 |
| Quadratic × 3 | 14 | 3,502 | 3,660 | 4,562 | 1.541 |
| Quadratic × 4 | 14 | 3,512 | 3,670 | 4,634 | 1.565 |
| Quadratic × 16 | 15 | 3,522 | 3,683 | 4,628 | 1.543 |
| Quartic × 16 | 14 | 3,528 | 3,688 | 4,700 | 1.558 |

## Reproduction

Build the [standard engine](../../polyfem-wasm/README.md) once to populate the pinned Ninja build, then from the repository root run

```bash
source .tools/emsdk/emsdk_env.sh
python3 paraweb/polyfem-wasm/affine/build.py
node paraweb/gallery/affine/verify.mjs
```

The script compiles temporary copies of four PolySolve translation units, relinks the same PolyFEM archives, and writes a separate module under .tools/affine. One WebAssembly instance is used per simulation. To try a playground link, supply its full URL or a path to a scene JSON file. The optional second argument specifies variants and relative limits. The optional last argument writes traces.

```bash
node paraweb/gallery/affine/compare-scene.mjs "$SCENE_URL" newton,pressure,exp,poly2,cube,poly8,s16,s64,t4,t8,path,straight /tmp/traces.json
```

[Verification](verify.mjs) compares whole control traces to the unmodified browser module and independently reconstructs compatible triangle updates from the traces. The [independent chart check](check-chart.mjs) compares matrix-series predictions against observed positions and checks the Newton equation by finite differences of the composed potential for 12 initial poses. The engine is specific to ParaWeb's planar, translational P1 degrees of freedom and fixed Dirichlet pins.

To rerun measurements, use a fresh output directory for each campaign under .tools/affine. Interrupted runs resume at completed scene IDs with unchanged worker count. JOBS sets the worker count. The gallery data are regenerated by the last three scripts.

```bash
for suite in first broad local limits timing speed series replicas scaling guarded recovery repeat; do
  JOBS=6 bash paraweb/gallery/affine/campaign.sh "$suite"
done
node paraweb/gallery/affine/collect.mjs
node paraweb/gallery/affine/stories.mjs
node paraweb/gallery/affine/refine.mjs
node --test paraweb/tests/affine.test.mjs
```

### Data guide

[Summary CSV](summary.csv) and [gzip-compressed JSON](bench.bin) include the following overlapping cohorts. Select a cohort before aggregating. Rows are keyed by group and scene ID. The [case generator](cases.mjs) reconstructs each scene. Repeated selections retain the original source IDs. The two laws have matched tangent tensors at rest. Within each paired experiment their geometry, velocities and loads are identical.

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
| chart-hard, chart-analytic, chart-local, chart-strict | 144, 186, 192, 144 | Same case IDs as the named cohorts, with polynomial and exponential methods |
| replicas | 144 | Spin, hinge and strip with 24 joint perturbations per law and case |
| chart-survey, chart-nearby, chart-contacts, chart-planar | 1,536, 384, 192, 132 | Full matching selections with exp, poly2, poly8, s64 and two controls |
| guarded-replicas, guarded-hard | 144 each | Add a 20% area floor on the actual chord to the exponential and two scaled polynomials |
| recovery | 50 | All 25 exponential survey failures paired with their other material |
| repeat | 144 | Hard subset with three timing repetitions for the chart methods |

Perturbations use uniform velocity offsets within disks proportional to each speed, with analogous force perturbations for applied loads. Vertex offsets in rest and initial meshes are scaled to bound each triangle's relative shape and squared stretch changes. The planar and outlier draws use 15% bounds and leave pins in place. See [the general sampler](../neighbors.js) and [the planar sampler](../planar/perturb.js).

* A close comparison requires both runs to finish with maximum absolute vertex displacement difference and maximum Frobenius difference of F at matching times each ≤ 0.001. Rescued and lost count a change in completion. Different means both finished but exceeded one of those thresholds. CSV cost columns compare only the same close pairs for each method. The viewer can restrict all costs to one intersection where every method finishes close to upstream. Completion and agreement counts still use the full selection. Agreement with the control measures reproducibility of the motion, without certifying physical accuracy.
* The Hessian counter counts sparse Newton Hessian requests including fallback strategies and failed attempts. A regularized strategy can reuse cached entries. Factors counts LU factorization attempts. Extra counts extra right-hand sides, including the new solve in a damped update. Directions count line-search calls with a recorded iteration, trials include rejected and CCD-bound events. A cap of 50 accepted iterations can still involve more Hessian requests.
* For the chart variants arc measures minimum relative determinant on the accepted chord. For the original linear variants it uses the full proposed direction before Armijo scaling on searches that accepted a trial. The toExp field is the larger of the position and deformation-gradient gaps against exp, or null unless both runs finished. Chord instead checks linear interpolation between physical frames. Both use the quadratic interior extremum. Gap and position compare with the nominal time grid. Fine compares F with an upstream h/4 trajectory when available.
* Timings use Node 20 on a shared Ryzen 7 7700 running single-threaded WebAssembly per worker. The harness warms each method and rotates and reverses the order. The ms field covers PolySolve minimization including trace callbacks. Wall covers the whole invocation after module compilation. The repeated groups use the median per case and method, with raw pairs of milliseconds in samples. Other groups are noisy single observations. Hardware and concurrent load affect timings. The chart search repeats a contact query on each trial and skips the original redundant final energy evaluation. The straight control runs that same search with linear geometry. Native desktop and GPU costs remain unmeasured.
