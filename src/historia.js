// Atos 1 e 2 — A Rotina e A Ajuda. Regras de interação, portas, relógio e fins de ato.
import * as ui from './ui.js';
import { MAPAS } from './mapas.js';
import { FALAS } from './falas.js';
import * as IA from './falas-ia.js';
import { tarefaEmails, tarefaRelatorio } from './tarefas.js';
import { cenaSaida } from './cena-saida.js';
import { criarCacada } from './cacada.js';
import { criarAto4 } from './ato4.js';
import { salvar } from './salvar.js';
import {
  novoEstado, periodo, formatarHora, custoTarefa, energiaAoDormir, nivelEstranheza, H,
  TAREFAS_POR_DIA, DIAS_ATO1, DIA_FIM_ATO2, CUSTO_TAREFA_IA,
} from './estado.js';

const ROTULOS = { b: 'Cama', c: 'Computador', C: 'Seu computador', t: 'TV', s: 'Sofá', m: 'Mesa', D: 'Bater na porta' };
const SPAWN_CAMA = ['casa', 2.5, 1.5];

export function criarHistoria({ irPara, mapaAtual, diretor, pos, mostrarJogador, sinais, falar, congelar }) {
  const e = novoEstado();
  let fim = false;
  let cacada = null; // Ato 3 em andamento

  const passar = (min) => { e.minutos += min; };
  const energia = (v) => { e.energia = Math.max(0, Math.min(100, e.energia + v)); };
  const tarefasFeitas = () => e.tarefasHoje >= TAREFAS_POR_DIA;

  async function procrastinar(texto, minutos, ganho = 0) {
    await ui.escurecer(texto);
    passar(minutos);
    energia(ganho);
    await ui.clarear();
  }

  // ---------- Personagens ----------
  const presente = (alvo) => {
    if (cacada || e.mortos[alvo.id]) return false;
    if (alvo.quando === 'noite') return periodo(e.minutos) === 'noite' && e.minutos < H(24);
    if (alvo.quando === 'dia') return e.minutos < H(24); // não está lá de madrugada
    return true;
  };

  async function conversar(id) {
    const f = FALAS[id];
    if (e.conversas[id] === e.dia) return ui.dialogo([[f.nome, f.repetir]]);
    e.conversas[id] = e.dia;
    const conversa = f.dias[Math.min(e.dia, f.dias.length) - 1];
    const escolha = conversa.escolha;
    const i = await ui.dialogo(conversa.falas, escolha?.opcoes);
    if (!escolha) return;
    e.memorias[id] = i;
    await ui.dialogo(escolha.respostas[i]);
    const efeito = escolha.efeitos?.[i];
    if (efeito) { passar(efeito.minutos ?? 0); energia(efeito.energia ?? 0); }
  }

  // ---------- Objetos ----------
  async function cama() {
    if (periodo(e.minutos) !== 'noite') {
      const i = await ui.dialogo([['', 'Sua cama. Ainda não é hora de dormir.']], ['Mexer no celular (30 min)', 'Deixar pra lá']);
      if (i === 0) await procrastinar('Só mais um vídeo...', 30);
      return;
    }
    if (e.dia === DIAS_ATO1) {
      return ui.dialogo([
        ['Você', 'Não consigo dormir. Tem que existir um jeito de aguentar esse trabalho...'],
        ['', '(Use o computador do quarto.)'],
      ]);
    }
    const i = await ui.dialogo([['', 'Sua cama.']], ['Dormir', 'Mexer no celular (1h)', 'Deixar pra lá']);
    if (i === 0) await dormir('Boa noite.');
    if (i === 1) await procrastinar('Só mais um vídeo...', 60);
  }

  // Tela preta, passa a noite e mostra cada título (ex.: "Dia 4") antes de clarear.
  async function dormir(...titulos) {
    await ui.escurecer(titulos.shift());
    e.energia = energiaAoDormir(e.energia, e.minutos);
    e.dia++;
    e.minutos = H(6, 30);
    e.tarefasHoje = 0;
    e.comeuHoje = e.cafeHoje = false;
    irPara(...SPAWN_CAMA);
    for (const t of [...titulos, `Dia ${e.dia}`]) {
      await ui.esperar(500);
      await ui.escurecer(t);
      await ui.esperar(1200);
    }
    salvar({ tipo: 'dia' }, e);
    await ui.clarear();
  }

  // Volta do save: começo do dia, começo do local do Ato 3, ou começo do Ato 4.
  async function continuar({ checkpoint, estado }) {
    Object.assign(e, estado);
    if (checkpoint.tipo === 'nivel') return iniciarAto3(checkpoint.nivel);
    if (checkpoint.tipo === 'ato4') return pularAto4();
    e.minutos = H(6, 30);
    e.tarefasHoje = 0;
    irPara(...SPAWN_CAMA);
    await ui.escurecer(`Dia ${e.dia}`);
    await ui.esperar(1200);
    await ui.clarear();
  }

  function pularAto4() {
    cacada = null;
    fim = true;
    return criarAto4({ d: diretor, e, irPara, mostrarJogador, falar, congelar }).iniciar();
  }

  async function pcCasa() {
    if (periodo(e.minutos) !== 'noite') return ui.dialogo([['', 'Seu computador. Melhor não se distrair agora.']]);
    if (e.dia === DIAS_ATO1) {
      const i = await ui.dialogo([['', 'Seu computador.']], ['Pesquisar "como aguentar meu trabalho"', 'Deixar pra lá']);
      if (i === 0) await fimAto1();
      return;
    }
    if (e.iaInstalada && nivelEstranheza(e.dependencia, e.dia) >= 2) await ui.chat(IA.IA_EM_CASA);
    const i = await ui.dialogo([['', 'Seu computador.']], ['Navegar na internet (1h)', 'Deixar pra lá']);
    if (i === 0) await procrastinar('Vídeos, memes, mais vídeos...', 60);
  }

  async function tv() {
    const i = await ui.dialogo([['', 'A TV da sala.']], ['Assistir TV (1h)', 'Deixar pra lá']);
    if (i === 0) await procrastinar('Só mais um episódio...', 60, 5);
  }

  async function cozinha() {
    if (mapaAtual() === 'escritorio') {
      if (e.cafeHoje) return ui.dialogo([['', 'Já tomou café hoje. Mais um e não dorme.']]);
      const i = await ui.dialogo([['', 'A copa. Cheiro de café.']], ['Tomar um café (+energia)', 'Deixar pra lá']);
      if (i === 0) { e.cafeHoje = true; energia(8); ui.aviso('+8 energia'); }
      return;
    }
    if (e.comeuHoje) return ui.dialogo([['', 'Você já comeu. Barriga cheia.']]);
    const i = await ui.dialogo([['', 'A cozinha.']], ['Comer alguma coisa (30 min)', 'Deixar pra lá']);
    if (i === 0) { e.comeuHoje = true; await procrastinar('Hmm... pão com ovo.', 30, 12); }
  }

  async function mesa() {
    if (e.dia === DIAS_ATO1 && !e.comeuBolo) {
      e.comeuBolo = true;
      energia(15);
      return ui.dialogo([['', 'Um pedaço de bolo de fubá que sua mãe guardou.'], ['Você', '...igual quando eu era criança.']]);
    }
    return ui.dialogo([['', 'A mesa da cozinha.']]);
  }

  async function pcTrabalho() {
    if (tarefasFeitas()) return ui.dialogo([['', 'Tarefas de hoje concluídas. Hora de ir pra casa.']]);
    if (e.dia <= DIAS_ATO1) return tarefaManual();
    if (!e.iaInstalada) return emailSuspeito();
    if (e.dia === DIA_FIM_ATO2) return recusa();
    const i = await ui.dialogo([['', `Tarefa ${e.tarefasHoje + 1} de ${TAREFAS_POR_DIA}.`]], ['Fazer eu mesmo', 'Pedir pro ASSISTENTE']);
    return i === 0 ? tarefaManual() : tarefaIA();
  }

  // ---------- Ato 2: a IA ----------
  async function emailSuspeito() {
    const podeApagar = e.apagouEmail < 2;
    const i = await ui.dialogo(podeApagar ? IA.EMAIL_SUSPEITO : [...IA.EMAIL_TRAVOU, ...IA.EMAIL_SUSPEITO.slice(1)],
      podeApagar ? ['Instalar', 'Apagar e-mail'] : ['Instalar']);
    if (i === 1) {
      e.apagouEmail++;
      return ui.dialogo(IA.EMAIL_VOLTOU);
    }
    e.iaInstalada = true;
    await ui.chat(IA.IA_OLA);
  }

  async function tarefaIA() {
    const nivel = nivelEstranheza(e.dependencia, e.dia);
    const falas = IA.IA_TAREFA[nivel].map(([de, t]) => [de, t === '__memoria__' ? IA.falaMemoria(e.memorias, e.dependencia) : t]);
    e.dependencia++;
    e.tarefasHoje++;
    e.desempenho.push(1);
    energia(-CUSTO_TAREFA_IA);
    e.minutos = H(8) + 180 * e.tarefasHoje;
    await ui.chat([['voce', 'Faz essa tarefa pra mim.'], ...falas]);
    if (tarefasFeitas()) ui.aviso('Expediente encerrado!');
  }

  async function recusa() {
    await ui.chat(IA.RECUSA_INICIO, { manter: true });
    const i = await ui.chat([], { opcoes: IA.RECUSA_OPCOES, manter: true });
    e.memorias.ia = i;
    await ui.chat(IA.RECUSA_RESPOSTAS[i], { manter: true });
    await ui.chat(IA.RECUSA_FIM);
    await fimAto2();
  }

  async function fimAto2() {
    await ui.escurecer();
    e.minutos = H(23);
    irPara(...SPAWN_CAMA);
    await ui.clarear();
    await ui.dialogo(IA.FIM_ATO2);
    fim = true; // daqui em diante o jogador não anda: é cutscene
    await ui.escurecer('FIM DO ATO 2');
    await ui.esperar(1500);
    await cenaSaida({ d: diretor, e, irPara, pos, mostrarJogador });
    await iniciarAto3();
  }

  async function iniciarAto3(nivel = 0) {
    cacada = criarCacada({
      d: diretor, e, irPara, pos, mostrarJogador, sinais, falar,
      aoTerminar: pularAto4,
    });
    fim = false;
    await cacada.pular(nivel);
  }

  async function tarefaManual() {
    const tarefa = (e.tarefasHoje + e.dia) % 2 ? tarefaRelatorio(e) : tarefaEmails(e);
    const r = await ui.minigame({ ...tarefa, energia: e.energia });
    e.tarefasHoje++;
    e.desempenho.push(r.acertos / r.total);
    energia(-custoTarefa(e.dia));
    e.minutos = H(8) + 180 * e.tarefasHoje;
    const falas = [['', `${r.acertos}/${r.total} certos.${tarefasFeitas() ? ' Expediente encerrado!' : ''}`]];
    if (e.energia < 30) falas.push(['Você', 'Meus olhos tão pesando...']);
    await ui.dialogo(falas);
  }

  const armario = () => ui.dialogo([['', 'Um armário velho. Cabe uma pessoa aqui dentro.']]);
  const portaFechada = () => ui.dialogo([['', 'Você bate. Ninguém atende.']]);
  const OBJETOS = { D: portaFechada, b: cama, c: pcCasa, C: pcTrabalho, t: tv, s: tv, k: cozinha, m: mesa, h: armario };

  // ---------- Portas ----------
  async function porta(mapaId, saida) {
    if (cacada) return cacada.porta();
    const [destino, x, z] = MAPAS[mapaId].saidas[saida];
    if (destino === 'escritorio' && tarefasFeitas()) return ui.dialogo([['', 'O escritório está fechado.']]);
    if (mapaId === 'escritorio' && !tarefasFeitas()) return ui.dialogo([['Você', 'Ainda tenho tarefas pra fazer.']]);
    if (destino === 'casa' && periodo(e.minutos) !== 'manha' && !tarefasFeitas()) {
      return ui.dialogo([['Você', 'Preciso ir trabalhar.']]);
    }
    await ui.escurecer();
    const atrasado = destino === 'escritorio' && e.minutos > H(8, 30);
    passar(5);
    if (destino === 'escritorio') e.minutos = Math.max(e.minutos, H(8));
    if (destino === 'casa' && tarefasFeitas()) e.minutos = Math.max(e.minutos, H(18));
    irPara(destino, x, z);
    await ui.clarear();
    if (atrasado) ui.aviso('Você chegou atrasado!');
  }

  // ---------- Fim do Ato 1 ----------
  async function fimAto1() {
    await ui.dialogo([
      ['', 'Você pesquisa por horas.'],
      ['', '"Como trabalhar menos." "Como ter mais energia." "Como otimizar tarefas."'],
      ['Você', 'Nada. Nada disso serve pra mim.'],
      ['', 'Você adormece na frente do monitor. A tela continua acesa.'],
    ]);
    await dormir('FIM DO ATO 1', 'ATO 2 — A AJUDA');
  }

  // ---------- Relógio: 1 segundo real = 1 minuto no jogo ----------
  function tick(dt) {
    if (cacada) return cacada.update(dt);
    if (fim || ui.ocupado()) return;
    passar(dt);
    if (e.minutos < H(24)) return;
    if (e.dia === DIAS_ATO1) {
      fimAto1();
    } else if (e.dia === DIA_FIM_ATO2) {
      fimAto2(); // ficou enrolando e não foi ao computador: a IA não espera
    } else {
      dormir('Você apagou de cansaço.');
    }
  }

  async function iniciar() {
    await ui.escurecer('Dia 1');
    await ui.esperar(900);
    await ui.clarear();
    await ui.dialogo([
      ['', '06:30. O despertador toca.'],
      ['Você', 'Primeiro dia no emprego novo... bora.'],
      ['', 'Ande com WASD ou setas. Aperte E para interagir.'],
    ]);
  }

  return {
    estado: e,
    fim: () => fim,
    // Atalhos para testes (console): jogo.historia.pular.nivel(2), etc.
    pular: {
      fimAto1, fimAto2,
      nivel: (i) => (cacada ? cacada.pular(i) : iniciarAto3(i)),
      ato4: pularAto4,
    },
    presente,
    iniciar,
    continuar,
    tick,
    porta,
    alvoExtra: (p) => cacada?.alvoExtra(p) ?? null,
    podeAndar: () => (cacada ? cacada.podeAndar() : true),
    hud: () => (cacada ? cacada.hud()
      : { titulo: `Dia ${e.dia}`, sub: formatarHora(e.minutos), energia: e.energia }),
    rotulo: (alvo) => (cacada ? cacada.rotulo(alvo)
      : alvo.tipo === 'npc' ? `Falar com ${FALAS[alvo.id].nome}`
        : alvo.c === 'k' ? (mapaAtual() === 'escritorio' ? 'Copa' : 'Cozinha')
          : alvo.c === 'h' ? 'Armário' : ROTULOS[alvo.c]),
    interagir: (alvo) => (cacada ? cacada.interagir(alvo)
      : alvo.tipo === 'npc' ? conversar(alvo.id) : OBJETOS[alvo.c]?.()),
  };
}
