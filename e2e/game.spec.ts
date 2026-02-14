import { test, expect } from "@playwright/test";

test.describe("Cafe Mania Game Loop", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the game
    await page.goto("/");

    // Wait for the game to be ready (via test seam)
    await page.waitForFunction(
      () => (window as any).__TEST__ && (window as any).__TEST__.ready,
      {
        timeout: 10000,
      },
    );
  });

  test("should load initial game state correctly", async ({ page }) => {
    // Check initial state via window.__TEST__.state()
    const state = await page.evaluate(() => (window as any).__TEST__.state());

    // Assert initial values
    expect(state.players).not.toBeNull(); // Actually we check 'money' and 'xp'
    expect(state.money).toBeGreaterThanOrEqual(100);
    expect(state.xp).toBeGreaterThanOrEqual(0);
    expect(state.customers.length).toBe(0); // Should start empty until spawn
    expect(state.waiters.length).toBeGreaterThan(0); // Should have waiters
  });

  test("should spawn a customer over time", async ({ page }) => {
    // Accelerate time or just wait?
    // The game loop runs on requestAnimationFrame.
    // We can manually trigger spawn logic or just wait.

    // Let's try to force a spawn by manipulating the scene via the test seam if possible
    // But since we only exposed 'scene', let's see if we can set spawnTimer

    await page.evaluate(() => {
      const scene = (window as any).__TEST__.scene;
      // set spawnTimer high to force spawn on next update
      // We need to know the property name safely.
      // It was 'spawnTimer' in GameScene class.
      if (scene) {
        scene.spawnTimer = 999999;
      }
    });

    // Wait for customer count to increase
    await expect
      .poll(
        async () => {
          const state = await page.evaluate(() =>
            (window as any).__TEST__.state(),
          );
          return state.customers.length;
        },
        {
          message: "Waiting for customer to spawn",
          timeout: 10000,
        },
      )
      .toBeGreaterThan(0);
  });

  test("waiters should have a target when customers are present", async ({
    page,
  }) => {
    // Force spawn
    await page.evaluate(() => {
      const scene = (window as any).__TEST__.scene;
      if (scene) scene.spawnTimer = 999999;
    });

    // Wait for customer
    await expect
      .poll(async () => {
        const s = await page.evaluate(() => (window as any).__TEST__.state());
        return s.customers.length;
      })
      .toBeGreaterThan(0);

    // Wait for waiter to react (state change)
    await expect
      .poll(
        async () => {
          const s = await page.evaluate(() => (window as any).__TEST__.state());
          const waiters = s.waiters;
          // Check if any waiter is busy (status != 'idle' or targetId != null)
          return waiters.some((w: any) => w.status !== "idle");
        },
        {
          message: "Waiting for waiter to become active",
          timeout: 10000,
        },
      )
      .toBe(true);
  });
});
