import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { isDeepStrictEqual } from 'node:util';
import { compareTraces } from '../playground/compare.js';
import { simulate } from '../playground/solver.js';
import { simulateWasm } from '../playground/wasm.js';
import { fixtures } from './playground-backend-fixtures.mjs';
import { collectRun } from './playground-backends.browser.mjs';

const bytes = await readFile(
  new URL('../playground/native/solver.wasm', import.meta.url),
);

test('only the WASM backend calls the compiled solve export', async (t) => {
  const scene = fixtures()[0].scene;
  const instantiate = WebAssembly.instantiate.bind(WebAssembly);
  const marker = new Error('test reached the compiled solve export');
  let calls = 0;
  t.mock.method(WebAssembly, 'instantiate', async (module, imports) => {
    const instance = await instantiate(module, imports);
    assert.equal(typeof instance.exports.solve, 'function');
    return {
      exports: {
        ...instance.exports,
        solve() {
          calls++;
          throw marker;
        },
      },
    };
  });
  assert.equal(simulate(scene).steps.length, scene.params.steps);
  assert.equal(calls, 0);
  await assert.rejects(
    simulateWasm(scene, undefined, bytes),
    (e) => e === marker,
  );
  assert.equal(calls, 1);
});

for (const fixture of fixtures()) {
  test(`exact JS/WASM parity for ${fixture.name}`, async () => {
    const js = await collectRun(simulate, fixture.scene);
    const wasm = await collectRun(
      (scene, progress) => simulateWasm(scene, progress, bytes),
      fixture.scene,
    );
    if (!isDeepStrictEqual(js, wasm))
      assert.fail(compareTraces(js, wasm).message);
    if (fixture.invalid) {
      assert.ok(js.error, 'expected invalid input to be rejected');
      return;
    }
    assert.equal(js.error, undefined);
    if (fixture.failure) {
      assert.equal(js.result.failure?.reason, fixture.failure);
      assert.ok(
        js.result.failure.iterations.length > 0,
        'expected a replayable partial step',
      );
    } else {
      assert.equal(js.result.failure, null);
      assert.equal(js.result.steps.length, (fixture.scene.params.statics ? 1 : fixture.scene.params.steps));
    }
    for (const step of js.result.steps) {
      for (const i of fixture.scene.pinned)
        assert.deepEqual(step.positions[i], fixture.scene.initial[i]);
    }
    if (fixture.contact) {
      const { steps } = js.result;
      const trials = steps.flatMap((step) =>
        step.iterations.flatMap((it) => it.trials),
      );
      assert.ok(
        trials.some(
          (trial) => !trial.accepted && trial.reason === fixture.contact,
        ),
        'expected contact backtracking',
      );
    }
    if (fixture.crossesGround !== undefined) {
      const crosses = js.result.steps.some((step) =>
        step.positions.some(([, y]) => y <= fixture.scene.params.groundY),
      );
      assert.equal(
        crosses,
        fixture.crossesGround,
        'expected correct ground-contact trajectory',
      );
    }
  });
}

test('ground and self-contact toggle their own barriers and continuous collision checks', async () => {
  const horizontal = fixtures().find(f => f.name === 'moving and fixed triangular bodies').scene;
  const falling = structuredClone(horizontal);
  falling.pinned = [];
  falling.velocities = falling.rest.map(() => [0, -5]);
  Object.assign(falling.params, { steps: 5, groundY: 0.8, dt: 0.04 });

  const nearby = structuredClone(horizontal);
  // One gap between the triangles and another gap above the floor, both inside dHat.
  nearby.rest = nearby.rest.map(([x, y], i) => [i < 3 ? x + 0.76 : x, y]);
  nearby.initial = structuredClone(nearby.rest);
  Object.assign(nearby.params, { steps: 1, groundY: 0.96, dt: 0.005 });
  const energies = [];
  for (const collision of [false, true]) {
    for (const selfCollision of [false, true]) {
      for (const scene of [horizontal, falling, nearby]) {
        Object.assign(scene.params, { collision, selfCollision });
        const result = simulate(scene);
        assert.equal(result.failure, null);
        assert.deepEqual(await simulateWasm(scene, undefined, bytes), result);
        const trials = result.steps.flatMap(step => step.iterations.flatMap(it => it.trials));
        if (scene === horizontal)
          assert.equal(trials.some(t => t.reason === 'Continuous contact bound'), selfCollision);
        if (scene === falling) {
          assert.equal(trials.some(t => t.reason === 'Ground contact'), collision);
          const crosses = result.steps.some(step => step.positions.some(([, y]) => y <= falling.params.groundY));
          assert.equal(crosses, !collision);
        }
        if (scene === nearby) energies.push(result.steps[0].iterations[0].energy);
      }
    }
  }
  const [free, self, ground, both] = energies;
  assert.ok(self > free && ground > free);
  assert.ok(Math.abs((self - free) + ground - both) < 1e-14);
});
