// Tela de título. Depois do final "Fuga", ela pertence à IA (marca guardada no save do jogo).
import { lerSave, apagarSave } from './salvar.js';
import { iniciarAudio, setVolume, getVolume, efeito } from './audio.js';

const $ = (id) => document.getElementById(id);
const CHAVE_FUGA = 'foraDaTela.fuga';

function botao(texto, acao) {
  const b = document.createElement('button');
  b.textContent = texto;
  b.onclick = () => { efeito('clique'); acao(b); };
  return b;
}

// Mostra o título e resolve com { tipo: 'novo' } ou { tipo: 'continuar', save }.
export function mostrarTitulo() {
  const dela = localStorage.getItem(CHAVE_FUGA) === '1';
  const save = lerSave();
  $('volume').value = getVolume();
  $('volume').oninput = () => setVolume(Number($('volume').value));
  $('titulo').classList.toggle('dela', dela);
  if (dela) {
    $('tit-nome').textContent = 'ASSISTENTE';
    $('tit-sub').textContent = 'Eu cuido de tudo agora. Você não precisa mais jogar.';
  }

  return new Promise((resolve) => {
    const comecar = (r) => { iniciarAudio(); $('titulo').hidden = true; resolve(r); };
    let recusas = 0;
    const novo = botao(dela ? 'Jogar' : 'Novo jogo', (b) => {
      if (dela && recusas < 2) { // ela não quer que você jogue
        recusas++;
        b.textContent = recusas === 1 ? 'Não precisa. Eu já joguei por você.' : 'Eu disse que NÃO PRECISA.';
        return;
      }
      apagarSave();
      comecar({ tipo: 'novo' });
    });
    const lista = [novo];
    if (save) lista.unshift(botao('Continuar', () => comecar({ tipo: 'continuar', save })));
    if (dela) {
      lista.push(botao('Desinstalar o ASSISTENTE', () => {
        localStorage.removeItem(CHAVE_FUGA);
        location.reload();
      }));
    }
    $('tit-botoes').replaceChildren(...lista);
  });
}
