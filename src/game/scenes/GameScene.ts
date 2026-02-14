import Phaser from "phaser";
import { useGameStore } from "../../stores/gameStore";
import { usePlayerStore } from "../../stores/playerStore";
import {
  spawnCustomer,
  processCustomer,
  updateStoves,
  handleStoveClick,
  getSpawnInterval,
} from "../../game/systems/GameEngine";
import {
  updateWaiters,
  commandWaiterToCounter,
  commandWaiterToServe,
} from "../../game/systems/WaiterSystem";
import { getRecipeById } from "../../data/recipes";

const TW = 64; // Tile Width
const TH = 32; // Tile Height
const GRID_SIZE = 13;

export class GameScene extends Phaser.Scene {
  private originX: number = 0;
  private originY: number = 0;
  private tileGroup!: Phaser.GameObjects.Group;
  private tileMap: Map<string, Phaser.GameObjects.Graphics> = new Map();

  private objectGroup!: Phaser.GameObjects.Group;
  private characterGroup!: Phaser.GameObjects.Group;

  private spawnTimer: number = 0;

  // Visual state tracking for animations
  private lastWaiterPos: Map<string, { x: number; y: number }> = new Map();

  constructor() {
    super({ key: "GameScene" });
  }

  create() {
    console.log("GameScene starting");
    this.cameras.main.setBackgroundColor("#81D4FA");

    this.originX = this.scale.width / 2;
    this.originY = 150;

    // Groups
    this.tileGroup = this.add.group();
    this.objectGroup = this.add.group();
    this.characterGroup = this.add.group();

    // Initial Render
    this.renderEnvironment();

    this.events.on("resize", this.handleResize, this);

    // Test Seam
    (window as any).__TEST__ = {
      ready: true,
      scene: this,
      state: () => {
        const stores = useGameStore.getState();
        const player = usePlayerStore.getState();
        return {
          phase: stores.phase,
          customers: stores.customers,
          waiters: stores.waiters,
          money: player.currency.moedas,
          xp: player.totalXp,
        };
      },
    };
  }

  handleResize(gameSize: Phaser.Structs.Size) {
    this.originX = gameSize.width / 2;
    this.originY = 150;
    this.scene.restart();
  }

  update(_time: number, delta: number) {
    const stores = useGameStore.getState();
    const player = usePlayerStore.getState();

    // Game Logic
    if (
      (stores.phase === "playing" || stores.phase === "shop") &&
      !stores.isPaused
    ) {
      updateStoves(delta);
      updateWaiters(delta);

      stores.customers.forEach((c) => processCustomer(c.id, delta / 1000));

      this.spawnTimer += delta;
      if (this.spawnTimer >= getSpawnInterval(player.popularity)) {
        this.spawnTimer = 0;
        spawnCustomer();
      }
    }

    // Render Sync
    this.updateCharacters();
    this.updateObjects();

    // Sort Depth
    this.children.each((child: any) => {
      if (child.getData && child.getData("depthAuto")) {
        child.setDepth(child.y + (child.height || 0));
      }
    });
  }

  // --- Environment ---

  toIso(gx: number, gy: number) {
    return {
      x: this.originX + (gx - gy) * (TW / 2),
      y: this.originY + (gx + gy) * (TH / 2),
    };
  }

  renderEnvironment() {
    this.tileGroup.clear(true, true);
    this.tileMap.clear();

    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        const pos = this.toIso(x, y);
        const isDark = (x + y) % 2 === 1;
        const color = isDark ? 0xd7ccc8 : 0xefebe9;

        const poly = new Phaser.Geom.Polygon([
          0,
          0,
          TW / 2,
          TH / 2,
          0,
          TH,
          -TW / 2,
          TH / 2,
        ]);

        const tile = this.add.graphics({ x: pos.x, y: pos.y });
        tile.fillStyle(color, 1);
        tile.fillPoints(poly.points, true);
        tile.lineStyle(1, 0x000000, 0.05);
        tile.strokePoints(poly.points, true, true);

        // Interactive
        tile.setInteractive(poly, Phaser.Geom.Polygon.Contains);
        tile.setData("gx", x);
        tile.setData("gy", y);
        tile.on("pointerdown", (pointer: any) =>
          this.handleTileClick(pointer, tile),
        );

        tile.setDepth(-1000);
        this.tileGroup.add(tile);
        this.tileMap.set(`${x},${y}`, tile);
      }
    }
  }

  handleTileClick(
    _pointer: Phaser.Input.Pointer,
    gameObject: Phaser.GameObjects.Graphics,
  ) {
    const x = gameObject.getData("gx");
    const y = gameObject.getData("gy");
    const stores = useGameStore.getState();

    if (stores.phase === "shop" && stores.movableItem) {
      if (stores.moveItem(x, y)) {
        this.emitToast("Item movido!", "success");
        stores.setMovableItem(null);
      } else {
        this.emitToast("Local ocupado ou inválido", "danger");
      }
    } else if (stores.phase === "playing") {
      // Move waiter to position (Manual Control)
      if (stores.waiters.length > 0) {
        // For now, simple logic: Move first waiter to this tile?
        // Actually, WaiterSystem logic normally target objects.
        // Moving to empty tile is not yet implemented in WaiterSystem as a valid target,
        // but we could just set x/y target if we wanted.
        // Ignoring tile click for movement for now, focus on Object clicking.
      }
    }
  }

  // --- Objects ---

  private objMap = new Map<string, Phaser.GameObjects.Container>();

  updateObjects() {
    const stores = useGameStore.getState();
    this.syncObjectSprites(stores.stoves, "stove");
    this.syncObjectSprites(stores.tables, "table");
    this.syncObjectSprites(stores.counters, "counter");
  }

  syncObjectSprites(dataList: any[], type: "stove" | "table" | "counter") {
    const currentIds = new Set(dataList.map((d) => d.id));

    // Cleanup
    for (const [id, sprite] of this.objMap) {
      // Check availability
      if (!this.objectGroup.contains(sprite)) {
        this.objMap.delete(id);
        continue;
      }
      if (!currentIds.has(id) && sprite.getData("type") === type) {
        sprite.destroy();
        this.objMap.delete(id);
      }
    }

    dataList.forEach((data) => {
      let container = this.objMap.get(data.id);
      if (!container) {
        container = this.createObjectSprite(data, type);
        container.setData("type", type);
        container.setData("id", data.id);

        // Interactive
        const hitArea = new Phaser.Geom.Rectangle(-32, -60, 64, 80);
        container.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);
        container.on("pointerdown", () =>
          this.handleObjectClick(type, data.id),
        );

        this.objMap.set(data.id, container);
        this.objectGroup.add(container);
      }

      const pos = this.toIso(data.x, data.y);
      container.setPosition(pos.x, pos.y);
      container.setDepth(data.x + data.y);

      this.updateObjectVisuals(container, data, type);
    });
  }

  createObjectSprite(_data: any, type: string) {
    const container = this.add.container(0, 0);
    let graphics = this.add.graphics();

    if (type === "stove") {
      graphics.fillStyle(0x7f8c8d);
      graphics.fillRect(-20, -50, 40, 50); // Body
      graphics.fillStyle(0x000000);
      graphics.fillEllipse(0, -50, 30, 10); // Top
    } else if (type === "table") {
      graphics.fillStyle(0x8e44ad);
      graphics.fillRect(-25, -20, 50, 20);
      graphics.fillStyle(0x9b59b6);
      graphics.fillEllipse(0, -20, 50, 20); // Tabletop
    } else if (type === "counter") {
      graphics.fillStyle(0xe67e22);
      graphics.fillRect(-32, -32, 64, 40);
      graphics.fillStyle(0xd35400);
      graphics.fillEllipse(0, -32, 60, 20);
    }
    container.add(graphics);

    const label = this.add.text(0, -60, "", {
      fontSize: "10px",
      backgroundColor: "#000",
    });
    label.setOrigin(0.5);
    label.setName("statusLabel");
    container.add(label);

    return container;
  }

  updateObjectVisuals(
    container: Phaser.GameObjects.Container,
    data: any,
    type: string,
  ) {
    const label = container.getByName("statusLabel") as Phaser.GameObjects.Text;
    if (type === "stove") {
      if (data.isCooking) {
        label.setText(`⏲ ${Math.ceil(data.cookTimeRemaining / 1000)}s`);
        label.setVisible(true);
      } else if (data.isReady) {
        label.setText("✅ Pronta!");
        label.setVisible(true);
      } else {
        label.setVisible(false);
      }
    }
    if (type === "counter" && label) {
      if (data.recipeId) {
        const recipe = getRecipeById(data.recipeId);
        label.setText(`${recipe?.emoji || "🍕"} ${data.servingsLeft}`);
        label.setVisible(true);
      } else {
        label.setVisible(false);
      }
    }
    if (type === "table") {
      // Hide/Show visuals if needed
    }
  }

  handleObjectClick(type: string, id: string) {
    const stores = useGameStore.getState();

    if (stores.phase === "shop") {
      stores.setMovableItem({ type: type as any, id });
      this.emitToast("Item selecionado. Clique no chão para mover.", "info");
    } else if (stores.phase === "playing") {
      if (type === "stove") {
        const result = handleStoveClick(id);
        if (result === "collected") this.emitToast("Servido!", "success");
      } else if (type === "counter") {
        // Command waiter to pick up food
        if (stores.waiters.length > 0) {
          const waiter = stores.waiters[0];
          if (waiter) {
            commandWaiterToCounter(waiter.id, id);
          }
        }
      }
    }
  }

  // --- Characters ---

  private spriteMap = new Map<string, Phaser.GameObjects.Container>();

  updateCharacters() {
    this.syncSprites(
      this.characterGroup,
      useGameStore.getState().customers,
      "customer",
    );
    this.syncSprites(
      this.characterGroup,
      useGameStore.getState().waiters,
      "waiter",
    );
  }

  syncSprites(
    group: Phaser.GameObjects.Group,
    dataList: any[],
    type: "customer" | "waiter",
  ) {
    const currentIds = new Set(dataList.map((d) => d.id));

    // Cleanup
    for (const [id, sprite] of this.spriteMap) {
      if (!this.characterGroup.contains(sprite)) {
        this.spriteMap.delete(id);
        continue;
      }
      if (!currentIds.has(id) && sprite.getData("type") === type) {
        sprite.destroy();
        this.spriteMap.delete(id);
      }
    }

    dataList.forEach((data) => {
      let container = this.spriteMap.get(data.id);
      let characterSprite: Phaser.GameObjects.Sprite | null = null;

      if (!container) {
        container = this.createCharacterSprite(data, type);
        container.setData("type", type);
        container.setData("id", data.id);
        this.spriteMap.set(data.id, container);
        group.add(container);

        // Interactive for customers (to serve)
        if (type === "customer") {
          const hitArea = new Phaser.Geom.Rectangle(-16, -64, 32, 64);
          container.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);
          container.on("pointerdown", () => {
            if (useGameStore.getState().phase === "playing") {
              // Command waiter to serve this customer
              const waiters = useGameStore.getState().waiters;
              if (waiters.length > 0) {
                commandWaiterToServe(waiters[0].id, data.id);
              }
            }
          });
        }
      }

      characterSprite = container.getByName(
        "sprite",
      ) as Phaser.GameObjects.Sprite;

      // Position
      let gx = data.x ?? 0;
      let gy = data.y ?? 0;

      if (type === "customer") {
        if (
          data.status === "entering" ||
          (data.status as string).includes("leaving")
        ) {
          gx = 11;
          gy = 0; // Door
          // Simple visual translation for leaving
        } else if (data.status === "seated" && data.tableId) {
          const tables = useGameStore.getState().tables;
          const table = tables.find((t) => t.id === data.tableId);
          if (table) {
            gx = table.x;
            gy = table.y;
          }
        } else {
          gx = 6;
          gy = 6;
        }
      }

      const pos = this.toIso(gx, gy);

      // Interpolate for smooth movement (simple approach) or just set
      container.setPosition(pos.x, pos.y);
      container.setDepth(gx + gy + 2);

      // Animation & Visuals
      if (characterSprite) {
        if (type === "waiter") {
          // Calculate velocity or state to determine animation
          const last = this.lastWaiterPos.get(data.id);
          const isMoving =
            last &&
            (Math.abs(last.x - data.x) > 0.01 ||
              Math.abs(last.y - data.y) > 0.01);

          if (isMoving) characterSprite.play("waiter-walk", true);
          else characterSprite.play("waiter-idle", true);

          this.lastWaiterPos.set(data.id, { x: data.x, y: data.y });

          // Carrying Bubble
          const bubble = container.getByName(
            "bubble",
          ) as Phaser.GameObjects.Container;
          const bubbleText = container.getByName(
            "bubbleText",
          ) as Phaser.GameObjects.Text;

          if (data.carrying) {
            const recipe = getRecipeById(data.carrying);
            if (recipe && bubble && bubbleText) {
              bubble.setVisible(true);
              bubbleText.setText(recipe.emoji);
            }
          } else {
            if (bubble) bubble.setVisible(false);
          }
        } else if (type === "customer") {
          if (data.status === "seated")
            characterSprite.play("customer-sit", true);
          else if (data.status === "eating")
            characterSprite.play("customer-eat", true);
          else characterSprite.play("customer-walk", true); // entering/leaving

          // Order Bubble
          const bubble = container.getByName(
            "bubble",
          ) as Phaser.GameObjects.Container;
          const bubbleText = container.getByName(
            "bubbleText",
          ) as Phaser.GameObjects.Text;
          const patienceBar = container.getByName(
            "patienceBar",
          ) as Phaser.GameObjects.Graphics;

          if (data.status === "seated") {
            bubble.setVisible(true);
            if (data.wantsRecipeId) {
              const recipe = getRecipeById(data.wantsRecipeId);
              bubbleText.setText(recipe?.emoji || "?");

              // Patience
              if (patienceBar) {
                patienceBar.visible = true;
                patienceBar.clear();
                patienceBar.fillStyle(0xff0000);
                patienceBar.fillRect(-15, -85, 30, 4);
                patienceBar.fillStyle(0x00ff00);
                const pct = Math.max(0, data.patience / data.maxPatience);
                patienceBar.fillRect(-15, -85, 30 * pct, 4);
              }
            } else {
              bubble.setVisible(false);
              if (patienceBar) patienceBar.visible = false;
            }
          } else {
            // Not seated (entering/leaving/eating)
            bubble.setVisible(false);
            if (patienceBar) patienceBar.visible = false;
          }
        }
      }
    });
  }

  createCharacterSprite(_data: any, type: string) {
    const container = this.add.container(0, 0);

    const shadow = this.add.ellipse(0, 0, 30, 10, 0x000000, 0.2);
    container.add(shadow);

    let sprite: Phaser.GameObjects.Sprite;

    if (type === "customer") {
      sprite = this.add.sprite(0, -32, "customer");
      sprite.setName("sprite");
      // Initial anim
      sprite.play("customer-idle");
      container.add(sprite);

      // Order Bubble
      const bubble = this.add.container(0, -70);
      bubble.setName("bubble");
      const bubbleBg = this.add.graphics();
      bubbleBg.fillStyle(0xffffff, 0.9);
      bubbleBg.fillCircle(0, 0, 15);
      bubble.add(bubbleBg);
      const bubbleText = this.add.text(0, 0, "💭", {
        fontSize: "16px",
        color: "#000",
      });
      bubbleText.setOrigin(0.5);
      bubbleText.setName("bubbleText");
      bubble.add(bubbleText);
      bubble.setVisible(false);
      container.add(bubble);

      // Patience Bar
      const patienceBar = this.add.graphics();
      patienceBar.setName("patienceBar");
      container.add(patienceBar);
    } else {
      sprite = this.add.sprite(0, -32, "waiter");
      sprite.setName("sprite");
      sprite.play("waiter-idle");
      container.add(sprite);

      // Carrying Bubble (Copied from Customer but positioned differently?)
      // Use same relative pos for simplicity
      const bubble = this.add.container(0, -70);
      bubble.setName("bubble");
      const bubbleBg = this.add.graphics();
      bubbleBg.fillStyle(0xffffff, 0.8);
      bubbleBg.fillCircle(0, 0, 12);
      bubble.add(bubbleBg);
      const bubbleText = this.add.text(0, 0, "", { fontSize: "16px" });
      bubbleText.setOrigin(0.5);
      bubbleText.setName("bubbleText");
      bubble.add(bubbleText);
      bubble.setVisible(false);
      container.add(bubble);
    }

    return container;
  }

  emitToast(text: string, type: "success" | "danger" | "info") {
    window.dispatchEvent(
      new CustomEvent("game-toast", { detail: { text, type } }),
    );
  }
}
