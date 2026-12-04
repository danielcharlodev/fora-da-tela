// Janela do jogo no Windows (Electron). Abre o build do Vite (pasta dist/) direto do disco.
// Segurança: sem Node na página, isolamento de contexto, sandbox, e TODA permissão real negada
// (câmera, microfone, arquivos...). As "permissões" do Ato 4 são só encenação dentro do jogo.
const { app, BrowserWindow, Menu, session, shell } = require('electron');
const path = require('node:path');

// Um jogo só aberto por vez.
if (!app.requestSingleInstanceLock()) app.quit();

// --self-test: abre escondido, espera o jogo carregar e sai com código 0 (ok) ou 1 (erro).
const AUTOTESTE = process.argv.includes('--self-test');

function autoteste(janela) {
  let erros = 0;
  janela.webContents.on('console-message', (evento) => {
    if (evento.level === 'error') { erros++; console.error('[jogo]', evento.message); }
  });
  janela.webContents.once('did-fail-load', () => app.exit(1));
  janela.webContents.once('did-finish-load', async () => {
    await new Promise((r) => setTimeout(r, 3000));
    const ok = await janela.webContents.executeJavaScript(
      "!!document.querySelector('canvas') && !!document.querySelector('#tit-botoes button')",
    );
    console.log(`autoteste: canvas+titulo=${ok} erros=${erros}`);
    app.exit(ok && erros === 0 ? 0 : 1);
  });
}

// Atualização automática: procura versão nova no GitHub Releases, baixa em segundo plano,
// mostra o aviso na tela e reinicia sozinho para instalar. Sem internet, o jogo segue normal.
function verificarAtualizacao(janela) {
  if (!app.isPackaged) return; // em desenvolvimento não há o que atualizar
  const { autoUpdater } = require('electron-updater');
  autoUpdater.on('update-downloaded', async (info) => {
    const texto = JSON.stringify(`Jogo atualizado para a versão ${info.version}! Reiniciando...`);
    await janela.webContents.executeJavaScript(`(() => {
      const d = document.createElement('div');
      d.textContent = ${texto};
      d.style.cssText = 'position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.85);color:#e8dcc0;font:24px monospace;letter-spacing:2px';
      document.body.append(d);
    })()`).catch(() => {});
    setTimeout(() => autoUpdater.quitAndInstall(true, true), 3500); // silencioso e reabre o jogo
  });
  autoUpdater.on('error', (erro) => console.error('[atualização]', erro?.message));
  autoUpdater.checkForUpdates().catch(() => {});
}

function criarJanela() {
  const janela = new BrowserWindow({
    show: !AUTOTESTE,
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#000000',
    title: 'Fora da Tela',
    icon: path.join(__dirname, '..', 'build', 'icone.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  if (AUTOTESTE) autoteste(janela);
  else verificarAtualizacao(janela);
  janela.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));

  // F11 = tela cheia.
  janela.webContents.on('before-input-event', (_e, entrada) => {
    if (entrada.type === 'keyDown' && entrada.key === 'F11') janela.setFullScreen(!janela.isFullScreen());
  });
  // Nenhum link abre dentro do jogo; links externos vão para o navegador do sistema.
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  janela.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) e.preventDefault();
  });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((_wc, _permissao, responder) => responder(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  criarJanela();
});

app.on('second-instance', () => BrowserWindow.getAllWindows()[0]?.focus());
app.on('window-all-closed', () => app.quit());
