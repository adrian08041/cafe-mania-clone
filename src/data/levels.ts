import type { LevelConfig } from "../types/game";

/**
 * Configuração de níveis do Café Mania
 * XP cumulativo necessário para cada nível
 * Desbloqueios baseados no jogo original do Orkut
 */
export const LEVELS: LevelConfig[] = [
  {
    level: 1,
    xpRequired: 0,
    unlocks: [
      { type: "recipe", id: "cafe-expresso", description: "Café Expresso ☕" },
      { type: "recipe", id: "suco-natural", description: "Suco Natural 🍊" },
      { type: "recipe", id: "pao-de-queijo", description: "Pão de Queijo 🧀" },
      { type: "recipe", id: "coxinha", description: "Coxinha 🍗" },
    ],
  },
  {
    level: 2,
    xpRequired: 50,
    unlocks: [
      {
        type: "equipment-slot",
        id: "table-3",
        description: "Nova Mesa disponível na loja 🪑",
      },
    ],
  },
  {
    level: 3,
    xpRequired: 150,
    unlocks: [
      {
        type: "recipe",
        id: "mousse-maracuja",
        description: "Mousse de Maracujá 🍮",
      },
      { type: "recipe", id: "pamonha", description: "Pamonha 🌽" },
      {
        type: "equipment-slot",
        id: "deco-plants",
        description: "Vasos de Plantas na loja 🪴",
      },
    ],
  },
  {
    level: 4,
    xpRequired: 350,
    unlocks: [
      { type: "recipe", id: "tacos-triplos", description: "Tacos Triplos 🌮" },
      { type: "recipe", id: "vatapa", description: "Vatapá 🍛" },
      {
        type: "equipment-slot",
        id: "table-4",
        description: "Mesa de Madeira na loja 🪵",
      },
    ],
  },
  {
    level: 5,
    xpRequired: 650,
    unlocks: [
      { type: "recipe", id: "kibe-na-brasa", description: "Kibe na Brasa 🥩" },
      {
        type: "recipe",
        id: "bolo-de-cenoura",
        description: "Bolo de Cenoura 🥕",
      },
      {
        type: "equipment-slot",
        id: "counter-2",
        description: "+1 Balcão na loja 🍽️",
      },
      {
        type: "equipment-slot",
        id: "deco-paintings",
        description: "Quadros Artísticos na loja 🖼️",
      },
    ],
  },
  {
    level: 6,
    xpRequired: 1100,
    unlocks: [
      { type: "recipe", id: "almondegas", description: "Almôndegas 🍖" },
      {
        type: "recipe",
        id: "bobo-de-camarao",
        description: "Bobó de Camarão 🦐",
      },
      {
        type: "equipment-slot",
        id: "stove-2",
        description: "+1 Fogão na loja 🔥",
      },
    ],
  },
  {
    level: 7,
    xpRequired: 1800,
    unlocks: [
      {
        type: "recipe",
        id: "pizza-da-casa",
        description: "Pizza à Moda da Casa 🍕",
      },
      {
        type: "recipe",
        id: "empadao-frango",
        description: "Empadão de Frango 🥧",
      },
      {
        type: "equipment-slot",
        id: "waiter-1",
        description: "Garçom Assistente na loja 🧑‍🍳",
      },
    ],
  },
  {
    level: 8,
    xpRequired: 2800,
    unlocks: [
      { type: "recipe", id: "lasanha", description: "Lasanha 🍝" },
      { type: "recipe", id: "feijoada", description: "Feijoada 🫘" },
      {
        type: "equipment-slot",
        id: "table-5",
        description: "Mesa Elegante na loja 💎",
      },
    ],
  },
  {
    level: 9,
    xpRequired: 4200,
    unlocks: [
      {
        type: "recipe",
        id: "bolinho-grao-bico",
        description: "Bolinho de Grão-de-Bico 🧆",
      },
      {
        type: "recipe",
        id: "pudim-de-leite",
        description: "Pudim de Leite 🍮",
      },
      {
        type: "equipment-slot",
        id: "deco-music",
        description: "Música Ambiente na loja 🎵",
      },
    ],
  },
  {
    level: 10,
    xpRequired: 6000,
    unlocks: [
      {
        type: "recipe",
        id: "banana-flambada",
        description: "Banana Flambada 🍌",
      },
    ],
  },
];

/** XP total necessário para um nível */
export function getXpForLevel(level: number): number {
  const config = LEVELS.find((l) => l.level === level);
  return config?.xpRequired ?? Infinity;
}

/** Nível atual baseado no XP total */
export function getLevelFromXp(totalXp: number): number {
  let currentLevel = 1;
  for (const config of LEVELS) {
    if (totalXp >= config.xpRequired) {
      currentLevel = config.level;
    } else {
      break;
    }
  }
  return currentLevel;
}

/** Desbloqueios de um nível específico */
export function getUnlocksAtLevel(level: number): LevelConfig | undefined {
  return LEVELS.find((l) => l.level === level);
}

/** XP necessário para o próximo nível */
export function getXpToNextLevel(totalXp: number): {
  current: number;
  required: number;
  progress: number;
} {
  const currentLevel = getLevelFromXp(totalXp);
  const currentLevelXp = getXpForLevel(currentLevel);
  const nextLevelXp = getXpForLevel(currentLevel + 1);

  if (nextLevelXp === Infinity) {
    return { current: totalXp - currentLevelXp, required: 1, progress: 1 };
  }

  const xpInLevel = totalXp - currentLevelXp;
  const xpNeeded = nextLevelXp - currentLevelXp;

  return {
    current: xpInLevel,
    required: xpNeeded,
    progress: Math.min(xpInLevel / xpNeeded, 1),
  };
}

/** Nível máximo */
export const MAX_LEVEL = LEVELS[LEVELS.length - 1]?.level ?? 10;
