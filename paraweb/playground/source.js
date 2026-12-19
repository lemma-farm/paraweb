import { encodeState } from './state.js';
import spectralReference from '../tests/reference/polyfem-spectral.json';
import references from '../tests/reference/polyfem-upstream.json';
import traceAdapter from '../polyfem-wasm/trace.cpp?raw';
import spectralPatch from '../polyfem-wasm/spectral-log.patch?raw';
import polyfemPatch from '../polyfem-wasm/polyfem.patch?raw';
import polysolvePatch from '../polyfem-wasm/polysolve.patch?raw';
import compactC from './native/solver.c?raw';
import barrierCxx from './upstream/barrier-functions.inc?raw';
import backtracking from './upstream/backtracking.cpp?raw';
import serial from '../polyfem-wasm/serial/serial.hpp?raw';
import ipcLicense from './upstream/IPC-Toolkit-LICENSE.txt?raw';
import polysolveLicense from './upstream/PolySolve-LICENSE.txt?raw';
import './source.css';

const polyfem = 'https://github.com/polyfem/polyfem/blob/' + references.revision;
const polysolve = 'https://github.com/polyfem/polysolve/blob/2c110641867c01de40418b56f2586f590c17c862';
const ipc = 'https://github.com/ipc-sim/ipc-toolkit/blob/dff05854d74617f1e21ccb2bb321c45d7b4c6802';
const repo = 'https://github.com/lemma-farm/paraweb/tree/main/paraweb';

const moduleUrl = import.meta.url;
const notices = new URL('../polyfem-engine/THIRD-PARTY-NOTICES.txt', moduleUrl);

export function renderSource(panel) {
  panel.innerHTML = `<article class="source-notes">
    <h2>C/C++ source</h2>
    <h3>PolyFEM reference solver</h3>
    <p>The PolyFEM backend cross-compiles the upstream C++ solver at <code>76205bfd</code> with Emscripten. By default PolyFEM assembles its P1 neo-Hookean material and advances it with implicit Euler. IPC Toolkit builds its collision set and evaluates contact. PolySolve computes the sparse Newton update and runs its line search. The playground supplies the scene as native input files in browser memory. <a href="${polyfem}/src/polyfem/assembler/NeoHookeanElasticity.cpp">Material</a> · <a href="${polyfem}/src/polyfem/time_integrator/ImplicitEuler.cpp">Time integrator</a> · <a href="${polyfem}/src/polyfem/solver/forms/BarrierContactForm.cpp">Contact</a> · <a href="${polysolve}/src/polysolve/nonlinear/line_search/LineSearch.cpp">Line search</a></p>
    <p>With C = FᵀF, both materials use μ/2 · tr(C − I − log C). The default adds λ/8 · [tr(log C)]². The optional <strong>Trace of square</strong> material adds λ/8 · tr((log C)²). We added the 2D energy as SpectralLog2D in PolyFEM’s GenericElastic assembler. PolyFEM differentiates that energy for stress and the Newton Hessian. The compact solvers use analytic derivatives. For an area-preserving stretch the default λ term vanishes, while the spectral term penalizes unequal stretches. <a class="spectral-example">Replay an area-preserving stretch</a>. <a href="${repo}/polyfem-wasm/spectral-log.patch">Material implementation and registration</a></p>
    <p>We compile for one worker with Eigen’s SparseLU and disable Python, shape optimization and optional desktop linear solvers. Our adapter executes parallel loops serially. Fixed-width integers replace platform-dependent integer sizes. For a collision-limited step, PolySolve on desktop rounds the step bound downward. WebAssembly has fixed rounding, so the port uses a fused multiply-add to detect upward rounding and moves the result one representable value toward zero only when needed. The portable SVD path also avoids x86 instructions and floating-point exception flags. The trace hooks capture the upstream solver’s own vectors and decisions. <a href="${repo}/polyfem-wasm">Build and patches</a></p>
    <p>The editor writes one affine initial field per rest triangle, a table of prescribed displacements for fixed nodes, and a stationary obstacle edge for ground contact. We convert returned displacements to world positions in input-node order. When all nodes are fixed, the adapter returns that prescribed position at every step with zero velocities and zero Newton iterations.</p>
    <p><strong>PolyFEM (JavaScript)</strong> is a second link of the same upstream C++ objects, generated with Emscripten and Binaryen. <strong>Compare PolyFEM</strong> runs both versions on your scene and compares every recorded field, including failed steps. The first difference is displayed with its trace location. <a href="${repo}/polyfem-wasm/build-js.py">JavaScript link recipe</a> · <a href="${notices.href}">Third-party notices</a></p>
    <h3>Compact C and JavaScript solvers</h3>
    <p>The compact WebAssembly backend compiles the original IPC Toolkit barrier energy and its first two derivatives at <code>dff05854</code>. A scalar adapter evaluates these on normalized squared distance and applies the contact stiffness. Our backtracking wrapper follows PolySolve’s step-length update and Armijo inequality. <a href="${ipc}/src/ipc/barrier/barrier.cpp">Original barrier templates</a> · <a href="${polysolve}/src/polysolve/nonlinear/line_search/Armijo.cpp">Original acceptance test</a></p>
    <p>We wrote the compact P1 assembly, pair enumeration, continuous collision check, dense shifted Cholesky solve, time-step loop and trace collection. The compact JavaScript implementation shares input preparation with compact C and computes its own updates. The compact and full solvers use different contact and Newton strategies, so their iteration histories can differ on the same scene.</p>
    <h3>Checks against desktop PolyFEM</h3>
    <p>We ran these scenes through the desktop executable and the upstream Wasm build with the same inputs. Across 29 time steps, the largest nodal coordinate difference was 2.22 × 10⁻¹⁶ mesh units. The solvers accepted the same number of Newton updates in every step, 83 in total. Each accepted step length agreed within 10⁻⁶. Open a scene to inspect its first Newton update. <a href="${repo}/tests/reference">Inputs and verification script</a></p>
    <table><thead><tr><th>Native reference scene</th><th>Steps</th><th>Accepted updates</th></tr></thead><tbody></tbody></table>
    <p><strong>Compare compact C and JS</strong> checks your scene’s complete numerical trace for exact equality, including coordinates, residuals, energies, Newton directions and line-search decisions.</p>
    <h3>Inspect the shipped source</h3>
    <label>File <select class="source-file"></select></label><pre tabindex="0"><code></code></pre>
  </article>`;
  panel.querySelector('.spectral-example').href = encodeState(spectralReference.cases[0].scene,
    { mode: 'replay', step: 1, iteration: 0, trial: 0, detail: true, settings: true });
  const body = panel.querySelector('tbody');
  for (const reference of references.cases) {
    const row = body.insertRow(),
      link = document.createElement('a');
    link.href = encodeState(
      { ...reference.scene, backend: 'polyfem' },
      { mode: 'replay', step: 1, iteration: 0, trial: 0, detail: true },
    );
    link.textContent = {
      'clamped-triangle':'Clamped triangle', 'ground-impact':'Ground impact',
      'ccd-ground-impact':'Fast ground impact', 'interior-pin-and-detached-island':'Interior pin and detached triangle',
    }[reference.id];
    row.insertCell().append(link);
    row.insertCell().textContent = reference.scene.params.steps;
    row.insertCell().textContent = reference.frames.reduce((n,f)=>n+(f.acceptedAlphas?.length??0),0);
  }
  const sources = {
    'trace.cpp · browser trace adapter': traceAdapter,
    'PolyFEM · browser portability and tracing': polyfemPatch,
    'PolyFEM · spectral material': spectralPatch,
    'PolySolve · complete source patch': polysolvePatch,
    'solver.c · compact solver': compactC,
    'IPC Toolkit · original barrier templates': barrierCxx,
    'backtracking.cpp · compact Armijo wrapper': backtracking,
    'serial.hpp · single-worker scheduling': serial,
    'IPC Toolkit · MIT license': ipcLicense,
    'PolySolve · MIT license': polysolveLicense,
  };
  const chooser = panel.querySelector('.source-file'),
    code = panel.querySelector('pre code');
  for (const name of Object.keys(sources)) chooser.add(new Option(name, name));
  const select = () => {
    code.textContent = sources[chooser.value];
  };
  chooser.addEventListener('change', select);
  select();
}
