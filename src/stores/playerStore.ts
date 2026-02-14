import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Currency, GameStats } from "../types/game";
import { getLevelFromXp, getXpToNextLevel } from "../data/levels";
import { EQUIPMENT } from "../data/equipment";

interface PlayerState {
  // --- Moedas ---
  currency: Currency;
  addMoedas: (amount: number) => void;
  spendMoedas: (amount: number) => boolean;
  addGranas: (amount: number) => void;
  spendGranas: (amount: number) => boolean;

  // --- XP e Nível ---
  totalXp: number;
  addXp: (amount: number) => number; // returns new level if leveled up, 0 otherwise

  // --- Getters de nível ---
  getLevel: () => number;
  getLevelProgress: () => {
    current: number;
    required: number;
    progress: number;
  };

  // --- Equipamentos comprados ---
  ownedEquipment: string[];
  buyEquipment: (id: string) => boolean;
  hasEquipment: (id: string) => boolean;

  // --- Popularidade ---
  popularity: number;
  maxPopularity: number;
  addPopularity: (amount: number) => void;
  losePopularity: (amount: number) => void;
  recalcMaxPopularity: () => void;

  // --- Contagens de equipamentos ativos ---
  getStoveCount: () => number;
  getCounterCount: () => number;
  getTableCount: () => number;
  getWaiterCount: () => number;

  // --- Estatísticas ---
  stats: GameStats;
  updateStats: (update: Partial<GameStats>) => void;

  // --- Reset ---
  resetPlayer: () => void;
}

const initialPlayerState = {
  currency: { moedas: 100, granas: 5 } as Currency,
  totalXp: 0,
  ownedEquipment: [] as string[],
  popularity: 50,
  maxPopularity: 70,
  stats: {
    totalMoneyEarned: 0,
    totalCustomersServed: 0,
    totalCustomersLost: 0,
    totalDishesCooked: 0,
    totalXpEarned: 0,
    playTime: 0,
  } as GameStats,
};

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      ...initialPlayerState,

      // --- Moedas ---
      addMoedas: (amount) =>
        set((s) => ({
          currency: { ...s.currency, moedas: s.currency.moedas + amount },
        })),

      spendMoedas: (amount) => {
        const s = get();
        if (s.currency.moedas < amount) return false;
        set({
          currency: { ...s.currency, moedas: s.currency.moedas - amount },
        });
        return true;
      },

      addGranas: (amount) =>
        set((s) => ({
          currency: { ...s.currency, granas: s.currency.granas + amount },
        })),

      spendGranas: (amount) => {
        const s = get();
        if (s.currency.granas < amount) return false;
        set({
          currency: { ...s.currency, granas: s.currency.granas - amount },
        });
        return true;
      },

      // --- XP ---
      addXp: (amount) => {
        const s = get();
        const oldLevel = getLevelFromXp(s.totalXp);
        const newTotalXp = s.totalXp + amount;
        const newLevel = getLevelFromXp(newTotalXp);

        set({
          totalXp: newTotalXp,
          stats: { ...s.stats, totalXpEarned: s.stats.totalXpEarned + amount },
        });

        return newLevel > oldLevel ? newLevel : 0;
      },

      getLevel: () => getLevelFromXp(get().totalXp),
      getLevelProgress: () => getXpToNextLevel(get().totalXp),

      // --- Equipamentos ---
      buyEquipment: (id) => {
        const s = get();
        if (s.ownedEquipment.includes(id)) return false;

        const equip = EQUIPMENT.find((e) => e.id === id);
        if (!equip) return false;

        const level = getLevelFromXp(s.totalXp);
        if (level < equip.unlocksAtLevel) return false;
        if (s.currency.moedas < equip.price) return false;

        set({
          currency: { ...s.currency, moedas: s.currency.moedas - equip.price },
          ownedEquipment: [...s.ownedEquipment, id],
        });

        // Recalcular popularidade máxima se for decoração
        if (equip.effect?.type === "popularity-boost") {
          setTimeout(() => get().recalcMaxPopularity(), 0);
        }

        return true;
      },

      hasEquipment: (id) => get().ownedEquipment.includes(id),

      // --- Popularidade ---
      addPopularity: (amount) =>
        set((s) => ({
          popularity: Math.min(s.popularity + amount, s.maxPopularity),
        })),

      losePopularity: (amount) =>
        set((s) => ({
          popularity: Math.max(0, s.popularity - amount),
        })),

      recalcMaxPopularity: () => {
        const s = get();
        let base = 70;
        for (const equipId of s.ownedEquipment) {
          const equip = EQUIPMENT.find((e) => e.id === equipId);
          if (equip?.effect?.type === "popularity-boost") {
            base += equip.effect.value;
          }
        }
        set({ maxPopularity: Math.min(base, 105) });
      },

      // --- Contagens de slots ---
      getStoveCount: () => {
        // Começa com 1, cada stove comprado adiciona 1
        return (
          1 +
          get().ownedEquipment.filter((id) => id.startsWith("stove-")).length
        );
      },

      getCounterCount: () => {
        return (
          1 +
          get().ownedEquipment.filter((id) => id.startsWith("counter-")).length
        );
      },

      getTableCount: () => {
        // Começa com 2 mesas
        return (
          2 +
          get().ownedEquipment.filter((id) => id.startsWith("table-")).length
        );
      },

      getWaiterCount: () => {
        return get().ownedEquipment.filter((id) => id.startsWith("waiter-"))
          .length;
      },

      // --- Stats ---
      updateStats: (update) =>
        set((s) => ({
          stats: { ...s.stats, ...update },
        })),

      resetPlayer: () => set(initialPlayerState),
    }),
    {
      name: "cafe-mania-player-v2",
      version: 2,
    },
  ),
);
