// The same presets drive the gallery thumbnails, captions and deep links.
export const stories = [
  {
    tag:'Motion', title:'A flip that passes the area test', case:'radial', x:10,
    finding:'Both triangles end with positive area. One jumps to a half-turn. The straight path between its two poses hits zero area.',
    fact:'A half-turn in one step',
  },
  {
    tag:'Newton', title:'A tiny twist picks the angle', case:'focus', parameter:1e-5, angle:.2, aspect:1, subdivisions:1,
    finding:'Aim three corners at nearly one point and rotation becomes almost free. The next Newton move is far too large.',
    fact:'1/16,384 of a Newton step',
  },
  {
    tag:'Motion', title:'A turn 218 times too high', case:'kick', x:1.5, n:96,
    finding:'Every Newton move passes at full length. The time grid still misses the sharpest part of the rebound.',
    fact:'96 steps · full Newton moves',
  },
  {
    tag:'Geometry', title:'The vanishing wedge', case:'survey', pair:'fan-60', metric:'minJ', cut:.01, group:2,
    finding:'The center nearly hits the base first. Two steps later all four wedges have collapsed into a narrow band.',
    fact:'0.0029% of its original area',
  },
  {
    tag:'Newton', title:'A condition number of one fools Newton', case:'flat', x:1e-8,
    finding:'Both curvatures are equally tiny. The inverse amplifies a modest force even though the condition number is one.',
    fact:'Zero initial speed',
  },
  {
    tag:'Robustness', title:'A 1% stretch changes everything', case:'spin', parameter:1e-8, q:.5,
    finding:'Changing the kick leaves the soft rotation intact. Changing the shape spoils the cancellation that created it.',
    fact:'96 velocity changes',
  },
  {
    tag:'Geometry', title:'The hinge that crosses zero', case:'survey', pair:'hinge-42', metric:'alpha', cut:.125, group:2,
    finding:'One corner is fixed. The free edge sweeps so far that straight interpolation inverts the triangle between frames.',
    fact:'One pin, two moving corners',
  },
  {
    tag:'Robustness', title:'A clamp makes both laws backtrack', case:'nearby', name:'strip', center:1,
    finding:'Motion near the clamp creates steep strain across a short edge. Both solvers still backtrack in 45 of 48 perturbed pairs.',
    fact:'20% perturbations',
  },
  {
    tag:'Motion', title:'A thousand steps still miss the turn', case:'depth', x:.0001, n:1000,
    finding:'Calibrate each kick to reach the same height. Both rebounds remain much too shallow, even on the finest editor grid.',
    fact:'The true height is 0.0001',
  },
  {
    tag:'Geometry', title:'The diagonal that nearly folds', case:'survey', pair:'square-17', metric:'alpha', cut:.125, group:2,
    finding:'The same kick crushes one half of a square under corrected strain. The matched neo-Hookean material resists collapse much sooner.',
    fact:'Two triangles, one fixed edge',
  },
  {
    tag:'Newton', title:'Slow search, fast motion', case:'survey', pair:'free-15', metric:'alpha', cut:.125, group:1,
    finding:'One law needs a 1/1,024 step and the other accepts half. Both motions change substantially when we halve the time step.',
    fact:'Speed 3, no constraints',
  },
  {
    tag:'Motion', title:'Different clocks, matching rebounds', case:'window', x:.0001, n:128,
    finding:'Near collapse both laws push back roughly like inverse height. Use each material’s local stiffness to scale time and their errors nearly coincide.',
    fact:'Zoom in on the turn',
  },
  {
    tag:'Robustness', title:'A sideways kick tests the rule', case:'oblique',
    finding:'Widen the base, change the height and tilt the kick. Scaling time by stiffness at the turn still predicts which rebounds miss.',
    fact:'128 paired perturbations',
  },
  {
    tag:'Geometry', title:'A full step can still go astray', case:'survey', pair:'free-94', metric:'difference', cut:.25, group:0,
    finding:'Both laws take full Newton steps, yet their deformation changes by more than one unit under time refinement.',
    fact:'A freely flying triangle',
  },
  {
    tag:'Newton', title:'Motion without a preferred angle', case:'focus', parameter:0, angle:0, aspect:1, subdivisions:1,
    finding:'Aim exactly at the origin. Both triangles first shrink without turning, then the next predictor sends them through the center.',
    fact:'Zero twist',
  },
];

export function storyRows(story,data) {
  const which = story.case;
  const source = which==='spin' || which==='focus' ? 'transfer' :
    ['nearby','survey','oblique'].includes(which) ? which : 'families';
  return ['matched','balanced'].map(m=>data[source].find(r=>{
    if (r.material!==m) return false;
    if (source==='survey') return r.shape+'-'+r.i===story.pair;
    if (source==='nearby') return r.name===story.name && r.radius===0;
    if (source==='oblique') return r.case==='depth' && r.r===.2 && r.i===0;
    if (source==='transfer') return r.family===which && r.parameter===story.parameter &&
      (which==='focus' ? r.angle===story.angle && r.aspect===1 && r.subdivisions===1 : r.q===story.q);
    return r.family===which && r.n===(story.n??1) && r.x===story.x &&
      !r.offset && !r.spin && (which!=='kick'||r.mu===1);
  }));
}

export function storyURL(story) {
  const query = new URLSearchParams({case:story.case});
  for (const k of ['angle','x','pair','metric','cut','group','n','name','q','center']) {
    if (story[k]!=null) query.set(k,story[k]);
  }
  if ((story.tag==='Newton' && story.parameter!==0) || ['spin','nearby'].includes(story.case)) query.set('view','newton');
  if (story.parameter!=null) query.set('x',story.parameter);
  if (story.case==='window') { query.set('target',story.x); query.set('x',story.n); }
  return '?'+query;
}
