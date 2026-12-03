# Progresso

**Fase atual:** protótipo completo (Fases 0 a 7 do GDD). Próximo passo: Charlo joga e pede alterações.

| Fase | Status | Commit |
|---|---|---|
| 0. Base + sistema `dimensao` | pronta | `74bc4b0` |
| 1. Ato 1 — a rotina | pronta | `53c12e6` |
| 2. Ato 2 — a ajuda (IA) | pronta | `72ce9c0` |
| 3. Transição — o monstro sai da tela | pronta | `b306c63` |
| 4. Ato 3 — a caçada | pronta | `c85d10c` |
| 5. Ato 4 — fora da tela | pronta | `4788f45` |
| 6. Som, voz, título, save | pronta (arte ainda provisória) | `41fa864` |
| 7. `.exe` e instalador | pronta | ver `git log` |

## Como testar rápido (console do navegador, `npm run dev`)

- `jogo.historia.pular.fimAto1()` → vai para o Ato 2
- `jogo.historia.pular.fimAto2()` → cutscene da saída + Ato 3
- `jogo.historia.pular.nivel(0..3)` → um local do Ato 3
- `jogo.historia.pular.ato4()` → Ato 4
- `jogo.setDimensao(0..1)` → força a dimensão

Pendências: ver [KNOWN_ISSUES.md](KNOWN_ISSUES.md).
