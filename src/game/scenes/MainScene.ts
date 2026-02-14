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
import { updateWaiters } from "../../game/systems/WaiterSystem";

const TW = 64; // Tile Width
const TH = 32; // Tile Height
const GRID_SIZE = 13;

export class MainScene extends Phaser.Scene {
  private originX: number = 0;
  private originY: number = 0;
  private tileGroup!: Phaser.GameObjects.Group;
  private tileMap: Map<string, Phaser.GameObjects.Graphics> = new Map();

  private objectGroup!: Phaser.GameObjects.Group;
  private characterGroup!: Phaser.GameObjects.Group;

  private spawnTimer: number = 0;
  // Game state references

  constructor() {
    super({ key: "MainScene" });
  }

  create() {
    this.cameras.main.setBackgroundColor("#81D4FA"); // Sky blue background

    this.originX = this.scale.width / 2;
    this.originY = 150;

    // Groups for layering
    this.tileGroup = this.add.group();
    this.objectGroup = this.add.group();
    this.characterGroup = this.add.group();

    // Initial Render
    this.renderEnvironment();

    // Subscribe to store changes to re-render or update entities
    // In a real game loop you might just check state in update()
    // but for static objects like furniture, subscription is better.

    // For dynamic objects (characters), we'll update in update() loop

    this.events.on("resize", this.handleResize, this);

    // Test Seam (playwright-testing skill)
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
    // Re-render static elements if needed, or just update their positions
    this.scene.restart(); // Simplest way for now
  }

  update(_time: number, delta: number) {
    const stores = useGameStore.getState();
    const player = usePlayerStore.getState();

    // Game Logic Loop (ported from GameScreen)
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

    // Render / Sync Loop
    this.updateCharacters();
    this.updateObjects();

    // Sort Depth
    this.children.each((child: any) => {
      // Simple depth sorting based on Y + small offset
      // For static objects like tiles, depth is set on creation.
      // For dynamic objects:
      if (child.getData && child.getData("depthAuto")) {
        child.setDepth(child.y + (child.height || 0));
      }
    });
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
    }
  }

  emitToast(text: string, type: "success" | "danger" | "info") {
    window.dispatchEvent(
      new CustomEvent("game-toast", { detail: { text, type } }),
    );
  }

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

        tile.setDepth(-1000); // Floor is always bottom
        this.tileGroup.add(tile);
        this.tileMap.set(`${x},${y}`, tile);
      }
    }
  }

  updateCharacters() {
    // No delta needed for render sync, current state is enough
    const customers = useGameStore.getState().customers;
    const waiters = useGameStore.getState().waiters;

    this.syncSprites(this.characterGroup, customers, "customer");
    this.syncSprites(this.characterGroup, waiters, "waiter");
  }

  updateObjects() {
    const stores = useGameStore.getState();
    // Render Stoves, Tables, Counters
    this.syncObjectSprites(stores.stoves, "stove");
    this.syncObjectSprites(stores.tables, "table");
    this.syncObjectSprites(stores.counters, "counter");
  }

  private objMap = new Map<string, Phaser.GameObjects.Container>();

  syncObjectSprites(dataList: any[], type: "stove" | "table" | "counter") {
    const currentIds = new Set(dataList.map((d) => d.id));
    // Remove
    for (const [id, sprite] of this.objMap) {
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
        container.setData("id", data.id); // Store ID
        // Interactive
        const hitArea = new Phaser.Geom.Rectangle(-32, -60, 64, 80);
        container.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);
        container.on("pointerdown", () =>
          this.handleObjectClick(type, data.id),
        );

        this.objMap.set(data.id, container);
        this.objectGroup.add(container);
      }
      // Update Position
      const pos = this.toIso(data.x, data.y);
      container.setPosition(pos.x, pos.y);

      // Depth based on ISO Y (row) + offset
      // gx+gy is a good proxy for depth in isometric
      container.setDepth(data.x + data.y); // Simple depth

      // Update Visual State (cooking, food, etc)
      this.updateObjectVisuals(container, data, type);
    });
  }

  handleObjectClick(type: string, id: string) {
    const stores = useGameStore.getState();

    if (stores.phase === "shop") {
      stores.setMovableItem({ type: type as any, id });
      this.emitToast("Item selecionado. Clique no chão para mover.", "info");
    } else {
      if (type === "stove") {
        const result = handleStoveClick(id);
        if (result === "collected") {
          this.emitToast("Servido!", "success");
        } else if (result === "error") {
          // error feedback?
        }
      }
    }
  }

  updateObjectVisuals(
    container: Phaser.GameObjects.Container,
    data: any,
    type: string,
  ) {
    // Very basic visual updates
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
        label.setText(`🍕 ${data.servingsLeft}`);
        label.setVisible(true);
      } else {
        label.setVisible(false);
      }
    }
  }

  createObjectSprite(_data: any, type: string) {
    const container = this.add.container(0, 0);

    // Placeholder Graphics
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

    // Status Label
    const label = this.add.text(0, -60, "", {
      fontSize: "10px",
      backgroundColor: "#000",
    });
    label.setOrigin(0.5);
    label.setName("statusLabel");
    container.add(label);

    return container;
  }

  // A helper to sync sprite instances with data
  private spriteMap = new Map<string, Phaser.GameObjects.Container>();

  syncSprites(
    group: Phaser.GameObjects.Group,
    dataList: any[],
    type: "customer" | "waiter",
  ) {
    const currentIds = new Set(dataList.map((d) => d.id));

    // Remove missing
    for (const [id, sprite] of this.spriteMap) {
      // Check if this sprite belongs to the current type list being processed?
      // (Simplified: assuming IDs are unique across types or this function handles one type)
      if (!currentIds.has(id) && sprite.getData("type") === type) {
        sprite.destroy();
        this.spriteMap.delete(id);
      }
    }

    // Add/Update
    dataList.forEach((data) => {
      let sprite = this.spriteMap.get(data.id);
      if (!sprite) {
        sprite = this.createCharacterSprite(data, type);
        sprite.setData("type", type);
        this.spriteMap.set(data.id, sprite);
        group.add(sprite);
      }

      // Update position
      // Need to calculate iso pos from data.status or data.x/y
      // Waiters have x,y directly. Customers might not if they are "entering".

      let gx = data.x ?? 0;
      let gy = data.y ?? 0;

      if (type === "customer") {
        if (
          data.status === "entering" ||
          (data.status as string).includes("leaving")
        ) {
          gx = 11;
          gy = 0;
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
      sprite.setPosition(pos.x, pos.y);
      // Complex depth sorting
      sprite.setDepth(gx + gy + 2); // Characters above tiles
    });
  }

  createCharacterSprite(data: any, type: string) {
    const container = this.add.container(0, 0);

    const shadow = this.add.ellipse(0, 0, 30, 10, 0x000000, 0.2);
    container.add(shadow);

    if (type === "customer") {
      const txt = this.add.text(0, -40, data.emoji || "👤", {
        fontSize: "32px",
      });
      txt.setOrigin(0.5);
      container.add(txt);
    } else {
      const txt = this.add.text(0, -40, "🤵", { fontSize: "32px" });
      txt.setOrigin(0.5);
      container.add(txt);
    }

    return container;
  }
}
