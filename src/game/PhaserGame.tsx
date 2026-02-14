import { useEffect, useRef } from "react";
import Phaser from "phaser";

export default function PhaserGame({
  config,
  scene,
}: {
  config: Phaser.Types.Core.GameConfig;
  scene: any;
}) {
  const gameRef = useRef<HTMLDivElement>(null);
  const gameInstance = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!gameRef.current) return;

    if (gameInstance.current) {
      // gameInstance.current.destroy(true);
      return;
    }

    const _config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: gameRef.current,
      width: window.innerWidth,
      height: window.innerHeight,
      transparent: true, // Allow background to show through if desired
      scene: scene,
      physics: {
        default: "arcade",
        arcade: {
          gravity: { y: 0, x: 0 },
          debug: false,
        },
      },
      ...config,
    };

    gameInstance.current = new Phaser.Game(_config);

    const handleResize = () => {
      if (gameInstance.current) {
        gameInstance.current.scale.resize(
          window.innerWidth,
          window.innerHeight,
        );
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (gameInstance.current) {
        gameInstance.current.destroy(true);
        gameInstance.current = null;
      }
    };
  }, [config, scene]);

  return (
    <div
      ref={gameRef}
      style={{ width: "100%", height: "100%", position: "absolute", inset: 0 }}
    />
  );
}
