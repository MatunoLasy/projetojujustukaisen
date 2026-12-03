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

## Jogar sem instalar nada

Baixe o arquivo **`jujutsu-clash.html`** e abra no navegador (Chrome, Edge, Firefox). Ele tem o jogo inteiro — CSS e JS incluídos — então funciona sozinho, sem as pastas.

> O `index.html` precisa das pastas `css/` e `js/` ao lado dele. Se você abrir só o `index.html` (ou baixá-lo sozinho), o jogo aparece sem estilo. Para usar o `index.html`, baixe o repositório inteiro em **Code → Download ZIP**, extraia e abra o `index.html` de dentro da pasta.
>
> Depois de mudar o código, gere de novo o arquivo único com `python3 tools/build-standalone.py`.

## Modos

- **Arcade** — 1 jogador contra a CPU (3 níveis de dificuldade)
- **Versus** — 2 jogadores no mesmo teclado (ou com controles)
- **Treinamento** — energia infinita e boneco de treino (`F2` alterna entre parado / defendendo)
- **Modo Ondas** — beat 'em up: hordas de maldições atacam em ondas. Quando você limpa a área, aparece a seta **SIGA ←** e a tela rola para a esquerda até a próxima área. São 4 áreas, e a última tem uma **Maldição de Grau Especial** (chefão). Você recupera um pouco de vida entre as áreas e ganha pontos por maldição exorcizada e por combos.

### Maldições do Modo Ondas

| Maldição | Comportamento |
|---|---|
| **Maldição Menor** (grau 4) | rápida e frágil, ataca em bando |
| **Maldição de Olhos** (grau 3) | cospe projéteis de longe |
| **Maldição Brutamontes** (grau 2) | lento, aguenta muito e tem armadura: não para de atacar quando apanha |
| **Maldição de Grau Especial** | chefão: armadura, cuspe triplo e onda de choque no chão |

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
| Dash | `Q` | `Num0` ou `\` | LB / L1 |
| Pausa | `ESC` / `P` | | Start |

- **Defender:** segure para trás (agachado defende golpes baixos; em pé defende ataques aéreos).
- **Dash:** aperte `Q` (segure ← ou → junto para escolher a direção; sozinho, vai para a frente).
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
js/enemies.js       maldições do Modo Ondas (e sua IA)
js/game.js          partida: rounds, tempo e HUD
js/waves.js         Modo Ondas (beat 'em up: áreas, ondas, rolagem, chefão)
js/menu.js          fundo animado e prévias de personagens
js/main.js          navegação entre telas e loop principal
```
