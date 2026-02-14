import { useGameStore } from "../../stores/gameStore";
import { usePlayerStore } from "../../stores/playerStore";
import { getRecipeById } from "../../data/recipes";

const SPEED = 4; // Tiles per second

export function updateWaiters(dt: number) {
  const {
    waiters,
    customers,
    counters,
    updateWaiter,
    consumeFromCounter,
    updateCustomer,
    tables,
  } = useGameStore.getState();
  const { addMoedas, addXp, updateStats } = usePlayerStore.getState();

  waiters.forEach((w) => {
    // 1. Movement Logic
    if (w.targetId) {
      let tx = w.x,
        ty = w.y;

      // Determine target position
      if (w.status === "walking-to-counter") {
        const counter = counters.find((c) => c.id === w.targetId);
        if (counter) {
          // Stand in front of counter (e.g. x+1 or y+1 depending on orientation, for simplicity just use counter x,y)
          // Actually counter is at x,y. Waiter should go to x, y+1?
          // Let's just go to same tile for now or adjacent.
          tx = counter.x; // + 1;
          ty = counter.y; // + 1;
        } else {
          // Counter gone? Reset
          updateWaiter(w.id, {
            status: "idle",
            targetId: null,
            servingCustomerId: null,
          });
          return;
        }
      } else if (w.status === "walking-to-table") {
        const customer = customers.find((c) => c.id === w.servingCustomerId);
        if (customer && customer.tableId) {
          const table = tables.find((t) => t.id === customer.tableId);
          if (table) {
            tx = table.x;
            ty = table.y;
          }
        } else {
          // Customer left? Reset
          updateWaiter(w.id, {
            status: "idle",
            targetId: null,
            servingCustomerId: null,
            carrying: null,
          });
          return;
        }
      }

      // Move
      const dx = tx - w.x;
      const dy = ty - w.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 0.1) {
        // Arrived
        handleArrival(w);
      } else {
        // Normalize and move
        const moveDist = SPEED * (dt / 1000);
        if (moveDist >= dist) {
          updateWaiter(w.id, { x: tx, y: ty });
          handleArrival({ ...w, x: tx, y: ty }); // Force arrival handle
        } else {
          updateWaiter(w.id, {
            x: w.x + (dx / dist) * moveDist,
            y: w.y + (dy / dist) * moveDist,
          });
        }
      }
    } else {
      // Idle Logic
      if (w.status === "idle") {
        // Find hungry customer not being served
        const hungryCustomer = customers.find(
          (c) =>
            c.status === "seated" &&
            !waiters.some((other) => other.servingCustomerId === c.id), // check if another waiter is handling
        );

        if (hungryCustomer) {
          // Find food
          // Logic to pick closest counter or just any with food
          const counterWithFood = counters.find(
            (c) => c.recipeId && c.servingsLeft > 0,
          );

          if (counterWithFood) {
            updateWaiter(w.id, {
              status: "walking-to-counter",
              targetId: counterWithFood.id,
              servingCustomerId: hungryCustomer.id,
            });
          }
        }
      }
    }
  });

  function handleArrival(w: (typeof waiters)[0]) {
    if (w.status === "walking-to-counter") {
      // Pick up food
      // We need to be careful: the counter might be empty by the time we arrive if another waiter took it.
      // consumeFromCounter logic in store automatically finds ANY counter with food.
      // We should ideally take from w.targetId if possible, but store function is generic.
      // Let's modify logic: check if 'targetId' still has food.

      const counter = counters.find((c) => c.id === w.targetId);
      if (counter && counter.servingsLeft > 0) {
        // Consume specifically from this counter? Store only supports generic consume.
        // Let's use generic for now.
        const recipeId = consumeFromCounter();
        if (recipeId) {
          updateWaiter(w.id, {
            status: "walking-to-table",
            targetId: w.servingCustomerId, // Set target to customer (logic above resolves table position)
            carrying: recipeId,
          });
        } else {
          // Failed to get food (maybe stolen by player or another waiter)
          updateWaiter(w.id, {
            status: "idle",
            targetId: null,
            servingCustomerId: null,
          });
        }
      } else {
        // Try generic consume
        const recipeId = consumeFromCounter();
        if (recipeId) {
          updateWaiter(w.id, {
            status: "walking-to-table",
            targetId: w.servingCustomerId,
            carrying: recipeId,
          });
        } else {
          updateWaiter(w.id, {
            status: "idle",
            targetId: null,
            servingCustomerId: null,
          });
        }
      }
    } else if (w.status === "walking-to-table") {
      // Serve customer
      const customer = customers.find((c) => c.id === w.servingCustomerId);
      if (customer && customer.status === "seated") {
        const recipe = w.carrying ? getRecipeById(w.carrying) : null;

        updateCustomer(customer.id, {
          status: "eating",
          eatingTime: 5 + Math.random() * 5,
          patience: customer.maxPatience, // Reset patience or add bonus?
        });

        // Give rewards
        if (recipe) {
          addMoedas(recipe.sellPrice);
          addXp(recipe.xp);
          updateStats({
            totalMoneyEarned:
              usePlayerStore.getState().stats.totalMoneyEarned +
              recipe.sellPrice,
            totalCustomersServed:
              usePlayerStore.getState().stats.totalCustomersServed + 1,
          });
        }
      }

      // Reset waiter
      updateWaiter(w.id, {
        status: "idle",
        targetId: null,
        servingCustomerId: null,
        carrying: null,
      });
    }
  }
}
