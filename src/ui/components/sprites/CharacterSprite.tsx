import React from "react";

/* =============================================
   SVG CHARACTER SPRITES — Chibi style with body parts
   Personagens reais com cabeça, cabelo, olhos, boca, corpo, pernas
============================================= */

// Paleta de skins/cabelos/roupas para variar os personagens
const SKIN_COLORS = [
  "#FDBCB4",
  "#F5D0A9",
  "#D2A679",
  "#C68642",
  "#8D5524",
  "#70471F",
];
const HAIR_COLORS = [
  "#2C1B0E",
  "#5C3A1E",
  "#8B6332",
  "#C68E4E",
  "#D4A76A",
  "#E8C07A",
  "#8B0000",
  "#FF6347",
  "#FFD700",
  "#FFFFFF",
  "#CCCCCC",
];
const SHIRT_COLORS = [
  "#E74C3C",
  "#3498DB",
  "#2ECC71",
  "#9B59B6",
  "#F39C12",
  "#1ABC9C",
  "#E91E63",
  "#00BCD4",
  "#FF5722",
  "#607D8B",
  "#34495E",
  "#95A5A6",
];
const HAIR_STYLES = [
  "short",
  "long",
  "ponytail",
  "spiky",
  "bob",
  "bald",
  "afro",
] as const;
type HairStyle = (typeof HAIR_STYLES)[number];

// Deterministic random based on customer id
function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

interface CharacterProps {
  id: string;
  expression?: "neutral" | "happy" | "eating" | "angry" | "waiting";
  w?: number;
  h?: number;
}

export function CharacterSprite({
  id,
  expression = "neutral",
  w = 50,
  h = 70,
}: CharacterProps) {
  const hash = hashStr(id);
  const skin = SKIN_COLORS[hash % SKIN_COLORS.length]!;
  const hair = HAIR_COLORS[(hash >> 4) % HAIR_COLORS.length]!;
  const shirt = SHIRT_COLORS[(hash >> 8) % SHIRT_COLORS.length]!;
  const hairStyle: HairStyle = HAIR_STYLES[(hash >> 12) % HAIR_STYLES.length]!;
  const isFemale = hash % 2 === 0;

  // Eyes
  const eyeL =
    expression === "happy" ? (
      <path
        d="M17 28 Q19 25 21 28"
        stroke="#333"
        strokeWidth="1.5"
        fill="none"
      />
    ) : expression === "angry" ? (
      <>
        <ellipse cx="19" cy="28" rx="2" ry="2.5" fill="#333" />
        <line x1="16" y1="25" x2="22" y2="27" stroke="#333" strokeWidth="1.2" />
      </>
    ) : expression === "eating" ? (
      <path
        d="M17 28 Q19 26 21 28"
        stroke="#333"
        strokeWidth="1.5"
        fill="none"
      />
    ) : (
      <>
        <ellipse cx="19" cy="28" rx="2" ry="2.5" fill="#333" />
        <ellipse cx="19.5" cy="27.5" rx="0.8" ry="0.8" fill="#fff" />
      </>
    );

  const eyeR =
    expression === "happy" ? (
      <path
        d="M29 28 Q31 25 33 28"
        stroke="#333"
        strokeWidth="1.5"
        fill="none"
      />
    ) : expression === "angry" ? (
      <>
        <ellipse cx="31" cy="28" rx="2" ry="2.5" fill="#333" />
        <line x1="28" y1="27" x2="34" y2="25" stroke="#333" strokeWidth="1.2" />
      </>
    ) : expression === "eating" ? (
      <path
        d="M29 28 Q31 26 33 28"
        stroke="#333"
        strokeWidth="1.5"
        fill="none"
      />
    ) : (
      <>
        <ellipse cx="31" cy="28" rx="2" ry="2.5" fill="#333" />
        <ellipse cx="31.5" cy="27.5" rx="0.8" ry="0.8" fill="#fff" />
      </>
    );

  // Mouth
  const mouth =
    expression === "happy" ? (
      <path
        d="M21 33 Q25 38 29 33"
        stroke="#C0392B"
        strokeWidth="1.2"
        fill="#E74C3C"
        opacity="0.7"
      />
    ) : expression === "angry" ? (
      <path
        d="M21 35 Q25 32 29 35"
        stroke="#C0392B"
        strokeWidth="1.5"
        fill="none"
      />
    ) : expression === "eating" ? (
      <ellipse cx="25" cy="34" rx="3" ry="2.5" fill="#C0392B" />
    ) : (
      <path
        d="M22 34 Q25 36.5 28 34"
        stroke="#C0392B"
        strokeWidth="1"
        fill="none"
      />
    );

  // Blush
  const blush =
    expression === "happy" || expression === "eating" ? (
      <>
        <ellipse cx="16" cy="31" rx="3" ry="1.5" fill="#FFB3B3" opacity="0.5" />
        <ellipse cx="34" cy="31" rx="3" ry="1.5" fill="#FFB3B3" opacity="0.5" />
      </>
    ) : null;

  return (
    <svg viewBox="0 0 50 70" width={w} height={h} style={{ display: "block" }}>
      {/* Shadow */}
      <ellipse cx="25" cy="68" rx="14" ry="3" fill="rgba(0,0,0,0.1)" />

      {/* Legs */}
      <rect x="17" y="52" width="6" height="14" rx="3" fill={skin} />
      <rect x="27" y="52" width="6" height="14" rx="3" fill={skin} />
      {/* Shoes */}
      <ellipse cx="20" cy="65" rx="4.5" ry="3" fill="#333" />
      <ellipse cx="30" cy="65" rx="4.5" ry="3" fill="#333" />

      {/* Body / Torso */}
      <rect x="13" y="38" width="24" height="18" rx="5" fill={shirt} />
      {/* Shirt detail - collar/stripe */}
      <rect
        x="22"
        y="38"
        width="6"
        height="6"
        rx="1"
        fill="rgba(255,255,255,0.2)"
      />
      {isFemale && (
        <path
          d="M13 45 Q25 50 37 45"
          stroke="rgba(0,0,0,0.08)"
          strokeWidth="1"
          fill="none"
        />
      )}

      {/* Arms */}
      <rect
        x="7"
        y="40"
        width="7"
        height="12"
        rx="3.5"
        fill={skin}
        transform="rotate(-10 10 44)"
      />
      <rect
        x="36"
        y="40"
        width="7"
        height="12"
        rx="3.5"
        fill={skin}
        transform="rotate(10 40 44)"
      />

      {/* Head */}
      <ellipse cx="25" cy="25" rx="15" ry="16" fill={skin} />

      {/* Hair */}
      {hairStyle === "short" && (
        <path
          d="M10 22 Q10 8 25 7 Q40 8 40 22 Q38 14 25 12 Q12 14 10 22Z"
          fill={hair}
        />
      )}
      {hairStyle === "long" && (
        <>
          <path
            d="M10 22 Q10 6 25 5 Q40 6 40 22 Q38 12 25 10 Q12 12 10 22Z"
            fill={hair}
          />
          <path
            d="M10 22 Q8 32 10 42"
            stroke={hair}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M40 22 Q42 32 40 42"
            stroke={hair}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      {hairStyle === "ponytail" && (
        <>
          <path
            d="M10 22 Q10 8 25 7 Q40 8 40 22 Q38 14 25 12 Q12 14 10 22Z"
            fill={hair}
          />
          <path d="M38 16 Q44 14 42 28 Q40 34 38 30" fill={hair} />
        </>
      )}
      {hairStyle === "spiky" && (
        <path
          d="M10 22 Q8 10 15 6 L18 12 L22 4 L25 10 L28 3 L32 10 L35 6 Q42 10 40 22 Q38 14 25 12 Q12 14 10 22Z"
          fill={hair}
        />
      )}
      {hairStyle === "bob" && (
        <path
          d="M8 26 Q8 6 25 5 Q42 6 42 26 Q42 32 38 32 L38 22 Q36 14 25 12 Q14 14 12 22 L12 32 Q8 32 8 26Z"
          fill={hair}
        />
      )}
      {hairStyle === "afro" && <circle cx="25" cy="18" r="14" fill={hair} />}
      {/* Bald has no hair path */}

      {/* Face */}
      {eyeL}
      {eyeR}
      {mouth}
      {blush}

      {/* Angry veins */}
      {expression === "angry" && (
        <text x="34" y="18" fontSize="8" fill="#E74C3C">
          💢
        </text>
      )}
      {/* Waiting dots */}
      {expression === "waiting" && (
        <text x="5" y="16" fontSize="6" fill="#F39C12">
          💭
        </text>
      )}
    </svg>
  );
}
