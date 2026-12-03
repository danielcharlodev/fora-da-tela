import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mover, ehParede } from '../src/colisao.js';

const mapa = ['#####', '#...#', '#...#', '#####'];

test('fora do mapa conta como parede', () => {
  assert.equal(ehParede(mapa, -1, 1), true);
  assert.equal(ehParede(mapa, 1, 99), true);
});

test('anda livre no chão', () => {
  assert.deepEqual(mover(mapa, { x: 2, z: 1.5 }, 0.5, 0, 0.3), { x: 2.5, z: 1.5 });
});

test('para na parede e desliza no outro eixo', () => {
  const p = mover(mapa, { x: 3.6, z: 1.5 }, 0.5, 0.2, 0.3);
  assert.equal(p.x, 3.6);
  assert.equal(p.z, 1.7);
});
