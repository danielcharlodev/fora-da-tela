// Save no próprio navegador/app (localStorage). Um único espaço de save, com ponto de controle.
const CHAVE = 'foraDaTela.save';

// checkpoint: { tipo: 'dia' } | { tipo: 'nivel', nivel } | { tipo: 'ato4' }
export function salvar(checkpoint, estado) {
  localStorage.setItem(CHAVE, JSON.stringify({ checkpoint, estado, quando: Date.now() }));
}

export function lerSave() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE));
  } catch {
    return null; // save corrompido: começa do zero
  }
}

export const apagarSave = () => localStorage.removeItem(CHAVE);
