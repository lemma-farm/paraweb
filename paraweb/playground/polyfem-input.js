// Public PolyFEM input files shared by the browser CLI and desktop regression runs.
import { prepareScene } from './solver.js';

function nodalField(scene, values) {
  // On each P1 triangle the initial field is the unique affine interpolant
  // through its three user-supplied values. Body IDs choose the proper expression.
  return scene.triangles.map(([a, b, c], t) => {
    const [xa, ya] = scene.rest[a], [xb, yb] = scene.rest[b], [xc, yc] = scene.rest[c];
    const det = (xb-xa)*(yc-ya) - (xc-xa)*(yb-ya);
    const value = [0, 1].map(k => {
      const va = values[a][k], db = values[b][k]-va, dc = values[c][k]-va;
      if (!db && !dc) return va;
      const gx = (db*(yc-ya)-dc*(yb-ya))/det, gy = ((xb-xa)*dc-(xc-xa)*db)/det;
      return `(${va})+(${gx})*(x-(${xa}))+(${gy})*(y-(${ya}))`;
    });
    return { id: t+1, value };
  });
}
export function polyfemFiles(scene) {
  prepareScene(scene);
  const p = scene.params;
  const files = {};
  const displacements = scene.initial.map((pt,i) => pt.map((v,k) => v-scene.rest[i][k]));
  const fixed = new Set(scene.pinned);
  const geometry = [{mesh: 'sheet.obj', volume_selection: 'bodies.txt'}];
  files['sheet.obj'] = [...scene.rest.map(([x,y])=>`v ${x} ${y} 0`),
    ...scene.triangles.map(t => 'f '+t.map(i=>i+1).join(' '))].join('\n')+'\n';
  files['bodies.txt'] = scene.triangles.map((_,i)=>i+1).join('\n')+'\n';
  if (p.collision) {
    // PolyFEM's IPC obstacle reader represents the ground with a stationary mesh.
    const xs = [...scene.rest,...scene.initial].map(pt=>pt[0]);
    const travel = p.statics ? 0 : p.dt*p.steps*Math.max(...scene.velocities.map(v=>Math.abs(v[0])));
    const margin = 10*(1+p.dHat+Math.max(...xs)-Math.min(...xs)+travel);
    const a = Math.min(...xs)-margin, b = Math.max(...xs)+margin;
    files['ground.obj'] = `v ${a} ${p.groundY} 0\nv ${b} ${p.groundY} 0\nv ${(a+b)/2} ${p.groundY-margin} 0\nf 1 3 2\n`;
    geometry.push({mesh:'ground.obj',is_obstacle:true});
  }
  // PolyFEM adds rhs to the displacement residual. A positive y entry
  // therefore produces the requested downward acceleration.
  const boundary = {rhs:[0,p.gravity]};
  if (fixed.size) {
    files['fixed.txt'] = [...fixed].map(i=>[i,...displacements[i]].join(' ')).join('\n')+'\n';
    boundary.dirichlet_boundary=['fixed.txt'];
  }
  const loads = [];
  for (const [i, force] of (scene.forces ?? []).entries()) {
    if (!fixed.has(i) && force.some(value => value !== 0)) loads.push([i, ...force].join(' '));
  }
  if (loads.length) {
    files['loads.txt'] = loads.join('\n') + '\n';
    boundary.nodal_neumann_boundary = ['loads.txt'];
  }
  const mu = p.young/(2*(1+p.poisson)), lambda = 2*mu*p.poisson/(1-2*p.poisson);
  const material = {
    'trace-of-square': 'SpectralLog2D',
    'squared-strain-log': 'SquaredStrainLog2D',
    'squared-strain-neg-log': 'SquaredStrainNegLog2D',
    'balanced-squared-strain': 'BalancedSquaredStrain2D',
  }[p.logPenalty] ?? 'NeoHookean';
  const config = {
    geometry, space:{discr_order:1}, materials:{type:material,lambda,mu,rho:p.density},
    ...(p.statics ? {} : { time:{dt:p.dt,time_steps:p.steps,integrator:'ImplicitEuler'} }),
    boundary_conditions:boundary,
    initial_conditions:{
      solution:nodalField(scene,displacements),
      ...(p.statics ? {} : { velocity:nodalField(scene,scene.velocities.map((v,i)=>fixed.has(i)?[0,0]:v)) }),
    },
    contact:{
      enabled:p.collision || p.selfCollision === true,
      // Preserve standard desktop input whenever PolyFEM’s default pair filter suffices.
      ...(p.collision && p.selfCollision === false ? {self_contact:false} : {}),
      dhat:p.dHat, friction_coefficient:0, use_convergent_formulation:false,
    },
    solver:{
      linear:{solver:'Eigen::SparseLU'}, advanced:{lump_mass_matrix:true},
      contact:{barrier_stiffness:p.kappa/(p.dHat*p.dHat)},
      nonlinear:{norm_type:"Euclidean",grad_norm_tol:p.tolerance, max_iterations:p.maxNewton,
        line_search:{method:'Armijo',step_ratio:p.shrink,max_step_size_iter:p.maxTrials,max_step_size_iter_final:p.maxTrials,Armijo:{c:p.armijo}}},
    }, output:{directory:'frames',json:'stats.json',paraview:{async:false}, data:{solution:'solution.txt',advanced:{reorder_nodes:true}}},
  };
  files['input.json']=JSON.stringify(config);
  return files;
}
