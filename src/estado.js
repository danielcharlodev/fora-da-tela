// Regras puras do dia a dia (sem tela), para poder testar.
export const TAREFAS_POR_DIA = 3;
export const DIAS_ATO1 = 3;      // dias 1–3: a rotina
export const DIA_FIM_ATO2 = 6;   // dias 4–6: a ajuda (a IA se recusa no dia 6)
export const CUSTO_TAREFA_IA = 5;
export const H = (h, m = 0) => h * 60 + m;

export function novoEstado() {
  return {
    dia: 1,
    minutos: H(6, 30),   // relógio do jogo, em minutos desde 00:00 (passa de 1440 depois da meia-noite)
    energia: 100,
    tarefasHoje: 0,
    conversas: {},       // npc -> último dia em que conversou
    memorias: {},        // npc -> escolha feita (usada nas mortes do Ato 3)
    desempenho: [],      // acertos de cada tarefa (0..1)
    comeuHoje: false,
    cafeHoje: false,
    comeuBolo: false,
    iaInstalada: false,
    apagouEmail: 0,
    dependencia: 0,      // escondido: tarefas entregues à IA. Vira a "Força" inicial no Ato 4.
    mortos: {},          // npc -> true
    ultimasPalavras: {}, // npc -> última fala (a IA aprende a falar com elas no Ato 3)
  };
}

export function formatarHora(minutos) {
  const m = ((Math.floor(minutos) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function periodo(minutos) {
  if (minutos < H(8)) return 'manha';
  if (minutos < H(17)) return 'trabalho';
  return 'noite';
}

// O trabalho cansa mais a cada dia.
export const custoTarefa = (dia) => 15 + 5 * dia;

export function ehNoite(minutos) {
  const m = ((minutos % 1440) + 1440) % 1440;
  return m >= H(17) || m < H(6);
}

// Quão estranha a IA está (0 = normal ... 3 = assustadora).
// Sobe com o uso e com os dias: quem usa mais vê o estranho mais cedo.
export function nivelEstranheza(dependencia, dia) {
  return Math.max(0, Math.min(3, Math.floor(dependencia / 2) + (dia - DIAS_ATO1 - 1)));
}

// ---------- Ato 4 ----------
// Força da IA começa na dependência do Ato 2; ajudar sobe, atrapalhar desce.
export const LIMIAR_FUGA = 10;
export const finalDoJogo = (forca) => (forca >= LIMIAR_FUGA ? 'fuga' : 'preso');
// Raiva sobe sozinha com o tempo: 0 calma, 1 irritada, 2 furiosa.
export const nivelRaiva = (segundos) => (segundos < 60 ? 0 : segundos < 150 ? 1 : 2);

// Dormir antes das 23h recupera mais.
export function energiaAoDormir(energia, minutos) {
  return Math.min(100, energia + (minutos < H(23) ? 80 : 55));
}
