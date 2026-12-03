import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatarHora, periodo, custoTarefa, energiaAoDormir, nivelEstranheza, finalDoJogo, nivelRaiva, H,
} from '../src/estado.js';

test('Ato 4: força alta = fuga; baixa = presa', () => {
  assert.equal(finalDoJogo(10), 'fuga');
  assert.equal(finalDoJogo(9), 'preso');
});

test('Ato 4: raiva sobe com o tempo', () => {
  assert.deepEqual([nivelRaiva(10), nivelRaiva(90), nivelRaiva(200)], [0, 1, 2]);
});

test('IA fica estranha com uso e com os dias, entre 0 e 3', () => {
  assert.equal(nivelEstranheza(0, 4), 0);
  assert.equal(nivelEstranheza(2, 4), 1);
  assert.equal(nivelEstranheza(0, 6), 2);
  assert.equal(nivelEstranheza(9, 6), 3);
});

test('no dia 6, fazer tudo na mão é impossível (mais de 100 de energia)', () => {
  assert.ok(custoTarefa(6) * 3 > 100);
});

test('formata hora, inclusive depois da meia-noite', () => {
  assert.equal(formatarHora(H(6, 30)), '06:30');
  assert.equal(formatarHora(H(25, 5)), '01:05');
});

test('períodos do dia', () => {
  assert.equal(periodo(H(7, 59)), 'manha');
  assert.equal(periodo(H(8)), 'trabalho');
  assert.equal(periodo(H(17)), 'noite');
});

test('trabalho cansa mais a cada dia; dia 3 quase zera a energia', () => {
  assert.equal(custoTarefa(1) * 3, 60);
  assert.equal(100 - custoTarefa(3) * 3, 10);
});

test('dormir cedo recupera mais, sem passar de 100', () => {
  assert.equal(energiaAoDormir(25, H(22)), 100);
  assert.equal(energiaAoDormir(25, H(23, 30)), 80);
});
