# How small must the time step be to resolve a turn?

The gallery's depth sweep sends one apex down at speed $V=\sqrt{6W(q_*)}$ from the unit-height rest state. The apex mass per reference area is 1/3, so conservation of $E=v^2/6+W(q)$ puts the continuous turn exactly at $q_*$. The clamped base and symmetry keep $F=\mathrm{diag}(1,q)$. Use $T=3/\sqrt{30}$ and $N$ uniform steps of length $h=T/N$.

Here we solve the exact scalar reduction of backward Euler to extend the [PolyFEM runs](../families.csv) past the editor's step limit. The reduced equation is

$$
 q_{k+1}+3h^2W'(q_{k+1})=q_k+h v_k,\qquad
 v_{k+1}=v_k-3hW'(q_{k+1}).
$$

The three [energy densities](../families.js) are strictly convex along this path. For corrected squared strain with μ = 1, $W''=12q^2-3+q^{-2}\ge 2\sqrt{12}-3$. For neo-Hookean elasticity, $W''=g+[g+\lambda(1-\log q)]/q^2$, with $g>0$ and $0\le\lambda\le1.5g$ here. Using $2\log q\le q^2-1$ gives $q^2 W''\ge (g-\lambda/2)q^2+g+3\lambda/2>0$. Thus each step has one positive root. The script brackets it and uses safeguarded Newton iterations. It also checks the λ = 0 trajectories against the closed-form positive quadratic root.

## A necessary bound

Convexity and the two update equations imply

$$
 E_k-E_{k+1}\ge (v_{k+1}-v_k)^2/6.
$$

In particular $q_i\ge q_*$. If any sample reaches $q_i\le Q=1.1q_*<1$, its velocity change has magnitude at least $3h|W'(Q)|$. The total available energy loss by this sample is at most $W(q_*)-W(Q)$. This gives a necessary upper bound on the step reaching that sample,

$$
 h\le \frac{\sqrt{6[W(q_*)-W(Q)]}}{3|W'(Q)|}.
$$

Even at zero nonlinear solve error, the bound at $q_*=10^{-4}$ is $2.77\times10^{-5}$ for corrected squared strain and $1.24\times10^{-5}$ for the full-tangent match.

## Where the measured transition lies

[Results](results.json) give an adjacent pair of grid sizes where N−1 misses and N meets the 10% criterion. The turn can fall between samples, so this search makes no claim that N is the first passing grid. The `pass` field is N. The `ratioFail`, `ratioPass`, and `ratio1000` fields are the computed minimum height divided by $q_*$ on each grid. The `bound` field is the necessary upper bound above.

Use the local time scale $\tau=[3W''(q_*)]^{-1/2}$. For the five tested depths from 0.01 down to 0.0001, all ten crossings for corrected squared strain and the full-tangent neo-Hookean match have $0.0803<h/\tau<0.0815$. In both laws $W'(q)=-g/q+O(q)$ with different coefficients $g$. In variables $y=q/q_*$ and $s=t/\tau$, both continuous equations approach $d^2y/ds^2=1/y$ for bounded positive y as the turn gets deeper. The axial-only match at ν = 0.3 has an additional logarithmic stress factor and shows a wider range.

The script repeats those ten cases at 95%, 100%, and 105% of the original kick speed. It recomputes the true turning height and τ at each speed, rounding N to the nearest integer. All 30 cases passed at $h\approx0.075\tau$ with relative height errors of 9.13–9.45%. All 30 missed at $h\approx0.085\tau$ with errors of 10.32–10.67%. This test controls compression depth only. Timing and post-impact velocity can require different tolerances.

Run from the repository root. Omit `--check-polyfem` to regenerate the scalar results without the gallery CSV. The optional check compares all 168 coarser-grid heights against the PolyFEM traces, allowing 1% relative discrepancy for finite solver tolerances.

```bash
node paraweb/gallery/refinement/refine.mjs --check-polyfem > .tools/refinement.json &&
  mv .tools/refinement.json paraweb/gallery/refinement/results.json
```
