import React from "react";

interface LevelUpModalProps {
  level: number;
  unlocks: { description: string }[];
  onClose: () => void;
}

export function LevelUpModal({ level, unlocks, onClose }: LevelUpModalProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        zIndex: 2500,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        animation: "fadeIn 0.5s ease-out",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background:
            "radial-gradient(ellipse at center, #FFD700 0%, #FFA000 70%, #FF8F00 100%)",
          borderRadius: 30,
          padding: 40,
          width: "90%",
          maxWidth: 450,
          textAlign: "center",
          boxShadow: "0 0 50px rgba(255,215,0,0.6)",
          transformOrigin: "center center",
          animation: "bounceIn 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
          position: "relative",
          border: "6px solid #FFF",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Confetes ou brilho */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "repeating-radial-gradient(circle, transparent 0, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px)",
            opacity: 0.3,
            animation: "rotate 20s linear infinite",
          }}
        />

        <h1
          style={{
            fontSize: "3.5rem",
            margin: 0,
            color: "#FFF",
            textShadow: "3px 3px 0 #E65100, 6px 6px 0 rgba(0,0,0,0.2)",
            fontFamily: "'Fredoka', cursive",
            lineHeight: 1,
          }}
        >
          Nível {level}!
        </h1>

        <div
          style={{
            fontSize: "1.2rem",
            color: "#FFF",
            fontWeight: 700,
            margin: "10px 0 20px",
          }}
        >
          Parabéns Chef! 👨‍🍳
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.2)",
            padding: 15,
            borderRadius: 15,
            marginBottom: 25,
          }}
        >
          <div
            style={{
              fontSize: "0.9rem",
              color: "#FFF",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: 10,
            }}
          >
            Novos Desbloqueios:
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {unlocks.map((u, i) => (
              <div
                key={i}
                style={{
                  background: "white",
                  color: "#E65100",
                  padding: "8px 12px",
                  borderRadius: 20,
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                  animation: `slideUp 0.4s ease ${i * 0.1}s backwards`,
                }}
              >
                ✨ {u.description}
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          style={{
            background: "#FFF",
            color: "#E65100",
            border: "none",
            padding: "12px 40px",
            borderRadius: 30,
            fontSize: "1.2rem",
            fontWeight: 900,
            cursor: "pointer",
            boxShadow: "0 5px 0 #FF6F00, 0 10px 20px rgba(0,0,0,0.2)",
            transition: "transform 0.1s",
          }}
          onMouseDown={(e) =>
            (e.currentTarget.style.transform = "translateY(2px)")
          }
          onMouseUp={(e) => (e.currentTarget.style.transform = "translateY(0)")}
        >
          Continuar
        </button>
      </div>
    </div>
  );
}
