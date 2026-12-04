# Release 0.2.0 (protótipo)

Download: https://github.com/danielcharlodev/fora-da-tela/releases/latest

| Arquivo | Para quê |
|---|---|
| `Fora-da-Tela-Setup-0.2.0.exe` (~125 MB) | instalador para Windows 10/11 x64, sem administrador |
| `latest.yml` + `.blockmap` | usados pela atualização automática (não abrir) |

- **Atualização automática:** ao abrir, o jogo procura versão nova no GitHub Releases. Se houver, baixa em segundo plano, mostra "Jogo atualizado para a versão X! Reiniciando..." e reinicia sozinho já atualizado. Sem internet, o jogo abre normal.
- Só funciona na versão instalada pelo `Setup-0.2.0.exe` ou mais nova (a 0.1.0 do Inno Setup não se atualiza: desinstale e instale a 0.2.0).
- Save em `%APPDATA%\Fora da Tela`; não é apagado ao atualizar nem ao desinstalar.
- **Não assinado:** o SmartScreen pode alertar. "Mais informações" → "Executar assim mesmo".

## Como publicar uma versão nova
1. Aumente `version` no `package.json` (ex.: 0.2.0 → 0.2.1).
2. `npm run dist` (gera `release\builder\`).
3. `gh release create v0.2.1 release\builder\Fora-da-Tela-Setup-0.2.1.exe release\builder\Fora-da-Tela-Setup-0.2.1.exe.blockmap release\builder\latest.yml --repo danielcharlodev/fora-da-tela --title "Fora da Tela 0.2.1" --notes "o que mudou"`
4. Quem tem o jogo instalado recebe a atualização na próxima vez que abrir.
