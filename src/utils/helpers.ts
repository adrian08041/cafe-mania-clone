import { useRef, useEffect } from "react";

/** Gera um ID único para entidades do jogo */
let idCounter = 0;
export function generateId(prefix: string = "entity"): string {
  idCounter++;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

/** Reset do counter (para novo jogo) */
export function resetIdCounter(): void {
  idCounter = 0;
}

/** Formata dinheiro */
export function formatMoney(amount: number): string {
  return `$${Math.floor(amount)}`;
}

/** Formata tempo em M:SS */
export function formatTime(seconds: number): string {
  const s = Math.ceil(seconds);
  if (s >= 60) {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }
  return `${s}s`;
}

/** Clamp valor entre min e max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Escolhe elemento aleatório de um array */
export function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

/** Hook para intervalo que limpa automaticamente */
export function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return;
    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}
