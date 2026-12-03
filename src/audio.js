// Som 100% gerado no código (Web Audio): nada para baixar.
// Música 8-bit aconchegante que se deforma conforme a dimensao sobe, um zumbido de terror, e efeitos.
let ctx = null, mestre = null, drone = null, tempoNota = 0, passo = 0;
let volume = Number(localStorage.getItem('foraDaTela.volume') ?? 0.6);
let dimensao = 0;

const MELODIA = [60, 64, 67, 72, 67, 64, 62, 65, 69, 74, 69, 65]; // dó maior / ré menor
const hz = (nota) => 440 * 2 ** ((nota - 69) / 12);

export function iniciarAudio() {
  if (ctx) return;
  ctx = new AudioContext();
  mestre = ctx.createGain();
  mestre.gain.value = volume;
  mestre.connect(ctx.destination);

  // Zumbido grave de terror: duas ondas quase iguais "batendo" entre si.
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.value = 220;
  drone = ctx.createGain();
  drone.gain.value = 0;
  for (const f of [55, 57.5]) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f;
    o.connect(filtro);
    o.start();
  }
  filtro.connect(drone).connect(mestre);
  tempoNota = ctx.currentTime;
}

export function setVolume(v) {
  volume = v;
  localStorage.setItem('foraDaTela.volume', v);
  if (mestre) mestre.gain.value = v;
}
export const getVolume = () => volume;

function nota(freq, quando, dur, tipo, ganho) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = tipo;
  o.frequency.value = freq;
  g.gain.setValueAtTime(ganho, quando);
  g.gain.exponentialRampToValueAtTime(0.0001, quando + dur);
  o.connect(g).connect(mestre);
  o.start(quando);
  o.stop(quando + dur);
}

// Chamado a cada quadro. A música desafina, desacelera e some; o zumbido cresce.
export function atualizarAudio(d, silencio = false) {
  if (!ctx) return;
  dimensao = d;
  drone.gain.setTargetAtTime(silencio ? 0 : d * 0.12, ctx.currentTime, 0.5);
  const intervalo = 0.22 * (1 + d * 1.5);
  while (tempoNota < ctx.currentTime + 0.1) {
    const volMusica = silencio ? 0 : 0.05 * (1 - d) ** 1.5;
    if (volMusica > 0.002) {
      const desafino = 1 + (Math.random() - 0.5) * d * 0.12;
      nota(hz(MELODIA[passo % MELODIA.length]) * desafino, tempoNota, intervalo * 0.9, 'square', volMusica);
    }
    passo++;
    tempoNota += intervalo;
  }
}

function ruido(dur, ganho, freq) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const dados = buf.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = (Math.random() * 2 - 1) * (1 - i / dados.length);
  const fonte = ctx.createBufferSource();
  fonte.buffer = buf;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = ganho;
  fonte.connect(filtro).connect(g).connect(mestre);
  fonte.start();
}

export function efeito(nome) {
  if (!ctx) return;
  const t = ctx.currentTime;
  if (nome === 'morte') {           // impacto: estalo + pancada grave
    ruido(0.6, 0.9, 900);
    nota(60, t, 0.7, 'sine', 0.8);
    nota(38, t + 0.05, 0.9, 'triangle', 0.6);
  } else if (nome === 'estatica') { // chiado de rádio
    ruido(0.8, 0.35, 2500);
  } else if (nome === 'passo-monstro') {
    nota(45, t, 0.25, 'sine', 0.3 * dimensao);
  } else if (nome === 'clique') {
    nota(880, t, 0.05, 'square', 0.05);
  }
}
