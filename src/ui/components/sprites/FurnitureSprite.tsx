import React from "react";

// Cores Gerais
const W = {
  light: "#C8956B", // Madeira clara (topo)
  med: "#A0724A", // Madeira média (lado)
  dark: "#7A5232", // Madeira escura (sombra)
  cloth: "#ef5350", // Toalha ou detalhes
};

/**
 * BALCÃO DE SERVIÇO
 * Comida pronta fica no topo.
 */
export function CounterSVG({
  hasFood,
  w = 64,
  h = 60,
}: {
  hasFood: boolean;
  w?: number;
  h?: number;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={w}
      height={h}
      style={{ overflow: "visible" }}
    >
      {/* 
         Cubo isométrico 
         Topo: 32x16 (Losango)
         Corpo: Altura 24
      */}

      {/* 1. Lado ESQUERDO (Visível) */}
      <path d="M 0 16 L 32 32 L 32 56 L 0 40 Z" fill={W.med} />

      {/* 2. Lado DIREITO (Visível) */}
      <path d="M 32 32 L 64 16 L 64 40 L 32 56 Z" fill={W.dark} />

      {/* 3. TOPO (Superfície) */}
      <path
        d="M 32 0 L 64 16 L 32 32 L 0 16 Z"
        fill={W.light}
        stroke="#8B5E3C"
        strokeWidth="0.5"
      />

      {/* Detalhe: Frente Vidro/Vitrine (Opcional, vamos manter madeira sólida com veios) */}
      <path d="M 4 20 L 28 32" stroke={W.dark} strokeWidth="1" opacity="0.4" />
      <path d="M 4 24 L 28 36" stroke={W.dark} strokeWidth="1" opacity="0.4" />

      {/* Se tiver comida, desenha pratinhos no topo */}
      {hasFood && (
        <g transform="translate(32, 16)">
          {/* Prato 1 */}
          <ellipse
            cx="-8"
            cy="-4"
            rx="6"
            ry="3"
            fill="white"
            stroke="#ccc"
            strokeWidth="0.5"
          />

          {/* Prato 2 */}
          <ellipse
            cx="8"
            cy="4"
            rx="6"
            ry="3"
            fill="white"
            stroke="#ccc"
            strokeWidth="0.5"
          />

          {/* Brilho */}
          <circle cx="0" cy="0" r="1" fill="gold">
            <animate
              attributeName="opacity"
              values="0;1;0"
              dur="1.5s"
              repeatCount="indefinite"
            />
          </circle>
        </g>
      )}
    </svg>
  );
}

/**
 * MESA DE JANTAR
 */
export function TableSVG({
  occupied,
  w = 64,
  h = 50,
}: {
  occupied: boolean;
  w?: number;
  h?: number;
}) {
  // Mesa redonda ou quadrada? Quadrada é mais fácil de encaixar no tile.
  return (
    <svg
      viewBox="0 0 64 50"
      width={w}
      height={h}
      style={{ overflow: "visible" }}
    >
      {/* Pés (simples linhas grossas ou retângulos) */}
      {/* Pé Traseiro (quase oculto) */}
      <path d="M 30 16 L 30 36 L 34 36 L 34 16" fill={W.dark} />
      {/* Pé Esquerdo */}
      <path d="M 4 14 L 4 34 L 8 34 L 8 16" fill={W.med} />
      {/* Pé Direito */}
      <path d="M 56 14 L 56 34 L 60 34 L 60 16" fill={W.med} />
      {/* Pé Frontal */}
      <path d="M 30 28 L 30 48 L 34 48 L 34 30" fill={W.light} />
      {/* TOPO DA MESA (Losango) */}
      {/* Um pouco menor que o tile cheio para dar espaço para cadeiras */}
      <path
        d="M 32 4 L 60 18 L 32 32 L 4 18 Z"
        fill="#F5F5F5"
        stroke="#E0E0E0"
        strokeWidth="1"
      />{" "}
      {/* Toalha Branca */}
      {/* Sombra/Borda da toalha */}
      <path
        d="M 32 32 L 60 18 L 60 20 L 32 34 L 4 20 L 4 18 Z"
        fill="#E0E0E0"
      />
      {/* Detalhe: Vaso ou Centro de Mesa */}
      <circle cx="32" cy="18" r="4" fill="#8D6E63" />
      <path d="M 32 18 L 32 10" stroke="#4CAF50" strokeWidth="2" />{" "}
      {/* Planta */}
      {occupied && (
        // Pratos na mesa
        <g>
          <ellipse
            cx="20"
            cy="22"
            rx="5"
            ry="2.5"
            fill="#FFF"
            stroke="#ccc"
            strokeWidth="0.5"
          />
          <ellipse
            cx="44"
            cy="22"
            rx="5"
            ry="2.5"
            fill="#FFF"
            stroke="#ccc"
            strokeWidth="0.5"
          />
        </g>
      )}
    </svg>
  );
}

/**
 * CADEIRA
 */
export function ChairSVG({ w = 32 }: { w?: number }) {
  // Cadeira simples de madeira
  return (
    <svg viewBox="0 0 32 48" width={w} style={{ overflow: "visible" }}>
      {/* Encosto */}
      <path
        d="M 8 0 L 24 8 L 24 24 L 8 16 Z"
        fill={W.med}
        stroke={W.dark}
        strokeWidth="0.5"
      />
      {/* Assento */}
      <path d="M 8 16 L 24 24 L 16 28 L 0 20 Z" fill={W.light} />
      {/* Pés */}
      <path d="M 8 20 L 8 36" stroke={W.dark} strokeWidth="2" />
      <path d="M 24 24 L 24 40" stroke={W.dark} strokeWidth="2" />
      <path d="M 0 20 L 0 32" stroke={W.dark} strokeWidth="2" />
    </svg>
  );
}
