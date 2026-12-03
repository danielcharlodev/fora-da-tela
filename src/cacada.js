// Motor do Ato 3: carrega cada local, cérebro do monstro, pistas, esconderijos e morte do jogador.
import * as ui from './ui.js';
import { MAPAS } from './mapas.js';
import { NIVEIS } from './niveis.js';
import { criarPista } from './mundo.js';
import { caminho, enxerga, blocosLivres } from './colisao.js';
import { H } from './estado.js';
import { salvar } from './salvar.js';
import { efeito } from './audio.js';

const ALCANCE_PISTA = 1.0;
const sorteio = (lista) => lista[Math.floor(Math.random() * lista.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ctx: { d (diretor), e (estado), irPara, pos, mostrarJogador, sinais: {movendo, devagar}, aoTerminar }
export function criarCacada(ctx) {
  const { d, e, irPara, pos, mostrarJogador, sinais } = ctx;
  let idx = 0, nivel = null, pistas = [], monstro = null, ia = null;
  let escondido = false, ocupado = true, tempoFala = 4;

  function soltarMonstro(x, z, espera = 2.5) {
    monstro = d.ator('monstro', x, z);
    ia = { modo: 'espera', t: espera, rota: [], tRota: 0, ultimo: null, perdido: 0, ponto: null, busca: 0 };
  }

  async function carregar(i, comIntro) {
    ocupado = true;
    idx = i;
    nivel = NIVEIS[i];
    e.nivel = i;
    if (comIntro) salvar({ tipo: 'nivel', nivel: i }, e);
    await ui.escurecer(comIntro ? nivel.nome.toUpperCase() : 'VOCÊ MORREU');
    await ui.esperar(comIntro ? 900 : 1400);
    d.limpar();
    escondido = false;
    monstro = ia = null;
    mostrarJogador(true);
    irPara(nivel.mapa, ...nivel.spawn);
    e.minutos = H(27);
    e.voz = nivel.voz;
    d.setLuz(nivel.luz);
    await d.dimensao(nivel.dimensao, 0.01);
    for (const [x, z, s] of nivel.rastros ?? []) d.sangue(x, z, s);
    pistas = nivel.pistas.map((p) => {
      const mesh = d.adicionar(criarPista());
      mesh.position.set(p.x, 0.04, p.z);
      return { ...p, mesh, coletada: false };
    });
    if (!comIntro) nivel.restaurar?.(d);
    await ui.clarear();

    if (comIntro) {
      const m = await nivel.intro(ctx);
      if (m) {
        // Depois de matar, ele some num clarão e reaparece longe: o jogador tem tempo de fugir.
        d.flash('#000000', 500);
        m.position.set(nivel.monstro.inicio[0], 0.03, nivel.monstro.inicio[1]);
        monstro = m;
        ia = { modo: 'espera', t: 4, rota: [], tRota: 0, ultimo: null, perdido: 0, ponto: null, busca: 0 };
      }
    } else if (!nivel.monstro.aposPrimeiraPista) {
      soltarMonstro(...nivel.monstro.inicio, 3);
    }
    ocupado = false;
  }

  async function morrer(texto) {
    if (ocupado) return;
    ocupado = true;
    if (texto) ui.aviso(texto);
    efeito('morte');
    d.flash('#b00000', 400);
    d.tremer(0.5, 1);
    mostrarJogador(false);
    d.sangue(pos.x, pos.z, 1.4);
    await ui.esperar(1200);
    await carregar(idx, false);
  }

  // ---------- Cérebro do monstro ----------
  function update(dt) {
    if (ocupado || !ia || ui.ocupado()) return;
    const tiles = MAPAS[nivel.mapa].tiles;
    const cfg = nivel.monstro;
    const m = monstro.position;
    const perto = dist(m, pos);

    if (ia.modo === 'espera') { ia.t -= dt; if (ia.t <= 0) ia.modo = 'patrulha'; return; }

    const ve = !escondido && perto < cfg.visao && enxerga(tiles, m, pos);
    const ouve = !escondido && sinais.movendo && perto < (sinais.devagar ? 1.0 : 3.2) * cfg.audicao;
    if (ve) { ia.modo = 'cacando'; ia.ultimo = { ...pos }; ia.perdido = 0; }
    else if (ia.modo === 'cacando') { ia.perdido += dt; if (ia.perdido > 1.5) { ia.modo = 'procurando'; ia.busca = 0; } }
    else if (ouve) { ia.modo = 'procurando'; ia.ultimo = { ...pos }; ia.busca = 0; }

    // Pegou o jogador. Escondido só é pego se o monstro viu ele entrar no armário.
    if (escondido) { if (ia.modo === 'cacando' && perto < 2.5) return morrer('Ele viu você entrar no armário.'); }
    else if (perto < 0.6) return morrer();

    // Para onde ir.
    if (ia.modo === 'patrulha' && (!ia.ponto || dist(m, ia.ponto) < 0.3)) { ia.ponto = sorteio(blocosLivres(tiles)); ia.tRota = 0; }
    if (ia.modo === 'procurando' && dist(m, ia.ultimo) < 0.4) {
      ia.busca += dt;
      if (ia.busca > 2.5) { ia.modo = 'patrulha'; ia.ponto = null; }
    }
    const destino = ia.modo === 'patrulha' ? ia.ponto : ia.ultimo;
    const vel = cfg.vel * (ia.modo === 'patrulha' ? 0.55 : 1);

    let alvo;
    if (ia.modo === 'cacando' && ve && perto < 1.5) {
      alvo = pos; // reta final, sem grade
    } else {
      ia.tRota -= dt;
      if (ia.tRota <= 0) { ia.rota = caminho(tiles, m, destino); ia.tRota = 0.35; }
      while (ia.rota.length && dist(m, ia.rota[0]) < 0.1) ia.rota.shift();
      alvo = ia.rota[0];
    }
    if (alvo) {
      const dx = alvo.x - m.x, dz = alvo.z - m.z, n = Math.hypot(dx, dz) || 1;
      const passo = Math.min(n, vel * dt);
      m.x += (dx / n) * passo;
      m.z += (dz / n) * passo;
      if (Math.abs(dx) > 0.01) monstro.scale.x = dx < 0 ? -1 : 1;
    }

    // O monstro fala enquanto caça (a voz dele evolui a cada local).
    tempoFala -= dt;
    if (tempoFala <= 0 && ia.modo !== 'patrulha') {
      const fala = sorteio(nivel.falas(e));
      ui.grito(fala);
      ctx.falar?.(fala, e.voz);
      tempoFala = 6 + Math.random() * 4;
    }
  }

  // ---------- Interações ----------
  function alvoExtra(p) {
    if (ocupado) return null;
    const pista = pistas.find((x) => !x.coletada && dist(x, p) < ALCANCE_PISTA);
    return pista ? { tipo: 'pista', pista, x: pista.x, z: pista.z } : null;
  }

  const coletadas = () => pistas.filter((p) => p.coletada).length;
  const todas = () => coletadas() === pistas.length;

  async function interagir(alvo) {
    if (alvo.tipo === 'pista') {
      alvo.pista.coletada = true;
      alvo.pista.mesh.visible = false;
      await ui.dialogo(alvo.pista.texto);
      if (!monstro && nivel.monstro.aposPrimeiraPista) {
        ui.grito('Achei você.');
        soltarMonstro(...nivel.monstro.inicio, 1.5);
      }
      if (todas()) ui.aviso(idx === NIVEIS.length - 1 ? 'Vá até o terminal.' : 'Todas as pistas! Saia pela porta.');
      return;
    }
    if (alvo.c === 'h') {
      escondido = !escondido;
      mostrarJogador(!escondido);
      return;
    }
    if (alvo.c === 'T') {
      if (!todas()) return ui.dialogo([['', 'O terminal pede uma senha. Procure mais pistas.']]);
      ocupado = true;
      await nivel.final(ctx);
      return ctx.aoTerminar();
    }
    return ui.dialogo([['Você', 'Não dá tempo pra isso.']]);
  }

  async function porta() {
    if (idx === NIVEIS.length - 1) return ui.dialogo([['Você', 'Não. A resposta tá aqui dentro.']]);
    if (!todas()) return ui.dialogo([['Você', 'Ainda não achei tudo aqui.']]);
    await carregar(idx + 1, true);
  }

  const rotulo = (alvo) => (alvo.tipo === 'pista' ? 'Examinar'
    : alvo.c === 'h' ? (escondido ? 'Sair do armário' : 'Esconder no armário')
      : alvo.c === 'T' ? 'Terminal' : 'Olhar');

  return {
    iniciar: () => carregar(0, true),
    update,
    alvoExtra,
    interagir,
    porta,
    rotulo,
    podeAndar: () => !escondido && !ocupado,
    hud: () => ({ titulo: nivel?.nome ?? '', sub: `Pistas ${coletadas()}/${pistas.length}${escondido ? ' · escondido' : ''}`, energia: null }),
    pular: (i) => carregar(i, true), // testes
  };
}
