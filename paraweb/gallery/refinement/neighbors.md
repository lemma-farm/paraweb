# Does the same rebound fail after perturbation?

At a common **initial speed** of $1.5\sqrt{30}$, the fixed time step $3/(1000\sqrt{30})$ missed the first turning height by more than 10% for all 128 corrected squared-strain samples. All 128 neo-Hookean samples passed. The largest neo-Hookean error was 9.976%, close to the cutoff. The models have identical rest tangents but reach very different depths.

Next match the **unperturbed turning height** to 0.001 by giving each law its own speed. The fixed time step now missed for both laws in 127 of 128 pairs. After scaling time by the perturbed turn's normal stiffness, both models passed at $0.075\tau$ for all pairs and both missed at $0.085\tau$ for all pairs. Errors ranged from 9.19–9.37% and 10.39–10.63%, respectively. This is a local sensitivity test around two selected baselines.

| Baseline | Radius | Both miss at fixed h | Only corrected strain misses | Only neo-Hookean misses | Both miss at 0.085τ |
| --- | ---: | ---: | ---: | ---: | ---: |
| Depth 0.001 | 10% | 64 | 0 | 0 | 64 |
| Depth 0.001 | 20% | 63 | 0 | 1 | 64 |
| Equal speed | 10% | 0 | 64 | 0 | 8 |
| Equal speed | 20% | 0 | 64 | 0 | 18 |

## Inputs and reference

Draw 64 uniform unit-disk vectors $d$ and two independent uniforms $a,b\in[-1,1]$. Reuse each draw across models, baselines, and radii $r=0.1,0.2$. For the chosen nominal speed $V$, launch at $(u,v)=V[(0,-1)+rd]$. For the depth match, $V=\sqrt{6W(0,0.001)}$. The triangle starts at rest geometry with pinned base corners $(\pm(1+ra)/2,0)$ and apex $(0,H)$ for $H=1+rb$. This changes the rest edge map by at most $r$ in operator norm. Width cancels from the apex equations because mass and stiffness scale with area. This test preserves the centered pin geometry.

With horizontal displacement $Hx$ and height $Hq$, the corrected energy is $W=(x^2+q^2-1)^2+2x^2+(x^2+q^2-1)/2-\log q$. The matched neo-Hookean law is $5[(x^2+q^2-1)/2-\log q]$. Integrate $(x,q)''=-3\nabla W$ in time $t/H$, using RK4 with $d(t/H)=q\,ds$ and state $(x,\log q,u,v,t/H)$. Bisect the first zero of vertical speed. The code checks energy conservation and compares the log heights and times from $\Delta s=0.001$ and $0.0005$ to within $10^{-8}$.

The [reference calculation](neighbors.cpp) solves the two coupled backward Euler equations by Newton to the first reversal. It measures time-discretization error independently of the browser solver. Each [CSV row](neighbors.csv) records the first continuous turn's height ratio $q$, time $t$, and normal time scale $\tau=H/\sqrt{3W_{qq}(x,q)}$. The last three columns divide the minimum sampled height by the continuous minimum for $h=0.075\tau$, $0.085\tau$, and the fixed step. The local time scale uses the reference turn and would be unknown before a real simulation.

Regenerate from the repository root with

```bash
g++ -std=c++17 -O3 paraweb/gallery/refinement/neighbors.cpp -o .tools/apex-neighbors
.tools/apex-neighbors > paraweb/gallery/refinement/neighbors.csv
```

Use `node paraweb/gallery/refinement/check-neighbors.mjs` to compare the first two pairs per group against the upstream PolyFEM engine at the fixed time step. This checks 16 of the 512 rows.
