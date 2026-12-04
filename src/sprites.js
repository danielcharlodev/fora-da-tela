import * as THREE from 'three';
import bancoUrl from './arte/banco.png';

// Arte provisória desenhada no código, em 16x16. Será trocada pela arte final na Fase 6.
function textura(larg, alt, desenhar) {
  const c = document.createElement('canvas');
  c.width = larg; c.height = alt;
  const g = c.getContext('2d');
  const r = (cor, x, y, w, h) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
  desenhar(r);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Pontinhos fixos (sempre os mesmos) para dar textura.
function pontos(r, cor, semente, n) {
  let s = semente;
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280;
    const x = s % 16; s = (s * 9301 + 49297) % 233280;
    r(cor, x, s % 16, 1, 1);
  }
}

function tijolos(r, base, linha) {
  r(base, 0, 0, 16, 16);
  for (let y = 0; y < 16; y += 4) {
    r(linha, 0, y, 16, 1);
    for (let x = (y / 4) % 2 ? 4 : 0; x < 16; x += 8) r(linha, x, y, 1, 4);
  }
}

function mesaComPc(r, tela) {
  r('#8a6a4a', 0, 0, 16, 16);
  r('#222', 3, 2, 10, 7); r(tela, 4, 3, 8, 5);
  r('#333', 4, 11, 8, 3);
}

const DESENHOS = {
  madeira: (r) => {
    r('#8a6a44', 0, 0, 16, 16);
    for (let y = 0; y < 16; y += 4) r('#6f5334', 0, y, 16, 1);
    r('#6f5334', 5, 1, 1, 3); r('#6f5334', 12, 5, 1, 3); r('#6f5334', 3, 9, 1, 3); r('#6f5334', 10, 13, 1, 3);
  },
  grama: (r) => {
    r('#5f9a46', 0, 0, 16, 16); pontos(r, '#4c8238', 7, 18); pontos(r, '#78b45a', 3, 8);
    r('#4c8238', 3, 4, 1, 2); r('#4c8238', 4, 3, 1, 2); r('#4c8238', 11, 10, 1, 2); r('#4c8238', 12, 9, 1, 2); // tufos
    r('#e8e070', 13, 3, 1, 1); r('#f0f0f0', 5, 12, 1, 1); // florzinhas
  },
  terra: (r) => { r('#a88a64', 0, 0, 16, 16); pontos(r, '#8e7252', 11, 14); },
  carpete: (r) => {
    r('#5f6878', 0, 0, 16, 16);
    for (let y = 0; y < 16; y += 2) for (let x = (y / 2) % 2; x < 16; x += 2) r('#566070', x, y, 1, 1);
  },
  porta: (r) => { r('#5a3a20', 0, 0, 16, 16); r('#7a5432', 2, 2, 12, 12); r('#d0b050', 11, 8, 2, 2); },
  'parede-casa': (r) => tijolos(r, '#c9b48a', '#a8946c'),
  'parede-rua': (r) => tijolos(r, '#8a6a5a', '#6e5244'),
  'parede-escritorio': (r) => tijolos(r, '#a9b2ba', '#8e979f'),
  b: (r) => { r('#3a5a9a', 0, 0, 16, 16); r('#f0f0f0', 2, 1, 12, 4); r('#2e4a82', 0, 8, 16, 1); },
  s: (r) => { r('#8a3a2a', 0, 0, 16, 16); r('#6e2c20', 0, 0, 16, 4); r('#6e2c20', 8, 4, 1, 12); },
  t: (r) => { r('#1a1a1a', 0, 0, 16, 16); r('#2a3a4a', 2, 2, 12, 9); r('#444', 6, 13, 4, 2); },
  k: (r) => { r('#d0d0d0', 0, 0, 16, 16); r('#b0b0b0', 0, 7, 16, 1); r('#909090', 3, 3, 3, 3); r('#909090', 10, 3, 3, 3); },
  m: (r) => { r('#7a5030', 0, 0, 16, 16); r('#8a6040', 1, 1, 14, 14); r('#e8d8a0', 5, 5, 6, 6); },
  c: (r) => mesaComPc(r, '#2a3350'),
  C: (r) => mesaComPc(r, '#4a8adf'),
  a: (r) => { // árvore: copa redonda sobre a grama
    r('#5f9a46', 0, 0, 16, 16);
    r('#2a5a24', 2, 3, 12, 11); r('#2a5a24', 4, 1, 8, 15); r('#2a5a24', 1, 5, 14, 7);
    r('#3f8a3a', 4, 3, 7, 7); r('#3f8a3a', 3, 5, 9, 4); r('#5aa848', 5, 4, 3, 2);
    pontos(r, '#24521f', 9, 6);
  },
  n: (r) => { r('#5f9a46', 0, 0, 16, 16); for (let y = 2; y < 14; y += 4) r('#7a5a3a', 0, y, 16, 3); },
  metal: (r) => { r('#3a3f47', 0, 0, 16, 16); r('#2c3036', 0, 0, 16, 1); r('#2c3036', 0, 0, 1, 16); r('#4a5058', 7, 7, 2, 2); },
  'parede-dc': (r) => tijolos(r, '#2e3440', '#232832'),
  h: (r) => { r('#5a4030', 0, 0, 16, 16); r('#4a3324', 7, 0, 2, 16); r('#c0a040', 5, 7, 1, 2); r('#c0a040', 10, 7, 1, 2); },
  r: (r) => {
    r('#15181d', 0, 0, 16, 16);
    for (let y = 2; y < 16; y += 3) { r('#2a2f38', 1, y, 14, 2); r('#30ff70', 2, y, 1, 1); r('#ff3030', 4, y, 1, 1); }
  },
  T: (r) => { r('#15181d', 0, 0, 16, 16); r('#0a0a0a', 2, 2, 12, 9); r('#ff2020', 3, 3, 10, 7); r('#555', 3, 12, 10, 3); },
  pista: (r) => { r('#f4f1e6', 3, 2, 10, 12); r('#888', 5, 5, 6, 1); r('#888', 5, 8, 6, 1); r('#888', 5, 11, 4, 1); r('#a00000', 10, 3, 2, 2); },
  p: (r) => { r('#8a4a2a', 4, 9, 8, 7); r('#3f8a3a', 2, 1, 12, 9); r('#2f6a2a', 5, 3, 3, 3); },

  // ---------- Exterior: casas vistas de cima (telhado em cima, fachada embaixo) ----------
  R: (r) => { // telhado de telha
    r('#a5452f', 0, 0, 16, 16);
    for (let y = 0; y < 16; y += 4) {
      r('#7e3222', 0, y + 3, 16, 1);
      for (let x = (y / 4) % 2 ? 2 : 6; x < 16; x += 8) r('#c0583c', x, y, 3, 1);
    }
  },
  W: (r) => { // fachada com janela
    r('#e6d6b0', 0, 0, 16, 16);
    for (let y = 2; y < 16; y += 3) r('#cdbb92', 0, y, 16, 1);
    r('#5a3a20', 3, 3, 10, 9); r('#8ec5e8', 4, 4, 8, 7); r('#5a3a20', 7, 4, 2, 7); r('#c8e6f6', 4, 4, 2, 2);
    r('#6e5030', 2, 12, 12, 2); // floreira
    r('#d04a6a', 3, 11, 2, 1); r('#e0c040', 7, 11, 2, 1); r('#d04a6a', 11, 11, 2, 1);
  },
  D: (r) => { // porta fechada (de outra casa)
    r('#e6d6b0', 0, 0, 16, 16);
    r('#5a3a20', 3, 1, 10, 15); r('#7a5432', 4, 2, 8, 14); r('#6a4428', 4, 8, 8, 1); r('#d0b050', 10, 9, 1, 2);
  },
  E: (r) => { // laje do prédio
    r('#6b7078', 0, 0, 16, 16); r('#5a5f66', 0, 15, 16, 1); r('#5a5f66', 15, 0, 1, 16);
    r('#8a9098', 3, 3, 4, 3); r('#4a4f56', 4, 4, 2, 1); pontos(r, '#62676e', 13, 10);
  },
  F: (r) => { // fachada de vidro do escritório
    r('#9aa2aa', 0, 0, 16, 16);
    r('#2f5f8f', 1, 2, 6, 10); r('#2f5f8f', 9, 2, 6, 10);
    r('#5a90c8', 1, 2, 2, 4); r('#5a90c8', 9, 2, 2, 4);
    r('#7a828a', 0, 13, 16, 3);
  },
  f: (r) => { // cerca branca sobre a grama
    r('#5f9a46', 0, 0, 16, 16); pontos(r, '#4c8238', 7, 12);
    r('#f0ece0', 0, 6, 16, 2); r('#f0ece0', 0, 11, 16, 2);
    for (let x = 1; x < 16; x += 5) { r('#f0ece0', x, 3, 3, 12); r('#c8c2b0', x + 2, 4, 1, 11); }
  },
  l: (r) => { // poste de luz
    r('#5f9a46', 0, 0, 16, 16); pontos(r, '#4c8238', 5, 12);
    r('#2a2a30', 7, 2, 2, 13); r('#3a3a40', 4, 1, 8, 3); r('#ffe890', 5, 2, 6, 1);
  },
  P: (r) => { // calçada
    r('#b8b2a6', 0, 0, 16, 16); r('#9a948a', 0, 7, 16, 1); r('#9a948a', 7, 0, 1, 8); r('#9a948a', 15, 8, 1, 8);
    pontos(r, '#aaa498', 21, 8);
  },
  A: (r) => { r('#3a3a40', 0, 0, 16, 16); pontos(r, '#46464d', 17, 20); pontos(r, '#303036', 29, 12); }, // asfalto
  L: (r) => { r('#3a3a40', 0, 0, 16, 16); pontos(r, '#46464d', 23, 20); r('#e8d860', 2, 0, 9, 1); }, // asfalto com faixa
};

// Banco da rua (arte do SpriteCook): um banco ocupa 3 tiles 'n'; cada tile mostra um terço da imagem.
const imgBanco = new Image();
imgBanco.src = bancoUrl;
function texturaBanco(parte) {
  const t = textura(16, 16, DESENHOS.n); // aparece até a imagem carregar
  const desenhar = () => {
    const c = document.createElement('canvas');
    c.width = imgBanco.width; c.height = imgBanco.height;
    const g = c.getContext('2d');
    g.drawImage(imgBanco, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; // contorno do banco (pixels não transparentes)
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] === 0) continue;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    const w = (x1 - x0 + 1) / 3, tela = t.image.getContext('2d');
    tela.fillStyle = '#5f9a46'; tela.fillRect(0, 0, 16, 16);
    tela.imageSmoothingEnabled = false;
    tela.drawImage(imgBanco, x0 + parte * w, y0, w, y1 - y0 + 1, 0, 0, 16, 16);
    t.needsUpdate = true;
  };
  if (imgBanco.complete && imgBanco.naturalWidth) desenhar(); else imgBanco.addEventListener('load', desenhar);
  return t;
}

const cacheTiles = new Map();
export function texturaTile(tipo) {
  if (!cacheTiles.has(tipo)) cacheTiles.set(tipo, /^n\d$/.test(tipo) ? texturaBanco(+tipo[1]) : textura(16, 16, DESENHOS[tipo]));
  return cacheTiles.get(tipo);
}

// O monstro: silhueta preta irregular, olhos vermelhos e falhas de "imagem" (glitch).
// Folha de quadros: n quadros de 16x24 lado a lado; desenhar(r, quadro).
export const QUADROS = 3;
function folha(desenhar) {
  const t = textura(16 * QUADROS, 24, (r) => {
    for (let q = 0; q < QUADROS; q++) desenhar((cor, x, y, w, h) => r(cor, x + 16 * q, y, w, h), q);
  });
  t.repeat.x = 1 / QUADROS;
  return t;
}

// Quadros do monstro: 0 parado, 1 e 2 passos com braços balançando e glitch mudando de lugar.
export const texturaMonstro = () => folha((r, q) => {
  const p = q === 0 ? 0 : q === 1 ? 1 : -1;
  r('#050505', 4, 0, 8, 21);
  r('#050505', 2, 3, 12, 9);
  r('#050505', 1, 6 + p, 2, 10); r('#050505', 13, 6 - p, 2, 10); // braços longos
  r('#050505', 0, 15 + p, 2, 4); r('#050505', 14, 15 - p, 2, 4); // garras
  r('#050505', 3, 21 - Math.max(p, 0), 3, 3); r('#050505', 10, 21 - Math.max(-p, 0), 3, 3);
  r('#ff1a1a', 5, 4, 2, 2); r('#ff1a1a', 9, 4, 2, 2);    // olhos
  r('#ff1a1a', 6, 8, 4, 1);                              // boca
  const g = [[3, 11, 11, 14, 6, 18], [10, 9, 2, 16, 7, 13], [5, 15, 12, 7, 3, 19]][q]; // glitch
  r('#00e5ff', g[0], g[1], 2, 1); r('#ff00d4', g[2], g[3], 2, 1); r('#00e5ff', g[4], g[5], 3, 1);
});

export const texturaSangue = () => textura(16, 16, (r) => {
  r('#7a0000', 4, 5, 8, 6); r('#7a0000', 6, 3, 4, 10); r('#7a0000', 3, 7, 10, 3);
  r('#a00000', 6, 6, 4, 4);
  r('#7a0000', 1, 2, 2, 2); r('#7a0000', 13, 12, 2, 1); r('#7a0000', 12, 3, 1, 2); r('#7a0000', 2, 13, 1, 1);
});

export function texturaPessoa({ pele, cabelo, camisa, calca, longo }) {
  // Quadro 0 parado; 1 e 2: uma perna à frente, braço oposto balança, corpo sobe 1 pixel.
  return folha((r, q) => {
    const p = q === 0 ? 0 : q === 1 ? 1 : -1;
    const y = q ? 0 : 1; // no passo o corpo sobe
    if (longo) r(cabelo, 4, y, 8, 9);
    r(pele, 5, y, 6, 6);      // cabeça
    r(cabelo, 5, y, 6, 2);    // cabelo
    r('#111', 6, y + 3, 1, 1); r('#111', 9, y + 3, 1, 1); // olhos
    r(camisa, 4, y + 6, 8, 8);
    r(pele, 3, y + 7 - p, 1, 6); r(pele, 12, y + 7 + p, 1, 6); // braços
    r(calca, 5, 15, 3, 8 - Math.max(p, 0) * 2); r(calca, 8, 15, 3, 8 - Math.max(-p, 0) * 2); // perna erguida fica curta
  });
}
