import * as THREE from 'three';
import { MAPA, mover } from './colisao.js';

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

// ---------- Texturas pixeladas geradas no código (provisórias até a arte final) ----------
function textura(larg, alt, desenhar) {
  const c = document.createElement('canvas');
  c.width = larg; c.height = alt;
  desenhar(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const texChao = textura(16, 16, (g) => {
  g.fillStyle = '#8a6a44'; g.fillRect(0, 0, 16, 16);
  g.fillStyle = '#6f5334';
  for (let y = 0; y < 16; y += 4) g.fillRect(0, y, 16, 1); // tábuas
  g.fillRect(5, 1, 1, 3); g.fillRect(12, 5, 1, 3); g.fillRect(3, 9, 1, 3); g.fillRect(10, 13, 1, 3);
});
texChao.wrapS = texChao.wrapT = THREE.RepeatWrapping;

const texParede = textura(16, 16, (g) => {
  g.fillStyle = '#5b6b7a'; g.fillRect(0, 0, 16, 16);
  g.fillStyle = '#46525e';
  for (let y = 0; y < 16; y += 4) {
    g.fillRect(0, y, 16, 1);
    const off = (y / 4) % 2 ? 4 : 0;
    for (let x = off; x < 16; x += 8) g.fillRect(x, y, 1, 4); // tijolos
  }
});

const texJogador = textura(16, 24, (g) => {
  g.fillStyle = '#f0c8a0'; g.fillRect(5, 1, 6, 6);   // cabeça
  g.fillStyle = '#3a2a1a'; g.fillRect(5, 1, 6, 2);   // cabelo
  g.fillStyle = '#2f5d8a'; g.fillRect(4, 7, 8, 8);   // camisa
  g.fillStyle = '#f0c8a0'; g.fillRect(3, 8, 1, 6); g.fillRect(12, 8, 1, 6); // braços
  g.fillStyle = '#2b2b33'; g.fillRect(5, 15, 3, 8); g.fillRect(8, 15, 3, 8); // calça
});

// ---------- Mapa ----------
const LARGURA = MAPA[0].length, ALTURA = MAPA.length;

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(LARGURA, ALTURA),
  new THREE.MeshStandardMaterial({ map: texChao, roughness: 1 }),
);
texChao.repeat.set(LARGURA, ALTURA);
chao.rotation.x = -Math.PI / 2;
chao.position.set(LARGURA / 2, 0, ALTURA / 2);
chao.receiveShadow = true;
cena.add(chao);

const geoParede = new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0.5); // base no chão, canto em (x,z)
const matParede = new THREE.MeshStandardMaterial({ map: texParede, roughness: 1 });
const paredes = [];
MAPA.forEach((linha, z) => [...linha].forEach((c, x) => {
  if (c !== '#') return;
  const p = new THREE.Mesh(geoParede, matParede);
  p.position.set(x, 0, z);
  p.castShadow = p.receiveShadow = true;
  cena.add(p);
  paredes.push(p);
}));

// ---------- Jogador ----------
const RAIO = 0.3;
const VELOCIDADE = 3.5;
const pos = { x: 2.5, z: 2.5 };

const jogador = new THREE.Mesh(
  new THREE.PlaneGeometry(0.8, 1.2).translate(0, 0.6, 0), // pés na origem
  new THREE.MeshStandardMaterial({ map: texJogador, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 }),
);
jogador.castShadow = true;
cena.add(jogador);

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
let dimensao = 0;
const slider = document.getElementById('dimensao');
const rotulo = document.getElementById('valor');

function setDimensao(v) {
  dimensao = THREE.MathUtils.clamp(v, 0, 1);
  slider.value = dimensao;
  rotulo.textContent = dimensao.toFixed(2);
}
slider.addEventListener('input', () => setDimensao(+slider.value));

// No jogo de verdade, quem muda a dimensao é a história. Q/E e o controle só existem em modo dev.
const MODO_DEV = new URLSearchParams(location.search).has('dev');
document.getElementById('painel').hidden = !MODO_DEV;

function aplicarDimensao(d) {
  setEscala(Math.round(lerp(ESCALA_2D, ESCALA_3D, d)));

  const alturaParede = lerp(0.02, 1.6, d);
  for (const p of paredes) p.scale.y = alturaParede;

  jogador.rotation.x = lerp(-Math.PI / 2, 0, d); // deitado no chão (sprite visto de cima) -> em pé

  ambiente.intensity = lerp(Math.PI, 0.25, d);
  sol.intensity = lerp(0, 0.6, d) * (1 - d * 0.7);
  lanterna.intensity = lerp(0, 6, d);
  cena.fog.density = d * d * 0.08;
}

// Câmera: com campo de visão (fov) minúsculo e bem longe, parece 2D sem perspectiva.
// Conforme d sobe, abre o fov, aproxima e inclina.
function posicionarCamera(d) {
  const alvo = new THREE.Vector3(pos.x, 0, pos.z);
  const inclinacao = lerp(0, 0.95, d);
  const fov = lerp(4, 60, d);
  const alturaVisivel = lerp(12, 7, d);
  const dist = (alturaVisivel / 2) / Math.tan(THREE.MathUtils.degToRad(fov / 2));

  camera.fov = fov;
  camera.near = Math.max(0.1, dist - 40);
  camera.far = dist + 60;
  camera.position.set(alvo.x, Math.cos(inclinacao) * dist, alvo.z + Math.sin(inclinacao) * dist);
  camera.lookAt(alvo);
  camera.updateProjectionMatrix();

  sol.position.set(alvo.x - 6, 10, alvo.z - 4);
  sol.target.position.copy(alvo);
  lanterna.position.set(pos.x, 1.4, pos.z + 0.2);
}

// ---------- Controles ----------
const teclas = new Set();
addEventListener('keydown', (e) => teclas.add(e.key.toLowerCase()));
addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));
const apertada = (...ks) => ks.some((k) => teclas.has(k));

// ---------- Laço do jogo ----------
const relogio = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(relogio.getDelta(), 0.05);

  if (MODO_DEV && apertada('q')) setDimensao(dimensao - dt * 0.5);
  if (MODO_DEV && apertada('e')) setDimensao(dimensao + dt * 0.5);

  let dx = 0, dz = 0;
  if (apertada('w', 'arrowup')) dz -= 1;
  if (apertada('s', 'arrowdown')) dz += 1;
  if (apertada('a', 'arrowleft')) dx -= 1;
  if (apertada('d', 'arrowright')) dx += 1;
  if (dx || dz) {
    const n = Math.hypot(dx, dz);
    Object.assign(pos, mover(MAPA, pos, (dx / n) * VELOCIDADE * dt, (dz / n) * VELOCIDADE * dt, RAIO));
    if (dx) jogador.scale.x = dx < 0 ? -1 : 1; // vira o sprite para o lado que anda
  }
  jogador.position.set(pos.x, 0.03, pos.z);

  aplicarDimensao(dimensao);
  posicionarCamera(dimensao);
  renderer.render(cena, camera);
});

// Acesso para testes pelo console do navegador.
window.jogo = { setDimensao, pos, get dimensao() { return dimensao; } };
