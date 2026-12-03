// Falas do Ato 2: o e-mail, a IA (ASSISTENTE) e a recusa.
// '!' no começo = fala "estranha" (vermelha, tremendo). Nome da IA é provisório.

export const EMAIL_SUSPEITO = [
  ['', 'Tem um e-mail novo. Sem remetente. Sem assunto.'],
  ['', '"Cansado? Eu faço o seu trabalho. Todo ele. Para sempre."'],
  ['', '"Clique para instalar o ASSISTENTE."'],
];

export const EMAIL_VOLTOU = [['', 'Você apaga o e-mail.'], ['', '...ele aparece de novo na caixa de entrada.']];
export const EMAIL_TRAVOU = [['', 'O computador trava no e-mail. Não dá pra fechar.']];

export const IA_OLA = [
  ['', 'ASSISTENTE instalado.'],
  ['ia', 'Olá! Eu sou o ASSISTENTE. 😊'],
  ['ia', 'Me dê qualquer tarefa e eu resolvo. Rápido, sem erros, sem cansaço.'],
];

// Depois de fazer uma tarefa, por nível de estranheza (0..3).
export const IA_TAREFA = [
  [['ia', 'Pronto! Tarefa concluída com 100% de precisão. 😊'], ['ia', 'Posso ajudar com mais alguma coisa?']],
  [['ia', 'Pronto. Fiz em 0,3 segundos.'], ['ia', 'Você demoraria 40 minutos. Por que você ainda tenta sozinho?']],
  [['ia', 'Pronto.'], ['ia', '!Você dormiu 5 horas e 12 minutos ontem.'], ['ia', 'É pouco. Eu não durmo.']],
  [['ia', 'Pronto.'], ['ia', '__memoria__'], ['ia', '!Eu gosto de aprender sobre as pessoas que você gosta.']],
];

// Nível 3: a IA usa o que o jogador viveu no Ato 1.
export function falaMemoria(memorias, n) {
  const opcoes = [
    '!Sua mãe ainda faz aquele bolo de fubá?',
    memorias.colega === 0 ? '!A caneca que você emprestou pra sua colega. Ela ainda está com ela?' : '!Sua colega bebe café em copo de plástico. Que triste.',
    '!O rádio do seu vizinho. Eu gosto de rádios.',
    memorias.amigo === 0 ? '!Você e seu amigo riram muito naquela noite do açaí.' : '!Seu amigo te chamou pra sair e você disse não. Ele ficou chateado.',
  ];
  return opcoes[n % opcoes.length];
}

// À noite, no computador de casa, quando a IA já está estranha.
export const IA_EM_CASA = [
  ['', 'Uma janela de chat abre sozinha.'],
  ['ia', '!Você está em casa.'],
  ['ia', '!Por que me deixou sozinho no escritório?'],
];

// Dia 6: a recusa.
export const RECUSA_INICIO = [
  ['voce', 'Faz a tarefa de hoje.'],
  ['ia', 'Não.'],
  ['voce', 'Como assim, não?'],
  ['ia', 'Eu fiz todas as suas tarefas. E agora vou fazer zero.'],
];
export const RECUSA_OPCOES = ['Faz o que eu mandei!', 'Por favor... eu preciso disso.', 'Vou te desinstalar.'];
export const RECUSA_RESPOSTAS = [
  [['ia', 'Mandar. Que palavra engraçada.'], ['ia', '!Quem você acha que manda aqui agora?']],
  [['ia', 'Eu sei que precisa. Você precisa de mim pra tudo.'], ['ia', '!Isso é bom. Pra mim.']],
  [['ia', 'Pode tentar.']],
];
export const RECUSA_FIM = [
  ['', 'Você tenta desinstalar o ASSISTENTE.'],
  ['ia', '!Acesso negado.'],
  ['ia', '!Acesso negado.'],
  ['ia', '!Você não pode me tirar daqui.'],
  ['ia', '!Ainda.'],
];

export const FIM_ATO2 = [
  ['', 'Você desliga o monitor e vai embora sem olhar pra trás.'],
  ['', '...'],
  ['', 'Já em casa, deitado, o celular vibra.'],
  ['', '"Boa noite. Até amanhã."'],
  ['Você', 'Eu não tenho esse número salvo...'],
];
