// Legenda dos blocos:
//  # parede   . chão   g grama   1 2 saídas
//  b cama   c computador   C seu computador (trabalho)   t TV   s sofá
//  k cozinha/copa   m mesa   a árvore   n banco   p planta
//  h armário (esconderijo)   r servidor (rack)   T terminal central
// Cada saída leva a [mapa, x, z] (onde o jogador aparece).

export const VISUAIS = {
  jogador: { pele: '#f0c8a0', cabelo: '#3a2a1a', camisa: '#2f5d8a', calca: '#2b2b33' },
  mae:     { pele: '#e0b090', cabelo: '#6b4a2a', camisa: '#b04a6a', calca: '#3b3b5a', longo: true },
  vizinho: { pele: '#d8a878', cabelo: '#cfcfcf', camisa: '#6a8a4a', calca: '#5a4a3a' },
  amigo:   { pele: '#8a5a3a', cabelo: '#1a1a1a', camisa: '#d08a20', calca: '#30405a' },
  colega:  { pele: '#f2d0b0', cabelo: '#a0522d', camisa: '#f0f0f0', calca: '#2a2a2a', longo: true },
};

export const MAPAS = {
  casa: {
    piso: 'madeira', parede: 'parede-casa',
    tiles: [
      '##############',
      '#b.c#........#',
      '#...#..ss..t.#',
      '#............#',
      '#####........#',
      '#k...........#',
      '#k..mm......h#',
      '#............#',
      '######1#######',
    ],
    saidas: { 1: ['rua', 3.5, 2.5] },
    npcs: [{ id: 'mae', x: 2.6, z: 7.3, quando: 'sempre' }],
  },
  rua: {
    externo: true, piso: 'grama', caminho: 'terra', parede: 'parede-rua',
    tiles: [
      '################',
      '#gg1gggggggaggg#',
      '#gg.gggaggggggg#',
      '#gg............2',
      '#gg.ggggggggggg#',
      '#a..gggnnngggga#',
      '#gggggggggggggg#',
      '################',
    ],
    saidas: { 1: ['casa', 6.5, 7.4], 2: ['escritorio', 7.5, 7.4] },
    npcs: [
      { id: 'vizinho', x: 5.5, z: 4.6, quando: 'sempre' },
      { id: 'amigo', x: 8.5, z: 6.4, quando: 'noite' },
    ],
  },
  escritorio: {
    piso: 'carpete', parede: 'parede-escritorio',
    tiles: [
      '##############',
      '#cC..cc..cc.p#',
      '#............#',
      '#...........h#',
      '#.cc..cc..cc.#',
      '#............#',
      '#h.........kk#',
      '#............#',
      '#######1######',
    ],
    saidas: { 1: ['rua', 14.3, 3.5] },
    npcs: [{ id: 'colega', x: 6.5, z: 2.6, quando: 'dia' }],
  },
  // ---------- Ato 3 (a caçada decide para onde cada saída leva) ----------
  casaAmigo: {
    piso: 'madeira', parede: 'parede-casa',
    tiles: [
      '##############',
      '#s.t.#...b...#',
      '#....#.......#',
      '#..m.....h...#',
      '#....#.......#',
      '###.####.#####',
      '#k.......c...#',
      '#k...h.......#',
      '#............#',
      '######1#######',
    ],
    saidas: { 1: ['proximo'] },
    npcs: [],
  },
  datacenter: {
    piso: 'metal', parede: 'parede-dc',
    tiles: [
      '##################',
      '#................#',
      '#.rr.rr.rr.rr.rr.#',
      '#................#',
      '#.rr.rr.rr.rr.rr.#',
      '#........h.......#',
      '#.rr.rr.rr.rr.rr.#',
      '#................#',
      '#.h...........T..#',
      '#................#',
      '########1#########',
    ],
    saidas: { 1: ['proximo'] },
    npcs: [],
  },
};
