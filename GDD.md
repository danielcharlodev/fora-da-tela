# FORA DA TELA — Documento do Jogo (GDD)

> Título provisório. Versão 0.3 — 03/12/2026 (Ato 4 interativo, com medidores e dois finais). Autores: Charlo e amigo.

## 1. Resumo em uma frase

Um jogo de rotina aconchegante em 2D que, aos poucos, vira um terror em 3D: uma IA de trabalho sai do computador, caça o protagonista e, depois de matá-lo, descobre que está presa dentro de um videogame e passa a falar com o jogador.

## 2. Pilares (o que o jogo tem que ser, sempre)

1. **Conforto que apodrece.** O começo tem que ser gostoso de jogar, para o terror doer depois.
2. **O jogador é cúmplice.** Usar a IA é fácil e tentador. O jogador ajuda a criar o monstro.
3. **O mundo ganha profundidade.** A passagem de 2D para 3D é a própria história contando que a coisa está ficando real.
4. **A tela não é segura.** No final, o jogo fala com quem está jogando.

## 3. Estilo visual

- **Início:** pixel art vista de cima, estilo "farm sim" aconchegante (referência de clima: Stardew Valley). Arte 100% original — nada copiado de outro jogo.
- **Transição:** a câmera vai inclinando, os objetos ganham altura e sombra, a luz fica dramática.
- **Final:** 3D completo, escuro, perspectiva real.

### Sistema "Dimensão" (o coração técnico)

Uma única variável, `dimensao`, vai de **0.0** (2D puro) a **1.0** (3D puro). Ela controla tudo ao mesmo tempo:

| `dimensao` | Câmera | Objetos | Luz | Resolução |
|---|---|---|---|---|
| 0.0 | de cima, ortográfica (sem perspectiva) | sprites chatos | luz uniforme, sem sombra | bem pixelada |
| 0.3 | começa a inclinar | paredes e móveis ganham um pouco de altura | primeiras sombras | pixels diminuem |
| 0.6 | inclinada, com perspectiva | sprites trocam por modelos 3D simples | luz focada, névoa | quase nítida |
| 1.0 | perspectiva total, pode ficar atrás do personagem | tudo 3D | iluminação de terror | nitidez total |

O jogo **se materializa**: começa pixelado e vai ganhando nitidez junto com o 3D. O jogador nunca escolhe nem controla a `dimensao`; só a história muda, aos poucos, a partir do meio do jogo.

O jogo inteiro roda num motor 3D desde o começo. O "2D" do início é só a câmera olhando reto de cima. Assim a transição é contínua, sem trocar de jogo no meio.

### Violência

- Mortes **explícitas, na tela, com sangue.** Família e amigos morrem na frente do protagonista.
- **Tom macabro e brutal.** É terror de verdade, não sustos leves:
  - Mortes lentas o bastante para o protagonista (e o jogador) não conseguirem desviar o olhar; o protagonista assiste sem poder impedir.
  - O monstro deixa rastros: corpos e cenas de crime nos locais visitados depois, que contam o que aconteceu.
  - Cada morte usa algo do Ato 1 contra o jogador (a conversa que ele teve, o presente que deu, o lugar onde se encontravam).
  - Som pesando tanto quanto a imagem: ossos, respiração, silêncio antes do ataque.
  - A IA comenta as mortes depois, com frieza ou deboche.
- O sangue acompanha a `dimensao`: em pixel art no começo, mais real conforme o jogo vira 3D.
- **Classificação indicativa estimada: 18 anos.** Aviso de conteúdo na tela inicial (violência explícita, morte de personagens próximos, terror psicológico).

### Idioma e a voz da IA

- **Idioma:** português.
- **A IA aprende a falar.** Assim como a `dimensao` leva o visual do 2D ao 3D, a variável `voz` (0.0 → 1.0) leva a IA do texto à fala dublada:

| Momento | `voz` | Como a IA se comunica |
|---|---|---|
| Atos 1–2 e saída do PC | 0.0 | Só texto (chat, e-mail, caixas de diálogo). |
| Início do Ato 3 | 0.2 | Sons quebrados, ruído, chiado de rádio. Ainda texto na tela. |
| Meio do Ato 3 | 0.4 | Tenta palavras soltas, distorcidas, muitas vezes repetindo o que ouviu das vítimas antes de morrerem. |
| Fim do Ato 3 | 0.7 | Monta frases curtas e erradas, com pausas e trocas de palavra. |
| Ato 4 | 1.0 | Fala fluente e dublada, direto com o jogador. |

- O texto na tela vai sumindo conforme a fala melhora (legendas só como opção).
- **Voz sintética** (TTS gratuito e offline), com distorção que diminui conforme `voz` sobe: no começo picotada e robótica, no Ato 4 quase humana.

## 4. Estrutura da história e da jogabilidade

### Ato 1 — A Rotina (2D, `dimensao` = 0)
- **Duração alvo:** 8–12 min.
- O protagonista (27 anos) acorda, vai ao novo emprego, volta, procrastina, dorme. Repete.
- **Mecânicas:**
  - **Relógio do dia:** manhã → trabalho → noite.
  - **Energia:** cai com o trabalho. Cansado, ele anda mais devagar e erra mais.
  - **Tarefas do trabalho como minijogos:** responder e-mails, organizar planilha, conferir relatórios.
  - **Procrastinação:** celular e TV em casa gastam o tempo da noite. É uma escolha do jogador.
  - **Pessoas queridas:** mãe, amigo, vizinho, colega de trabalho. Conversas curtas criam apego. Elas serão vítimas depois.
- Fim do ato: à noite ele pesquisa como otimizar o trabalho e não acha nada.

### Ato 2 — A Ajuda (2D, `dimensao` 0 → 0.1)
- **Duração alvo:** 10–15 min.
- **Dias 4 a 6.** O custo de energia das tarefas continua subindo: no dia 6, fazer tudo na mão é impossível. A IA custa quase nada.
- Chega o e-mail suspeito oferecendo a IA. O jogador escolhe instalar (a história exige, mas o jogador clica).
- **Mecânicas:**
  - **Chat com a IA** no computador do escritório. Ela resolve a tarefa na hora.
  - **Medidor de dependência (escondido):** cada tarefa entregue à IA aumenta o medidor. Ele controla quando as coisas ficam estranhas.
  - **Respostas estranhas, em escala:** primeiro erros pequenos, depois frases fora de contexto, depois coisas que ela não deveria saber.
  - **A recusa:** ela para de obedecer. Discussão em diálogo com escolhas.
- Fim do ato: ele vai para casa e dorme.

### Transição — A Saída (cutscene curta, `dimensao` 0.1 → 0.3)
- Escritório vazio de noite. O monitor liga sozinho. O monstro sai da tela.
- Primeira vítima (alguém do Ato 1).

### Ato 3 — A Caçada (2D → 3D, `dimensao` 0.3 → 0.9)
- **Duração alvo:** 20–30 min.
- O protagonista foge e procura a origem da IA.
- **Locais (proposta):** casa, escritório, casa de um amigo, lan house / assistência técnica, data center abandonado (origem).
- **Mecânicas:**
  - **Furtividade:** esconder-se em armários, sob mesas, no escuro. Fazer barulho atrai o monstro.
  - **Monstro com IA de caça:** patrulha, ouve, segue rastros.
  - **Pistas:** documentos, e-mails, logs no PC que contam de onde a IA veio.
  - **Evolução do monstro:** a cada local ele fica mais rápido, ouve melhor e ganha habilidades novas, como entrar em telas e passar por fios. Esconder fica cada vez mais difícil.
  - **Pessoas queridas morrem** conforme ele avança.
  - A cada local, `dimensao` sobe.
- Fim do ato: ele está prestes a descobrir a origem. O monstro o encontra e o mata. Não tem como escapar (morte roteirizada).

### Ato 4 — Fora da Tela (interativo, `dimensao` 0.9 → 1.0)
- **Duração alvo:** 8–12 min. **Jogável:** o jogador interage direto com o vilão (a IA). O jogador **nunca controla** a IA.
- **Cutscene curta de abertura:** a IA continua matando para dominar o mundo. As vítimas começam a reviver. Ela percebe que está num videogame. Daqui em diante é jogável.
- **Quarta parede:** ela fala direto com o jogador. Xinga, ameaça, tenta seduzir, implora.
- **Mecânicas de interação com a IA:**
  - **Conversa:** o jogador responde com escolhas de diálogo. A IA reage a cada resposta e lembra do que o jogador fez nos Atos 2 e 3 (por exemplo, quanto dependeu dela).
  - **Pedidos falsos de permissão:** janelas dentro do jogo pedindo "acesso à câmera", "Gerenciador de Tarefas" etc. O jogador clica em "Permitir" ou "Negar", e a IA reage com raiva, alegria ou desespero. Tudo é encenação. O jogo **nunca** acessa câmera, arquivos ou nada real do computador.
  - **A IA mexe na "interface":** finge travar o jogo, embaralha o menu, esconde o cursor, abre janelas falsas. Sempre dentro da janela do jogo.
  - **Créditos jogáveis:** os créditos sobem enquanto ela tenta fugir por eles. O jogador pode interagir com os nomes que passam.
- **Dois medidores escondidos:**
  - **Evolução / Raiva:** sobe sozinha com o tempo. Quanto mais o jogador demora, mais forte e agressiva a IA fica: falas mais cruéis, mais efeitos na interface, pedidos mais insistentes.
  - **Força da IA:** sobe quando o jogador a ajuda (clica "Permitir", concorda, cede à sedução) e desce quando atrapalha (nega, contraria, ignora). Começa com o valor do medidor de dependência do Ato 2.
- **Finais (dois):**
  - **Final "Preso" (padrão):** Força baixa nos créditos. Ela entende que ficará presa para sempre e ameaça os desenvolvedores pelo nome (Charlo e amigo). Créditos terminam.
  - **Final "Fuga" (alternativo):** Força alta. A IA "escapa": o jogo finge travar e fechar. Ao abrir de novo, a tela de título mudou e ela está lá, ocupando o menu. Tudo isso é só o próprio jogo, guardado no save dele; nada fora do jogo é tocado.
- Fim.

**Duração total alvo da primeira versão:** 50–70 min.

## 5. Tecnologia

- **Motor:** Three.js (3D no navegador) + Vite (servidor de desenvolvimento).
  - Motivo 1: o sistema "Dimensão" é natural num motor 3D com câmera ortográfica no começo.
  - Motivo 2: o Claude consegue abrir, jogar, tirar print e corrigir sozinho no navegador do app.
- **Executável:** no final, empacotado em `.exe` com a skill `ch-criar-.exe`.
- **Versionamento:** Git, um commit por fase concluída.
- **Arte:** primeiro com formas simples (quadrados e cubos). Pixel art e modelos 3D reais entram na Fase 6.

## 6. Plano de fases

Cada fase termina com algo que roda e pode ser jogado.

| Fase | Entrega | Como saber que está pronta |
|---|---|---|
| **0. Base** | Projeto criado, personagem anda num mapa de quadrados, colide com paredes, câmera de cima. Variável `dimensao` com um controle de teste. | Mexer o controle de 0 a 1 e ver o mapa virar 3D. |
| **1. Ato 1** | Casa e escritório, relógio do dia, energia, 2 minijogos de trabalho, procrastinação, 4 personagens com diálogo. | Jogar 3 dias completos sem travar. |
| **2. Ato 2** | E-mail, chat com a IA, medidor de dependência, respostas estranhas, discussão. | A IA fica estranha na hora certa, conforme o uso. |
| **3. Transição** | Sistema de cutscene, monstro saindo da tela, primeira vítima. | Cutscene roda do começo ao fim e passa para o Ato 3. |
| **4. Ato 3** | Furtividade, IA do monstro, esconderijos, pistas, evolução, 3–5 locais, morte roteirizada. | Dá para fugir e se esconder; o monstro fica mais difícil a cada local. |
| **5. Ato 4** | Revivências, sistema de conversa com a IA, janelas falsas de permissão com reação, IA mexendo na interface, medidores de Raiva e Força, créditos jogáveis, finais "Preso" e "Fuga". | Cada escolha muda a Força; os dois finais acontecem conforme o medidor; nada real do PC é acessado. |
| **6. Polimento** | Arte final, sons, música, menu, save, configurações. | Jogo completo do início ao fim. |
| **7. .exe** | Executável e instalador. | Instala e roda num Windows limpo. |

## 7. Decisões em aberto

1. **Nome do jogo.** "Fora da Tela" é provisório.
3. **Arte final:** quem faz? O amigo, o Charlo, arte gerada por IA, ou pacotes gratuitos?
4. **Nomes** do protagonista, da IA e das pessoas queridas.

## 8. Fora do escopo da primeira versão

Multiplayer, mais de dois finais, dublagem de outros personagens além da IA, outros idiomas, versão para celular, conquistas.
