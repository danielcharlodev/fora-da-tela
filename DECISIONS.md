# Decisões

## ADR-001 — Motor: Three.js no navegador
Um motor 3D desde o começo; o "2D" é a câmera olhando reto de cima. A transição 2D→3D vira uma variável (`dimensao`). E dá para testar tudo no navegador do app.

## ADR-002 — Empacotar com Electron, não Tauri
A skill recomenda Tauri para jogos web (menor). Mas Tauri exige Rust e Visual Studio Build Tools (vários GB, instalação de administrador), que não existem neste PC. Electron só precisa do npm, roda o WebGL igual ao navegador e acessa as vozes pt-BR do Windows. Custo: o pacote fica grande (~240 MB o `.exe`, 113 MB o instalador). Trocar para Tauri depois é possível sem mexer no jogo.

## ADR-003 — Instalador Inno Setup por usuário
Já instalado no PC, gratuito, sem administrador (`%LOCALAPPDATA%\Programs`). Save fica em `%APPDATA%\Fora da Tela` e não é apagado ao desinstalar.

## ADR-004 — Voz: Piper quando der, voz do Windows quando não
Piper (voz neural) baixa arquivos de servidores externos na primeira vez; o navegador do app bloqueou. Plano B offline: vozes pt-BR do Windows (Daniel/Maria), grave e lenta no começo. Sem voz nenhuma, o texto continua na tela.

## ADR-005 — Som gerado no código
Música 8-bit, zumbido e efeitos feitos com Web Audio: nada para baixar, nenhuma licença de áudio.

## ADR-006 — Segurança das "permissões" do Ato 4
As janelas de câmera/arquivos são só HTML dentro do jogo. No `.exe`, o Electron nega qualquer permissão real (`setPermissionRequestHandler` → negar tudo), sem Node na página, com sandbox.
