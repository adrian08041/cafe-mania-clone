import { useGameStore } from "../../stores/gameStore";
import { usePlayerStore } from "../../stores/playerStore";
import { getRecipeById } from "../../data/recipes";

const SPEED = 4; // Tiles per second

export function updateWaiters(dt: number) {
  const { waiters, updateWaiter, counters, customers, tables } =
    useGameStore.getState();

  waiters.forEach((w) => {
    if (w.status === "idle") return;

    let tx = w.x;
    let ty = w.y;

    // Resolve target position
    if (w.status === "walking-to-counter" && w.targetId) {
      const counter = counters.find((c) => c.id === w.targetId);
      if (counter) {
        tx = counter.x;
        ty = counter.y;
      }
    } else if (w.status === "walking-to-table" && w.servingCustomerId) {
      const customer = customers.find((c) => c.id === w.servingCustomerId);
      if (customer && customer.tableId) {
        const table = tables.find((t) => t.id === customer.tableId);
        if (table) {
          tx = table.x;
          ty = table.y;
        }
      }
    }

    // Move logic
    const dx = tx - w.x;
    const dy = ty - w.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 0.1) {
      // Arrived
      handleArrival(w);
    } else {
      const moveDist = SPEED * (dt / 1000);
      updateWaiter(w.id, {
        x: w.x + (dx / dist) * moveDist,
        y: w.y + (dy / dist) * moveDist,
      });
    }
  });
}

function handleArrival(w: any) {
  const { updateWaiter, consumeFromCounter, updateCustomer, customers } =
    useGameStore.getState();
  const { addMoedas, addXp, updateStats } = usePlayerStore.getState();

  if (w.status === "walking-to-counter") {
    // Arrived at counter -> Pick up food
    // Logic: Try to pick up food from this specific counter if possible, or any.
    // For now, using generic consumeFromCounter which picks from ANY counter.
    // TODO: specific counter consume
    const recipeId = consumeFromCounter(w.targetId); // Assuming we update store to support specific ID or it ignores it

    if (recipeId) {
      updateWaiter(w.id, {
        status: "idle",
        carrying: recipeId,
        targetId: null,
      });
    } else {
      // Failed (empty)
      updateWaiter(w.id, { status: "idle", targetId: null });
    }
  } else if (w.status === "walking-to-table") {
    // Arrived at customer -> Serve
    const customer = customers.find((c) => c.id === w.servingCustomerId);

    if (customer && customer.status === "seated" && w.carrying) {
      // Check if recipe matches w.carrying? For now, allow any food.
      const recipe = getRecipeById(w.carrying);

      updateCustomer(customer.id, {
        status: "eating",
        eatingTime: 5, // Fixed or based on recipe
        patience: customer.maxPatience,
      });

      if (recipe) {
        // Calculate Tip based on speed (patience left)
        const patienceRatio = customer.patience / customer.maxPatience;
        const tip = patienceRatio > 0.7 ? Math.ceil(recipe.cost * 0.2) : 0;

        addMoedas(recipe.sellPrice + tip);
        addXp(recipe.xp);
        updateStats({
          totalMoneyEarned:
            usePlayerStore.getState().stats.totalMoneyEarned +
            recipe.sellPrice +
            tip,
          totalCustomersServed:
            usePlayerStore.getState().stats.totalCustomersServed + 1,
        });
      }

      // Clear waiter
      updateWaiter(w.id, {
        status: "idle",
        carrying: null,
        servingCustomerId: null,
        targetId: null,
      });
    } else {
      // Customer left or undefined
      updateWaiter(w.id, {
        status: "idle",
        targetId: null,
        servingCustomerId: null,
      });
    }
  }
}

// === Commands ===

export function commandWaiterToCounter(waiterId: string, counterId: string) {
  const { updateWaiter, waiters } = useGameStore.getState();
  const w = waiters.find((w) => w.id === waiterId);
  if (!w) return;

  updateWaiter(waiterId, {
    status: "walking-to-counter",
    targetId: counterId,
  });
}

export function commandWaiterToServe(waiterId: string, customerId: string) {
  const { updateWaiter, waiters } = useGameStore.getState();
  const w = waiters.find((w) => w.id === waiterId);
  if (!w) return;

  // Check if carrying food?
  // If not carrying food, maybe we shouldn't allow going to customer?
  // But maybe player wants to send him there anyway (e.g. to clear table).
  // For serving, we usually require carrying.
  if (!w.carrying) {
    console.warn("Waiter must have food to serve!");
    return;
  }

  updateWaiter(waiterId, {
    status: "walking-to-table",
    servingCustomerId: customerId,
    targetId: null, // Clear counter target
  });
}
