# Fora da Tela

Jogo de terror (protótipo) de Charlo e amigo. Começa como um jogo de rotina em 2D pixelado; uma IA de trabalho sai do computador, caça o protagonista e o mundo vai virando 3D. No fim, a IA descobre que está num jogo e fala com quem está jogando.

O design completo está em [GDD.md](GDD.md). O andamento está em [PROGRESS.md](PROGRESS.md).

## Jogar

- **Instalado:** baixe o `Fora-da-Tela-Setup-<versão>.exe` em [Releases](https://github.com/danielcharlodev/fora-da-tela/releases/latest) (não pede administrador). Ele se atualiza sozinho; ver [RELEASE.md](RELEASE.md).
- **No navegador (desenvolvimento):** `npm run dev` e abra `http://localhost:5173`. Com `?dev` no endereço aparece o controle da `dimensao` (teclas Z/X).

Controles: WASD/setas andam · E interage · Shift anda devagar (sem barulho) · 1/2/3 escolhem · F11 tela cheia.

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | instala as bibliotecas |
| `npx install-electron` | baixa o executável do Electron (só na primeira vez) |
| `npm run dev` | roda o jogo no navegador |
| `npm test` | roda os testes automáticos |
| `npm run app` | abre o jogo numa janela de Windows (Electron) |
| `npm run dist` | gera o instalador em `release\builder\` (como publicar: [RELEASE.md](RELEASE.md)) |
| `npm run pacote` / `npm run instalador` | jeito antigo (0.1.0, Inno Setup), sem atualização automática |

## Onde fica o quê

| Pasta/arquivo | Conteúdo |
|---|---|
| `src/main.js` | motor: câmera, luz, sistema `dimensao`, laço do jogo |
| `src/historia.js` | Atos 1 e 2 (rotina, IA), portas, relógio, save |
| `src/cena-saida.js` | cutscene do monstro saindo da tela |
| `src/cacada.js`, `src/niveis.js` | Ato 3: cérebro do monstro, locais, pistas, mortes |
| `src/ato4.js` | Ato 4: quarta parede, medidores, finais |
| `src/falas.js`, `src/falas-ia.js` | todos os textos (fáceis de mudar) |
| `src/mapas.js` | mapas desenhados com letras |
| `src/estado.js` | regras e números do jogo (testados) |
| `src/audio.js`, `src/voz.js` | música/efeitos gerados no código e voz da IA |
| `electron/main.cjs` | janela do Windows |
| `installer/` | script do instalador (Inno Setup) |

Save: `%APPDATA%\Fora da Tela` (no `.exe`) ou no navegador (modo dev).
