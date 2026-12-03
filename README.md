# Jujutsu Clash — Embate Amaldiçoado

Jogo de luta 2D estilo *Street Fighter* com tema de **Jujutsu Kaisen**, feito em HTML5 Canvas + JavaScript puro
(sem dependências, sem imagens externas — todos os personagens, cenários, efeitos e sons são gerados por código).

> Projeto de fã, sem fins lucrativos.

## Como jogar

Abra o arquivo `index.html` em qualquer navegador moderno (Chrome, Edge, Firefox). Só isso.

Se preferir rodar com um servidor local:

```bash
python3 -m http.server 8000
```

e acesse `http://localhost:8000`.

## Modos

- **Arcade** — 1 jogador contra a CPU (3 níveis de dificuldade)
- **Versus** — 2 jogadores no mesmo teclado (ou com controles)
- **Treinamento** — energia infinita e boneco de treino (`F2` alterna entre parado / defendendo)

## Personagens

| Personagem | Técnica 1 | Técnica 2 | ↓ + Técnica 2 | Super |
|---|---|---|---|---|
| **Satoru Gojo** | Azul (puxa o inimigo) | Inversão: Vermelho | Vazio: Roxo | Expansão de Domínio: **Vazio Infinito** |
| **Ryomen Sukuna** | Desmantelar | Clivar | Abrir: Fuga (flecha de fogo) | Expansão de Domínio: **Santuário Malevolente** |
| **Yuji Itadori** | Punho Divergente (impacto atrasado) | Kokusen / Black Flash | — | **Kokusen Ininterrupto** |
| **Megumi Fushiguro** | Cães Divinos | Nue | — | Expansão de Domínio: **Jardim das Sombras Quiméricas** |
| **Toji Fushiguro** | Lança Invertida do Céu | Nuvem Brincalhona | — | **Assassino de Feiticeiros** |

Todos têm combo leve de 3 golpes, chute médio, soco baixo, rasteira e ataques aéreos.
Toji tem a *Restrição Celestial*: não usa energia amaldiçoada — suas técnicas não gastam energia, mas têm tempo de recarga.

## Controles

| Ação | Jogador 1 | Jogador 2 | Controle |
|---|---|---|---|
| Mover / pular / agachar | `W A S D` | Setas | D-pad / analógico |
| Ataque leve | `J` | `Num1` ou `,` | A / ✕ |
| Ataque médio | `K` | `Num2` ou `.` | X / ▢ |
| Técnica 1 | `L` | `Num3` ou `/` | B / ○ |
| Técnica 2 | `I` | `Num4` ou `;` | Y / △ |
| Expansão de Domínio / Super (100% de energia) | `O` | `Num5` ou `'` | RB / R1 |
| Pausa | `ESC` / `P` | | Start |

- **Defender:** segure para trás (agachado defende golpes baixos; em pé defende ataques aéreos).
- **Dash:** toque duas vezes para frente ou para trás.
- **Combos:** acerte golpes leves e cancele em médios, técnicas e até no super.
- A **energia amaldiçoada** enche ao bater e ao apanhar. Com 100%, a Expansão de Domínio sempre acerta!

## Estrutura do código

```
index.html          telas e menus (HTML)
css/style.css       visual dos menus
js/utils.js         utilidades e sistema de poses
js/audio.js         efeitos sonoros e música sintetizados (Web Audio)
js/input.js         teclado e gamepad
js/effects.js       partículas e efeitos de impacto
js/render.js        esqueleto procedural e desenho dos lutadores
js/characters.js    personagens, poses e golpes
js/projectiles.js   técnicas à distância (Azul, Vermelho, Roxo, Fuga, cães, Nue...)
js/supers.js        expansões de domínio, supers e cut-ins
js/fighter.js       lógica do lutador (estados, combos, física)
js/world.js         simulação da luta (colisões, dano, hitstop)
js/stages.js        cenários
js/ai.js            CPU
js/game.js          partida: rounds, tempo e HUD
js/menu.js          fundo animado e prévias de personagens
js/main.js          navegação entre telas e loop principal
```
