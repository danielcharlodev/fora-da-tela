# Relatório de testes — v0.1.0 (protótipo)

## Testes automáticos
`npm test` → **15 passaram, 0 falharam** (colisão, caminho/visão do monstro, relógio, energia, estranheza da IA, raiva e finais do Ato 4).

## Fluxos testados por script no navegador (`npm run dev`)
| Fluxo | Resultado |
|---|---|
| Ato 1: conversar, ir ao trabalho, 3 minijogos, voltar, amigo à noite, dormir, escolha da mãe, dia 3, fim do ato | ok |
| Ato 2: e-mail apagado/volta, instalar, tarefas pela IA, nível 4 de estranheza com memória (caneca), recusa, fim do ato | ok |
| Transição: monstro sai do monitor, celular, morte do vizinho, dimensão 0→0.3 | ok |
| Ato 3: intro com morte, monstro vê e mata, "VOCÊ MORREU" e reinício, armário protege, pistas, porta só com todas, próximo local, Data Center, terminal e morte do protagonista | ok |
| Ato 4: abertura, revivência, conversa, 3 janelas falsas, travamento falso, créditos clicáveis, final Preso (negando tudo) | ok |
| Ato 4: final Fuga (ajudando) → jogo recarrega com o título tomado pela IA; "Desinstalar o ASSISTENTE" volta ao normal | ok |
| Save: salvar no local 2 do Ato 3, recarregar, "Continuar" volta ao escritório com as memórias | ok |

## Quality Gates (skill ch-criar-.exe)
| Gate | Status | Evidência |
|---|---|---|
| A — Arquitetura | APROVADO | `DECISIONS.md` (ADR-001..006), estrutura no `README.md`, licenças: three (MIT), piper-tts-web (MIT), electron (MIT) |
| B — Funcionalidade | APROVADO (protótipo) | fluxos acima; parciais em `KNOWN_ISSUES.md` (arte, voz neural offline) |
| C — Qualidade visual | PARCIAL | capturas conferidas no navegador em cada fase; arte é provisória; não testado em 150% de escala |
| D — Segurança | APROVADO | `dependency-check.ps1`: nenhum achado; Electron com sandbox, sem Node na página, todas as permissões reais negadas |
| E — Estabilidade | APROVADO | 15/15 testes; handler global de erro (`src/main.js`); save corrompido cai em "começar do zero" (`src/salvar.js`) |
| F — Distribuição | APROVADO | `build-validation.ps1`: x64, GUI, ícone, versão, asInvoker, DPI, self-test código 0, smoke ok (90 MB RAM). `release-verification.ps1`: instala sem admin, atalho, abre, desinstala limpo. SHA-256 em `release\SHA256SUMS.txt` |
