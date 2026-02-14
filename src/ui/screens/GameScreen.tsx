import {
  useEffect,
  useRef,
  useCallback,
  useState,
  useMemo,
  type CSSProperties,
} from "react";
import { useGameStore } from "../../stores/gameStore";
import { usePlayerStore } from "../../stores/playerStore";
import { getRecipeById, getRecipesForLevel } from "../../data/recipes";
import {
  spawnCustomer,
  processCustomer,
  updateStoves,
  handleStoveClick,
  selectRecipe,
  getSpawnInterval,
} from "../../game/systems/GameEngine";
import type { Recipe } from "../../types/game";

// Sprites 2.5D
import { CharacterSprite } from "../components/sprites/CharacterSprite";
import { StoveSVG } from "../components/sprites/StoveSprite";
import {
  CounterSVG,
  TableSVG,
  ChairSVG,
} from "../components/sprites/FurnitureSprite";
import { FoodSVG } from "../components/sprites/FoodSprite";

// Modais & Overlays (Incluindo ShopOverlay do usuário)
import { RecipeModal } from "../modals/RecipeModal";
import { LevelUpModal } from "../modals/LevelUpModal";
import { ShopOverlay } from "../components/ShopOverlay";

const fmt = (s: number) => {
  const v = Math.ceil(s);
  return v >= 60
    ? `${Math.floor(v / 60)}:${(v % 60).toString().padStart(2, "0")}`
    : `${v}s`;
};

// CONFIGURAÇÃO DO GRID
const TW = 64;
const TH = 32;
const GRID_SIZE = 13;
const WALL_HEIGHT = 200;

const toIso = (gx: number, gy: number, origin: { x: number; y: number }) => ({
  x: origin.x + (gx - gy) * (TW / 2),
  y: origin.y + (gx + gy) * (TH / 2),
});

// ISO SCENE
// ISO SCENE RENDERER - Com exterior
function IsoSceneSVG({ origin }: { origin: { x: number; y: number } }) {
  // Vértices do Grid (Chão interno)
  const top = toIso(0, 0, origin);
  const left = toIso(0, GRID_SIZE, origin);
  const right = toIso(GRID_SIZE, 0, origin);

  // Vértices do Topo das Paredes
  const wallTop_Top = { x: top.x, y: top.y - WALL_HEIGHT };
  const wallTop_Left = { x: left.x, y: left.y - WALL_HEIGHT };
  const wallTop_Right = { x: right.x, y: right.y - WALL_HEIGHT };

  // --- EXTERIOR COORDS ---
  // Estende o "chão" para fora para fazer a calçada e rua
  // Calçada: 2 tiles de largura
  // Rua: Mais 3 tiles
  const T = 13; // Grid Size

  // Pontos extremos do "mundo" visível para grama
  const grassLeft = toIso(-10, T + 10, origin);
  const grassRight = toIso(T + 10, -10, origin);
  const grassBottom = toIso(T + 10, T + 10, origin);
  const grassTop = toIso(-10, -10, origin);

  // Rua (Topo Esquerdo)
  // Começa em (-4, -4) vai até (T+2, -4) e (-4, T+2) ??
  // Simplificando: A rua passa "atrás" das paredes Left e Right?
  // Na imagem, a rua parece estar no Top Left (atrás da parede esquerda) e Top Right.
  // Vamos desenhar uma "faixa" de rua paralela à parede esquerda e direita.

  // Parede Esquerda (Left Wall) vai de (0,0) a (0,13).
  // Rua paralela: de (-2, -5) a (-2, 20) ?

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ display: "block" }}>
        <defs>
          <pattern
            id="brickPattern"
            x="0"
            y="0"
            width="20"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <rect width="20" height="10" fill="#8D6E63" />
            <path
              d="M0 0 H20 M0 5 H20 M10 0 V5 M0 5 V10 M20 5 V10"
              stroke="#5D4037"
              strokeWidth="1"
              fill="none"
            />
          </pattern>
          <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8BC34A" />
            <stop offset="100%" stopColor="#689F38" />
          </linearGradient>
          <linearGradient id="streetGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#616161" />
            <stop offset="100%" stopColor="#424242" />
          </linearGradient>
        </defs>

        {/* --- EXTERIOR BACKGROUND (Grama Global) --- */}
        <path
          d={`M ${grassTop.x} ${grassTop.y} L ${grassRight.x} ${grassRight.y} L ${grassBottom.x} ${grassBottom.y} L ${grassLeft.x} ${grassLeft.y} Z`}
          fill="url(#grassGrad)"
        />

        {/* --- RUA (Street) - Topo Esquerdo --- */}
        {/* Passa "atrás" da parede esquerda.
            Coords: x=-3 (rua), x=-1 (calçada), x=0 (começo parede)
            y vai de -5 a 18 (comprimento)
        */}
        <path
          d={`
             M ${toIso(-5, -5, origin).x} ${toIso(-5, -5, origin).y}
             L ${toIso(-1, -5, origin).x} ${toIso(-1, -5, origin).y}
             L ${toIso(-1, 20, origin).x} ${toIso(-1, 20, origin).y}
             L ${toIso(-5, 20, origin).x} ${toIso(-5, 20, origin).y} Z
           `}
          fill="url(#streetGrad)"
        />
        {/* Faixa branca da rua */}
        <path
          d={`
             M ${toIso(-3, -5, origin).x} ${toIso(-3, -5, origin).y}
             L ${toIso(-3, 20, origin).x} ${toIso(-3, 20, origin).y}
           `}
          stroke="#FFF"
          strokeWidth="2"
          strokeDasharray="10,10"
        />

        {/* --- CALÇADA (Sidewalk) --- */}
        <path
          d={`
             M ${toIso(-1, -5, origin).x} ${toIso(-1, -5, origin).y}
             L ${toIso(0, -5, origin).x} ${toIso(0, -5, origin).y}
             L ${toIso(0, GRID_SIZE + 2, origin).x} ${toIso(0, GRID_SIZE + 2, origin).y}
             L ${toIso(-1, GRID_SIZE + 2, origin).x} ${toIso(-1, GRID_SIZE + 2, origin).y} Z
           `}
          fill="#BDBDBD"
          stroke="#9E9E9E"
          strokeWidth="1"
        />

        {/* --- INTERIOR WALLS (Paredes) --- */}
        {/* LEFT WALL (Externa) - Tijolos */}
        <path
          d={`M ${top.x} ${top.y} L ${left.x} ${left.y} L ${wallTop_Left.x} ${wallTop_Left.y} L ${wallTop_Top.x} ${wallTop_Top.y} Z`}
          fill="url(#brickPattern)"
          stroke="#5D4037"
          strokeWidth="1"
        />
        {/* Rodapé Esq */}
        <path
          d={`M ${left.x} ${left.y} L ${top.x} ${top.y} L ${top.x} ${top.y - 15} L ${left.x} ${left.y - 15} Z`}
          fill="#5D4037"
        />

        {/* Janela Esq 1 */}
        <path
          d={`M ${toIso(0, 2, origin).x} ${toIso(0, 2, origin).y - 60} L ${toIso(0, 4, origin).x} ${toIso(0, 4, origin).y - 60} L ${toIso(0, 4, origin).x} ${toIso(0, 4, origin).y - 120} L ${toIso(0, 2, origin).x} ${toIso(0, 2, origin).y - 120} Z`}
          fill="#B3E5FC"
          stroke="#5D4037"
          strokeWidth="3"
        />
        {/* Janela Esq 2 */}
        <path
          d={`M ${toIso(0, 6, origin).x} ${toIso(0, 6, origin).y - 60} L ${toIso(0, 8, origin).x} ${toIso(0, 8, origin).y - 60} L ${toIso(0, 8, origin).x} ${toIso(0, 8, origin).y - 120} L ${toIso(0, 6, origin).x} ${toIso(0, 6, origin).y - 120} Z`}
          fill="#B3E5FC"
          stroke="#5D4037"
          strokeWidth="3"
        />
        {/* Detalhe Bandeira (Brasil/Japão) na parede esquerda (top) */}
        <g
          transform={`translate(${toIso(0, 1, origin).x - 10}, ${toIso(0, 1, origin).y - 180})`}
        >
          <rect
            width="40"
            height="26"
            fill="#FFF"
            stroke="#000"
            strokeWidth="1"
          />
          <circle cx="20" cy="13" r="8" fill="#D32F2F" />
          <rect x="-2" y="0" width="2" height="60" fill="#888" />
        </g>

        {/* RIGHT WALL (Externa) - Tijolos */}
        <path
          d={`M ${top.x} ${top.y} L ${right.x} ${right.y} L ${wallTop_Right.x} ${wallTop_Right.y} L ${wallTop_Top.x} ${wallTop_Top.y} Z`}
          fill="url(#brickPattern)"
          stroke="#5D4037"
          strokeWidth="1"
        />
        {/* Rodapé Dir */}
        <path
          d={`M ${right.x} ${right.y} L ${top.x} ${top.y} L ${top.x} ${top.y - 15} L ${right.x} ${right.y - 15} Z`}
          fill="#3E2723"
        />

        {/* Porta Dir (Entrada) */}
        <path
          d={`M ${toIso(10, 0, origin).x} ${toIso(10, 0, origin).y} L ${toIso(12, 0, origin).x} ${toIso(12, 0, origin).y} L ${toIso(12, 0, origin).x} ${toIso(12, 0, origin).y - 130} L ${toIso(10, 0, origin).x} ${toIso(10, 0, origin).y - 130} Z`}
          fill="#4E342E"
          stroke="#3E2723"
          strokeWidth="3"
        />
        <path
          d={`M ${toIso(10, 0, origin).x} ${toIso(10, 0, origin).y - 130} L ${toIso(12, 0, origin).x} ${toIso(12, 0, origin).y - 130} L ${toIso(12, 0, origin).x} ${toIso(12, 0, origin).y - 140} L ${toIso(10, 0, origin).x} ${toIso(10, 0, origin).y - 140} Z`}
          fill="#8D6E63"
          stroke="#3E2723"
        />

        {/* Letreiro acima da porta */}
        <rect
          x={toIso(11, 0, origin).x - 40}
          y={toIso(11, 0, origin).y - 180}
          width="80"
          height="30"
          fill="#FFCA28"
          transform={`skewY(26)`} // Ajuste grosseiro para perspectiva isométrica "fake" neste eixo
          stroke="#F57F17"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

// FLOOR TILES
function IsoFloorTiles({
  origin,
  onTileClick,
}: {
  origin: { x: number; y: number };
  onTileClick?: (x: number, y: number) => void;
}) {
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);

  const tiles = [];
  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      const pos = toIso(x, y, origin);
      const isDark = (x + y) % 2 === 1;
      const isRug = x >= 10 && x <= 12 && y === 0;
      const isHover = hover?.x === x && hover?.y === y;

      tiles.push(
        <div
          key={`${x}-${y}`}
          style={{
            position: "absolute",
            left: pos.x - TW / 2,
            top: pos.y,
            width: TW,
            height: TH,
            zIndex: 0,
            cursor: onTileClick ? "pointer" : "default",
          }}
          onMouseEnter={() => setHover({ x, y })}
          onMouseLeave={() => setHover(null)}
          onClick={() => onTileClick && onTileClick(x, y)}
        >
          <svg
            width={TW}
            height={TH}
            viewBox="0 0 100 50"
            style={{ display: "block", overflow: "visible" }}
          >
            {isRug ? (
              <path
                d="M50 0 L100 25 L50 50 L0 25 Z"
                fill={isHover ? "#B71C1C" : "#D32F2F"}
                stroke="#B71C1C"
                strokeWidth="1"
              />
            ) : (
              <path
                d="M50 0 L100 25 L50 50 L0 25 Z"
                fill={isHover ? "#B3E5FC" : isDark ? "#D7CCC8" : "#EFEBE9"}
                stroke={isHover ? "#03A9F4" : "rgba(0,0,0,0.05)"}
                strokeWidth={isHover ? 2 : 0.5}
              />
            )}
          </svg>
        </div>,
      );
    }
  }
  return <>{tiles}</>;
}

/* =============================================
   MAIN SCREEN
============================================= */
export function GameScreen() {
  const [origin, setOrigin] = useState({ x: window.innerWidth / 2, y: 120 });
  const stores = useGameStore();
  const player = usePlayerStore();
  const recipes = getRecipesForLevel(player.getLevel());
  // Importante: setPhase se precisar (mas stores.setPhase já está disponível)

  useEffect(() => {
    const handleResize = () => setOrigin({ x: window.innerWidth / 2, y: 120 });
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Loop
  const lastRef = useRef(0);
  const spawnRef = useRef(0);
  useEffect(() => {
    // Lógica alterada pelo usuário: Roda no shop também
    if (
      (stores.phase !== "playing" && stores.phase !== "shop") ||
      stores.isPaused
    )
      return;

    let frameId: number;
    const loop = (ts: number) => {
      if (!lastRef.current) lastRef.current = ts;
      const dt = Math.min(ts - lastRef.current, 100);
      lastRef.current = ts;

      // Update lógico apenas
      updateStoves(dt);
      const gs = useGameStore.getState();
      gs.customers.forEach((c) => processCustomer(c.id, dt / 1000));
      spawnRef.current += dt;
      if (spawnRef.current >= getSpawnInterval(player.popularity)) {
        spawnRef.current = 0;
        spawnCustomer();
      }

      frameId = requestAnimationFrame(loop);
    };
    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [stores.phase, stores.isPaused]);

  useEffect(() => {
    if (stores.phase === "playing") {
      useGameStore.getState().initStoves(player.getStoveCount());
      useGameStore.getState().initCounters(player.getCounterCount());
      useGameStore.getState().initTables(player.getTableCount());
    }
  }, [stores.phase]);

  const [toasts, setToasts] = useState<
    { id: number; text: string; type: string }[]
  >([]);
  const toast = useCallback((text: string, type: string) => {
    setToasts((p) => [...p.slice(-4), { id: Date.now(), text, type }]);
    setTimeout(() => setToasts((p) => p.slice(1)), 2000);
  }, []);

  const handleTileClick = (x: number, y: number) => {
    // Only allow moving in shop mode for now
    if (stores.phase === "shop" && stores.movableItem) {
      if (stores.moveItem(x, y)) {
        toast("Item movido!", "success");
        stores.setMovableItem(null);
      } else {
        toast("Local ocupado ou inválido", "danger");
      }
    }
  };

  const handleObjectClick = (
    type: "stove" | "counter" | "table",
    id: string,
  ) => {
    if (stores.phase === "shop") {
      stores.setMovableItem({ type, id });
      toast("Item selecionado. Clique no chão para mover.", "info");
    } else {
      // Normal gameplay interactions
      if (type === "stove") {
        const s = stores.stoves.find((i) => i.id === id);
        if (s && handleStoveClick(s.id) === "collected") {
          toast("Servido!", "success");
        }
      }
    }
  };

  const handleRecipe = (r: Recipe) => {
    if (stores.selectedStoveId && selectRecipe(stores.selectedStoveId, r.id)) {
      toast(`Cozinhando ${r.name}`, "info");
      stores.setSelectedStove(null);
    }
  };

  // Positions - Now direct mapping since x,y are in store
  const tablePosMap = useMemo(() => {
    const m = new Map();
    stores.tables.forEach((t) => m.set(t.id, { gx: t.x, gy: t.y }));
    return m;
  }, [stores.tables]);

  const getStyle = (
    gx: number,
    gy: number,
    zOff = 0,
    isSelected = false,
  ): CSSProperties => {
    const pos = toIso(gx, gy, origin);
    return {
      position: "absolute",
      left: pos.x - TW / 2,
      top: pos.y - TH,
      zIndex: Math.floor(gx + gy + zOff),
      transition: "all 0.5s ease",
      width: TW,
      height: TH,
      display: "flex",
      justifyContent: "center",
      alignItems: "flex-end",
      pointerEvents: "none",
      filter: isSelected ? "drop-shadow(0 0 10px yellow)" : "none",
      transform: isSelected ? "scale(1.1)" : "none",
    };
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
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, #81D4FA 0%, #E1F5FE 80%)",
        }}
      >
        <IsoSceneSVG origin={origin} />
        <IsoFloorTiles origin={origin} onTileClick={handleTileClick} />

        {/* Objects */}
        {stores.stoves.map((s) => (
          <div
            key={s.id}
            style={{
              ...getStyle(s.x, s.y, 1, stores.movableItem?.id === s.id),
              pointerEvents: "auto",
              cursor: "pointer",
            }}
            onClick={() => handleObjectClick("stove", s.id)}
          >
            <div style={{ position: "relative" }}>
              <StoveSVG cooking={s.isCooking} ready={s.isReady} w={64} h={80} />
              {s.isCooking && (
                <div
                  style={{
                    position: "absolute",
                    bottom: 20,
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "rgba(0,0,0,0.6)",
                    color: "white",
                    fontSize: 9,
                    borderRadius: 3,
                    padding: "1px 4px",
                  }}
                >
                  {fmt(s.cookTimeRemaining / 1000)}
                </div>
              )}
              {s.recipeId && (s.isCooking || s.isReady) && (
                <div
                  style={{
                    position: "absolute",
                    top: s.isReady ? -10 : 10,
                    left: 20,
                  }}
                >
                  <FoodSVG recipeId={getRecipeById(s.recipeId)!.id} size={24} />
                </div>
              )}
            </div>
          </div>
        ))}

        {stores.counters.map((c) => (
          <div
            key={c.id}
            style={{
              ...getStyle(c.x, c.y, 1, stores.movableItem?.id === c.id),
              pointerEvents: "auto",
              cursor: "pointer",
            }}
            onClick={() => handleObjectClick("counter", c.id)}
          >
            <div style={{ position: "relative" }}>
              <CounterSVG hasFood={!!c.recipeId} w={64} h={64} />
              {c.recipeId && (
                <div style={{ position: "absolute", top: 0, left: 20 }}>
                  <FoodSVG recipeId={getRecipeById(c.recipeId)!.id} size={24} />
                  <span
                    style={{
                      position: "absolute",
                      top: -4,
                      right: -4,
                      background: "red",
                      color: "white",
                      width: 14,
                      height: 14,
                      borderRadius: 7,
                      fontSize: 9,
                      textAlign: "center",
                      lineHeight: "14px",
                    }}
                  >
                    {c.servingsLeft}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}

        {stores.tables.map((t) => (
          <div key={t.id} style={{ display: "contents" }}>
            {/* 1. CADEIRA (Layer 0) - CORRIGIDO: Mais centralizada e ajustada no Z */}
            <div style={getStyle(t.x, t.y, 0, stores.movableItem?.id === t.id)}>
              {/* left 19 para centralizar com o tile (32 - 13 = 19). bottom 16 para subir. */}
              <div style={{ position: "absolute", bottom: 16, left: 19 }}>
                <ChairSVG w={26} />
              </div>
            </div>

            {/* 2. MESA (Layer 5) */}
            <div
              style={{
                ...getStyle(t.x, t.y, 5, stores.movableItem?.id === t.id),
                pointerEvents: "auto",
                cursor: "pointer",
              }}
              onClick={() => handleObjectClick("table", t.id)}
            >
              <div style={{ position: "relative" }}>
                <TableSVG occupied={t.isOccupied} w={64} h={54} />
              </div>
            </div>
          </div>
        ))}

        {/* Customers */}
        {stores.customers.map((c) => {
          let gx, gy;
          if (c.status === "entering" || c.status.includes("leaving")) {
            gx = 11;
            gy = 0;
          } else if (
            c.status === "seated" &&
            c.tableId &&
            tablePosMap.has(c.tableId)
          ) {
            const p = tablePosMap.get(c.tableId);
            gx = p.gx;
            gy = p.gy;
          } else {
            gx = 6;
            gy = 6;
          }

          // Z-Index: 2 se sentado (entre Cadeira e Mesa).
          const zOff = c.status === "seated" ? 2 : 10;
          // Ajuste CORRIGIDO: subir boneco para não "entrar" na mesa visualmente
          const transform =
            c.status === "seated"
              ? "translateY(-32px) scale(0.95)"
              : "translateY(-12px) scale(1.1)";

          return (
            <div
              key={c.id}
              style={{
                ...getStyle(gx, gy, zOff),
                transition: "left 1s linear, top 1s linear, opacity 0.5s",
                opacity:
                  c.status.includes("leaving") && Math.random() > 0.8 ? 0 : 1,
              }}
            >
              <div style={{ transform }}>
                <CharacterSprite
                  id={c.id}
                  expression={
                    c.status === "eating"
                      ? "eating"
                      : c.status.includes("angry")
                        ? "angry"
                        : "neutral"
                  }
                  w={36}
                  h={55}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "rgba(0,0,0,0.4)",
                    color: "white",
                    borderRadius: 3,
                    fontSize: 8,
                    whiteSpace: "nowrap",
                    pointerEvents: "none",
                  }}
                >
                  {c.name}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* HUD & Modals */}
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

      {stores.phase !== "shop" && (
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

      {stores.selectedStoveId && (
        <RecipeModal
          recipes={recipes}
          moedas={player.currency.moedas}
          onSelect={handleRecipe}
          onClose={() => stores.setSelectedStove(null)}
        />
      )}
      {stores.pendingLevelUp && (
        <LevelUpModal
          level={stores.pendingLevelUp}
          unlocks={stores.pendingUnlocks}
          onClose={() => stores.setPendingLevelUp(null, [])}
        />
      )}

      {/* Shop Overlay - Adicionado se o usuário precisar */}
      {stores.phase === "shop" && (
        <ShopOverlay onClose={() => stores.setPhase("playing")} />
      )}
    </div>
  );
}
