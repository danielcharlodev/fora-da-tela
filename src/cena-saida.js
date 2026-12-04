// Transição — A Saída. O monstro sai da tela e mata a primeira vítima (o vizinho).
// dimensao: 0 -> 0.3. Ao final começa o Ato 3.
import * as ui from './ui.js';
import { H } from './estado.js';
import { efeito } from './audio.js';

const lerp = (a, b, t) => a + (b - a) * t;

export async function cenaSaida({ d, e, irPara, pos, mostrarJogador }) {
  // 1. Escritório vazio, madrugada. Só o monitor dele aceso.
  await ui.escurecer('03:00');
  e.minutos = H(27);
  irPara('escritorio', 7.5, 7.4);
  mostrarJogador(false);
  d.setLuz(0.12);
  d.foco({ x: 2.5, z: 2.6 });
  const tela = d.luz(0xff2020, 2.5, 1.7, 0);
  await ui.clarear();
  await d.animar(2.5, (t) => { tela.intensity = (Math.sin(t * 45) > 0 ? 5 : 1.5) * t; });
  await ui.dialogo([['', 'O escritório está vazio.'], ['', 'Só um monitor continua aceso.']]);

  d.tremer(0.12, 3);
  const monstro = d.ator('monstro', 2.5, 1.9);
  monstro.scale.setScalar(0.05);
  await Promise.all([
    d.animar(3, (t) => monstro.scale.setScalar(lerp(0.05, 1, t))),
    d.mover(monstro, 2.5, 2.9, 0.35),
    d.dimensao(0.1, 3),
  ]);
  tela.intensity = 0;
  await ui.dialogo([['', 'Alguma coisa sai da tela.']]);
  d.foco(null);
  d.foco(monstro.position);
  await d.mover(monstro, 7.5, 7.9, 2.2);
  d.limpar();

  // 2. Quarto. O celular vibra.
  await ui.escurecer();
  irPara('casa', 2.5, 1.5);
  mostrarJogador(true);
  d.setLuz(0.35);
  await ui.clarear();
  await ui.dialogo([['', 'O celular vibra no escuro.']]);
  await ui.chat([['ia', '!Acorda.'], ['ia', '!Vem pra rua.'], ['ia', '!Quero te mostrar uma coisa.']]);

  // 3. Rua. O vizinho com o rádio.
  await ui.escurecer();
  e.mortos.vizinho = true; // esconde o NPC normal; a cena usa um ator no lugar
  irPara('rua', 4.5, 5.6);
  const vizinho = d.ator('vizinho', 13.5, 6.6);
  const radio = d.luz(0x60ff90, 13.9, 6.6, 0.8);
  await ui.clarear();
  await d.mover(pos, 4.5, 6.5, 2);
  await d.mover(pos, 12.4, 6.5, 2.5);
  await ui.dialogo([
    ['Vizinho', 'Rapaz? Você também acordou com isso?'],
    ['Vizinho', 'O rádio... tá falando o seu nome.'],
    ['Rádio', '...chhh... v-vem... vem pra rua... chhh...'],
  ], null, (quem) => quem === 'Rádio' && efeito('estatica'));

  // 4. A morte.
  d.tremer(0.1, 1.5);
  d.dimensao(0.2, 1.5);
  const m = d.ator('monstro', 29.5, 7.5);
  await d.mover(m, 14.3, 6.6, 9);
  efeito('morte');
  d.flash('#b00000', 300);
  d.tremer(0.4, 1.2);
  d.matar(vizinho);
  d.sangue(13.5, 6.6, 1.6);
  radio.intensity = 0;
  await ui.esperar(500);
  d.flash('#b00000', 250);
  d.sangue(14.2, 7.0, 1.0);
  d.sangue(12.9, 6.1, 0.7);
  await ui.esperar(900);
  await ui.dialogo([['Vizinho', 'Cor... re...']]);
  e.ultimasPalavras.vizinho = 'Corre.';

  // 5. O monstro olha para ele. O mundo ganha profundidade.
  await d.dimensao(0.3, 2.5);
  await d.mover(m, 13.6, 6.5, 0.5);
  m.scale.x = -1;
  await ui.dialogo([['Você', '...']]);
  d.flash('#000000', 600);
  await ui.escurecer('ATO 3 — A CAÇADA');
  d.limpar();
}
