# Does a short Newton step transfer between materials?

These 462 dynamic PolyFEM runs pair trace-corrected squared strain with μ = 1 and neo-Hookean elasticity with μ = 5, ν = 0. Both have the same elasticity tensor at rest. The free triangle starts centered, with unit side lengths before any change in aspect ratio. Density is one, with lumped mass, no contact, no gravity and ordinary Armijo halving. Here α measures the fraction of a Newton direction. Physical time resolution is a separate question.

## A shared failure from rest

Set the velocities to make the first inertial predictor $Y=X_0+hV_0=pR_\theta X_0$, with $h=0.1$. As $p$ approaches zero the three vertices aim at nearly the same point. The first step has almost no preference for overall rotation. The next step inherits the weak rotational curvature, but the new momentum can exert a large torque on that mode.

At angle 0.2 radians on the equilateral triangle, PolyFEM took these fractions on the first Newton update of step two.

| Predictor scale | Neo-Hookean | Corrected squared strain |
| ---: | ---: | ---: |
| 0.1 | 1/2 | 1 |
| 0.01 | 1/16 | 1/8 |
| 0.001 | 1/256 | 1/128 |
| 0.0001 | 1/2048 | 1/1024 |
| 0.00001 | 1/16384 | 1/16384 |

At $p=10^{-5}$ both models took α ≤ 1/8192 in all nine combinations of angle (0.1, 0.2, 0.3) and horizontal scale (0.9, 1, 1.1). On the equilateral triangle at 0.2 radians, halving $h$ with unchanged velocity restored full steps above the residual cutoff for both. Finer time steps can expose other difficulties. At $h=0.0125$ the corrected squared-strain solver reached its 50-iteration limit at step nine for $p=10^{-4}$ and $10^{-5}$. The other 148 runs completed.

### Why the short fraction is necessary

Write $\Phi_Y(X)=\|X-Y\|_M^2/2+h^2 E(X)$ and let $\Omega$ rotate vectors by a quarter turn. At an exact stationary $X_1$, rotational invariance gives

$$
D^2\Phi_Y(X_1) \Omega X_1=M\Omega Y, \qquad \langle\Omega X_1,Y\rangle_M=0.
$$

Indeed, differentiate the rotated elastic gradient and substitute $h^2 \nabla E(X_1)=M(Y-X_1)$. The second step starts at the same $X_1$ with predictor $2X_1-X_0$, so it has the same Hessian. Projecting its unmodified Newton equation onto $\Omega X_1$ gives

$$
\|\delta\|_M \geq |\langle\Omega X_1,X_0\rangle_M|/\|Y\|_M.
$$

On the symmetric equilateral branch $X_1=qR_\theta X_0$, the bound is $q|\sin\theta|\|X_0\|_M/p$. Both energies keep $q$ away from zero at fixed $h$. Any decreasing trial stays in a bounded ball around the new predictor because $E$ is nonnegative. Thus **any objective-decreasing fraction along this direction must be O(p)** for fixed nonzero sine. The argument allows arbitrary unconstrained meshes if the numerator stays bounded away from zero and the starting objective stays bounded. The tuning is in the predictor. Even a small independent perturbation of velocity can overwhelm a tiny $p$.

## Zero twist and the exactly centered predictor

At θ = 0, velocities point straight inward. With p = 10⁻⁵, h = 0.1 and aspect one, both angular changes remain below 10⁻⁹ radians. With p = 0 the first objective is rotation invariant. PolyFEM first settles on nearly unrotated copies with scale 0.480384 (neo) and 0.267708 (corrected), both below 1/2. Their next predictors have negative scale 2q − 1. Both computed second frames are half-turns. The sign of π is ambiguous. A tiny residual is insufficient to identify a unique angle in the first solve.

The columns `rotation1` and `rotation2` measure the polar rotation of F at t = 0.1 and 0.2. The exact p = 0 cases are stored only once per geometry, with angle zero, since their input velocities do not depend on θ.

## A material-specific cancellation

Start instead at $qX_0$ with tangential speed 0.25. For the equilateral triangle write $F=qI+s\Omega$. Half the incremental curvature in $s$ per rest area, dividing the objective by $h^2$, at $s=0$ is

$$
\frac{1}{6h^2}+
\begin{cases}
5(1-q^{-2}) & \text{neo-Hookean},\\
4(q^2-1)+(1-q^{-2}) & \text{corrected squared strain}.
\end{cases}
$$

With $q=0.5$ and $h=1/\sqrt{90(1+\epsilon)}$, this gives $15\epsilon$ versus $9+15\epsilon$. At $\epsilon=10^{-8}$ the first accepted fractions are $5.96\times10^{-8}$ and 1. Changing $q$ by just −1% or +1% raises the neo-Hookean fraction to 1/16 or 1/8. This severe cancellation depends on precise compression.

## Reproduce

From the repository root, with the ParaWeb dependencies installed, run

```bash
node paraweb/gallery/transfer/sweep.mjs
node paraweb/gallery/transfer/sweep.mjs report > paraweb/gallery/transfer/results.csv
```

In [results.csv](results.csv), parameter denotes $p$ for focus and $\epsilon$ for spin. Aspect multiplies the rest x coordinates. Each subdivision count $n$ replaces a physical step by $n$ steps of size $h/n$ with unchanged initial velocity. The columns `startResidual` and `alpha` refer to the first Newton direction on physical step $n+1$ for focus or 1 for spin. Both are empty if that step failed. The remaining diagnostics cover completed steps. The column `smallestAlpha` excludes directions starting with gradient infinity norm at most $10^{-6}$. The tolerances are $10^{-9}$ for focus and $10^{-8}$ for spin. The maximum is 50 Newton iterations.
