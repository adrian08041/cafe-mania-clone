// ============================================
// ☕ Café Mania - Type Definitions (Fiel ao Original)
// ============================================

/** Fases do jogo */
export type GamePhase = "menu" | "playing" | "shop" | "level-up";

// --- Receitas ---

/** Definição de uma receita */
export interface Recipe {
  id: string;
  name: string;
  emoji: string;
  /** Tempo de preparo em segundos (escalado do original) */
  cookTime: number;
  /** Custo em Café Moedas para preparar */
  cost: number;
  /** Valor de venda (lucro total ao servir) */
  sellPrice: number;
  /** XP ganho ao servir */
  xp: number;
  /** Porções produzidas por preparo */
  servings: number;
  /** Nível mínimo para desbloquear */
  unlocksAtLevel: number;
}

// --- Equipamentos ---

export type EquipmentType =
  | "stove"
  | "counter"
  | "table"
  | "decoration"
  | "waiter";

/** Definição de equipamento comprável */
export interface EquipmentDef {
  id: string;
  type: EquipmentType;
  name: string;
  emoji: string;
  description: string;
  /** Custo em Café Moedas */
  price: number;
  /** Custo alternativo em Café Granas (premium) */
  premiumPrice?: number;
  /** Nível mínimo para comprar */
  unlocksAtLevel: number;
  /** Efeito especial (ex: decoração aumenta popularidade) */
  effect?: {
    type: "popularity-boost" | "speed-boost" | "auto-serve";
    value: number;
  };
}

// --- Estado dos Equipamentos in-game ---

/** Fogão ativo no jogo */
export interface Stove {
  id: string;
  recipeId: string | null;
  cookProgress: number;
  cookTimeTotal: number;
  cookTimeRemaining: number;
  isReady: boolean;
  isCooking: boolean;
  x: number;
  y: number;
}

/** Balcão com comida pronta */
export interface Counter {
  id: string;
  recipeId: string | null;
  servingsLeft: number;
  x: number;
  y: number;
}

/** Mesa do restaurante */
export interface Table {
  id: string;
  isOccupied: boolean;
  customerId: string | null;
  x: number;
  y: number;
}

// Item puramente decorativo
export interface PlacedDecoration {
  id: string;
  decorationId: string; // Ex: 'plant-1'
  x: number;
  y: number;
}

// --- Clientes ---

export type CustomerStatus =
  | "entering" // Entrando no café
  | "looking-for-table" // Procurando mesa
  | "seated" // Sentado, esperando comida
  | "eating" // Comendo
  | "leaving-happy" // Saindo satisfeito
  | "leaving-angry"; // Saindo insatisfeito

/** Cliente ativo no café */
export interface Customer {
  id: string;
  emoji: string;
  name: string;
  status: CustomerStatus;
  /** Mesa onde está sentado */
  tableId: string | null;
  /** Paciência restante (0 = sai furioso) */
  patience: number;
  /** Paciência máxima */
  maxPatience: number;
  /** Tempo comendo restante */
  eatingTime: number;
  /** Timestamp de chegada */
  arrivedAt: number;
  /** Receita que o cliente deseja */
  wantsRecipeId: string | null;
}

// --- Moedas ---

export interface Currency {
  /** Café Moedas (comum) */
  moedas: number;
  /** Café Granas (premium) */
  granas: number;
}

// --- Níveis ---

export interface LevelConfig {
  level: number;
  /** XP necessário para atingir este nível */
  xpRequired: number;
  /** O que desbloqueia neste nível */
  unlocks: LevelUnlock[];
}

export interface LevelUnlock {
  type: "recipe" | "equipment-slot" | "feature";
  id: string;
  description: string;
}

// --- Popularidade ---

export interface PopularityInfo {
  /** Valor atual (0 a 105) */
  current: number;
  /** Máximo possível */
  max: number;
  /** Intervalo de spawn baseado na popularidade (ms) */
  spawnInterval: number;
}

export type WaiterStatus =
  | "idle"
  | "walking-to-counter"
  | "walking-to-table"
  | "returning";

export interface Waiter {
  id: string;
  x: number;
  y: number;
  status: WaiterStatus;
  targetId: string | null; // Current movement target
  servingCustomerId: string | null; // The customer being served
  carrying: string | null; // Recipe ID
}

// --- Estatísticas ---

export interface GameStats {
  totalMoneyEarned: number;
  totalCustomersServed: number;
  totalCustomersLost: number;
  totalDishesCooked: number;
  totalXpEarned: number;
  playTime: number; // seconds
}
