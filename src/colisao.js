// Mapa de teste: '#' parede, '.' chão. Cada caractere é um bloco de 1x1.
export const MAPA = [
  '####################',
  '#........#.........#',
  '#........#.........#',
  '#..##....#....###..#',
  '#..##..............#',
  '#........#.........#',
  '#####.####.........#',
  '#........#....#....#',
  '#........#....#....#',
  '#..............#...#',
  '#........#.........#',
  '####################',
];

export function ehParede(mapa, x, z) {
  const linha = mapa[Math.floor(z)];
  return !linha || linha[Math.floor(x)] !== '.';
}

// O personagem é um quadrado de lado 2*raio. Testa os 4 cantos.
function bate(mapa, x, z, raio) {
  return ehParede(mapa, x - raio, z - raio) || ehParede(mapa, x + raio, z - raio)
      || ehParede(mapa, x - raio, z + raio) || ehParede(mapa, x + raio, z + raio);
}

// Move um eixo de cada vez, assim o personagem desliza encostado na parede.
export function mover(mapa, pos, dx, dz, raio) {
  const x = bate(mapa, pos.x + dx, pos.z, raio) ? pos.x : pos.x + dx;
  const z = bate(mapa, x, pos.z + dz, raio) ? pos.z : pos.z + dz;
  return { x, z };
}
