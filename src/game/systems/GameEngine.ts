import { useGameStore } from "../../stores/gameStore";
import { usePlayerStore } from "../../stores/playerStore";
import { getRecipeById } from "../../data/recipes";
import { getUnlocksAtLevel } from "../../data/levels";
import type { Customer } from "../../types/game";

let idCounter = 0;
function genId(prefix: string): string {
  return `${prefix}-${++idCounter}-${Date.now()}`;
}

const CUSTOMER_EMOJIS = [
  "👩",
  "👨",
  "👴",
  "👵",
  "🧑",
  "👧",
  "👦",
  "🧔",
  "👩‍🦰",
  "👨‍🦱",
  "👩‍🦳",
  "🧕",
];
const CUSTOMER_NAMES = [
  "Ana",
  "Carlos",
  "Maria",
  "José",
  "Lucia",
  "Pedro",
  "Fernanda",
  "Rafael",
  "Juliana",
  "Bruno",
  "Camila",
  "Diego",
  "Patrícia",
  "Lucas",
];

/** Popularidade → intervalo de spawn (ms). Mais popular = mais clientes */
export function getSpawnInterval(popularity: number): number {
  if (popularity <= 0) return 99999;
  // 0 pop → 15s, 50 pop → 5s, 100 pop → 2s
  const interval = Math.max(2000, 15000 - popularity * 130);
  return interval;
}

/** Cria um novo cliente */
export function spawnCustomer(): Customer | null {
  const { customers, tables } = useGameStore.getState();
  const { popularity } = usePlayerStore.getState();

  if (popularity <= 0) return null;

  // Limite de clientes baseado nas mesas + fila
  const maxCustomers = tables.length + 3;
  if (customers.length >= maxCustomers) return null;

  const emoji =
    CUSTOMER_EMOJIS[Math.floor(Math.random() * CUSTOMER_EMOJIS.length)]!;
  const name =
    CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)]!;

  const customer: Customer = {
    id: genId("c"),
    emoji,
    name,
    status: "entering",
    tableId: null,
    patience: 20 + Math.random() * 15, // 20-35 seconds
    maxPatience: 35,
    eatingTime: 5 + Math.random() * 5, // 5-10 seconds to eat
    arrivedAt: Date.now(),
  };

  useGameStore.getState().addCustomer(customer);
  return customer;
}

/** Processa um cliente: tentar sentar → comer → sair */
export function processCustomer(
  customerId: string,
  deltaSeconds: number,
): void {
  const {
    customers,
    seatCustomer,
    updateCustomer,
    removeCustomer,
    freeTable,
    consumeFromCounter,
  } = useGameStore.getState();
  const { addMoedas, addXp, addPopularity, losePopularity, updateStats } =
    usePlayerStore.getState();

  const customer = customers.find((c) => c.id === customerId);
  if (!customer) return;

  switch (customer.status) {
    case "entering": {
      // Tentar achar uma mesa
      const tableId = seatCustomer(customerId);
      if (tableId) {
        updateCustomer(customerId, { status: "seated", tableId });
      } else {
        // Sem mesa → cliente vai embora furioso
        updateCustomer(customerId, { status: "leaving-angry" });
        losePopularity(0.3);
        updateStats({
          totalCustomersLost:
            usePlayerStore.getState().stats.totalCustomersLost + 1,
        });
        setTimeout(() => removeCustomer(customerId), 1500);
      }
      break;
    }

    case "seated": {
      // Esperando comida no balcão
      const newPatience = customer.patience - deltaSeconds;

      if (newPatience <= 0) {
        // Sem paciência → sai furioso
        updateCustomer(customerId, { status: "leaving-angry", patience: 0 });
        if (customer.tableId) freeTable(customer.tableId);
        losePopularity(0.3);
        updateStats({
          totalCustomersLost:
            usePlayerStore.getState().stats.totalCustomersLost + 1,
        });
        setTimeout(() => removeCustomer(customerId), 1500);
        return;
      }

      // Tentar consumir comida do balcão
      const recipeId = consumeFromCounter();
      if (recipeId) {
        const recipe = getRecipeById(recipeId);
        updateCustomer(customerId, {
          status: "eating",
          patience: newPatience,
          eatingTime: 4 + Math.random() * 4,
        });

        // Ganhar dinheiro e XP
        if (recipe) {
          addMoedas(recipe.sellPrice);
          const newLevel = addXp(recipe.xp);

          updateStats({
            totalMoneyEarned:
              usePlayerStore.getState().stats.totalMoneyEarned +
              recipe.sellPrice,
            totalCustomersServed:
              usePlayerStore.getState().stats.totalCustomersServed + 1,
          });

          // Level up!
          if (newLevel > 0) {
            const unlocks = getUnlocksAtLevel(newLevel);
            if (unlocks) {
              useGameStore
                .getState()
                .setPendingLevelUp(newLevel, unlocks.unlocks);
            }
          }
        }
      } else {
        updateCustomer(customerId, { patience: newPatience });
      }
      break;
    }

    case "eating": {
      const newEatingTime = customer.eatingTime - deltaSeconds;
      if (newEatingTime <= 0) {
        // Terminou de comer → sai feliz
        updateCustomer(customerId, { status: "leaving-happy" });
        if (customer.tableId) freeTable(customer.tableId);
        addPopularity(0.1);
        setTimeout(() => removeCustomer(customerId), 1500);
      } else {
        updateCustomer(customerId, { eatingTime: newEatingTime });
      }
      break;
    }

    // leaving-happy e leaving-angry: já tem timeout para remover
    default:
      break;
  }
}

/** Atualiza todos os fogões */
export function updateStoves(deltaMs: number): void {
  const { stoves, updateStoveCooking } = useGameStore.getState();
  for (const stove of stoves) {
    if (stove.isCooking) {
      updateStoveCooking(stove.id, deltaMs);
    }
  }
}

/** Clicar no fogão: abrir menu de receitas ou coletar comida pronta */
export function handleStoveClick(
  stoveId: string,
): "open-menu" | "collected" | "cooking" | "error" {
  const { stoves, collectFromStove, addToCounter, setSelectedStove } =
    useGameStore.getState();
  const { updateStats } = usePlayerStore.getState();

  const stove = stoves.find((s) => s.id === stoveId);
  if (!stove) return "error";

  if (stove.isReady) {
    // Comida pronta → coletar e colocar no balcão
    const recipeId = collectFromStove(stoveId);
    if (recipeId) {
      const recipe = getRecipeById(recipeId);
      const success = addToCounter(recipeId, recipe?.servings ?? 1);
      if (success) {
        updateStats({
          totalDishesCooked:
            usePlayerStore.getState().stats.totalDishesCooked + 1,
        });
        return "collected";
      }
      // Se não tem balcão, a comida é perdida :(
      return "error";
    }
    return "error";
  }

  if (stove.isCooking) {
    return "cooking"; // Ainda cozinhando
  }

  // Fogão vazio → abrir menu de receitas
  setSelectedStove(stoveId);
  return "open-menu";
}

/** Selecionar receita para cozinhar */
export function selectRecipe(stoveId: string, recipeId: string): boolean {
  const { startCooking, setSelectedStove } = useGameStore.getState();
  const { spendMoedas, getLevel } = usePlayerStore.getState();

  const recipe = getRecipeById(recipeId);
  if (!recipe) return false;

  // Verificar nível
  const level = getLevel();
  if (recipe.unlocksAtLevel > level) return false;

  // Cobrar custo
  if (!spendMoedas(recipe.cost)) return false;

  // Iniciar cozimento
  startCooking(stoveId, recipeId, recipe.cookTime);
  setSelectedStove(null);
  return true;
}
