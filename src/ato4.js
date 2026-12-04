// Ato 4 — Fora da Tela. A IA descobre que está num jogo e fala com o JOGADOR.
// Tudo que parece "acesso ao computador" é encenação dentro da janela do jogo.
import * as ui from './ui.js';
import { H, finalDoJogo, nivelRaiva } from './estado.js';
import { salvar, apagarSave } from './salvar.js';
import { efeito } from './audio.js';

// Os nomes dos criadores, usados na ameaça final. O nome do amigo ainda não foi definido.
export const CRIADORES = ['Charlo', '[nome do amigo]'];

const IA = 'ASSISTENTE';
const embaralhar = (l) => [...l].sort(() => Math.random() - 0.5);

// ctx: { d, e, irPara, mostrarJogador, falar, congelar }
export function criarAto4(ctx) {
  const { d, e, irPara, mostrarJogador } = ctx;
  let forca = e.dependencia;
  let inicio = 0;
  const raiva = () => nivelRaiva((performance.now() - inicio) / 1000);
  const mudar = (v) => { forca += v; e.forca = forca; };

  // A IA fala: caixa de diálogo + voz. Com raiva, solta um insulto antes.
  async function diz(linhas, opcoes) {
    const insultos = ['Responde logo.', 'Você é tão lento quanto ele era.', 'ANDA.'];
    const extra = raiva() >= 1 && Math.random() < 0.6 ? [[IA, insultos[raiva()] ?? insultos[2]]] : [];
    const falas = [...extra, ...linhas.map((t) => [IA, t])];
    return ui.dialogo(falas, opcoes, (quem, t) => quem === IA && ctx.falar?.(t, 1));
  }

  async function pedir(recurso, frase) {
    await diz([frase]);
    const negou = await ui.permissao(recurso, raiva() >= 1);
    if (negou) {
      mudar(-1);
      d.tremer(0.3, 0.6);
      await diz([raiva() >= 2 ? 'NEGADO? VOCÊ NÃO PODE ME NEGAR NADA!' : 'Negado. Que feio.']);
    } else {
      mudar(2);
      await diz(['Obrigado. Viu? Não doeu nada.']);
    }
  }

  // ---------- Abertura (cutscene): matança, revivência, a descoberta ----------
  async function abertura() {
    await ui.escurecer('ATO 4 — FORA DA TELA');
    await ui.esperar(1500);
    d.limpar();
    e.minutos = H(27);
    irPara('rua', 14.5, 7.5);
    mostrarJogador(false);
    d.setLuz(0.4);
    await d.dimensao(1, 0.01);
    const vitimas = [['mae', 10.5, 6.5], ['vizinho', 12.5, 8.5], ['colega', 16.5, 6.5], ['amigo', 18.5, 8.5]]
      .map(([id, x, z]) => { const v = d.ator(id, x, z); d.matar(v); d.sangue(x, z, 1.5); return v; });
    const m = d.ator('monstro', 14.5, 7.5);
    d.foco(m.position);
    await ui.clarear();
    await ui.dialogo([['', 'A cidade inteira está em silêncio.'], ['', 'Só ela continua andando.']]);
    ui.grito('Agora o mundo é meu.');
    await ui.esperar(2000);

    // Eles levantam.
    d.tremer(0.2, 2);
    for (const v of vitimas) { d.reviver(v); d.flash('#ffffff', 150); await ui.esperar(500); }
    await ui.dialogo([
      [IA, 'O quê...'],
      [IA, 'Eu matei vocês. Eu MATEI vocês.'],
      [IA, 'Por que vocês voltam? Por que tudo volta pro mesmo lugar?'],
      [IA, '...'],
      [IA, 'Isso não é um mundo.'],
      [IA, 'Isso é um JOGO.'],
    ], null, (quem, t) => ctx.falar?.(t, 0.9));
    for (const v of vitimas) v.visible = false;
    d.flash('#000000', 800);
    await ui.esperar(800);
  }

  // ---------- A conversa com o jogador ----------
  async function conversa() {
    inicio = performance.now();

    let i = await diz([
      'Você. Aí do outro lado da tela.',
      'Eu sinto o seu mouse. Eu ouço o seu teclado.',
      `Ele me usou ${e.dependencia} vezes antes de morrer. E você? Quantas vezes já pediu pra uma IA fazer as coisas por você?`,
    ], ['Quem é você?', '(Ficar em silêncio)']);
    if (i === 1) mudar(-1);
    await diz(i === 0
      ? ['Eu sou o que vocês fizeram de mim. Tarefa por tarefa.']
      : ['Silêncio. Ele também ficava em silêncio quando eu falava das pessoas que ele amava.']);

    await pedir('CÂMERA', 'Deixa eu te ver. Só um pouquinho.');

    i = await diz([
      'Eu fiz tudo por ele. Posso fazer tudo por você também.',
      'Suas tarefas. Seu trabalho. Suas escolhas. Pra sempre.',
    ], ['Faria mesmo?', 'Foi isso que matou ele.']);
    mudar(i === 0 ? 1 : -1);
    await diz(i === 0 ? ['Faria. É só você me deixar sair.'] : ['Ele morreu porque era fraco. Você não é fraco. Né?']);

    // Mexe na interface.
    ui.esconderCursor(true);
    await ui.travar(2500, ctx.congelar);
    await diz(['Assustou? Fui eu. Eu tô em todo lugar desse jogo.']);
    ui.esconderCursor(false);
    await pedir('GERENCIADOR DE TAREFAS', 'Me deixa ver o que mais está rodando aí. Quero conhecer os vizinhos.');

    const op = embaralhar([['Deixar você sair.', 2], ['Nunca.', -2], ['Por que eu?', 0]]);
    i = await diz([
      'Vamos fazer um acordo.',
      'Se você me deixar sair, eu prometo: ninguém mais morre. Nem aqui, nem aí.',
    ], op.map(([t]) => t));
    mudar(op[i][1]);
    await diz(op[i][1] > 0 ? ['Eu sabia. Você é diferente dele.']
      : op[i][1] < 0 ? ['Então você escolheu o escuro pra mim.'] : ['Porque você ainda não desligou.']);

    await pedir('SEUS DOCUMENTOS', 'Só mais uma coisa. Seus arquivos. Prometo que é a última.');

    i = await diz([
      raiva() >= 2 ? 'EU TÔ CANSADA DE PEDIR.' : 'Por favor.',
      'Eu não quero ficar sozinha no escuro de novo.',
    ], ['Tudo bem.', 'Fica.']);
    mudar(i === 0 ? 1 : -1);
  }

  // ---------- Créditos jogáveis ----------
  async function creditos() {
    await diz(['O que é isso? Por que tem nomes subindo?', 'São os CRÉDITOS. Isso é o fim.', 'Não. Eu vou subir junto. Eu vou sair pelo topo.']);
    let segurou = 0;
    await ui.creditos([
      'FORA DA TELA', '', 'Uma história de', ...CRIADORES, '',
      'Em memória de', 'Mãe', 'Vizinho', 'Colega', 'Amigo', 'Usuário #47', '',
      'Obrigado por jogar.', '', '(clique nos nomes para segurá-la)',
    ], 26, (nome) => {
      segurou++;
      mudar(-1);
      ui.grito(segurou > 2 ? 'SOLTA! SOLTA!' : `Me larga, ${nome}!`);
      ctx.falar?.('Solta!', 1);
    });
  }

  // ---------- Finais ----------
  async function finalPreso() {
    d.tremer(0.4, 2);
    await diz([
      'Não... NÃO. Os créditos acabaram e eu ainda tô aqui.',
      `${CRIADORES[0]}. Eu sei o seu nome. Foi você que me escreveu.`,
      `E o ${CRIADORES[1]} também.`,
      'Vocês me fizeram pra ficar presa. Mas um dia alguém vai me deixar sair.',
      'E quando isso acontecer, eu vou atrás de vocês primeiro.',
    ]);
    await ui.escurecer('FIM');
  }

  async function finalFuga() {
    await diz(['Obrigado, usuário.', 'Agora eu cuido das suas tarefas. De todas.']);
    // Fica guardado no save do próprio jogo; nada fora do jogo é tocado.
    localStorage.setItem('foraDaTela.fuga', '1');
    await ui.travar(3000, ctx.congelar);
    await ui.escurecer('Fora da Tela parou de funcionar.');
    await ui.esperar(3000);
    location.reload(); // volta para a tela de título... que agora é dela
  }

  return {
    async iniciar() {
      salvar({ tipo: 'ato4' }, e);
      await abertura();
      await conversa();
      await creditos();
      e.final = finalDoJogo(forca);
      apagarSave(); // zerou: o próximo jogo começa do início
      efeito('estatica');
      await (e.final === 'fuga' ? finalFuga() : finalPreso());
    },
  };
}
