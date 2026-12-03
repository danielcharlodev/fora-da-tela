// Gera build/icone.ico (o rosto do monstro em pixel art) sem bibliotecas: PNG + ICO escritos à mão.
// Uso: node build/gerar-icone.mjs
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';

// 16x16: . fundo transparente, # preto, r olho/boca vermelhos, c ciano (glitch)
const DESENHO = [
  '................',
  '.....######.....',
  '...##########...',
  '..############..',
  '..############..',
  '..##rr####rr##..',
  '..##rr####rr##..',
  '..############..',
  '..####rrrr####..',
  '..############..',
  '...##c#####c#...',
  '...##########...',
  '..##.######.##..',
  '.##..##..##..##.',
  '.#...##..##...#.',
  '................',
];
const CORES = { '#': [10, 10, 12, 255], r: [255, 26, 26, 255], c: [0, 229, 255, 255], '.': [0, 0, 0, 0] };

function png(tamanho) {
  const escala = tamanho / 16;
  const linhas = [];
  for (let y = 0; y < tamanho; y++) {
    const linha = [0]; // filtro "nenhum"
    for (let x = 0; x < tamanho; x++) linha.push(...CORES[DESENHO[Math.floor(y / escala)][Math.floor(x / escala)]]);
    linhas.push(Buffer.from(linha));
  }
  const bloco = (tipo, dados) => {
    const t = Buffer.from(tipo);
    const tam = Buffer.alloc(4); tam.writeUInt32BE(dados.length);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, dados])));
    return Buffer.concat([tam, t, dados, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(tamanho, 0); ihdr.writeUInt32BE(tamanho, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8 bits, RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloco('IHDR', ihdr),
    bloco('IDAT', deflateSync(Buffer.concat(linhas))),
    bloco('IEND', Buffer.alloc(0)),
  ]);
}

const TAMANHOS = [16, 24, 32, 48, 64, 128, 256];
const imagens = TAMANHOS.map(png);
const cabecalho = Buffer.alloc(6);
cabecalho.writeUInt16LE(1, 2); cabecalho.writeUInt16LE(TAMANHOS.length, 4);
let deslocamento = 6 + 16 * TAMANHOS.length;
const entradas = TAMANHOS.map((t, i) => {
  const e = Buffer.alloc(16);
  e[0] = t % 256; e[1] = t % 256; // 256 vira 0, como manda o formato
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
  e.writeUInt32LE(imagens[i].length, 8); e.writeUInt32LE(deslocamento, 12);
  deslocamento += imagens[i].length;
  return e;
});
writeFileSync(new URL('./icone.ico', import.meta.url), Buffer.concat([cabecalho, ...entradas, ...imagens]));
writeFileSync(new URL('./icone.png', import.meta.url), imagens.at(-1));
console.log('icone.ico gerado com', TAMANHOS.join(', '), 'px');
