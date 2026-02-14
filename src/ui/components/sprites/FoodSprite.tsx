import React from "react";

/* =============================================
   FOOD SVG SPRITES — Pratos desenhados (não emojis!)
============================================= */
export function FoodSVG({
  recipeId,
  size = 28,
}: {
  recipeId: string;
  size?: number;
}) {
  // Simplified food drawings based on recipe type
  const foodMap: Record<string, JSX.Element> = {
    // === NÍVEL 1 ===
    "cafe-expresso": (
      <svg viewBox="0 0 30 30" width={size} height={size}>
        <rect
          x="8"
          y="10"
          width="14"
          height="14"
          rx="2"
          fill="#FFF8E1"
          stroke="#D4A961"
          strokeWidth="1"
        />
        <ellipse cx="15" cy="12" rx="6" ry="2" fill="#5D4037" />
        <path
          d="M22 15 Q26 15 26 19 Q26 23 22 23"
          stroke="#D4A961"
          strokeWidth="1.5"
          fill="none"
        />
        <path
          d="M12 8 Q13 4 14 8"
          stroke="#9E9E9E"
          strokeWidth="0.8"
          fill="none"
          opacity="0.5"
        />
        <path
          d="M15 7 Q16 3 17 7"
          stroke="#9E9E9E"
          strokeWidth="0.8"
          fill="none"
          opacity="0.5"
        />
      </svg>
    ),
    "suco-natural": (
      <svg viewBox="0 0 30 30" width={size} height={size}>
        <rect
          x="10"
          y="8"
          width="10"
          height="16"
          rx="1"
          fill="#FF9800"
          stroke="#E65100"
          strokeWidth="1"
        />
        <line
          x1="16"
          y1="8"
          x2="20"
          y2="4"
          stroke="#FFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse cx="15" cy="9" rx="4" ry="1.5" fill="#FFCC80" />
        <circle cx="12" cy="18" r="1.5" fill="#FFF" opacity="0.4" />
      </svg>
    ),
    "pao-de-queijo": (
      <svg viewBox="0 0 30 30" width={size} height={size}>
        <ellipse cx="15" cy="18" rx="10" ry="8" fill="#F5D396" />
        <ellipse cx="15" cy="16" rx="9" ry="7" fill="#FFCC80" />
        <ellipse cx="13" cy="14" rx="2" ry="1.5" fill="#FFE0B2" opacity="0.6" />
        <ellipse cx="18" cy="16" rx="1.5" ry="1" fill="#FFE0B2" opacity="0.5" />
      </svg>
    ),
    coxinha: (
      <svg viewBox="0 0 30 30" width={size} height={size}>
        <path
          d="M15 24 Q8 24 8 16 Q8 8 15 4 Q22 8 22 16 Q22 24 15 24"
          fill="#F5D396"
          stroke="#E67E22"
          strokeWidth="1"
        />
        <path
          d="M15 22 Q10 22 10 16 Q10 10 15 7 Q20 10 20 16 Q20 22 15 22"
          fill="#FFCC80"
        />
        <path d="M15 4 V8" stroke="#D35400" strokeWidth="1" />
      </svg>
    ),

    // === NÍVEL 3+ ===
    "bolo-de-cenoura": (
      <svg viewBox="0 0 30 30" width={size} height={size}>
        <rect x="6" y="14" width="18" height="12" rx="2" fill="#FF8F00" />
        <rect x="6" y="12" width="18" height="5" rx="2" fill="#5D4037" />
        <rect x="13" y="8" width="4" height="6" rx="1" fill="#E74C3C" />
        <circle cx="15" cy="7" r="2" fill="#2ECC71" />
      </svg>
    ),
    "mousse-maracuja": (
      <svg viewBox="0 0 30 30" width={size} height={size}>
        <path
          d="M10 10 L20 10 L18 24 L12 24 Z"
          fill="#FFEB3B"
          stroke="#FBC02D"
          strokeWidth="1"
        />
        <ellipse cx="15" cy="10" rx="5" ry="2" fill="#FFF9C4" />
        <circle cx="13" cy="9" r="1.5" fill="#212121" /> {/* semente */}
        <circle cx="16" cy="10" r="1.2" fill="#212121" />
      </svg>
    ),
  };

  // Default food plate based on just color if not found, or generic plate
  const defaultFood = (
    <svg viewBox="0 0 30 30" width={size} height={size}>
      <ellipse
        cx="15"
        cy="20"
        rx="12"
        ry="6"
        fill="#E0E0E0"
        stroke="#BDBDBD"
        strokeWidth="0.8"
      />
      <ellipse cx="15" cy="19" rx="10" ry="5" fill="#FAFAFA" />
      <ellipse cx="15" cy="17" rx="7" ry="3" fill="#FFCC80" />
      <ellipse cx="13" cy="16" rx="2" ry="1" fill="#FF8F00" opacity="0.5" />
      <ellipse cx="17" cy="17" rx="1.5" ry="1" fill="#8BC34A" opacity="0.6" />
    </svg>
  );

  return foodMap[recipeId] ?? defaultFood;
}
