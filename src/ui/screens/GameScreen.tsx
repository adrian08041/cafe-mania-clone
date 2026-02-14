import { useEffect, useState } from "react";
import { useGameStore } from "../../stores/gameStore";
import { usePlayerStore } from "../../stores/playerStore";
import { getRecipesForLevel } from "../../data/recipes";
import { selectRecipe } from "../../game/systems/GameEngine";
import type { Recipe } from "../../types/game";

import PhaserGame from "../../game/PhaserGame";
import { BootScene } from "../../game/scenes/BootScene";
import { GameScene } from "../../game/scenes/GameScene";
import { UIScene } from "../../game/scenes/UIScene";

// Modals & Overlays
import { RecipeModal } from "../modals/RecipeModal";
import { LevelUpModal } from "../modals/LevelUpModal";
import { ShopOverlay } from "../components/ShopOverlay";

// Define stable configs outside component to avoid re-initialization
const GAME_SCENES = [BootScene, GameScene, UIScene];
const GAME_CONFIG = { backgroundColor: "#81D4FA" };

/* =============================================
   MAIN SCREEN
============================================= */
export function GameScreen() {
  // Selector-based subscription to avoid unnecessary re-renders
  const phase = useGameStore((s) => s.phase);
  const selectedStoveId = useGameStore((s) => s.selectedStoveId);
  const pendingLevelUp = useGameStore((s) => s.pendingLevelUp);
  const pendingUnlocks = useGameStore((s) => s.pendingUnlocks);

  // Need actions without subscription
  const stores = useGameStore.getState();

  const player = usePlayerStore();

  // Create MainScene instance once?
  // PhaserGame component handles scene creation if passed class or instance.
  // Passing class is safer for restarts.

  useEffect(() => {
    if (phase === "playing") {
      useGameStore.getState().initStoves(player.getStoveCount());
      useGameStore.getState().initCounters(player.getCounterCount());
      useGameStore.getState().initTables(player.getTableCount());
      useGameStore.getState().initWaiters(2);
    }
  }, [phase]);

  const [toasts, setToasts] = useState<
    { id: number; text: string; type: string }[]
  >([]);

  // Listen for game toasts from Phaser
  useEffect(() => {
    const handleGameToast = (e: any) => {
      const { text, type } = e.detail;
      setToasts((p) => [...p.slice(-4), { id: Date.now(), text, type }]);
      setTimeout(() => setToasts((p) => p.slice(1)), 2000);
    };
    window.addEventListener("game-toast", handleGameToast);
    return () => window.removeEventListener("game-toast", handleGameToast);
  }, []);

  const handleRecipe = (r: Recipe) => {
    if (selectedStoveId && selectRecipe(selectedStoveId, r.id)) {
      // Toast handles locally here too if we want, or just let store update reflect
      // toast(`Cozinhando ${r.name}`, "info"); // We can just emit event or local add
      setToasts((p) => [
        ...p.slice(-4),
        { id: Date.now(), text: `Cozinhando ${r.name}`, type: "info" },
      ]);
      setTimeout(() => setToasts((p) => p.slice(1)), 2000);

      stores.setSelectedStove(null);
    }
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        background: "#212121",
        overflow: "hidden",
        position: "relative",
        fontFamily: "'Fredoka', sans-serif",
      }}
    >
      {/* PHASER LAYER */}
      {/* PHASER LAYER */}
      <PhaserGame scene={GAME_SCENES} config={GAME_CONFIG} />

      {/* HUD & Modals */}
      {/* Top Bar - Identical to Image */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "10px",
          display: "flex",
          justifyContent: "space-between",
          zIndex: 100,
          pointerEvents: "none",
        }}
      >
        {/* Left: Currency */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {/* Coins */}
          <div
            style={{
              background: "#F1C40F",
              border: "3px solid #F39C12",
              borderRadius: 20,
              padding: "4px 12px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "#5D4037",
              fontWeight: 800,
              boxShadow: "0 2px 0 rgba(0,0,0,0.2)",
              minWidth: 120,
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>🪙</span>
            <span>{player.currency.moedas}</span>
          </div>
          {/* Cash */}
          <div
            style={{
              background: "#2ECC71",
              border: "3px solid #27AE60",
              borderRadius: 20,
              padding: "4px 12px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "#FFF",
              fontWeight: 800,
              boxShadow: "0 2px 0 rgba(0,0,0,0.2)",
              minWidth: 120,
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>💵</span>
            <span>{player.currency.granas}</span>
          </div>

          <div
            style={{
              marginTop: 4,
              background: "rgba(255,255,255,0.9)",
              padding: "4px 8px",
              borderRadius: 4,
              border: "2px solid #5D4037",
              color: "#5D4037",
              fontWeight: 700,
              fontSize: "0.8rem",
              textAlign: "center",
              width: "fit-content",
            }}
          >
            caféOuro & caféGrana
          </div>
        </div>

        {/* Center: Level Progress */}
        <div
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            paddingTop: 5,
          }}
        >
          <div style={{ position: "relative", width: 350, height: 40 }}>
            {/* Star Level Badge */}
            <div
              style={{
                position: "absolute",
                left: -25,
                top: -10,
                width: 60,
                height: 60,
                zIndex: 10,
                filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.3))",
              }}
            >
              <svg viewBox="0 0 100 100" width="100%" height="100%">
                <path
                  d="M50 5 L63 35 L95 35 L70 55 L80 85 L50 65 L20 85 L30 55 L5 35 L37 35 Z"
                  fill="#FFC107"
                  stroke="#F39C12"
                  strokeWidth="4"
                />
                <text
                  x="50"
                  y="58"
                  textAnchor="middle"
                  fontSize="32"
                  fontWeight="900"
                  fill="#5D4037"
                >
                  {player.getLevel()}
                </text>
              </svg>
            </div>

            {/* Progress Bar Container */}
            <div
              style={{
                marginLeft: 10,
                height: 32,
                background: "#3E2723",
                borderRadius: 16,
                border: "3px solid #5D4037",
                position: "relative",
                overflow: "hidden",
                boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5)",
              }}
            >
              {/* Fill */}
              <div
                style={{
                  width: `${player.getLevelProgress().progress * 100}%`,
                  height: "100%",
                  background:
                    "linear-gradient(180deg, #F1C40F 0%, #F39C12 100%)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4)",
                }}
              />

              {/* Text Overlay */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFF",
                  fontWeight: "bold",
                  fontSize: "0.9rem",
                  textShadow: "1px 1px 0 #000",
                }}
              >
                {Math.floor(player.getLevelProgress().current)} /{" "}
                {player.getLevelProgress().required}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Controls */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            pointerEvents: "auto",
            alignItems: "flex-end",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {[
              { label: "+", action: () => {} },
              { label: "-", action: () => {} },
              { label: "⛶", action: () => {} },
              { label: "👁", action: () => {} },
            ].map((btn, i) => (
              <button
                key={i}
                style={{
                  width: 36,
                  height: 36,
                  background: "#E67E22",
                  border: "2px solid #D35400",
                  borderRadius: 8,
                  color: "white",
                  fontSize: "1.2rem",
                  fontWeight: "bold",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 2px 0 #A04000",
                }}
                onClick={btn.action}
              >
                {btn.label}
              </button>
            ))}
            <button
              style={{
                width: 36,
                height: 36,
                background: "#E74C3C",
                border: "2px solid #C0392B",
                borderRadius: 8,
                color: "white",
                marginTop: 4,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 0 #922B21",
              }}
            >
              ♫
            </button>
          </div>
        </div>
      </div>

      {phase !== "shop" && (
        <div
          style={{
            position: "absolute",
            bottom: 20,
            right: 20,
            pointerEvents: "auto",
          }}
        >
          <button
            onClick={() => stores.setPhase("shop")}
            style={{
              width: 70,
              height: 70,
              background: "linear-gradient(135deg, #2ECC71, #27AE60)",
              border: "4px solid #FFF",
              borderRadius: "50%",
              boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
            }}
          >
            🛒
          </button>
        </div>
      )}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          width: "100%",
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
          pointerEvents: "none",
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              background: t.type === "danger" ? "red" : "green",
              color: "white",
              padding: 5,
              borderRadius: 5,
              marginBottom: 5,
              fontSize: 12,
            }}
          >
            {t.text}
          </div>
        ))}
      </div>

      {selectedStoveId && (
        <RecipeModal
          recipes={getRecipesForLevel(player.getLevel())} // Fixed: pass recipes directly
          moedas={player.currency.moedas}
          onSelect={handleRecipe}
          onClose={() => stores.setSelectedStove(null)}
        />
      )}
      {pendingLevelUp && (
        <LevelUpModal
          level={pendingLevelUp}
          unlocks={pendingUnlocks}
          onClose={() => stores.setPendingLevelUp(null, [])}
        />
      )}

      {/* Shop Overlay - Adicionado se o usuário precisar */}
      {phase === "shop" && (
        <ShopOverlay onClose={() => stores.setPhase("playing")} />
      )}
    </div>
  );
}
