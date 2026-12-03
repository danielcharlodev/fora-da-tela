import { test } from 'node:test';
import assert from 'node:assert/strict';
import { caminho, enxerga, blocosLivres } from '../src/colisao.js';

const mapa = [
  '#####',
  '#...#',
  '#.#.#',
  '#...#',
  '#####',
];

test('caminho contorna a parede do meio', () => {
  const rota = caminho(mapa, { x: 1.5, z: 1.5 }, { x: 3.5, z: 3.5 });
  assert.equal(rota.length, 4);
  assert.deepEqual(rota.at(-1), { x: 3.5, z: 3.5 });
});

test('sem caminho até uma parede', () => {
  assert.deepEqual(caminho(mapa, { x: 1.5, z: 1.5 }, { x: 2.5, z: 2.5 }), []);
});

test('parede bloqueia a visão; corredor livre não', () => {
  assert.equal(enxerga(mapa, { x: 1.5, z: 2.5 }, { x: 3.5, z: 2.5 }), false);
  assert.equal(enxerga(mapa, { x: 1.5, z: 1.5 }, { x: 3.5, z: 1.5 }), true);
});

test('blocos livres', () => {
  assert.equal(blocosLivres(mapa).length, 8);
});
