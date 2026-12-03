// Voz sintética da IA. Usa Piper (voz neural pt_BR, roda no próprio navegador).
// Na primeira vez, o modelo de voz é baixado da internet e guardado no navegador.
// Sem internet: usa a voz do sistema (Web Speech). Sem nenhuma das duas: só o texto na tela.
// `voz` (0..1) controla a distorção: 0.2 = robótica e picotada, 1 = quase humana.
import { efeito } from './audio.js';

const VOZ_PIPER = 'pt_BR-faber-medium';
let piper = null;          // módulo carregado sob demanda
let falhou = false;
let tocando = null;
let ctx = null;

async function carregarPiper() {
  if (piper || falhou) return piper;
  try {
    piper = await import('@mintplex-labs/piper-tts-web');
  } catch {
    falhou = true;
  }
  return piper;
}

// Curva de distorção (quanto maior "k", mais suja a voz).
function curva(k) {
  const n = 1024, c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    c[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
  }
  return c;
}

async function tocarComDistorcao(wav, voz) {
  ctx ??= new AudioContext();
  const buf = await ctx.decodeAudioData(await wav.arrayBuffer());
  const fonte = ctx.createBufferSource();
  fonte.buffer = buf;
  fonte.playbackRate.value = 0.72 + 0.2 * voz;              // mais grave quanto menos humana
  const dist = ctx.createWaveShaper();
  dist.curve = curva((1 - voz) * 300);
  const radio = ctx.createBiquadFilter();                   // som de rádio velho no começo
  radio.type = voz < 0.6 ? 'bandpass' : 'lowpass';
  radio.frequency.value = voz < 0.6 ? 1400 : 6000;
  const g = ctx.createGain();
  g.gain.value = 0.9;
  fonte.connect(dist).connect(radio).connect(g).connect(ctx.destination);
  tocando?.stop();
  tocando = fonte;
  fonte.start();
}

function vozDoSistema(texto, voz) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = 'pt-BR';
  // Prefere uma voz brasileira instalada no Windows (offline). Daniel = grave.
  const vozes = speechSynthesis.getVoices().filter((v) => v.lang === 'pt-BR');
  u.voice = vozes.find((v) => /Daniel/i.test(v.name)) ?? vozes.find((v) => v.localService) ?? vozes[0] ?? null;
  u.pitch = 0.1 + voz * 0.5;
  u.rate = 0.6 + voz * 0.4;
  speechSynthesis.speak(u);
}

export const diagnostico = () => ({ piperCarregado: !!piper, usandoVozDoSistema: falhou, ultimoErro });
let ultimoErro = null;

export async function falar(texto, voz = 1) {
  if (Number(localStorage.getItem('foraDaTela.volume') ?? 0.6) === 0) return;
  const limpo = texto.replace(/[*.]{2,}|\*[^*]*\*/g, ' ').replace(/-/g, '').trim();
  if (voz < 0.3 || !limpo) return efeito('estatica'); // ainda não sabe falar: só chiado
  try {
    const p = await carregarPiper();
    if (!p) throw new Error('sem piper');
    const wav = await p.predict({ text: limpo, voiceId: VOZ_PIPER });
    await tocarComDistorcao(wav, voz);
  } catch (erro) {
    ultimoErro = String(erro?.message ?? erro);
    falhou = true;
    vozDoSistema(limpo, voz);
  }
}
