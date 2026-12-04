import * as THREE from 'three';
import { texturaTile, texturaPessoa, texturaMonstro, texturaSangue, QUADROS } from './sprites.js';
import { VISUAIS } from './mapas.js';

// Altura de cada bloco em 3D (dimensao = 1). Em 2D tudo fica achatado.
const ALTURAS = {
  '#': 1.6, a: 2.2, b: 0.5, s: 0.6, t: 1.0, k: 0.9, m: 0.75, c: 0.8, C: 0.8, p: 1.1,
  h: 1.9, r: 2.1, T: 1.3,
  R: 2.8, W: 2.2, D: 2.2, E: 3.6, F: 3.2, f: 0.5, l: 2.6, // exterior
};
const INTERAGIVEIS = new Set(['b', 'c', 'C', 't', 's', 'k', 'm', 'h', 'T', 'D']);
const ALCANCE = 1.35;
const lerp = (a, b, t) => a + (b - a) * t;

const geoPiso = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0.5);
const geoBloco = new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0.5); // canto em (x,z), base no chão
const geoBanco = new THREE.PlaneGeometry(1, 0.6).translate(0.5, 0.3, 0); // base no chão; 0.6 de altura para não ficar maior que as pessoas
const geoPessoa = new THREE.PlaneGeometry(0.8, 1.2).translate(0, 0.6, 0); // pés na origem

const materiais = new Map();
function material(chave, criar) {
  if (!materiais.has(chave)) materiais.set(chave, criar());
  return materiais.get(chave);
}
const matTile = (tipo) => material(tipo, () => new THREE.MeshStandardMaterial({ map: texturaTile(tipo), roughness: 1 }));

// Animação: antes de desenhar, cada sprite escolhe o quadro. Andando, alterna os passos; parado, quadro 0.
// Funciona para jogador, NPCs, atores das cutscenes e monstro, sem mudar quem os move.
function animado(m, passosPorSeg) {
  const ultimo = new THREE.Vector3(), agora = new THREE.Vector3();
  let andou = 0;
  m.onBeforeRender = () => {
    m.getWorldPosition(agora);
    andou = agora.distanceToSquared(ultimo) > 1e-6 ? 0.15 : andou - 1 / 60; // segura o passo um instante
    ultimo.copy(agora);
    const q = andou > 0 ? 1 + (Math.floor(performance.now() / 1000 * passosPorSeg) % 2) : 0;
    m.material.map.offset.x = q / QUADROS;
  };
  return m;
}

export function criarPessoa(id) {
  const m = new THREE.Mesh(geoPessoa, material('pessoa-' + id, () => new THREE.MeshStandardMaterial({
    map: texturaPessoa(VISUAIS[id]), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1,
  })));
  m.castShadow = true;
  return animado(m, 6);
}

// Sem iluminação (MeshBasic): o monstro aparece mesmo no escuro.
const geoMonstro = new THREE.PlaneGeometry(1.1, 1.8).translate(0, 0.9, 0);
export function criarMonstro() {
  return animado(new THREE.Mesh(geoMonstro, material('monstro', () => new THREE.MeshBasicMaterial({
    map: texturaMonstro(), alphaTest: 0.5, side: THREE.DoubleSide, fog: false,
  }))), 9);
}

const geoPapel = new THREE.PlaneGeometry(0.5, 0.5).rotateX(-Math.PI / 2);
export function criarPista() {
  return new THREE.Mesh(geoPapel, material('pista', () => new THREE.MeshBasicMaterial({
    map: texturaTile('pista'), alphaTest: 0.5,
  })));
}

const geoMancha = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export function criarSangue() {
  const m = new THREE.Mesh(geoMancha, material('sangue', () => new THREE.MeshStandardMaterial({
    map: texturaSangue(), alphaTest: 0.5, roughness: 0.3,
  })));
  m.rotation.y = Math.random() * Math.PI * 2;
  m.receiveShadow = true;
  return m;
}

function tipoDoPiso(mapa, c) {
  if (c === 'g') return 'grama';
  if (c === '1' || c === '2') return 'porta';
  if (c === 'P' || c === 'A' || c === 'L') return c; // calçada e asfalto
  if (c === '.') return mapa.caminho ?? mapa.piso;
  return mapa.piso;
}

export function criarMundo(cena) {
  const grupo = new THREE.Group();
  cena.add(grupo);
  let blocos = [], pessoas = [], bancos = [], alvos = [];

  function construir(mapa) {
    grupo.clear();
    blocos = []; pessoas = []; bancos = []; alvos = [];
    mapa.tiles.forEach((linha, z) => [...linha].forEach((c, x) => {
      const piso = new THREE.Mesh(geoPiso, matTile(tipoDoPiso(mapa, c)));
      piso.position.set(x, 0, z);
      piso.receiveShadow = true;
      grupo.add(piso);

      if (ALTURAS[c]) {
        const b = new THREE.Mesh(geoBloco, matTile(c === '#' ? mapa.parede : c));
        b.position.set(x, 0, z);
        b.castShadow = b.receiveShadow = true;
        b.userData.altura = ALTURAS[c];
        grupo.add(b);
        blocos.push(b);
      }
      if (c === 'n') { // banco: sprite deitado no 2D, em pé no 3D (como as pessoas)
        let i = 0; while (linha[x - 1 - i] === 'n') i++;
        const tipo = 'n' + (i % 3);
        const m = new THREE.Mesh(geoBanco, material(tipo, () => new THREE.MeshStandardMaterial({
          map: texturaTile(tipo), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1,
        })));
        m.position.set(x, 0.02, z + 0.8); // centralizado no bloco
        m.castShadow = true;
        grupo.add(m);
        bancos.push(m);
      }
      if (INTERAGIVEIS.has(c)) alvos.push({ tipo: 'tile', c, x: x + 0.5, z: z + 0.5 });
    }));

    for (const npc of mapa.npcs) {
      const m = criarPessoa(npc.id);
      m.position.set(npc.x, 0.03, npc.z);
      grupo.add(m);
      pessoas.push(m);
      alvos.push({ tipo: 'npc', id: npc.id, quando: npc.quando, x: npc.x, z: npc.z, mesh: m });
    }
  }

  function aplicarDimensao(d) {
    for (const b of blocos) b.scale.y = lerp(0.02, b.userData.altura, d);
    for (const p of pessoas) p.rotation.x = lerp(-Math.PI / 2, 0, d);
    for (const b of bancos) { b.rotation.x = lerp(-Math.PI / 2, 0, d); b.scale.y = lerp(1, 0.6, d); }
  }

  // Mostra/esconde quem não está no mapa agora (ex.: amigo só à noite).
  function atualizarPresenca(presente) {
    for (const a of alvos) if (a.mesh) a.mesh.visible = presente(a);
  }

  function alvoMaisProximo(pos, presente) {
    let melhor = null, menor = ALCANCE;
    for (const a of alvos) {
      if (a.mesh && !presente(a)) continue;
      const dist = Math.hypot(a.x - pos.x, a.z - pos.z);
      if (dist < menor) { menor = dist; melhor = a; }
    }
    return melhor;
  }

  return { construir, aplicarDimensao, atualizarPresenca, alvoMaisProximo };
}
