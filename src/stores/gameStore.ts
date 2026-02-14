import { create } from "zustand";
import type {
  GamePhase,
  Customer,
  Stove,
  Counter,
  Table,
  PlacedDecoration,
  Waiter,
} from "../types/game";
import { LevelUnlock } from "../types/game";

interface GameState {
  // --- Fase ---
  phase: GamePhase;
  setPhase: (phase: GamePhase) => void;

  // --- Movimentação ---
  movableItem: {
    type: "stove" | "counter" | "table" | "decoration";
    id: string;
  } | null;
  setMovableItem: (
    item: {
      type: "stove" | "counter" | "table" | "decoration";
      id: string;
    } | null,
  ) => void;
  moveItem: (x: number, y: number) => boolean;

  // --- Fogões ---
  stoves: Stove[];
  initStoves: (count: number) => void;
  startCooking: (stoveId: string, recipeId: string, cookTime: number) => void;
  updateStoveCooking: (stoveId: string, deltaMs: number) => void;
  collectFromStove: (stoveId: string) => string | null; // returns recipeId

  // --- Balcões ---
  counters: Counter[];
  initCounters: (count: number) => void;
  addToCounter: (recipeId: string, servings: number) => boolean;
  consumeFromCounter: (counterId?: string) => string | null; // returns recipeId if food available

  // --- Mesas ---
  tables: Table[];
  initTables: (count: number) => void;
  seatCustomer: (customerId: string) => string | null; // returns tableId
  freeTable: (tableId: string) => void;

  // --- Decorações ---
  decorations: PlacedDecoration[];
  addDecoration: (decoId: string, x: number, y: number) => void;

  // --- Garçons ---
  waiters: Waiter[];
  initWaiters: (count: number) => void;
  updateWaiter: (id: string, update: Partial<Waiter>) => void;

  // --- Clientes ---
  customers: Customer[];
  addCustomer: (customer: Customer) => void;
  removeCustomer: (id: string) => void;
  updateCustomer: (id: string, update: Partial<Customer>) => void;

  // --- Seleção de receita (modal) ---
  selectedStoveId: string | null;
  setSelectedStove: (id: string | null) => void;

  // --- Level up ---
  pendingLevelUp: number | null;
  pendingUnlocks: LevelUnlock[];
  setPendingLevelUp: (level: number | null, unlocks: LevelUnlock[]) => void;

  // --- Flags ---
  isPaused: boolean;
  togglePause: () => void;

  // --- Reset ---
  resetGame: () => void;
}

function createStove(id: string, x: number, y: number): Stove {
  return {
    id,
    recipeId: null,
    cookProgress: 0,
    cookTimeTotal: 0,
    cookTimeRemaining: 0,
    isReady: false,
    isCooking: false,
    x,
    y,
  };
}

function createCounter(id: string, x: number, y: number): Counter {
  return { id, recipeId: null, servingsLeft: 0, x, y };
}

function createTable(id: string, x: number, y: number): Table {
  return { id, isOccupied: false, customerId: null, x, y };
}

function createWaiter(id: string, x: number, y: number): Waiter {
  return {
    id,
    x,
    y,
    status: "idle",
    targetId: null,
    servingCustomerId: null,
    carrying: null,
  };
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: "menu",
  selectedStoveId: null,
  pendingLevelUp: null,
  pendingUnlocks: [],
  isPaused: false,
  movableItem: null,

  // Estado inicial
  stoves: [createStove("stove-1", 0, 1)],
  counters: [createCounter("counter-1", 2, 1)],
  tables: [createTable("table-1", 4, 4), createTable("table-2", 4, 7)],
  decorations: [], // Inicialmente vazio
  waiters: [],
  customers: [],

  setPhase: (phase) => set({ phase }),

  setMovableItem: (item) => set({ movableItem: item }),

  moveItem: (x, y) => {
    const s = get();
    if (!s.movableItem) return false;
    const { type, id } = s.movableItem;

    // Check collision (basic: only checking against other same-type items for simplicity, ideally check all)
    const isOccupied = (tx: number, ty: number, ignoreId?: string) => {
      if (s.stoves.some((i) => i.x === tx && i.y === ty && i.id !== ignoreId))
        return true;
      if (s.counters.some((i) => i.x === tx && i.y === ty && i.id !== ignoreId))
        return true;
      if (s.tables.some((i) => i.x === tx && i.y === ty && i.id !== ignoreId))
        return true;
      if (
        s.decorations.some((i) => i.x === tx && i.y === ty && i.id !== ignoreId)
      )
        return true;
      return false;
    };

    if (isOccupied(x, y, id)) return false;

    if (type === "stove") {
      set({ stoves: s.stoves.map((i) => (i.id === id ? { ...i, x, y } : i)) });
    } else if (type === "counter") {
      set({
        counters: s.counters.map((i) => (i.id === id ? { ...i, x, y } : i)),
      });
    } else if (type === "table") {
      set({ tables: s.tables.map((i) => (i.id === id ? { ...i, x, y } : i)) });
    } else if (type === "decoration") {
      set({
        decorations: s.decorations.map((i) =>
          i.id === id ? { ...i, x, y } : i,
        ),
      });
    }

    return true;
  },

  // --- Fogões ---
  initStoves: (count) => {
    const s = get();
    // Se aumentou, adiciona novos em posições livres (simples increment) -> Melhorar lógica de posição depois
    // Para simplificar, vamos manter os existentes e adicionar novos em (0, N*2) se não existir
    const currentCount = s.stoves.length;
    if (count > currentCount) {
      const newStoves = [...s.stoves];
      for (let i = currentCount + 1; i <= count; i++) {
        newStoves.push(createStove(`stove-${i}`, 0, 1 + (i - 1) * 2));
      }
      set({ stoves: newStoves });
    }
  },

  startCooking: (stoveId, recipeId, cookTime) =>
    set((s) => ({
      stoves: s.stoves.map((st) =>
        st.id === stoveId
          ? {
              ...st,
              recipeId,
              cookProgress: 0,
              cookTimeTotal: cookTime * 1000,
              cookTimeRemaining: cookTime * 1000,
              isCooking: true,
              isReady: false,
            }
          : st,
      ),
      selectedStoveId: null,
    })),

  updateStoveCooking: (stoveId, deltaMs) =>
    set((s) => ({
      stoves: s.stoves.map((st) => {
        if (st.id !== stoveId || !st.isCooking) return st;
        const newRemaining = st.cookTimeRemaining - deltaMs;
        if (newRemaining <= 0) {
          return {
            ...st,
            cookTimeRemaining: 0,
            cookProgress: 1,
            isCooking: false,
            isReady: true,
          };
        }
        return {
          ...st,
          cookTimeRemaining: newRemaining,
          cookProgress: 1 - newRemaining / st.cookTimeTotal,
        };
      }),
    })),

  collectFromStove: (stoveId) => {
    const stove = get().stoves.find((s) => s.id === stoveId);
    if (!stove || !stove.isReady || !stove.recipeId) return null;

    const recipeId = stove.recipeId;
    // Preserve position when resetting
    set((s) => ({
      stoves: s.stoves.map((st) =>
        st.id === stoveId ? { ...createStove(stoveId, st.x, st.y) } : st,
      ),
    }));
    return recipeId;
  },

  // --- Balcões ---
  initCounters: (count) => {
    const s = get();
    const currentCount = s.counters.length;
    if (count > currentCount) {
      const newCounters = [...s.counters];
      for (let i = currentCount + 1; i <= count; i++) {
        newCounters.push(createCounter(`counter-${i}`, 2, 1 + (i - 1) * 2));
      }
      set({ counters: newCounters });
    }
  },

  addToCounter: (recipeId, servings) => {
    const s = get();
    const sameRecipeCounter = s.counters.find((c) => c.recipeId === recipeId);
    if (sameRecipeCounter) {
      set((state) => ({
        counters: state.counters.map((c) =>
          c.id === sameRecipeCounter.id
            ? { ...c, servingsLeft: c.servingsLeft + servings }
            : c,
        ),
      }));
      return true;
    }

    const emptyCounter = s.counters.find((c) => c.recipeId === null);
    if (emptyCounter) {
      set((state) => ({
        counters: state.counters.map((c) =>
          c.id === emptyCounter.id
            ? { ...c, recipeId, servingsLeft: servings }
            : c,
        ),
      }));
      return true;
    }

    return false;
  },

  consumeFromCounter: (counterId?: string) => {
    const s = get();
    let counterWithFood: Counter | undefined;

    if (counterId) {
      counterWithFood = s.counters.find(
        (c) => c.id === counterId && c.recipeId !== null && c.servingsLeft > 0,
      );
    }

    if (!counterWithFood) {
      // Fallback: Default logic (any counter)
      counterWithFood = s.counters.find(
        (c) => c.recipeId !== null && c.servingsLeft > 0,
      );
    }

    if (!counterWithFood || !counterWithFood.recipeId) return null;

    const recipeId = counterWithFood.recipeId;
    const targetId = counterWithFood.id;

    set((state) => ({
      counters: state.counters.map((c) => {
        if (c.id !== targetId) return c;
        const newServings = c.servingsLeft - 1;
        // Check if finished
        if (newServings <= 0) {
          // Keep position, clear recipe
          return { ...c, recipeId: null, servingsLeft: 0 };
        }
        return { ...c, servingsLeft: newServings };
      }),
    }));

    return recipeId;
  },

  // --- Mesas ---
  initTables: (count) => {
    const s = get();
    const currentCount = s.tables.length;
    if (count > currentCount) {
      const newTables = [...s.tables];
      for (let i = currentCount + 1; i <= count; i++) {
        // Simple positioning logic for new tables
        const row = Math.floor((i - 1) / 3);
        const col = (i - 1) % 3;
        newTables.push(createTable(`table-${i}`, 4 + row * 2, 4 + col * 3));
      }
      set({ tables: newTables });
    }
  },

  seatCustomer: (customerId) => {
    const s = get();
    const freeTable = s.tables.find((t) => !t.isOccupied);
    if (!freeTable) return null;

    set((state) => ({
      tables: state.tables.map((t) =>
        t.id === freeTable.id ? { ...t, isOccupied: true, customerId } : t,
      ),
    }));
    return freeTable.id;
  },

  freeTable: (tableId) =>
    set((s) => ({
      tables: s.tables.map((t) =>
        t.id === tableId ? { ...createTable(tableId, t.x, t.y) } : t,
      ),
    })),

  // --- Decorações ---
  addDecoration: (decoId, x, y) => {
    const s = get();
    const id = `deco-${Date.now()}`;
    set({
      decorations: [...s.decorations, { id, decorationId: decoId, x, y }],
    });
  },

  // --- Garçons ---
  initWaiters: (count) => {
    const s = get();
    if (s.waiters.length < count) {
      const newWaiters = [...s.waiters];
      for (let i = s.waiters.length; i < count; i++) {
        newWaiters.push(createWaiter(`waiter-${i + 1}`, 1, 1)); // Spawn at 1,1
      }
      set({ waiters: newWaiters });
    }
  },

  updateWaiter: (id, update) => {
    set((s) => ({
      waiters: s.waiters.map((w) => (w.id === id ? { ...w, ...update } : w)),
    }));
  },

  // --- Clientes ---
  addCustomer: (customer) =>
    set((s) => ({ customers: [...s.customers, customer] })),

  removeCustomer: (id) =>
    set((s) => ({
      customers: s.customers.filter((c) => c.id !== id),
    })),

  updateCustomer: (id, update) =>
    set((s) => ({
      customers: s.customers.map((c) =>
        c.id === id ? { ...c, ...update } : c,
      ),
    })),

  // --- Seleção ---
  setSelectedStove: (id) => set({ selectedStoveId: id }),

  // --- Level up ---
  setPendingLevelUp: (level, unlocks) =>
    set({ pendingLevelUp: level, pendingUnlocks: unlocks }),

  // --- Pause ---
  togglePause: () => set((s) => ({ isPaused: !s.isPaused })),

  // --- Reset ---
  resetGame: () =>
    set({
      phase: "menu",
      stoves: [createStove("stove-1", 0, 1)],
      counters: [createCounter("counter-1", 2, 1)],
      tables: [createTable("table-1", 4, 4), createTable("table-2", 4, 7)],
      decorations: [],
      waiters: [],
      customers: [],
      selectedStoveId: null,
      pendingLevelUp: null,
      pendingUnlocks: [],
      isPaused: false,
    }),
}));
