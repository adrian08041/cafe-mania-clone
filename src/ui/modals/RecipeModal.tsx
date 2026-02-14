import React from "react";
import type { Recipe } from "../../types/game";
import { FoodSVG } from "../components/sprites/FoodSprite";

interface RecipeModalProps {
  recipes: Recipe[];
  moedas: number;
  onSelect: (r: Recipe) => void;
  onClose: () => void;
}

export function RecipeModal({
  recipes,
  moedas,
  onSelect,
  onClose,
}: RecipeModalProps) {
  // Helper de formatação de tempo
  const fmt = (s: number) => {
    const v = Math.ceil(s);
    return v >= 60
      ? `${Math.floor(v / 60)}:${(v % 60).toString().padStart(2, "0")}`
      : `${v}s`;
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)",
        zIndex: 2000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "linear-gradient(135deg, #FFF8E1, #FFECB3)",
          border: "4px solid #D4A870",
          borderRadius: 20,
          padding: 20,
          width: "90%",
          maxWidth: 450,
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          animation: "popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 15,
          }}
        >
          <h2 style={{ margin: 0, color: "#5D4037", fontSize: "1.4rem" }}>
            📖 Livro de Receitas
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "1.5rem",
              cursor: "pointer",
              color: "#8D6E63",
            }}
          >
            ✖
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
            gap: 12,
            maxHeight: "60vh",
            overflowY: "auto",
            paddingRight: 5,
          }}
        >
          {recipes.map((r) => {
            const canAfford = moedas >= r.cost;
            return (
              <button
                key={r.id}
                onClick={() => canAfford && onSelect(r)}
                disabled={!canAfford}
                style={{
                  background: canAfford ? "#fff" : "#E0E0E0",
                  border: canAfford ? "2px solid #E8C07A" : "1px solid #BDBDBD",
                  borderRadius: 12,
                  padding: 10,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                  cursor: canAfford ? "pointer" : "not-allowed",
                  opacity: canAfford ? 1 : 0.6,
                  transform: canAfford ? "scale(1)" : "scale(0.98)",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ transform: "scale(1.2)" }}>
                  <FoodSVG recipeId={r.id} size={40} />
                </div>

                <div style={{ textAlign: "center", width: "100%" }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      color: "#3E2723",
                      marginBottom: 2,
                    }}
                  >
                    {r.name}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#5D4037" }}>
                    ⏱ {fmt(r.cookTime)}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#5D4037" }}>
                    ⭐ {r.xp} XP
                  </div>
                </div>

                <div
                  style={{
                    background: canAfford ? "#2ECC71" : "#E74C3C",
                    color: "#fff",
                    padding: "2px 8px",
                    borderRadius: 10,
                    fontWeight: 700,
                    fontSize: "0.75rem",
                    width: "100%",
                  }}
                >
                  {r.cost} 🪙
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
