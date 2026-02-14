import { useState, useMemo } from "react";
import { usePlayerStore } from "../../stores/playerStore";
import { useGameStore } from "../../stores/gameStore";
import { EQUIPMENT } from "../../data/equipment";
import type { EquipmentDef } from "../../types/game";

// Sprites
import { StoveSVG } from "./sprites/StoveSprite";
import { CounterSVG, TableSVG, ChairSVG } from "./sprites/FurnitureSprite";
import { CharacterSprite } from "./sprites/CharacterSprite";

export function ShopOverlay({ onClose }: { onClose: () => void }) {
  const currency = usePlayerStore((s) => s.currency);
  const ownedEquipment = usePlayerStore((s) => s.ownedEquipment);
  const buyEquipment = usePlayerStore((s) => s.buyEquipment);
  const getLevel = usePlayerStore((s) => s.getLevel);
  const [activeTab, setActiveTab] = useState("table");

  const level = getLevel();

  // Group items by type
  const groups = useMemo(() => {
    const g: Record<string, EquipmentDef[]> = {};
    for (const e of EQUIPMENT) {
      if (!g[e.type]) g[e.type] = [];
      g[e.type]!.push(e);
    }
    return g;
  }, []);

  // Tabs - Order matters for visual consistency with the image
  // Image suggests: Expansion, Floor, Table, Chair, Door, Window, Tile, Wall, Stove, Counter, Decor
  const tabsOrder = [
    "expansion",
    "floor",
    "table",
    "chair",
    "door",
    "window",
    "tile",
    "wall",
    "stove",
    "counter",
    "decoration",
    "waiter",
  ];

  const labels: Record<string, { label: string; icon: string }> = {
    expansion: { label: "Expansão", icon: "🏠" },
    floor: { label: "Piso", icon: "🟩" },
    table: { label: "Mesas", icon: "🪑" }, // Using Chair icon for table tab in image, but I'll use text or similar
    chair: { label: "Cadeiras", icon: "🪑" },
    door: { label: "Portas", icon: "🚪" },
    window: { label: "Janelas", icon: "🪟" },
    tile: { label: "Azulejo", icon: "🔳" },
    wall: { label: "Parede", icon: "🧱" },
    stove: { label: "Fogões", icon: "🍳" },
    counter: { label: "Balcões", icon: "🍽️" },
    decoration: { label: "Decoração", icon: "🖼️" },
    waiter: { label: "Garçons", icon: "🤵" },
  };

  const buy = (e: EquipmentDef) => {
    if (buyEquipment(e.id)) {
      // Animation or sound effect here
    }
  };

  const renderItemSprite = (type: string, id: string) => {
    switch (type) {
      case "stove":
        return (
          <div style={{ transform: "scale(0.6)" }}>
            <StoveSVG cooking={false} ready={false} />
          </div>
        );
      case "counter":
        return (
          <div style={{ transform: "scale(0.6)" }}>
            <CounterSVG hasFood={false} />
          </div>
        );
      case "table":
        return (
          <div
            style={{
              transform: "scale(0.5)",
              position: "relative",
              width: 64,
              height: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TableSVG occupied={false} />
          </div>
        );
      case "chair":
        return (
          <div style={{ transform: "scale(0.8)" }}>
            <ChairSVG />
          </div>
        );
      case "waiter":
        return (
          <div style={{ transform: "scale(0.7)" }}>
            <CharacterSprite id={id} expression="happy" />
          </div>
        );
      default:
        return <div style={{ fontSize: "2rem" }}>🎁</div>;
    }
  };

  const currentItems = groups[activeTab] || [];

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        display: "flex",
        flexDirection: "column",
        pointerEvents: "auto",
        zIndex: 200,
        fontFamily: "'Fredoka', sans-serif",
      }}
    >
      {/* Tabs Row */}
      <div
        style={{
          display: "flex",
          padding: "0 20px",
          gap: 5,
          marginBottom: -2, // Overlap border
        }}
      >
        {tabsOrder.map((tab) => {
          if (
            !groups[tab] &&
            tab !== "expansion" &&
            tab !== "floor" &&
            tab !== "wall"
          )
            return null; // Skip empty unless special
          const isActive = activeTab === tab;
          const info = labels[tab] || { label: tab, icon: "?" };
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                background: isActive
                  ? "linear-gradient(to bottom, #81D4FA, #FFFFFF)"
                  : "linear-gradient(to bottom, #FFF3E0, #FFE0B2)",
                border: "2px solid #5D4037",
                borderBottom: isActive
                  ? "2px solid #FFFFFF"
                  : "2px solid #5D4037",
                borderTopLeftRadius: 10,
                borderTopRightRadius: 10,
                padding: "6px 12px",
                cursor: "pointer",
                fontSize: "1.2rem",
                position: "relative",
                zIndex: isActive ? 2 : 1,
                transform: isActive ? "translateY(0)" : "translateY(2px)",
                outline: "none",
              }}
              title={info.label}
            >
              {info.icon}
            </button>
          );
        })}
      </div>

      {/* Main Panel */}
      <div
        style={{
          background: "linear-gradient(180deg, #FFFFFF 0%, #E0E0E0 100%)",
          borderTop: "4px solid #5D4037",
          padding: "10px 0",
          display: "flex",
          alignItems: "center",
          boxShadow: "0 -4px 10px rgba(0,0,0,0.2)",
          height: 180,
          position: "relative",
        }}
      >
        {/* Navigation Left */}
        <button
          style={{
            background: "#03A9F4",
            border: "2px solid #0277BD",
            borderRadius: 8,
            color: "white",
            width: 40,
            height: 40,
            margin: "0 10px",
            fontSize: 20,
            cursor: "pointer",
            fontWeight: "bold",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ◀
        </button>

        {/* New Sticker */}
        <div
          style={{
            position: "absolute",
            top: -15,
            left: 5,
            background: "#E91E63",
            color: "white",
            padding: "4px 8px",
            transform: "rotate(-10deg)",
            fontWeight: "bold",
            border: "2px solid white",
            borderRadius: 20,
            zIndex: 10,
            boxShadow: "2px 2px 0 rgba(0,0,0,0.2)",
          }}
        >
          NOVO!
        </div>

        {/* Items Container (Horizontal Scroll) */}
        <div
          style={{
            display: "flex",
            overflowX: "auto",
            gap: 10,
            flex: 1,
            padding: "10px",
            alignItems: "center",
            scrollbarWidth: "none", // Hide scrollbar
          }}
        >
          {currentItems.map((item) => {
            const isOwned = ownedEquipment.includes(item.id);
            const isLocked = item.unlocksAtLevel > level;
            const canBuy = currency.moedas >= item.price && !isLocked;

            return (
              <div
                key={item.id}
                onClick={() => canBuy && !isOwned && buy(item)}
                style={{
                  minWidth: 100,
                  height: 120,
                  background: "#FFF",
                  border: "2px solid #FFD700",
                  borderRadius: 10,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: 5,
                  position: "relative",
                  cursor: canBuy ? "pointer" : "default",
                  opacity: isLocked ? 0.6 : 1,
                  filter: isLocked ? "grayscale(1)" : "none",
                }}
              >
                {/* Flag (Mock) */}
                <div
                  style={{
                    position: "absolute",
                    top: 4,
                    left: 4,
                    fontSize: 10,
                  }}
                >
                  🇧🇷
                </div>

                {/* Content */}
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {renderItemSprite(item.type, item.id)}
                </div>

                {/* Price */}
                <div
                  style={{
                    background: canBuy ? "#FFF" : "#EEE",
                    border: "1px solid #CCC",
                    borderRadius: 4,
                    padding: "2px 6px",
                    fontSize: 10,
                    fontWeight: "bold",
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    width: "100%",
                    justifyContent: "center",
                  }}
                >
                  {isOwned ? "✔" : <>{item.price} 🪙</>}
                </div>
              </div>
            );
          })}
          {currentItems.length === 0 && (
            <div style={{ color: "#777", fontStyle: "italic", padding: 20 }}>
              Items coming soon...
            </div>
          )}
        </div>

        {/* Navigation Right */}
        <button
          style={{
            background: "#03A9F4",
            border: "2px solid #0277BD",
            borderRadius: 8,
            color: "white",
            width: 40,
            height: 40,
            margin: "0 10px",
            fontSize: 20,
            cursor: "pointer",
            fontWeight: "bold",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ▶
        </button>

        {/* Close Button (Green Check) */}
        <button
          onClick={onClose}
          style={{
            background: "#2ECC71",
            border: "3px solid #1E8449",
            borderRadius: 10,
            width: 60,
            height: 50,
            marginRight: 10,
            color: "white",
            fontSize: 24,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 0 #1E8449",
          }}
        >
          ✔
        </button>
      </div>
    </div>
  );
}
