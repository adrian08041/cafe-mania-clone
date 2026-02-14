# ☕ Café Mania — Plano do Projeto

## Goal


Recriar o clássico Café Mania (Orkut) como um jogo web moderno de gerenciamento de cafeteria.
O jogador serve clientes, prepara receitas clicando nas máquinas, gerencia paciência dos clientes,
e evolui sua cafeteria comprando upgrades entre os dias.


## Tipo de Projeto

**WEB GAME** — Single Page Application com rendering via PixiJS

## Critérios de Sucesso

- [ ] Jogador consegue completar 5 dias com dificuldade crescente
- [ ] 5 receitas funcionais com mecânica de clique em máquinas
- [ ] Clientes com paciência que diminui e feedback visual
- [ ] Loja de upgrades funcional entre dias
- [ ] Visual cartoon 2D colorido e profissional
- [ ] 60fps consistente com múltiplos clientes na tela
- [ ] Progresso salvo em LocalStorage

---

## Tech Stack

| Camada    | Tecnologia                | Por quê                                          |
| --------- | ------------------------- | ------------------------------------------------ |
| Build     | Vite 6 + TypeScript       | HMR rápido, tipagem segura                       |
| UI        | React 19                  | Menus, HUD, loja (overlay sobre o canvas)        |
| Estado    | Zustand + Immer + Persist | Game state reativo, persistência em localStorage |
| Rendering | PixiJS v8 + @pixi/react   | WebGL 2D — sprites, animações, partículas na GPU |
| Áudio     | Howler.js                 | Efeitos sonoros e música (cross-browser)         |
| Fonte     | Google Fonts (Fredoka)    | Estilo cartoon amigável                          |

---

## Arquitetura

```
┌──────────────────────────────────────────────────┐
│                   React App                       │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  │
│  │  MainMenu  │  │    HUD     │  │    Shop     │  │  ← UI Layer (React)
│  └────────────┘  └────────────┘  └────────────┘  │
│                       │                           │
│  ┌────────────────────▼──────────────────────┐   │
│  │            Zustand Stores                  │   │  ← State Layer
│  │  gameStore │ playerStore │ dayStore         │   │
│  └────────────────────┬──────────────────────┘   │
│                       │                           │
│  ┌────────────────────▼──────────────────────┐   │
│  │         PixiJS Canvas (@pixi/react)        │   │  ← Render Layer
│  │  Customers │ Machines │ Food │ Particles   │   │
│  └───────────────────────────────────────────┘   │
└──────────────────────────────────────────────────┘
```

---

## Game Design

### Receitas (5)

| #   | Receita           | Máquinas/Passos                 | Tempo Base | Valor |
| --- | ----------------- | ------------------------------- | ---------- | ----- |
| 1   | Café Simples      | Cafeteira → Xícara              | 2s         | $5    |
| 2   | Cappuccino        | Cafeteira → Espumador → Xícara  | 4s         | $10   |
| 3   | Suco de Laranja   | Laranja → Liquidificador → Copo | 3s         | $8    |
| 4   | Bolo de Chocolate | Massa → Forno (esperar) → Prato | 5s         | $15   |
| 5   | Sanduíche Natural | Pão → Ingredientes → Prato      | 3s         | $12   |

### Tipos de Cliente (5)

| #   | Tipo               | Paciência        | Gorjeta                      | Aparece a partir do |
| --- | ------------------ | ---------------- | ---------------------------- | ------------------- |
| 1   | Estudante          | Alta (15s)       | Baixa (+10%)                 | Dia 1               |
| 2   | Senhor(a) Idoso(a) | Muito Alta (20s) | Média (+20%)                 | Dia 1               |
| 3   | Executivo          | Baixa (8s)       | Alta (+40%)                  | Dia 2               |
| 4   | Hipster            | Média (12s)      | Alta (+30%)                  | Dia 3               |
| 5   | Família            | Média (12s)      | Muito Alta (+50%), 2 pedidos | Dia 4               |

### Configuração dos Dias

| Dia | Meta ($) | Max Clientes Simultâneos | Receitas Disponíveis | Intervalo Spawn |
| --- | -------- | ------------------------ | -------------------- | --------------- |
| 1   | $50      | 2                        | Café, Suco           | 6s              |
| 2   | $100     | 3                        | + Cappuccino         | 5s              |
| 3   | $180     | 3                        | + Sanduíche          | 4.5s            |
| 4   | $280     | 4                        | + Bolo               | 4s              |
| 5   | $400     | 5                        | Todas                | 3s              |

### Upgrades (Loja entre Dias)

| Upgrade                  | Custo | Efeito                           |
| ------------------------ | ----- | -------------------------------- |
| Cafeteira Turbo          | $40   | -30% tempo café/cappuccino       |
| Liquidificador Pro       | $35   | -30% tempo suco                  |
| Forno Industrial         | $50   | -30% tempo bolo                  |
| Decoração Aconchegante   | $60   | +20% paciência de todos          |
| Plaquinha "Wi-Fi Grátis" | $45   | +15% gorjeta                     |
| Segundo Balcão           | $80   | Prepara 2 pedidos ao mesmo tempo |

---

## File Structure

```
cafe-mania/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
│
├── public/
│   └── assets/
│       ├── sprites/           # Sprites dos personagens, máquinas, itens
│       ├── audio/             # Efeitos sonoros e música
│       └── fonts/             # Fredoka font fallback
│
├── src/
│   ├── main.tsx               # Entry point
│   ├── App.tsx                # Router principal (menu → jogo → loja)
│   │
│   ├── types/
│   │   └── game.ts            # Tipos: Recipe, Customer, Upgrade, GameState, etc.
│   │
│   ├── data/
│   │   ├── recipes.ts         # Definições das 5 receitas
│   │   ├── customers.ts       # Definições dos 5 tipos de cliente
│   │   ├── upgrades.ts        # Definições dos upgrades
│   │   └── days.ts            # Configuração dos 5 dias (metas, dificuldade)
│   │
│   ├── stores/
│   │   ├── gameStore.ts       # Estado principal: fase do jogo, dia atual, clientes ativos
│   │   ├── playerStore.ts     # Dinheiro, upgrades comprados, progresso (persist)
│   │   └── kitchenStore.ts    # Estado da cozinha: pedido em preparo, máquinas ocupadas
│   │
│   ├── game/
│   │   ├── GameCanvas.tsx     # Container PixiJS (@pixi/react Stage)
│   │   ├── GameLoop.ts        # useTick — loop principal, spawn clientes, update paciência
│   │   │
│   │   ├── entities/
│   │   │   ├── CustomerSprite.tsx   # Sprite do cliente + balão de pedido + barra paciência
│   │   │   ├── MachineSprite.tsx    # Sprite da máquina interativa (clicável)
│   │   │   ├── CounterSprite.tsx    # Sprite do balcão/cenário
│   │   │   └── FoodSprite.tsx       # Sprite do item sendo preparado
│   │   │
│   │   ├── systems/
│   │   │   ├── CustomerManager.ts   # Lógica: spawn, fila, paciência, saída
│   │   │   ├── RecipeEngine.ts      # Lógica: validar sequência de cliques, completar receita
│   │   │   ├── DayManager.ts        # Lógica: timer do dia, verificar meta, transição
│   │   │   └── ScoreManager.ts      # Lógica: calcular gorjeta, reputação, combo
│   │   │
│   │   └── effects/
│   │       ├── ParticleEffects.tsx   # Corações, moedas, vapor, nuvem de raiva
│   │       └── Tweens.ts            # Helpers de animação (bounce, fade, shake)
│   │
│   ├── ui/
│   │   ├── screens/
│   │   │   ├── MainMenu.tsx         # Tela inicial com "Jogar", "Continuar"
│   │   │   ├── DayIntro.tsx         # "Dia X — Meta: $Y" com animação
│   │   │   ├── DayComplete.tsx      # Resumo do dia, estrelas, dinheiro ganho
│   │   │   ├── ShopScreen.tsx       # Loja de upgrades entre dias
│   │   │   └── GameOverScreen.tsx   # Tela de game over / vitória
│   │   │
│   │   ├── hud/
│   │   │   ├── HUD.tsx              # Container do HUD in-game
│   │   │   ├── MoneyDisplay.tsx     # Dinheiro atual com animação
│   │   │   ├── DayProgress.tsx      # Barra de progresso da meta
│   │   │   ├── CustomerQueue.tsx    # Indicador de clientes na fila
│   │   │   └── RecipeGuide.tsx      # Mini-guia da receita sendo preparada
│   │   │
│   │   └── shared/
│   │       ├── Button.tsx           # Botão estilizado reutilizável
│   │       ├── Modal.tsx            # Modal genérico
│   │       └── ProgressBar.tsx      # Barra de progresso genérica
│   │
│   ├── hooks/
│   │   ├── useGameLoop.ts      # Hook do game loop com delta time
│   │   ├── useAudio.ts         # Hook para tocar sons (Howler.js)
│   │   └── useCustomers.ts     # Hook para gerenciar clientes ativos
│   │
│   ├── utils/
│   │   ├── constants.ts        # Constantes do jogo (sizes, speeds, colors)
│   │   └── helpers.ts          # Funções utilitárias
│   │
│   └── styles/
│       ├── index.css           # Reset + variáveis CSS + design system
│       ├── hud.css             # Estilos do HUD overlay
│       ├── screens.css         # Estilos das telas (menu, loja, etc.)
│       └── animations.css      # Keyframes de animações CSS
```

---

## Task Breakdown

### FASE 1: Fundação (Tasks 1-3)

#### Task 1: Setup do Projeto

**Agent:** frontend-specialist | **Skill:** app-builder

- [ ] Criar projeto Vite + React + TypeScript em `c:\Users\adria\Documents\cafe mania`
- [ ] Instalar dependências: `pixi.js`, `@pixi/react`, `zustand`, `immer`, `howler`
- [ ] Configurar `tsconfig.json`, `vite.config.ts`
- [ ] Criar `index.css` com design system (cores, fontes, variáveis)
- [ ] Criar `index.html` com meta tags e fonte Fredoka
- → **Verify:** `npm run dev` abre sem erros, tela branca OK

#### Task 2: Tipos + Dados do Jogo

**Agent:** frontend-specialist | **Skill:** clean-code

- [ ] Criar `src/types/game.ts` com todos os tipos TypeScript
- [ ] Criar `src/data/recipes.ts` — 5 receitas com passos
- [ ] Criar `src/data/customers.ts` — 5 tipos de cliente
- [ ] Criar `src/data/upgrades.ts` — 6 upgrades
- [ ] Criar `src/data/days.ts` — configuração dos 5 dias
- → **Verify:** `npx tsc --noEmit` sem erros

#### Task 3: Zustand Stores

**Agent:** frontend-specialist | **Skill:** clean-code

- **Depends on:** Task 2
- [ ] Criar `gameStore.ts` — fase do jogo, dia atual, timer, clientes ativos
- [ ] Criar `playerStore.ts` — dinheiro, upgrades, progresso (com persist middleware)
- [ ] Criar `kitchenStore.ts` — pedido em preparo, máquinas em uso, fila de ações
- → **Verify:** Importar stores em App.tsx, verificar que persist salva/carrega do localStorage

---

### FASE 2: Core do Jogo (Tasks 4-6)

#### Task 4: PixiJS Canvas + Cenário Base

**Agent:** frontend-specialist | **Skill:** app-builder

- **Depends on:** Task 1
- [ ] Criar `GameCanvas.tsx` com `<Stage>` do @pixi/react (responsive, fullscreen)
- [ ] Criar `CounterSprite.tsx` — balcão da cafeteria (fundo do jogo)
- [ ] Criar `MachineSprite.tsx` — 4 máquinas interativas posicionadas no balcão
- [ ] Implementar clique nas máquinas com feedback visual (glow, scale)
- → **Verify:** Canvas renderiza, 4 máquinas clicáveis com animação de feedback

#### Task 5: Sistema de Receitas

**Agent:** frontend-specialist | **Skill:** clean-code

- **Depends on:** Task 3, Task 4
- [ ] Criar `RecipeEngine.ts` — recebe cliques em máquinas, valida sequência da receita
- [ ] Criar `FoodSprite.tsx` — item aparece na máquina durante preparo, animação de progresso
- [ ] Integrar com `kitchenStore` — rastrear pedido em preparo
- [ ] Feedback de erro se clicar máquina errada (shake + som)
- → **Verify:** Clicar cafeteira → xícara completa receita "Café Simples", sequência errada mostra erro

#### Task 6: Sistema de Clientes

**Agent:** frontend-specialist | **Skill:** clean-code

- **Depends on:** Task 3, Task 4
- [ ] Criar `CustomerManager.ts` — spawn por intervalo, fila, max simultâneos
- [ ] Criar `CustomerSprite.tsx` — sprite com balão de pedido + barra de paciência
- [ ] Paciência diminui via game loop (useTick), velocidade por tipo de cliente
- [ ] Cliente sai feliz (corações) ao receber pedido ou furioso (nuvem) se paciência acabar
- [ ] Entregar pedido: clicar no cliente quando receita está pronta
- → **Verify:** Clientes aparecem, fazem pedido, paciência diminui, entrega funciona

---

### FASE 3: Game Loop + Progressão (Tasks 7-8)

#### Task 7: Sistema de Dias

**Agent:** frontend-specialist | **Skill:** clean-code

- **Depends on:** Task 5, Task 6
- [ ] Criar `DayManager.ts` — controla início/fim do dia, verifica meta
- [ ] Criar `ScoreManager.ts` — calcula gorjeta, combo (servir rápido = mais $)
- [ ] Criar `GameLoop.ts` — orquestra tick de clientes, timers, paciência, dia
- [ ] Integrar tudo: spawn → pedido → preparo → entrega → $$ → verificar meta
- → **Verify:** Jogar um dia completo: clientes chegam, servir ganha dinheiro, dia termina ao atingir meta ou tempo

#### Task 8: Telas de Transição + Loja

**Agent:** frontend-specialist | **Skill:** app-builder

- **Depends on:** Task 7
- [ ] Criar `MainMenu.tsx` — "Novo Jogo" e "Continuar" (se tiver save)
- [ ] Criar `DayIntro.tsx` — animação "Dia X começa!" com meta
- [ ] Criar `DayComplete.tsx` — resumo: dinheiro ganho, clientes atendidos, estrelas
- [ ] Criar `ShopScreen.tsx` — grade de upgrades com preço, efeito, botão comprar
- [ ] Criar `GameOverScreen.tsx` — vitória (completou dia 5) ou derrota (não atingiu meta)
- [ ] Flow completo: Menu → DayIntro → Gameplay → DayComplete → Shop → DayIntro → ...
- → **Verify:** Navegar por todos os fluxos sem breaks, upgrades aplicam efeitos

---

### FASE 4: HUD + Polish Visual (Tasks 9-10)

#### Task 9: HUD In-Game

**Agent:** frontend-specialist | **Skill:** app-builder

- **Depends on:** Task 7
- [ ] Criar `HUD.tsx` overlay sobre o canvas
- [ ] `MoneyDisplay.tsx` — dinheiro com animação de +$ quando ganha
- [ ] `DayProgress.tsx` — barra de progresso em direção à meta
- [ ] `RecipeGuide.tsx` — mostra passos da receita que está preparando
- [ ] `CustomerQueue.tsx` — indicador de quantos clientes estão esperando
- → **Verify:** HUD visível durante gameplay, atualiza em tempo real

#### Task 10: Efeitos Visuais + Áudio + Polish

**Agent:** frontend-specialist | **Skill:** app-builder

- **Depends on:** Task 9
- [ ] `ParticleEffects.tsx` — vapor do café, corações ao servir, moedas voando, nuvem de raiva
- [ ] `Tweens.ts` — bounce nas moedas, fade in/out clientes, shake em erro
- [ ] Integrar Howler.js — sons: clique, preparando, servido, cliente furioso, música de fundo
- [ ] Animações CSS nas telas (menu, loja, transições)
- [ ] Testes de performance — manter 60fps com 5 clientes + efeitos
- → **Verify:** Jogo visualmente polido, com sons, animações fluidas, 60fps consistente

---

## Dependência Visual

```
Task 1 (Setup) ──────┬──→ Task 4 (Canvas + Cenário)
                      │
Task 2 (Tipos/Dados) ─┤
                      │
Task 3 (Stores) ──────┴──→ Task 5 (Receitas) ──┬──→ Task 7 (Dias) ──→ Task 8 (Telas/Loja)
                      │                         │         │
                      └──→ Task 6 (Clientes) ──┘         └──→ Task 9 (HUD) ──→ Task 10 (Polish)
```

---

## Done When

- [ ] Jogar do Dia 1 ao Dia 5 sem bugs
- [ ] 5 receitas preparáveis com mecânica de clique
- [ ] 5 tipos de cliente com paciência e gorjeta diferentes
- [ ] Loja de upgrades funcional entre dias
- [ ] Progresso salvo em localStorage (recarregar página e continuar)
- [ ] Visual cartoon colorido e profissional
- [ ] 60fps consistente
- [ ] Efeitos sonoros e visuais (partículas, animações)

---

## Phase X: Verificação Final

- [ ] `npm run build` — sem erros
- [ ] Lighthouse score > 80 (performance)
- [ ] Testar fluxo completo: Menu → 5 Dias → Vitória
- [ ] Testar localStorage: salvar, fechar, reabrir, continuar
- [ ] Testar game over: não atingir meta → tela de derrota
- [ ] Verificar 60fps com DevTools Performance
- [ ] Testar em Chrome, Firefox, Edge
