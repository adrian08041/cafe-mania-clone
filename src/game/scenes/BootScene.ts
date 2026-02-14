import Phaser from "phaser";
import waiterImg from "../../personagens/garçon.png";
import customerImg from "../../personagens/cliente.png";
import foodImg from "../../personagens/comidas.png";

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  preload() {
    // Load spritesheets
    // Assuming a standard grid. User needs to adjust frameWidth/frameHeight if needed.
    // Waiter:
    this.load.spritesheet("waiter", "/assets/characters/garçon.png", {
      frameWidth: 32,
      frameHeight: 64, // Guessing dimensions based on common cafe mania sprites
    });

    // Customer:
    this.load.spritesheet("customer", "/assets/characters/cliente.png", {
      frameWidth: 32,
      frameHeight: 64,
    });

    // Food icons:
    this.load.spritesheet("food", "/assets/characters/comidas.png", {
      frameWidth: 32,
      frameHeight: 32,
    });
  }

  create() {
    console.log("BootScene created");
    this.createAnimations();

    // Start the GameScene
    this.scene.start("GameScene");
    // Launch UI Scene in parallel
    this.scene.launch("UIScene");
  }

  createAnimations() {
    // Waiter Animations
    this.anims.create({
      key: "waiter-idle",
      frames: this.anims.generateFrameNumbers("waiter", { start: 0, end: 0 }),
      frameRate: 10,
      repeat: -1,
    });

    this.anims.create({
      key: "waiter-walk",
      frames: this.anims.generateFrameNumbers("waiter", { start: 1, end: 6 }), // Guessing frames
      frameRate: 10,
      repeat: -1,
    });

    // Customer Animations
    this.anims.create({
      key: "customer-idle",
      frames: this.anims.generateFrameNumbers("customer", { start: 0, end: 0 }),
      frameRate: 1,
      repeat: -1,
    });

    this.anims.create({
      key: "customer-walk",
      frames: this.anims.generateFrameNumbers("customer", { start: 1, end: 6 }), // Guessing frames
      frameRate: 8,
      repeat: -1,
    });

    this.anims.create({
      key: "customer-sit",
      frames: this.anims.generateFrameNumbers("customer", { start: 7, end: 7 }), // Guessing frames
      frameRate: 1,
      repeat: -1,
    });

    this.anims.create({
      key: "customer-eat",
      frames: this.anims.generateFrameNumbers("customer", {
        start: 8,
        end: 12,
      }), // Guessing frames
      frameRate: 5,
      repeat: -1,
    });
  }
}
