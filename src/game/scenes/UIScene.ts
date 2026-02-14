import Phaser from "phaser";
import { useGameStore } from "../../stores/gameStore";

export class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: "UIScene" });
  }

  create() {
    // This scene runs in parallel with GameScene
    // Use it for Phaser-based UI like floating damage numbers, score popups, etc.
    // React UI is on top of this.
  }

  update() {
    // Update logic for UI
  }
}
