import * as THREE from 'three';
import { mover } from './colisao.js';
import { MAPAS } from './mapas.js';
import { criarMundo, criarPessoa } from './mundo.js';
import { criarHistoria } from './historia.js';
import { criarDiretor } from './cutscene.js';
import { ehNoite } from './estado.js';
import { mostrarTitulo } from './titulo.js';
import { atualizarAudio } from './audio.js';
import { falar } from './voz.js';
import * as ui from './ui.js';

// Erro inesperado: registra no console e avisa o jogador em vez de travar em silêncio.
function erroGlobal(erro) {
  console.error('[Fora da Tela] erro inesperado:', erro);
  ui.aviso('Algo deu errado. Se o jogo travar, feche e use "Continuar".');
}
addEventListener('error', (e) => erroGlobal(e.error ?? e.message));
addEventListener('unhandledrejection', (e) => erroGlobal(e.reason));

// Cada pixel do jogo vira um bloco de escala x escala pixels reais.
// O mundo "se materializa": bem pixelado no 2D, nitidez total no 3D.
const ESCALA_2D = 4, ESCALA_3D = 1;
let escala = 0;
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- Renderizador e cena ----------
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const cena = new THREE.Scene();
cena.background = new THREE.Color(0x000000);
cena.fog = new THREE.FogExp2(0x000000, 0);

const camera = new THREE.PerspectiveCamera(4, 1, 0.1, 500);
camera.up.set(0, 0, -1); // "cima" da tela é o norte do mapa, mesmo olhando reto para baixo

function redimensionar() {
  renderer.setSize(Math.ceil(innerWidth / escala), Math.ceil(innerHeight / escala), false);
  camera.aspect = innerWidth / innerHeight;
}
addEventListener('resize', redimensionar);

function setEscala(nova) {
  if (nova === escala) return; // só redimensiona quando muda de degrau
  escala = nova;
  redimensionar();
}

// ---------- Mundo, jogador e história ----------
const mundo = criarMundo(cena);
const RAIO = 0.3;
const VELOCIDADE = 3.5;
const pos = { x: 0, z: 0 };
let mapaId = null;

const jogador = criarPessoa('jogador');
cena.add(jogador);

function irPara(id, x, z) {
  mapaId = id;
  mundo.construir(MAPAS[id]);
  pos.x = x;
  pos.z = z;
}

// ---------- Câmera de cutscene: foco, tremor, luz e flash ----------
let foco = null;                      // {x, z} para a câmera olhar outra coisa que não o jogador
let tremor = { ate: 0, forca: 0 };
let luzCena = 1;                      // multiplica a luz ambiente (apagar o escritório, etc.)
const flashEl = document.getElementById('flash');
function flash(cor, ms = 200) {
  flashEl.style.transition = 'none';
  flashEl.style.background = cor;
  flashEl.style.opacity = 0.85;
  requestAnimationFrame(() => {
    flashEl.style.transition = `opacity ${ms}ms`;
    flashEl.style.opacity = 0;
  });
}

const diretor = criarDiretor({
  cena,
  setDimensao: (v) => setDimensao(v),
  getDimensao: () => dimensao,
  setFoco: (f) => { foco = f; },
  tremer: (forca, segundos) => { tremor = { ate: performance.now() + segundos * 1000, forca }; },
  setLuz: (f) => { luzCena = f; },
  flash,
});

// O que o jogador está fazendo agora (o monstro "ouve" isso).
const sinais = { movendo: false, devagar: false };

const historia = criarHistoria({
  irPara, mapaAtual: () => mapaId, diretor, pos, sinais,
  mostrarJogador: (v) => { jogador.visible = v; },
  falar,
  congelar: (v) => { congelado = v; }, // "travamento" falso do Ato 4
});
let congelado = false;
irPara('casa', 2.5, 1.5);
mostrarTitulo().then((escolha) => (escolha.tipo === 'continuar'
  ? historia.continuar(escolha.save)
  : historia.iniciar()));

// ---------- Luzes ----------
const ambiente = new THREE.AmbientLight(0xffffff, Math.PI);
cena.add(ambiente);

const sol = new THREE.DirectionalLight(0xbfd0ff, 0);
sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024);
Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15 });
cena.add(sol, sol.target);

const lanterna = new THREE.PointLight(0xffd9a0, 0, 7, 1.5);
lanterna.castShadow = true;
cena.add(lanterna);

// ---------- Sistema "dimensao": 0 = 2D de cima, 1 = 3D de terror ----------
// No jogo de verdade, quem muda a dimensao é a história. O controle só existe em modo dev (?dev).
const MODO_DEV = new URLSearchParams(location.search).has('dev');
document.getElementById('painel').hidden = !MODO_DEV;
let dimensao = 0;
const slider = document.getElementById('dimensao');
const rotulo = document.getElementById('valor');

function setDimensao(v) {
  dimensao = THREE.MathUtils.clamp(v, 0, 1);
  slider.value = dimensao;
  rotulo.textContent = dimensao.toFixed(2);
}
slider.addEventListener('input', () => setDimensao(+slider.value));

function aplicarDimensao(d) {
  setEscala(Math.round(lerp(ESCALA_2D, ESCALA_3D, d)));
  mundo.aplicarDimensao(d);
  diretor.aplicarDimensao(d);
  jogador.rotation.x = lerp(-Math.PI / 2, 0, d); // deitado no chão (sprite visto de cima) -> em pé

  // À noite, na rua, tudo fica azulado e mais escuro.
  const noiteFora = MAPAS[mapaId].externo && ehNoite(historia.estado.minutos);
  ambiente.intensity = lerp(Math.PI, 0.25, d) * (noiteFora ? 0.45 : 1) * luzCena;
  ambiente.color.set(noiteFora ? 0x9aa8ff : 0xffffff);
  sol.intensity = lerp(0, 0.6, d) * (1 - d * 0.7);
  lanterna.intensity = lerp(0, 6, d);
  cena.fog.density = d * d * 0.08;
}

// Câmera: com campo de visão (fov) minúsculo e bem longe, parece 2D sem perspectiva.
// Conforme d sobe, abre o fov, aproxima e inclina.
function posicionarCamera(d) {
  const alvo = new THREE.Vector3((foco ?? pos).x, 0, (foco ?? pos).z);
  if (performance.now() < tremor.ate) {
    alvo.x += (Math.random() - 0.5) * tremor.forca;
    alvo.z += (Math.random() - 0.5) * tremor.forca;
  }
  const inclinacao = lerp(0, 0.95, d);
  const fov = lerp(4, 60, d);
  const alturaVisivel = lerp(8.5, 7, d);

  // Em 2D a câmera não mostra o preto fora do mapa: encosta na borda (mapa pequeno fica centralizado).
  const tiles = MAPAS[mapaId].tiles;
  const prender = (v, metade, tamanho) => (tamanho <= metade * 2 ? tamanho / 2 : THREE.MathUtils.clamp(v, metade, tamanho - metade));
  const preso = 1 - Math.min(1, d * 2); // some até d = 0.5, quando a câmera já inclina
  alvo.x = lerp(alvo.x, prender(alvo.x, (alturaVisivel / 2) * camera.aspect, tiles[0].length), preso);
  alvo.z = lerp(alvo.z, prender(alvo.z, alturaVisivel / 2, tiles.length), preso);
  const dist = (alturaVisivel / 2) / Math.tan(THREE.MathUtils.degToRad(fov / 2));

  camera.fov = fov;
  camera.near = Math.max(0.1, dist - 40);
  camera.far = dist + 60;
  camera.position.set(alvo.x, Math.cos(inclinacao) * dist, alvo.z + Math.sin(inclinacao) * dist);
  camera.lookAt(alvo);
  camera.updateProjectionMatrix();

  sol.position.set(alvo.x - 6, 10, alvo.z - 4);
  sol.target.position.copy(alvo);
  lanterna.position.set(alvo.x, 1.4, alvo.z + 0.2);
}

// ---------- Controles ----------
const teclas = new Set();
let alvoAtual = null;
addEventListener('keydown', (e) => {
  teclas.add(e.key.toLowerCase());
  // defaultPrevented: a interface já usou essa tecla (ex.: fechar um diálogo).
  if (e.key.toLowerCase() === 'e' && !e.repeat && !e.defaultPrevented && !ui.ocupado() && alvoAtual) {
    historia.interagir(alvoAtual);
  }
});
addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));
addEventListener('blur', () => teclas.clear());
const apertada = (...ks) => ks.some((k) => teclas.has(k));

function andar(dt) {
  let dx = 0, dz = 0;
  if (apertada('w', 'arrowup')) dz -= 1;
  if (apertada('s', 'arrowdown')) dz += 1;
  if (apertada('a', 'arrowleft')) dx -= 1;
  if (apertada('d', 'arrowright')) dx += 1;
  sinais.movendo = !!(dx || dz);
  sinais.devagar = apertada('shift');
  if (!dx && !dz) return;

  // Cansado, anda mais devagar. Shift = devagar e sem barulho.
  const passo = VELOCIDADE * (0.55 + 0.45 * historia.estado.energia / 100) * (sinais.devagar ? 0.5 : 1) * dt;
  const n = Math.hypot(dx, dz);
  const novo = mover(MAPAS[mapaId].tiles, pos, (dx / n) * passo, (dz / n) * passo, RAIO);
  if (dx) jogador.scale.x = dx < 0 ? -1 : 1; // vira o sprite para o lado que anda

  const bloco = MAPAS[mapaId].tiles[Math.floor(novo.z)][Math.floor(novo.x)];
  if (MAPAS[mapaId].saidas[bloco]) {
    teclas.clear(); // não sai andando sozinho depois da porta
    historia.porta(mapaId, bloco);
    return; // fica onde estava; a história decide se troca de mapa
  }
  Object.assign(pos, novo);
}

// ---------- Laço do jogo ----------
const relogio = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(relogio.getDelta(), 0.05);
  if (congelado) return; // a imagem fica parada na tela

  if (MODO_DEV && apertada('z')) setDimensao(dimensao - dt * 0.5);
  if (MODO_DEV && apertada('x')) setDimensao(dimensao + dt * 0.5);

  const livre = !ui.ocupado() && !historia.fim();
  if (livre && historia.podeAndar()) andar(dt);
  else sinais.movendo = false;
  historia.tick(dt);

  mundo.atualizarPresenca(historia.presente);
  alvoAtual = livre ? (historia.alvoExtra(pos) ?? mundo.alvoMaisProximo(pos, historia.presente)) : null;
  document.getElementById('hud').hidden = historia.fim(); // sem HUD nas cutscenes
  ui.atualizarHud(historia.hud(), alvoAtual && `E: ${historia.rotulo(alvoAtual)}`);

  jogador.position.set(pos.x, 0.03, pos.z);
  atualizarAudio(dimensao, historia.fim() && dimensao >= 1); // no Ato 4, só o zumbido
  aplicarDimensao(dimensao);
  posicionarCamera(dimensao);
  renderer.render(cena, camera);
});

// Acesso para testes pelo console do navegador.
window.jogo = {
  setDimensao, pos, historia,
  get mapa() { return mapaId; }, get dimensao() { return dimensao; }, get alvo() { return alvoAtual; },
};
