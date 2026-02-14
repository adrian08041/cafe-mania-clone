import { useState } from "react";
import { useGameStore } from "../../stores/gameStore";
import { usePlayerStore } from "../../stores/playerStore";
import { CharacterSprite } from "../components/sprites/CharacterSprite";
import { FoodSVG } from "../components/sprites/FoodSprite";

export function MainMenu() {
  const setPhase = useGameStore((s) => s.setPhase);
  const resetGame = useGameStore((s) => s.resetGame);
  const resetPlayer = usePlayerStore((s) => s.resetPlayer);
  const totalXp = usePlayerStore((s) => s.totalXp);
  const getLevel = usePlayerStore((s) => s.getLevel);
  const hasSave = totalXp > 0;
  const [hovered, setHovered] = useState<string | null>(null);

  const handleNew = () => {
    resetGame();
    resetPlayer();
    setPhase("playing");
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        background:
          "linear-gradient(180deg, #87CEEB 0%, #5BA3C9 40%, #2C1810 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Fredoka', sans-serif",
        color: "#3E2723",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background elements - café scene */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          overflow: "hidden",
        }}
      >
        {/* Ground */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "35%",
            background: "linear-gradient(180deg, #6B8E23, #556B2F)",
            borderTop: "3px solid #8FBC8F",
          }}
        />

        {/* Café building */}
        <div
          style={{
            position: "absolute",
            bottom: "35%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 220,
            height: 160,
            background: "linear-gradient(180deg, #FFE4B5, #F5D396)",
            borderRadius: "8px 8px 0 0",
            border: "3px solid #D4A961",
            borderBottom: "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: 10,
          }}
        >
          {/* Roof */}
          <div
            style={{
              position: "absolute",
              top: -18,
              left: -14,
              right: -14,
              height: 24,
              background: "linear-gradient(180deg, #8B4513, #A0522D)",
              borderRadius: "4px 4px 0 0",
              boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
            }}
          />
          {/* Windows */}
          <div style={{ display: "flex", gap: 24, marginTop: 12 }}>
            <div
              style={{
                width: 34,
                height: 40,
                background: "linear-gradient(180deg, #B5DFF5, #7EC8E3)",
                borderRadius: 3,
                border: "2px solid #8B6914",
                boxShadow: "inset 0 0 10px rgba(255,255,255,0.4)",
              }}
            />
            <div
              style={{
                width: 34,
                height: 40,
                background: "linear-gradient(180deg, #B5DFF5, #7EC8E3)",
                borderRadius: 3,
                border: "2px solid #8B6914",
                boxShadow: "inset 0 0 10px rgba(255,255,255,0.4)",
              }}
            />
          </div>
          {/* Door */}
          <div
            style={{
              width: 42,
              height: 60,
              background: "#8B6914",
              borderRadius: "4px 4px 0 0",
              marginTop: "auto",
              border: "2px solid #5D4037",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#FFD700",
                marginLeft: 16,
              }}
            />
          </div>
        </div>

        {/* Characters having fun */}
        <div
          style={{
            position: "absolute",
            bottom: "36%",
            left: "20%",
            animation: "bounce 2s infinite ease-in-out",
          }}
        >
          <CharacterSprite id="char1" expression="happy" w={50} h={70} />
        </div>
        <div
          style={{
            position: "absolute",
            bottom: "32%",
            right: "20%",
            animation: "bounce 2.2s infinite ease-in-out 0.5s",
            transform: "scaleX(-1)",
          }}
        >
          <CharacterSprite id="char2" expression="eating" w={50} h={70} />
        </div>

        {/* Trees */}
        <div
          style={{
            position: "absolute",
            bottom: "35%",
            left: "5%",
            fontSize: "3.5rem",
            opacity: 0.8,
            animation: "wobble 4s ease-in-out infinite",
          }}
        >
          🌳
        </div>
        <div
          style={{
            position: "absolute",
            bottom: "35%",
            right: "8%",
            fontSize: "3rem",
            opacity: 0.7,
            animation: "wobble 5s ease-in-out infinite",
            animationDelay: "1s",
          }}
        >
          🌲
        </div>

        {/* Clouds */}
        <div
          style={{
            position: "absolute",
            top: "10%",
            left: "5%",
            fontSize: "2.5rem",
            opacity: 0.6,
            animation: "floatY 6s ease-in-out infinite",
          }}
        >
          ☁️
        </div>
        <div
          style={{
            position: "absolute",
            top: "20%",
            right: "15%",
            fontSize: "3rem",
            opacity: 0.5,
            animation: "floatY 8s ease-in-out infinite",
            animationDelay: "2s",
          }}
        >
          ☁️
        </div>
      </div>

      {/* Title card */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.95), rgba(240,230,220,0.95))",
          borderRadius: 24,
          padding: "32px 48px",
          textAlign: "center",
          border: "4px solid #D2691E",
          boxShadow:
            "0 12px 40px rgba(0,0,0,0.4), inset 0 2px 0 rgba(255,255,255,0.5)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Logo / Icon */}
        <div
          style={{
            marginBottom: 12,
            animation: "floatY 3s ease-in-out infinite",
          }}
        >
          <div style={{ transform: "scale(1.8)" }}>
            <FoodSVG recipeId="cafe-expresso" />
          </div>
        </div>

        {/* Title */}
        <h1
          style={{
            margin: 0,
            fontSize: "clamp(2.5rem, 8vw, 3.5rem)",
            fontWeight: 900,
            background: "linear-gradient(135deg, #8B4513 0%, #A0522D 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(2px 2px 0px rgba(0,0,0,0.1))",
            letterSpacing: "-1px",
          }}
        >
          Café Mania
        </h1>
        <p
          style={{
            margin: "6px 0 0",
            fontSize: "0.9rem",
            color: "#8D6E63",
            fontWeight: 600,
          }}
        >
          Torne-se o chef mais famoso do Orkut!
        </p>

        {/* Buttons */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            width: 240,
            marginTop: 24,
          }}
        >
          <button
            onClick={handleNew}
            onMouseEnter={() => setHovered("new")}
            onMouseLeave={() => setHovered(null)}
            style={{
              background: "linear-gradient(135deg, #E74C3C, #C0392B)",
              border: "none",
              borderRadius: 16,
              padding: "16px",
              color: "#fff",
              fontWeight: 800,
              fontSize: "1.1rem",
              boxShadow:
                hovered === "new"
                  ? "0 8px 25px rgba(231,76,60,0.4)"
                  : "0 4px 0 #922B21",
              transform:
                hovered === "new"
                  ? "translateY(-2px) scale(1.02)"
                  : "translateY(0)",
              transition: "all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)",
              cursor: "pointer",
            }}
          >
            🎮 Novo Jogo
          </button>

          {hasSave && (
            <button
              onClick={() => setPhase("playing")}
              onMouseEnter={() => setHovered("cont")}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: "linear-gradient(135deg, #2ECC71, #27AE60)",
                border: "none",
                borderRadius: 16,
                padding: "16px",
                color: "#fff",
                fontWeight: 800,
                fontSize: "1.1rem",
                boxShadow:
                  hovered === "cont"
                    ? "0 8px 25px rgba(46,204,113,0.4)"
                    : "0 4px 0 #1E8449",
                transform:
                  hovered === "cont"
                    ? "translateY(-2px) scale(1.02)"
                    : "translateY(0)",
                transition: "all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)",
                cursor: "pointer",
              }}
            >
              ▶️ Continuar{" "}
              <span style={{ fontSize: "0.7em", opacity: 0.8 }}>
                (Nível {getLevel()})
              </span>
            </button>
          )}
        </div>
      </div>

      <p
        style={{
          position: "absolute",
          bottom: 16,
          fontSize: "0.7rem",
          color: "#FFE4B5",
          opacity: 0.6,
          fontWeight: 500,
        }}
      >
        Inspirado no clássico Café Mania do Orkut 💛
      </p>
    </div>
  );
}
