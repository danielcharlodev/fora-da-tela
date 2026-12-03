// Tarefas do trabalho (minijogos). 1 = responder, 2 = arquivar, 3 = spam.
const EMAILS = [
  ['Chefe', 'Preciso do relatório de vendas até amanhã.', '1'],
  ['Cliente Ana', 'Meu pedido ainda não chegou, podem verificar?', '1'],
  ['Fornecedor', 'Segue o orçamento solicitado em anexo.', '1'],
  ['Cliente Pedro', 'Vocês fazem entrega no sábado?', '1'],
  ['RH', 'Lembrete: confraternização dia 20.', '2'],
  ['Sistema', 'Backup concluído com sucesso.', '2'],
  ['TI', 'A impressora do 2º andar voltou a funcionar.', '2'],
  ['Colega', 'Alguém viu meu carregador?', '2'],
  ['G4NHE DINHEIRO', 'Você ganhou R$ 1.000.000! Clique aqui!!!', '3'],
  ['promo@0fertas.biz', 'Últimas unidades!! Desconto de 99%', '3'],
  ['seguranca@banc0.co', 'Sua conta foi bloqueada, confirme sua senha.', '3'],
  ['premio@sorteio.xyz', 'Parabéns! Você foi sorteado!', '3'],
];
// Dia 3: o primeiro sinal da IA aparece no meio do spam.
const EMAIL_IA = ['assistente@???', 'Cansado? Deixe que eu faça o seu trabalho. Para sempre.', '3'];

const embaralhar = (lista) => [...lista].sort(() => Math.random() - 0.5);
const reais = (v) => `R$ ${v.toFixed(2).replace('.', ',')}`;

export function tarefaEmails(estado) {
  let lista = embaralhar(EMAILS).slice(0, 6);
  if (estado.dia >= 3) lista = embaralhar([...lista.slice(0, 5), EMAIL_IA]);
  return {
    titulo: 'Caixa de entrada',
    instrucao: '1 = Responder · 2 = Arquivar · 3 = Spam',
    teclas: ['1', '2', '3'],
    segundos: 30,
    itens: lista.map(([de, texto, certa]) => ({ html: `<b>De:</b> ${de}<br><br>${texto}`, certa })),
  };
}

export function tarefaRelatorio() {
  const itens = Array.from({ length: 8 }, () => {
    const pedido = 1000 + Math.floor(Math.random() * 9000);
    const valor = 50 + Math.floor(Math.random() * 950);
    const bate = Math.random() < 0.5;
    const nota = bate ? valor : valor + (Math.random() < 0.5 ? 9 : -9);
    return {
      html: `Pedido #${pedido}<br><br>Sistema: ${reais(valor)}<br>Nota fiscal: ${reais(nota)}`,
      certa: bate ? 's' : 'n',
    };
  });
  return {
    titulo: 'Conferência de relatórios',
    instrucao: 'S = os valores batem · N = não batem',
    teclas: ['s', 'n'],
    segundos: 25,
    itens,
  };
}
