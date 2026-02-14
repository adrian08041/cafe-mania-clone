import type { EquipmentDef } from "../types/game";

/**
 * Equipamentos compráveis no Café Mania
 * Baseado no jogo original: fogões, balcões, mesas, decorações, garçons
 */
export const EQUIPMENT: EquipmentDef[] = [
  // === FOGÕES ===
  {
    id: "stove-2",
    type: "stove",
    name: "Fogão Extra",
    emoji: "🔥",
    description: "Mais um fogão para cozinhar pratos simultaneamente",
    price: 500,
    unlocksAtLevel: 6,
  },
  {
    id: "stove-3",
    type: "stove",
    name: "Terceiro Fogão",
    emoji: "🔥",
    description: "Cozinhe 3 pratos ao mesmo tempo!",
    price: 1500,
    unlocksAtLevel: 17,
  },
  {
    id: "stove-4",
    type: "stove",
    name: "Fogão Premium",
    emoji: "⚡",
    description: "O quarto fogão para grandes demandas",
    price: 4000,
    unlocksAtLevel: 26,
  },

  // === BALCÕES ===
  {
    id: "counter-2",
    type: "counter",
    name: "Balcão Extra",
    emoji: "🍽️",
    description: "Mais espaço para expor comida pronta",
    price: 400,
    unlocksAtLevel: 5,
  },
  {
    id: "counter-3",
    type: "counter",
    name: "Terceiro Balcão",
    emoji: "🍽️",
    description: "Variedade de comida atrai mais clientes!",
    price: 1200,
    unlocksAtLevel: 13,
  },
  {
    id: "counter-4",
    type: "counter",
    name: "Balcão Premium",
    emoji: "✨",
    description: "Quarto balcão para servir de tudo",
    price: 3000,
    unlocksAtLevel: 21,
  },

  // === MESAS ===
  {
    id: "table-3",
    type: "table",
    name: "Mesa Simples",
    emoji: "🪑",
    description: "Mais uma mesa para seus clientes",
    price: 200,
    unlocksAtLevel: 2,
  },
  {
    id: "table-4",
    type: "table",
    name: "Mesa de Madeira",
    emoji: "🪵",
    description: "Mesa confortável de madeira",
    price: 350,
    unlocksAtLevel: 4,
  },
  {
    id: "table-5",
    type: "table",
    name: "Mesa Elegante",
    emoji: "💎",
    description: "Mesa elegante que impressiona clientes",
    price: 600,
    unlocksAtLevel: 8,
  },
  {
    id: "table-6",
    type: "table",
    name: "Mesa VIP",
    emoji: "👑",
    description: "Mesa especial para clientes exigentes",
    price: 1000,
    unlocksAtLevel: 12,
  },

  // === GARÇONS ===
  {
    id: "waiter-1",
    type: "waiter",
    name: "Garçom Assistente",
    emoji: "🧑‍🍳",
    description: "Serve clientes automaticamente nas mesas",
    price: 800,
    unlocksAtLevel: 7,
  },
  {
    id: "waiter-2",
    type: "waiter",
    name: "Garçom Experiente",
    emoji: "👨‍🍳",
    description: "Segundo garçom para atender mais rápido",
    price: 2000,
    unlocksAtLevel: 15,
  },

  // === DECORAÇÕES ===
  {
    id: "deco-plants",
    type: "decoration",
    name: "Vasos de Plantas",
    emoji: "🪴",
    description: "+5 popularidade máxima",
    price: 300,
    unlocksAtLevel: 3,
    effect: { type: "popularity-boost", value: 5 },
  },
  {
    id: "deco-paintings",
    type: "decoration",
    name: "Quadros Artísticos",
    emoji: "🖼️",
    description: "+5 popularidade máxima",
    price: 500,
    unlocksAtLevel: 5,
    effect: { type: "popularity-boost", value: 5 },
  },
  {
    id: "deco-music",
    type: "decoration",
    name: "Música Ambiente",
    emoji: "🎵",
    description: "+10 popularidade máxima",
    price: 1000,
    unlocksAtLevel: 9,
    effect: { type: "popularity-boost", value: 10 },
  },
  {
    id: "deco-aquarium",
    type: "decoration",
    name: "Aquário Decorativo",
    emoji: "🐠",
    description: "+10 popularidade máxima",
    price: 1500,
    unlocksAtLevel: 12,
    effect: { type: "popularity-boost", value: 10 },
  },
  {
    id: "deco-neon",
    type: "decoration",
    name: "Letreiro Neon",
    emoji: "💡",
    description: "+15 popularidade máxima",
    price: 2500,
    unlocksAtLevel: 15,
    effect: { type: "popularity-boost", value: 15 },
  },
];

/** Buscar equipamento por ID */
export function getEquipmentById(id: string): EquipmentDef | undefined {
  return EQUIPMENT.find((e) => e.id === id);
}

/** Equipamentos disponíveis para um nível */
export function getEquipmentForLevel(level: number): EquipmentDef[] {
  return EQUIPMENT.filter((e) => e.unlocksAtLevel <= level);
}

/** Equipamentos de um tipo específico */
export function getEquipmentByType(type: string): EquipmentDef[] {
  return EQUIPMENT.filter((e) => e.type === type);
}
