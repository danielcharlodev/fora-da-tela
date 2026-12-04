// Legenda dos blocos:
//  # parede   . chão   g grama   1 2 saídas
//  b cama   c computador   C seu computador (trabalho)   t TV   s sofá
//  k cozinha/copa   m mesa   a árvore   n banco   p planta
//  h armário (esconderijo)   r servidor (rack)   T terminal central
//  Exterior: R telhado  W fachada  D porta fechada  E laje  F fachada de vidro
//            f cerca  l poste  P calçada  A asfalto  L asfalto com faixa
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
    saidas: { 1: ['rua', 4.5, 5.6] },
    npcs: [{ id: 'mae', x: 2.6, z: 7.3, quando: 'sempre' }],
  },
  // O bairro: sua casa (1), a do vizinho (D), o escritório (2) e, embaixo, a casa do amigo.
  // Visto de cima: telhado (R/E) em cima, fachada (W/F) embaixo, como em jogos 2D de fazenda.
  rua: {
    externo: true, piso: 'grama', caminho: 'terra', parede: 'parede-rua',
    tiles: [
      'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      'aRRRRRRRgaaRRRRRRgggEEEEEEEEEa',
      'aRRRRRRRgggRRRRRRgggEEEEEEEEEa',
      'aWWWWWWWgagWWWWWWgggFFFFFFFFFa',
      'aWWW1WWWgggWWDWWWgggFFFF2FFFFa',
      'afff.ffflggff.fffggggggg.gggla',
      'aPPPPPPPPPPPPPPPPPPPPPPPPPPPPa',
      'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      'LLLLLLLLLLLLLLLLLLLLLLLLLLLLLL',
      'aPPPPPPPPPPPPPPPPPPPPPPPPPPPPa',
      'aggglggggnnnggggggg.gggggglgga',
      'agagggggggggggggRRRRRRRggggaga',
      'agggagggggggggggRRRRRRRgggggga',
      'aggggggnnnggggggWWWDWWWggggaga',
      'agggggggggggggggggg.ggggggggga',
      'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    ],
    saidas: { 1: ['casa', 6.5, 7.4], 2: ['escritorio', 7.5, 7.4] },
    npcs: [
      { id: 'vizinho', x: 13.5, z: 6.5, quando: 'sempre' },
      { id: 'amigo', x: 19.5, z: 10.6, quando: 'noite' },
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
    saidas: { 1: ['rua', 24.5, 5.6] },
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
