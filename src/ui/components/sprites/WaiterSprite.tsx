import React from "react";

export function WaiterSprite({
  w = 50,
  h = 70,
  carrying,
}: {
  w?: number;
  h?: number;
  carrying?: boolean;
}) {
  return (
    <svg viewBox="0 0 50 70" width={w} height={h} style={{ display: "block" }}>
      {/* Shadow */}
      <ellipse cx="25" cy="68" rx="14" ry="3" fill="rgba(0,0,0,0.1)" />

      {/* Legs (Black pants) */}
      <rect x="17" y="52" width="6" height="14" rx="3" fill="#2C3E50" />
      <rect x="27" y="52" width="6" height="14" rx="3" fill="#2C3E50" />
      {/* Shoes */}
      <ellipse cx="20" cy="65" rx="4.5" ry="3" fill="#111" />
      <ellipse cx="30" cy="65" rx="4.5" ry="3" fill="#111" />

      {/* Body / Torso (White shirt) */}
      <rect x="13" y="38" width="24" height="18" rx="5" fill="#FFF" />
      {/* Vest / Apron (Black) */}
      <path d="M13 38 L37 38 L34 56 L16 56 Z" fill="#34495E" />

      {/* Bow tie */}
      <path d="M22 40 L28 40 L25 43 Z" fill="#C0392B" />
      <circle cx="25" cy="41" r="1.5" fill="#E74C3C" />

      {/* Arms */}
      <rect
        x="7"
        y="40"
        width="7"
        height="12"
        rx="3.5"
        fill="#FFE0BD"
        transform="rotate(-15 10 44)"
      />
      <rect
        x="36"
        y="40"
        width="7"
        height="12"
        rx="3.5"
        fill="#FFE0BD"
        transform={carrying ? "rotate(-45 40 44)" : "rotate(15 40 44)"}
      />

      {/* Tray if carrying */}
      {carrying && (
        <g transform="translate(38, 30)">
          <ellipse
            cx="0"
            cy="0"
            rx="10"
            ry="4"
            fill="#BDC3C7"
            stroke="#95A5A6"
          />
          {/* Simple food blob */}
          <circle cx="0" cy="-2" r="3" fill="#E67E22" />
        </g>
      )}

      {/* Head */}
      <ellipse cx="25" cy="25" rx="13" ry="14" fill="#FFE0BD" />

      {/* Hair (Black, neat) */}
      <path
        d="M12 22 Q12 8 25 7 Q38 8 38 22 Q36 14 25 12 Q14 14 12 22Z"
        fill="#2C3E50"
      />

      {/* Face (Neutral/Professional) */}
      <circle cx="21" cy="27" r="1.5" fill="#333" />
      <circle cx="29" cy="27" r="1.5" fill="#333" />
      <path d="M23 33 Q25 35 27 33" stroke="#333" strokeWidth="1" fill="none" />
    </svg>
  );
}
