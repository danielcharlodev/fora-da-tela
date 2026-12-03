// Interface em HTML por cima do jogo: HUD, diálogos, transições e minijogos.
const $ = (id) => document.getElementById(id);

let abertos = 0;        // diálogos/minijogos abertos
let escuro = true;      // a tela começa preta
export const ocupado = () => abertos > 0 || escuro;
export const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Espera por tecla (uma por vez) ----------
let espera = null;
export function esperarTecla(validas, ms) {
  return new Promise((resolve) => {
    const w = { validas, resolve };
    espera = w;
    if (ms != null) setTimeout(() => { if (espera === w) { espera = null; resolve(null); } }, Math.max(0, ms));
  });
}
function responder(k) {
  if (!espera || !espera.validas.includes(k)) return false;
  const w = espera;
  espera = null;
  w.resolve(k);
  return true;
}
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  let k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') k = 'e';
  if (responder(k)) e.preventDefault(); // o jogo ignora teclas já usadas pela interface
});

// ---------- HUD ----------
export function atualizarHud({ titulo, sub, energia }, dica) {
  $('hud-dia').textContent = titulo;
  $('hud-hora').textContent = sub;
  $('hud-energia').hidden = $('hud-energia-txt').hidden = energia == null;
  $('hud-energia-barra').style.width = `${energia}%`;
  $('hud-energia-barra').style.background = energia < 30 ? '#c0392b' : energia < 60 ? '#d4a017' : '#4caf50';
  $('dica').hidden = !dica;
  if (dica) $('dica').textContent = dica;
}

export function aviso(texto) {
  const el = $('aviso');
  el.textContent = texto;
  el.hidden = false;
  clearTimeout(aviso.t);
  aviso.t = setTimeout(() => { el.hidden = true; }, 2500);
}

// Fala do monstro, flutuando no topo da tela (vermelha, tremendo).
export function grito(texto, ms = 2600) {
  const el = $('grito');
  el.textContent = texto;
  el.hidden = false;
  clearTimeout(grito.t);
  grito.t = setTimeout(() => { el.hidden = true; }, ms);
}

// ---------- Diálogo ----------
// falas: [[quem, texto], ...]. Com opcoes, a última fala fica na tela junto com as escolhas.
// Retorna o índice da opção escolhida (ou null sem opções).
// aoMostrar(quem, texto): chamado quando cada fala aparece (usado para a voz da IA).
export async function dialogo(falas, opcoes, aoMostrar) {
  abertos++;
  const caixa = $('dialogo');
  caixa.hidden = false;
  try {
    for (let i = 0; i < falas.length; i++) {
      const [quem, texto] = falas[i];
      $('dlg-quem').textContent = quem;
      $('dlg-quem').hidden = !quem;
      $('dlg-texto').textContent = texto;
      aoMostrar?.(quem, texto);
      const ultima = i === falas.length - 1;
      if (ultima && opcoes) break;
      $('dlg-seta').hidden = false;
      await esperarTecla(['e']);
    }
    if (!opcoes) return null;
    $('dlg-seta').hidden = true;
    opcoes.forEach((o, i) => {
      const b = document.createElement('button');
      b.textContent = `${i + 1}. ${o}`;
      b.onclick = () => responder(String(i + 1));
      $('dlg-opcoes').append(b);
    });
    return Number(await esperarTecla(opcoes.map((_, i) => String(i + 1)))) - 1;
  } finally {
    $('dlg-opcoes').replaceChildren();
    caixa.hidden = true;
    abertos--;
  }
}
$('dialogo').addEventListener('click', () => responder('e'));

// ---------- Chat com a IA ----------
// mensagens: [[de, texto]] com de = 'ia' | 'voce' | '' (sistema). Texto começando com '!' aparece "estranho".
// opcoes: escolhas no fim (retorna o índice). manter: não fecha a janela (para conversas em sequência).
function bolha(de, texto) {
  const d = document.createElement('div');
  d.className = `msg ${de || 'sistema'}`;
  d.textContent = texto;
  $('chat-log').append(d);
  $('chat-log').scrollTop = $('chat-log').scrollHeight;
  return d;
}

export async function chat(mensagens, { opcoes, manter } = {}) {
  abertos++;
  $('chat').hidden = false;
  $('chat-seta').hidden = true;
  try {
    for (const [de, bruto] of mensagens) {
      const estranho = bruto.startsWith('!');
      const texto = estranho ? bruto.slice(1) : bruto;
      if (de === 'ia') {
        const digitando = bolha('ia', 'digitando...');
        digitando.classList.add('digitando');
        await esperar(estranho ? 1100 : 600);
        digitando.remove();
      }
      const b = bolha(de, texto);
      if (estranho) b.classList.add('estranho');
      await esperar(de === 'ia' ? 700 : 400);
    }
    if (opcoes) {
      opcoes.forEach((o, i) => {
        const b = document.createElement('button');
        b.textContent = `${i + 1}. ${o}`;
        b.onclick = () => responder(String(i + 1));
        $('chat-opcoes').append(b);
      });
      const i = Number(await esperarTecla(opcoes.map((_, n) => String(n + 1)))) - 1;
      $('chat-opcoes').replaceChildren();
      bolha('voce', opcoes[i]);
      await esperar(400);
      return i;
    }
    if (!manter) {
      $('chat-seta').hidden = false;
      await esperarTecla(['e']);
    }
    return null;
  } finally {
    $('chat-opcoes').replaceChildren();
    if (!manter) $('chat').hidden = true;
    abertos--;
  }
}

// ---------- Ato 4: a IA mexe na "interface" (tudo dentro da janela do jogo) ----------
// Janela FALSA de permissão. Não acessa nada do computador: só devolve 0 (Permitir) ou 1 (Negar).
export async function permissao(recurso, embaralhar = false) {
  abertos++;
  $('perm-recurso').textContent = recurso;
  const botoes = ['Permitir', 'Negar'].map((t, i) => ({ t, i }));
  if (embaralhar && Math.random() < 0.5) botoes.reverse();
  $('perm-botoes').replaceChildren(...botoes.map(({ t, i }, n) => {
    const b = document.createElement('button');
    b.textContent = `${n + 1}. ${t}`;
    b.onclick = () => responder(String(n + 1));
    b.dataset.valor = i;
    return b;
  }));
  $('permissao').hidden = false;
  try {
    const k = await esperarTecla(['1', '2']);
    return Number($('perm-botoes').children[Number(k) - 1].dataset.valor);
  } finally {
    $('permissao').hidden = true;
    abertos--;
  }
}

// "Travamento" falso: congela a imagem e mostra um aviso dentro do jogo.
export async function travar(ms, congelar) {
  abertos++;
  congelar(true);
  $('travado').hidden = false;
  await esperar(ms);
  $('travado').hidden = true;
  congelar(false);
  abertos--;
}

export const esconderCursor = (sim) => { document.body.style.cursor = sim ? 'none' : ''; };

// Créditos subindo. Cada nome pode ser clicado (aoClicar(nome)). Resolve quando acabam.
export async function creditos(linhas, segundos, aoClicar) {
  abertos++;
  const lista = $('cred-lista');
  lista.replaceChildren(...linhas.map((l) => {
    const d = document.createElement('div');
    d.textContent = l;
    if (l && aoClicar) d.onclick = () => { d.classList.add('preso'); aoClicar(l); };
    return d;
  }));
  $('creditos').hidden = false;
  lista.style.transition = 'none';
  lista.style.transform = 'translateY(100vh)';
  await esperar(50);
  lista.style.transition = `transform ${segundos}s linear`;
  lista.style.transform = 'translateY(-100%)';
  await esperar(segundos * 1000);
  $('creditos').hidden = true;
  abertos--;
}

// ---------- Transição (tela preta) ----------
export async function escurecer(texto = '') {
  escuro = true;
  $('fade-texto').textContent = texto;
  $('fade').style.opacity = 1;
  await esperar(800);
}
export async function clarear() {
  $('fade').style.opacity = 0;
  await esperar(600);
  escuro = false;
}

// ---------- Minijogo ----------
// itens: [{ html, certa }]. Cansaço deixa o conteúdo borrado.
export async function minigame({ titulo, instrucao, itens, teclas, segundos, energia }) {
  abertos++;
  $('minigame').hidden = false;
  $('mg-titulo').textContent = titulo;
  $('mg-instrucao').textContent = instrucao;
  $('mg-item').style.filter = `blur(${((100 - energia) / 100) * 1.8}px)`;
  const fim = performance.now() + segundos * 1000;
  const relogio = setInterval(() => {
    $('mg-tempo').textContent = `${Math.max(0, Math.ceil((fim - performance.now()) / 1000))}s`;
  }, 100);
  let acertos = 0;
  try {
    for (let i = 0; i < itens.length; i++) {
      $('mg-prog').textContent = `${i + 1}/${itens.length}`;
      $('mg-item').innerHTML = itens[i].html; // só textos do próprio jogo
      const k = await esperarTecla(teclas, fim - performance.now());
      if (k === null) break; // acabou o tempo
      if (k === itens[i].certa) acertos++;
    }
  } finally {
    clearInterval(relogio);
    $('minigame').hidden = true;
    abertos--;
  }
  return { acertos, total: itens.length };
}
