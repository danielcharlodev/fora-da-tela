// Falas do Ato 1. Cada personagem tem uma conversa por dia.
// Uma das conversas tem escolha; ela fica guardada em estado.memorias e volta no Ato 3.
// Nomes são provisórios.

export const FALAS = {
  mae: {
    nome: 'Mãe',
    repetir: 'Tô aqui na cozinha se precisar, filho.',
    dias: [
      { falas: [
        ['Mãe', 'Bom dia, filho! Primeiro dia no emprego novo, hein? Tô orgulhosa.'],
        ['Você', 'Valeu, mãe. Tô meio nervoso.'],
        ['Mãe', 'Vai dar tudo certo. Leva um casaco, escritório é sempre gelado.'],
      ] },
      { falas: [
        ['Mãe', 'Você chegou tão quieto ontem... tá dormindo direito?'],
      ],
        escolha: {
          opcoes: ['Tô bem, mãe. Só cansado.', 'Na verdade, tá pesado lá.'],
          respostas: [
            [['Mãe', 'Hum... vou fazer aquele bolo de fubá que você gosta. Pra animar.']],
            [['Mãe', 'Então descansa, viu? E come direito. Vou fazer bolo de fubá.']],
          ],
        } },
      { falas: [
        ['Mãe', 'Guardei um pedaço de bolo pra você. Tá na mesa.'],
        ['Você', 'Valeu, mãe.'],
        ['Mãe', 'Filho... não deixa esse trabalho te engolir, tá?'],
      ] },
    ],
  },

  vizinho: {
    nome: 'Vizinho',
    repetir: 'Bom te ver, rapaz.',
    dias: [
      { falas: [
        ['Vizinho', 'Opa! Você que é o rapaz novo do escritório ali da esquina?'],
        ['Você', 'Sou sim.'],
        ['Vizinho', 'Aquele prédio fica com luz acesa de madrugada. Gente que trabalha demais, né?'],
      ] },
      { falas: [
        ['Vizinho', 'Tô consertando meu rádio velho, mas não acho a peça. Você entende de eletrônica?'],
      ],
        escolha: {
          opcoes: ['Posso dar uma olhada depois.', 'Não manjo nada disso.'],
          respostas: [
            [['Vizinho', 'Valeu! Gente boa você. Passa lá em casa qualquer dia.']],
            [['Vizinho', 'Tranquilo. Uma hora eu acho.']],
          ],
        } },
      { falas: [
        ['Vizinho', 'Ontem à noite o rádio ligou sozinho. Só chiado...'],
        ['Vizinho', 'No meio do chiado parecia uma voz. Deve ser interferência, né?'],
      ] },
    ],
  },

  amigo: {
    nome: 'Amigo',
    repetir: 'Vai descansar, cara. Tá com uma cara...',
    dias: [
      { falas: [
        ['Amigo', 'E aí, sumido! Emprego novo e já esqueceu dos amigos?'],
        ['Você', 'Que nada, só cansado.'],
        ['Amigo', 'Sábado tem futebol. Sem desculpa!'],
      ] },
      { falas: [
        ['Amigo', 'Bora tomar um açaí? Eu pago.'],
      ],
        escolha: {
          opcoes: ['Bora! (1h)', 'Hoje não, tô morto.'],
          respostas: [
            [['Amigo', 'Isso aí! Igual nos velhos tempos.'], ['', 'Vocês riem até tarde. Por um momento, o cansaço some.']],
            [['Amigo', 'Tá virando velho, hein. Fica pra próxima.']],
          ],
          efeitos: [{ minutos: 60, energia: 10 }, null],
        } },
      { falas: [
        ['Amigo', 'Cara, você tá com uma cara péssima. Esse emprego tá te sugando.'],
        ['Você', 'Tô pensando em achar um jeito de facilitar as coisas.'],
        ['Amigo', 'Só não vende a alma, hein. Haha.'],
      ] },
    ],
  },

  colega: {
    nome: 'Colega',
    repetir: 'Bora, que o dia é longo!',
    dias: [
      { falas: [
        ['Colega', 'Você é o novo? Prazer! Sua mesa é aquela no canto, com o computador ligado.'],
        ['Colega', 'As tarefas aparecem lá. Três por dia. Boa sorte!'],
      ] },
      { falas: [
        ['Colega', 'Esqueci minha caneca em casa... sem caneca não tem café.'],
      ],
        escolha: {
          opcoes: ['Pega a minha emprestada.', 'Usa um copo de plástico.'],
          respostas: [
            [['Colega', 'Sério? Valeu! Vou cuidar bem dela.']],
            [['Colega', 'É... vai ter que ser.']],
          ],
        } },
      { falas: [
        ['Colega', 'Você viu? Tão falando de umas IAs que fazem o trabalho todo sozinhas.'],
        ['Colega', 'Eu não confio. Mas que seria bom, seria...'],
      ] },
    ],
  },
};
