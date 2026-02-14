import React from "react";

// Props para controlar estado visual
interface StoveSVGProps {
  cooking: boolean;
  ready: boolean;
  w?: number;
  h?: number;
}

export function StoveSVG({ cooking, ready, w = 64, h = 80 }: StoveSVGProps) {
  // Cores Isométricas
  const c = {
    top: "#E0E0E0", // Topo (Claro)
    sideRight: "#BDBDBD", // Lado Direito (Médio) - Onde fica o painel/forno neste ângulo
    sideLeft: "#9E9E9E", // Lado Esquerdo (Escuro/Sombra)
    accent: "#424242", // Detalhes escuros (vidro, grade)
    fire: "#FF5722", // Fogo
  };

  // Dimensões relativas ao ViewBox 0 0 64 80
  // Tile base: 64x32 (centro 32,16)
  // Altura do corpo: 40px

  return (
    <svg
      viewBox="0 0 64 90"
      width={w}
      height={h}
      style={{ overflow: "visible" }}
    >
      <defs>
        <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
          <path
            d="M 8 0 L 0 0 0 8"
            fill="none"
            stroke="black"
            strokeWidth="0.5"
          />
        </pattern>
        <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#404040" />
          <stop offset="100%" stopColor="#101010" />
        </linearGradient>
      </defs>

      {/* --- ESTRUTURA BLOCADA 3D --- */}

      {/* 1. Face Esquerda (Lateral escura) */}
      {/* Baseada em projeção iso: desce verticalmente das pontas esquerda e inferior do losango do topo */}
      <path d="M 0 24 L 32 40 L 32 80 L 0 64 Z" fill={c.sideLeft} />

      {/* 2. Face Direita (Frente principal com forno) */}
      <path d="M 32 40 L 64 24 L 64 64 L 32 80 Z" fill={c.sideRight} />

      {/* 3. Topo (Superfície com queimadores) - Losango */}
      <path
        d="M 32 8 L 64 24 L 32 40 L 0 24 Z"
        fill={c.top}
        stroke="#CFD8DC"
        strokeWidth="1"
      />

      {/* --- DETALHES --- */}

      {/* Porta do Forno (Na face Direita) */}
      {/* Deformada para acompanhar a perspectiva */}
      <path
        d="M 36 44 L 60 32 L 60 58 L 36 70 Z"
        fill="url(#glassGrad)"
        stroke="#616161"
        strokeWidth="1"
      />

      {/* Botões (Na face Direita, acima do forno) */}
      <circle cx="40" cy="38" r="1.5" fill="#333" />
      <circle cx="45" cy="35.5" r="1.5" fill="#333" />
      <circle cx="50" cy="33" r="1.5" fill="#333" />
      <circle cx="55" cy="30.5" r="1.5" fill="#333" />

      {/* Queimadores (No Topo) - Elipses achatadas */}
      <ellipse
        cx="32"
        cy="24"
        rx="12"
        ry="6"
        fill="None"
        stroke={c.accent}
        strokeWidth="1"
      />
      <ellipse
        cx="32"
        cy="24"
        rx="3"
        ry="1.5"
        fill={cooking ? c.fire : "#555"}
      />

      <circle cx="16" cy="24" r="1" fill="#999" />
      <circle cx="48" cy="24" r="1" fill="#999" />

      {/* Grades do fogão (linhas cruzadas no topo) */}
      <path
        d="M 20 18 L 44 30"
        stroke={c.accent}
        strokeWidth="1"
        opacity="0.5"
      />
      <path
        d="M 44 18 L 20 30"
        stroke={c.accent}
        strokeWidth="1"
        opacity="0.5"
      />

      {/* --- EFEITOS DE ESTADO --- */}

      {/* Cozinhando: Fumaça/Vapor estilizado */}
      {cooking && (
        <g style={{ animation: "floatY 1s infinite ease-in-out" }}>
          <path
            d="M 28 10 Q 32 0 36 10 T 32 20"
            stroke="white"
            strokeWidth="2"
            fill="none"
            opacity="0.4"
          />
          <path
            d="M 32 12 Q 36 2 40 12"
            stroke="white"
            strokeWidth="2"
            fill="none"
            opacity="0.3"
            transform="translate(4, -5)"
          />
        </g>
      )}

      {/* Pronto: Brilho/Star */}
      {ready && (
        <g transform="translate(32, 0)">
          <path
            d="M 0 -10 L 2 -2 L 10 0 L 2 2 L 0 10 L -2 2 L -10 0 L -2 -2 Z"
            fill="gold"
            stroke="orange"
            strokeWidth="0.5"
          >
            <animateTransform
              attributeName="transform"
              type="scale"
              values="0.8;1.2;0.8"
              dur="1s"
              repeatCount="indefinite"
            />
          </path>
        </g>
      )}
    </svg>
  );
}
