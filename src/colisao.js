// Blocos em que dá para andar. Todo o resto (paredes, móveis, fora do mapa) bloqueia.
const ANDAVEIS = new Set(['.', 'g', '1', '2', 'P', 'A', 'L']);

export function ehParede(mapa, x, z) {
  const linha = mapa[Math.floor(z)];
  return !ANDAVEIS.has(linha?.[Math.floor(x)]);
}

// Os blocos 1x1 têm o canto em (x,z); o centro fica em (x+0.5, z+0.5).
const centro = ([x, z]) => ({ x: x + 0.5, z: z + 0.5 });

// Caminho mais curto de bloco em bloco (busca em largura, 4 direções).
// Retorna a lista de centros dos blocos, sem o de partida. [] se não houver caminho.
export function caminho(mapa, de, para) {
  const ini = [Math.floor(de.x), Math.floor(de.z)];
  const fim = [Math.floor(para.x), Math.floor(para.z)];
  const chave = ([x, z]) => `${x},${z}`;
  const veio = new Map([[chave(ini), null]]);
  const fila = [ini];
  while (fila.length) {
    const atual = fila.shift();
    if (atual[0] === fim[0] && atual[1] === fim[1]) {
      const rota = [];
      for (let p = atual; chave(p) !== chave(ini); p = veio.get(chave(p))) rota.unshift(centro(p));
      return rota;
    }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const viz = [atual[0] + dx, atual[1] + dz];
      if (veio.has(chave(viz)) || ehParede(mapa, viz[0] + 0.5, viz[1] + 0.5)) continue;
      veio.set(chave(viz), atual);
      fila.push(viz);
    }
  }
  return [];
}

// Tem parede no meio do caminho entre a e b?
export function enxerga(mapa, a, b) {
  const dist = Math.hypot(b.x - a.x, b.z - a.z);
  for (let t = 0; t <= dist; t += 0.25) {
    const k = dist ? t / dist : 0;
    if (ehParede(mapa, a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k)) return false;
  }
  return true;
}

// Todos os centros de blocos andáveis (para a patrulha do monstro).
export function blocosLivres(mapa) {
  const lista = [];
  mapa.forEach((linha, z) => [...linha].forEach((c, x) => { if (ANDAVEIS.has(c)) lista.push(centro([x, z])); }));
  return lista;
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
