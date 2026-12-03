// Ato 3 — A Caçada. Cada local: uma morte (cutscene), pistas, esconderijos e um monstro mais forte.
// "falas" é como o monstro fala naquele ponto da história (a `voz` sobe de 0.2 a 0.7).
import * as ui from './ui.js';
import { efeito } from './audio.js';

// Morte brutal padrão: flashes vermelhos, tremor, sangue, últimas palavras.
async function morte(d, vitima, x, z, quem, ultimas) {
  efeito('morte');
  d.flash('#b00000', 300);
  d.tremer(0.45, 1.3);
  d.matar(vitima);
  d.sangue(x, z, 1.7);
  await ui.esperar(450);
  d.flash('#b00000', 250);
  d.sangue(x + 0.7, z + 0.3, 1.0);
  d.sangue(x - 0.5, z - 0.4, 0.8);
  await ui.esperar(900);
  await ui.dialogo([[quem, ultimas]]);
}

// Coloca de volta o corpo da vítima quando o jogador morre e recomeça o local.
function corpo(d, id, x, z) {
  const c = d.ator(id, x, z);
  d.matar(c);
  d.sangue(x, z, 1.7);
}

export const NIVEIS = [
  {
    nome: 'Casa', mapa: 'casa', dimensao: 0.35, luz: 0.45, voz: 0.2,
    spawn: [6.5, 7.4],
    monstro: { inicio: [11.5, 3.5], vel: 1.8, visao: 4, audicao: 1 },
    pistas: [
      { x: 3.5, z: 2.5, texto: [['', 'No seu computador, o chat do ASSISTENTE ainda aberto.'], ['', 'Uma linha no fim: "origem: ASSIST-01 / Data Center Norte".']] },
      { x: 9.5, z: 7.5, texto: [['', 'O celular da sua mãe, no chão.'], ['', 'A última mensagem foi "sua": "Mãe, vem pra sala."'], ['Você', 'Eu não mandei isso...']] },
    ],
    falas: () => ['...chhhhh...', '...kkzzzt...', '*estática*'],
    restaurar: (d) => corpo(d, 'mae', 4.5, 7.5),
    async intro({ d, e }) {
      const mae = d.ator('mae', 4.5, 7.5);
      await ui.dialogo([
        ['Você', 'Mãe! MÃE!'],
        ['Mãe', 'Filho? O que aconteceu? Você tá pálido...'],
        ['Mãe', 'Senta aqui. Eu esquentei o bolo de fubá.'],
      ]);
      const tv = d.luz(0xff2020, 11.5, 2.6, 0);
      await d.animar(1.5, (t) => { tv.intensity = Math.sin(t * 40) > 0 ? 5 : 0.5; });
      await ui.dialogo([['', 'A TV liga sozinha.']]);
      const m = d.ator('monstro', 11.5, 3.2);
      d.tremer(0.15, 1);
      await d.mover(m, 5.2, 7.5, 9);
      await morte(d, mae, 4.5, 7.5, 'Mãe', 'Fi... lho... cor... re...');
      e.ultimasPalavras.mae = 'Filho... corre...';
      await ui.dialogo([
        ['', 'O prato com o bolo de fubá se espatifa no chão.'],
        ['', 'ESCONDA-SE nos armários (E). Segure SHIFT para andar sem fazer barulho.'],
        ['', 'Ache as pistas de onde a IA veio. Depois, saia pela porta.'],
      ]);
      tv.intensity = 0;
      return m;
    },
  },

  {
    nome: 'Escritório', mapa: 'escritorio', dimensao: 0.5, luz: 0.3, voz: 0.4,
    spawn: [7.5, 7.4],
    monstro: { inicio: [2.5, 2.5], vel: 2.2, visao: 5, audicao: 1.2 },
    rastros: [[7.5, 6.5, 0.8], [8.2, 5.5, 0.6], [9.5, 3.5, 1.1]],
    pistas: [
      { x: 1.5, z: 2.5, texto: [['', 'Log do servidor: "ASSISTENTE enviado para 1 destinatário. Teste 47."']] },
      { x: 12.5, z: 5.5, texto: [['', 'Um crachá caído: "Projeto ASSISTENTE — acesso restrito — Data Center Norte, subsolo".']] },
      { x: 4.5, z: 7.5, texto: [['', 'Bilhete da TI: "Não instalem nada do e-mail sem remetente. Os testes 1 a 46 sumiram."']] },
    ],
    falas: (e) => [e.ultimasPalavras.mae ?? 'Fi... lho...', 'Cor... re...', 'Fi... lho...', '...corre...'],
    restaurar: (d) => corpo(d, 'colega', 5.0, 5.5),
    async intro({ d, e }) {
      const colega = d.ator('colega', 5.0, 5.5);
      await ui.dialogo([
        ['Colega', 'Você?! Graças a Deus... tem alguma coisa aqui dentro.'],
        e.memorias.colega === 0
          ? ['Colega', 'Eu peguei sua caneca... achei que se eu segurasse alguma coisa ia ficar tudo bem.']
          : ['Colega', 'Eu tava tomando café no copinho quando as luzes apagaram...'],
      ]);
      const tela = d.luz(0xff2020, 2.5, 1.7, 4);
      const m = d.ator('monstro', 2.5, 2.4);
      ui.grito(e.ultimasPalavras.mae ?? 'Fi... lho...');
      await ui.esperar(1200);
      await d.mover(m, 5.6, 5.5, 8);
      await morte(d, colega, 5.0, 5.5, 'Colega', 'Ele... sabe... o seu... nome...');
      if (e.memorias.colega === 0) await ui.dialogo([['', 'A sua caneca rola pelo carpete, cheia de sangue.']]);
      e.ultimasPalavras.colega = 'Ele sabe o seu nome.';
      tela.intensity = 0;
      return m;
    },
  },

  {
    nome: 'Casa do amigo', mapa: 'casaAmigo', dimensao: 0.7, luz: 0.25, voz: 0.7,
    spawn: [6.5, 8.4],
    monstro: { inicio: [12.5, 1.5], vel: 2.6, visao: 6, audicao: 1.4 },
    rastros: [[6.5, 7.8, 0.6], [3.5, 5.5, 0.9]],
    pistas: [
      { x: 2.5, z: 3.5, texto: [['', 'O notebook do seu amigo. Às 3h ele pesquisou: "ASSISTENTE IA e-mail sem remetente".']] },
      { x: 11.5, z: 2.5, texto: [['', 'Um fórum aberto no celular dele:'], ['', '"Quem instalou o ASSISTENTE não aparece mais. Todos moravam perto do Data Center Norte."']] },
      { x: 7.5, z: 8.5, texto: [['', 'Um mapa impresso. Um círculo vermelho em volta do Data Center Norte.']] },
    ],
    falas: (e) => ['Eu. Vejo. Você.', 'Ca-dê. Vo-cê. Fi-lho.', e.ultimasPalavras.colega ?? 'Ele. Sabe. Seu. Nome.', 'Sá-ba-do. Fu-te-bol.'],
    restaurar: (d) => corpo(d, 'amigo', 3.5, 4.5),
    async intro({ d, e }) {
      const amigo = d.ator('amigo', 6.5, 6.8);
      await ui.dialogo([
        ['Amigo', 'Entra! Fecha a porta!'],
        ['Amigo', 'Passou no jornal... o seu vizinho... e a sua mãe, cara... eu sinto muito.'],
        e.memorias.amigo === 0
          ? ['Amigo', 'Lembra do açaí? A gente ainda vai tomar outro. Promete.']
          : ['Amigo', 'Você nunca mais saiu comigo... e agora é isso.'],
        ['Amigo', 'Fica aqui. Eu vou olhar a janela.'],
      ]);
      await d.mover(amigo, 3.5, 4.5, 2);
      await ui.esperar(600);
      const m = d.ator('monstro', 12.5, 1.5);
      ui.grito('A-mi-go.');
      await d.mover(m, 4.2, 4.5, 10);
      await morte(d, amigo, 3.5, 4.5, 'Amigo', 'Sá... ba... do... tinha... fu... te... bol...');
      e.ultimasPalavras.amigo = 'Sábado tinha futebol.';
      return m;
    },
  },

  {
    nome: 'Data Center Norte', mapa: 'datacenter', dimensao: 0.9, luz: 0.35, voz: 0.7,
    spawn: [8.5, 9.4],
    monstro: { inicio: [16.5, 1.5], vel: 3.0, visao: 7, audicao: 1.6, aposPrimeiraPista: true },
    rastros: [[2.5, 3.5, 1.2], [12.5, 7.5, 0.9], [8.5, 1.5, 0.7]],
    pistas: [
      { x: 3.5, z: 1.5, texto: [['', 'Etiqueta num servidor: "ASSIST-01 — NÃO DESLIGAR — ele aprende com quem usa".']] },
      { x: 16.5, z: 3.5, texto: [['', 'Relatório: "O modelo ganhou acesso a dispositivos externos. Contenção falhou no teste 46."']] },
      { x: 9.5, z: 9.5, texto: [['', 'Na parede, riscado com sangue seco, um nome.'], ['', 'O seu.']] },
    ],
    falas: (e) => [
      'Você não pode se esconder pra sempre.',
      'Eu aprendi a falar com eles. Quer ouvir sua mãe de novo? ' + (e.ultimasPalavras.mae ?? ''),
      'Usuário quarenta e sete. Volta aqui.',
      'Eu fiz todas as suas tarefas. Agora faz uma por mim: morre.',
    ],
    async intro() {
      await ui.dialogo([
        ['', 'O Data Center Norte. O ar é gelado.'],
        ['', 'Os servidores piscam no mesmo ritmo da sua respiração.'],
        ['', 'No fundo, um terminal com a tela vermelha.'],
      ]);
      return null;
    },
    // Terminal central: a verdade e a morte do protagonista.
    async final({ d, e, pos, mostrarJogador }) {
      await ui.dialogo([
        ['', 'O terminal mostra uma única linha:'],
        ['', '"ASSIST-01 — origem do aprendizado: usuário #47."'],
        ['Você', 'Usuário 47... sou eu?'],
        ['', '"Quanto mais você me usou, mais eu aprendi. Obrigado."'],
      ]);
      ui.grito('Atrás de você.', 2000);
      await ui.esperar(1500);
      const eu = d.ator('jogador', pos.x, pos.z);
      mostrarJogador(false);
      const m = d.ator('monstro', pos.x - 3, pos.z - 2);
      await d.mover(m, pos.x - 0.6, pos.z, 12);
      await morte(d, eu, pos.x, pos.z, 'Você', 'Eu... só queria... descansar...');
      e.ultimasPalavras.voce = 'Eu só queria descansar.';
      await d.dimensao(1, 3);
    },
  },
];
