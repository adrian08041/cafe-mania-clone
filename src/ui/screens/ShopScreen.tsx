import { useState } from "react";
import { usePlayerStore } from "../../stores/playerStore";
import { useGameStore } from "../../stores/gameStore";
import { EQUIPMENT } from "../../data/equipment";
import type { EquipmentDef } from "../../types/game";

// Sprites
import { StoveSVG } from "../components/sprites/StoveSprite";
import {
  CounterSVG,
  TableSVG,
  ChairSVG,
} from "../components/sprites/FurnitureSprite";
import { CharacterSprite } from "../components/sprites/CharacterSprite";

export function ShopScreen() {
  const currency = usePlayerStore((s) => s.currency);
  const ownedEquipment = usePlayerStore((s) => s.ownedEquipment);
  const buyEquipment = usePlayerStore((s) => s.buyEquipment);
  const getLevel = usePlayerStore((s) => s.getLevel);
  const setPhase = useGameStore((s) => s.setPhase);
  const [bought, setBought] = useState<string | null>(null);

  const level = getLevel();

  // Group items by type
  const groups: Record<string, EquipmentDef[]> = {};
  for (const e of EQUIPMENT) {
    if (!groups[e.type]) groups[e.type] = [];
    groups[e.type]!.push(e);
  }

  const labels: Record<string, { label: string; color: string }> = {
    stove: { label: "🔥 Fogões", color: "#E74C3C" },
    counter: { label: "🍽️ Balcões", color: "#9B59B6" },
    table: { label: "🪑 Mesas", color: "#2ECC71" },
    waiter: { label: "🧑‍🍳 Garçons", color: "#3498DB" },
    decoration: { label: "🎨 Decoração", color: "#E91E63" },
  };

  const buy = (e: EquipmentDef) => {
    if (buyEquipment(e.id)) {
      setBought(e.id);
      setTimeout(() => setBought(null), 1500);
    }
  };

  // Helper to render the item sprite based on type
  const renderItemSprite = (type: string, id: string) => {
    switch (type) {
      case "stove":
        return (
          <div style={{ transform: "scale(0.8)" }}>
            <StoveSVG cooking={false} ready={false} />
          </div>
        );
      case "counter":
        return (
          <div style={{ transform: "scale(0.8)" }}>
            <CounterSVG hasFood={false} />
          </div>
        );
      case "table":
        return (
          <div
            style={{
              transform: "scale(0.7)",
              position: "relative",
              width: 80,
              height: 60,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ position: "absolute", top: -10, zIndex: 1 }}>
              <ChairSVG />
            </div>
            <div style={{ position: "absolute", top: 10, zIndex: 2 }}>
              <TableSVG occupied={false} />
            </div>
          </div>
        );
      case "waiter":
        return (
          <div style={{ transform: "scale(0.9)" }}>
            <CharacterSprite id={id} expression="happy" />
          </div>
        );
      default:
        return <div style={{ fontSize: "2.5rem" }}>🎁</div>; // Decoration fallback
    }
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(180deg, #FFE4B5, #F5D396)",
        fontFamily: "'Fredoka', sans-serif",
        color: "#3E2723",
      }}
    >
      {/* Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px",
          zIndex: 10,
          background: "linear-gradient(180deg, #8B4513, #A0522D)",
          color: "#FFE4B5",
          borderBottom: "3px solid #D2691E",
          boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={() => setPhase("playing")}
            style={{
              background: "linear-gradient(135deg, #E74C3C, #C0392B)",
              border: "2px solid #922B21",
              borderRadius: 10,
              padding: "6px 14px",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ← Sair
          </button>
          <h1 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700 }}>
            🛒 Loja
          </h1>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div
            style={{
              background: "rgba(0,0,0,0.2)",
              padding: "5px 12px",
              borderRadius: 16,
              fontWeight: 700,
              color: "#FFD700",
              fontSize: "0.9rem",
              border: "1px solid rgba(255,215,0,0.3)",
            }}
          >
            🪙 {currency.moedas}
          </div>
          <div
            style={{
              background: "rgba(0,0,0,0.2)",
              padding: "5px 12px",
              borderRadius: 16,
              fontWeight: 700,
              color: "#C084FC",
              fontSize: "0.9rem",
              border: "1px solid rgba(192,132,252,0.3)",
            }}
          >
            💎 {currency.granas}
          </div>
        </div>
      </header>

      {/* Content */}
      <div style={{ flex: 1, overflow: "auto", padding: "16px" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          {Object.entries(groups).map(([type, items]) => {
            const info = labels[type] ?? { label: type, color: "#888" };
            return (
              <section key={type} style={{ marginBottom: 24 }}>
                <h2
                  style={{
                    fontSize: "1rem",
                    marginBottom: 12,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    color: "#5D4037",
                  }}
                >
                  <span
                    style={{
                      width: 4,
                      height: 20,
                      borderRadius: 2,
                      background: info.color,
                      display: "inline-block",
                    }}
                  />
                  {info.label}
                </h2>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(150px, 1fr))",
                    gap: 12,
                  }}
                >
                  {items.map((eq) => {
                    const isOwned = ownedEquipment.includes(eq.id);
                    const locked = eq.unlocksAtLevel > level;
                    const canBuy =
                      currency.moedas >= eq.price && !locked && !isOwned;
                    const justBought = bought === eq.id;

                    return (
                      <div
                        key={eq.id}
                        style={{
                          position: "relative",
                          padding: 10,
                          borderRadius: 14,
                          background: isOwned
                            ? "rgba(46,204,113,0.1)"
                            : "rgba(255,255,255,0.7)",
                          border: isOwned
                            ? "2px solid #2ECC71"
                            : locked
                              ? "2px dashed #AAA"
                              : "2px solid #fff",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 8,
                          opacity: locked ? 0.6 : 1,
                          transform: justBought ? "scale(1.05)" : "none",
                          transition: "all 0.2s",
                          boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
                        }}
                      >
                        {/* Sprite Container */}
                        <div
                          style={{
                            height: 80,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            filter: locked ? "grayscale(1)" : "none",
                          }}
                        >
                          {renderItemSprite(type, eq.id)}
                        </div>

                        <div style={{ textAlign: "center", width: "100%" }}>
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: "0.75rem",
                              color: "#3E2723",
                            }}
                          >
                            {eq.name}
                          </div>
                          <div
                            style={{
                              fontSize: "0.55rem",
                              opacity: 0.6,
                              lineHeight: 1.2,
                              height: 22,
                              overflow: "hidden",
                            }}
                          >
                            {eq.description}
                          </div>
                        </div>

                        {isOwned ? (
                          <div
                            style={{
                              width: "100%",
                              padding: 6,
                              textAlign: "center",
                              background: "#2ECC71",
                              color: "#fff",
                              borderRadius: 8,
                              fontSize: "0.7rem",
                              fontWeight: 700,
                            }}
                          >
                            Adquirido
                          </div>
                        ) : locked ? (
                          <div
                            style={{
                              width: "100%",
                              padding: 6,
                              textAlign: "center",
                              background: "#E0E0E0",
                              color: "#757575",
                              borderRadius: 8,
                              fontSize: "0.7rem",
                              fontWeight: 700,
                            }}
                          >
                            Nível {eq.unlocksAtLevel}
                          </div>
                        ) : (
                          <button
                            onClick={() => buy(eq)}
                            disabled={!canBuy}
                            style={{
                              width: "100%",
                              padding: "8px",
                              background: canBuy
                                ? "linear-gradient(135deg, #FFD700, #F39C12)"
                                : "#E0E0E0",
                              border: "none",
                              borderRadius: 8,
                              color: canBuy ? "#3E2723" : "#9E9E9E",
                              fontWeight: 700,
                              fontSize: "0.8rem",
                              cursor: canBuy ? "pointer" : "not-allowed",
                              boxShadow: canBuy ? "0 3px 0 #D68910" : "none",
                              transform: "translateY(0)",
                            }}
                            onMouseDown={(e) =>
                              (e.currentTarget.style.transform =
                                "translateY(2px)")
                            }
                            onMouseUp={(e) =>
                              (e.currentTarget.style.transform =
                                "translateY(0)")
                            }
                          >
                            {eq.price} 🪙
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
