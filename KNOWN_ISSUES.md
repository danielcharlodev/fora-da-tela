# Limitações conhecidas (protótipo)

- **Arte provisória.** Tudo é desenhado no código em 16x16 (pessoas, móveis, monstro). A arte final (Fase 6 do GDD) ainda depende de quem vai desenhar.
- **Voz neural (Piper) não funciona offline.** Ela baixa o modelo de servidores externos; no app usa a voz do Windows. Para Piper offline: empacotar o modelo `pt_BR-faber-medium` (~60 MB) e os arquivos WASM, e conferir a licença da voz antes de vender.
- **Nunca foi jogado do começo ao fim por uma pessoa.** Os testes foram por script. Tempo dos minijogos, energia, velocidade do monstro e dificuldade precisam de ajuste jogando.
- **Dá para atravessar personagens** (NPCs não têm colisão).
- **Nome do amigo nos créditos** está como `[nome do amigo]` em `src/ato4.js` (`CRIADORES`).
- **Nomes provisórios:** jogo, protagonista, IA ("ASSISTENTE"), pessoas.
- **`.exe` não assinado:** o Windows SmartScreen pode mostrar "O Windows protegeu o computador". Clique em "Mais informações" → "Executar assim mesmo". Assinatura digital custa dinheiro.
- **Pacote grande** (Electron): ~240 MB o `.exe`, 113 MB o instalador.
- **Pastas antigas travadas** em `release\app` e `release\Fora da Tela-win32-x64` (algum processo do Windows segurava o arquivo). Podem ser apagadas depois de reiniciar o PC; a versão certa está em `release\0.1.0`.
- **Sem tela de pausa/opções dentro do jogo** (o volume fica na tela de título).
