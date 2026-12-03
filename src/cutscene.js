// "Diretor" das cutscenes: cria atores, move, anima a dimensao, treme a câmera, apaga luzes.
// Tudo retorna Promise, então uma cena é escrita como uma sequência de "await".
import * as THREE from 'three';
import { criarPessoa, criarMonstro, criarSangue } from './mundo.js';

const lerp = (a, b, t) => a + (b - a) * t;
const quadro = () => new Promise(requestAnimationFrame);

// h: ganchos do main.js — { cena, setDimensao, getDimensao, setFoco, tremer, setLuz, flash }
export function criarDiretor(h) {
  const atores = new Set();
  const extras = new Set();

  function ator(tipo, x, z) {
    const m = tipo === 'monstro' ? criarMonstro() : criarPessoa(tipo);
    m.position.set(x, 0.03, z);
    h.cena.add(m);
    atores.add(m);
    return m;
  }

  function sangue(x, z, escala = 1) {
    const m = criarSangue();
    m.position.set(x, 0.025, z);
    m.scale.setScalar(escala);
    h.cena.add(m);
    extras.add(m);
    return m;
  }

  // Qualquer objeto extra (pistas etc.), removido no limpar().
  function adicionar(m) {
    h.cena.add(m);
    extras.add(m);
    return m;
  }

  function luz(cor, x, z, intensidade) {
    const l = new THREE.PointLight(cor, intensidade, 6, 1.5);
    l.position.set(x, 0.8, z);
    h.cena.add(l);
    extras.add(l);
    return l;
  }

  // Chama fn(t) a cada quadro, com t indo de 0 a 1 em "segundos".
  async function animar(segundos, fn) {
    const inicio = performance.now();
    for (;;) {
      await quadro();
      const t = Math.min(1, (performance.now() - inicio) / 1000 / segundos);
      fn(t);
      if (t >= 1) return;
    }
  }

  // Move um ator (ou um objeto {x, z}, como a posição do jogador) até (x, z).
  async function mover(alvo, x, z, velocidade = 2) {
    const p = alvo.position ?? alvo;
    let antes = performance.now();
    for (;;) {
      await quadro();
      const agora = performance.now();
      const dt = Math.min((agora - antes) / 1000, 0.05);
      antes = agora;
      const dx = x - p.x, dz = z - p.z, dist = Math.hypot(dx, dz);
      if (dist < 0.02) { p.x = x; p.z = z; return; }
      const passo = Math.min(dist, velocidade * dt);
      p.x += (dx / dist) * passo;
      p.z += (dz / dist) * passo;
      if (alvo.scale && Math.abs(dx) > 0.01) alvo.scale.x = dx < 0 ? -1 : 1;
    }
  }

  function dimensao(alvo, segundos) {
    const inicio = h.getDimensao();
    return animar(segundos, (t) => h.setDimensao(lerp(inicio, alvo, t)));
  }

  function matar(m) {
    m.userData.morto = true;
    m.material = m.material.clone();
    m.material.color.set(0xff7070);
  }

  function reviver(m) {
    m.userData.morto = false;
    m.material.color.set(0xffffff);
  }

  function limpar() {
    for (const m of [...atores, ...extras]) h.cena.remove(m);
    atores.clear();
    extras.clear();
    h.setFoco(null);
    h.setLuz(1);
  }

  function aplicarDimensao(d) {
    for (const m of atores) {
      if (m.userData.morto) m.rotation.set(-Math.PI / 2, 0, Math.PI / 2); // caído de lado
      else m.rotation.x = lerp(-Math.PI / 2, 0, d);
    }
  }

  return {
    ator, sangue, luz, adicionar, animar, mover, dimensao, matar, reviver, limpar, aplicarDimensao,
    foco: h.setFoco, tremer: h.tremer, setLuz: h.setLuz, flash: h.flash,
  };
}
