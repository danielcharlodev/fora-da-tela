import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatarHora, periodo, custoTarefa, energiaAoDormir, H } from '../src/estado.js';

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
