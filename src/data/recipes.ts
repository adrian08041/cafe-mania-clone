import type { Recipe } from "../types/game";

/**
 * Receitas do Café Mania
 * Tempos escalados do original (minutos → segundos) para gameplay web
 * Nomes baseados nos pratos reais do jogo do Orkut
 */
export const RECIPES: Recipe[] = [
  // === NÍVEL 1 — Receitas iniciais ===
  {
    id: "cafe-expresso",
    name: "Café Expresso",
    emoji: "☕",
    cookTime: 5,
    cost: 8,
    sellPrice: 15,
    xp: 3,
    servings: 4,
    unlocksAtLevel: 1,
  },
  {
    id: "suco-natural",
    name: "Suco Natural",
    emoji: "🍊",
    cookTime: 8,
    cost: 20,
    sellPrice: 25,
    xp: 8,
    servings: 3,
    unlocksAtLevel: 1,
  },
  {
    id: "pao-de-queijo",
    name: "Pão de Queijo",
    emoji: "🧀",
    cookTime: 15,
    cost: 60,
    sellPrice: 62,
    xp: 30,
    servings: 6,
    unlocksAtLevel: 1,
  },
  {
    id: "coxinha",
    name: "Coxinha",
    emoji: "🍗",
    cookTime: 20,
    cost: 60,
    sellPrice: 50,
    xp: 100,
    servings: 8,
    unlocksAtLevel: 1,
  },

  // === NÍVEL 3 ===
  {
    id: "mousse-maracuja",
    name: "Mousse de Maracujá",
    emoji: "🍮",
    cookTime: 12,
    cost: 40,
    sellPrice: 55,
    xp: 15,
    servings: 4,
    unlocksAtLevel: 3,
  },
  {
    id: "pamonha",
    name: "Pamonha",
    emoji: "🌽",
    cookTime: 18,
    cost: 50,
    sellPrice: 70,
    xp: 25,
    servings: 5,
    unlocksAtLevel: 3,
  },

  // === NÍVEL 4 ===
  {
    id: "tacos-triplos",
    name: "Tacos Triplos",
    emoji: "🌮",
    cookTime: 10,
    cost: 45,
    sellPrice: 65,
    xp: 20,
    servings: 3,
    unlocksAtLevel: 4,
  },
  {
    id: "vatapa",
    name: "Vatapá",
    emoji: "🍛",
    cookTime: 25,
    cost: 80,
    sellPrice: 110,
    xp: 35,
    servings: 4,
    unlocksAtLevel: 4,
  },

  // === NÍVEL 5 ===
  {
    id: "kibe-na-brasa",
    name: "Kibe na Brasa",
    emoji: "🥩",
    cookTime: 14,
    cost: 40,
    sellPrice: 95,
    xp: 15,
    servings: 5,
    unlocksAtLevel: 5,
  },
  {
    id: "bolo-de-cenoura",
    name: "Bolo de Cenoura",
    emoji: "🥕",
    cookTime: 22,
    cost: 60,
    sellPrice: 125,
    xp: 30,
    servings: 6,
    unlocksAtLevel: 5,
  },

  // === NÍVEL 6 ===
  {
    id: "almondegas",
    name: "Almôndegas",
    emoji: "🍖",
    cookTime: 16,
    cost: 55,
    sellPrice: 90,
    xp: 22,
    servings: 4,
    unlocksAtLevel: 6,
  },
  {
    id: "bobo-de-camarao",
    name: "Bobó de Camarão",
    emoji: "🦐",
    cookTime: 30,
    cost: 120,
    sellPrice: 180,
    xp: 45,
    servings: 3,
    unlocksAtLevel: 6,
  },

  // === NÍVEL 7 ===
  {
    id: "pizza-da-casa",
    name: "Pizza à Moda da Casa",
    emoji: "🍕",
    cookTime: 35,
    cost: 150,
    sellPrice: 220,
    xp: 55,
    servings: 8,
    unlocksAtLevel: 7,
  },
  {
    id: "empadao-frango",
    name: "Empadão de Frango",
    emoji: "🥧",
    cookTime: 28,
    cost: 100,
    sellPrice: 160,
    xp: 40,
    servings: 5,
    unlocksAtLevel: 7,
  },

  // === NÍVEL 8 ===
  {
    id: "lasanha",
    name: "Lasanha",
    emoji: "🍝",
    cookTime: 40,
    cost: 180,
    sellPrice: 280,
    xp: 65,
    servings: 4,
    unlocksAtLevel: 8,
  },
  {
    id: "feijoada",
    name: "Feijoada",
    emoji: "🫘",
    cookTime: 50,
    cost: 200,
    sellPrice: 350,
    xp: 80,
    servings: 6,
    unlocksAtLevel: 8,
  },

  // === NÍVEL 9 ===
  {
    id: "bolinho-grao-bico",
    name: "Bolinho de Grão-de-Bico",
    emoji: "🧆",
    cookTime: 18,
    cost: 70,
    sellPrice: 130,
    xp: 28,
    servings: 5,
    unlocksAtLevel: 9,
  },
  {
    id: "pudim-de-leite",
    name: "Pudim de Leite",
    emoji: "🍮",
    cookTime: 32,
    cost: 90,
    sellPrice: 200,
    xp: 50,
    servings: 4,
    unlocksAtLevel: 9,
  },

  // === NÍVEL 10 ===
  {
    id: "banana-flambada",
    name: "Banana Flambada",
    emoji: "🍌",
    cookTime: 24,
    cost: 110,
    sellPrice: 250,
    xp: 60,
    servings: 3,
    unlocksAtLevel: 10,
  },
];

/** Buscar receita por ID */
export function getRecipeById(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}

/** Receitas disponíveis para um nível */
export function getRecipesForLevel(level: number): Recipe[] {
  return RECIPES.filter((r) => r.unlocksAtLevel <= level);
}

/** Receitas que desbloqueiam em um nível específico */
export function getNewRecipesAtLevel(level: number): Recipe[] {
  return RECIPES.filter((r) => r.unlocksAtLevel === level);
}
