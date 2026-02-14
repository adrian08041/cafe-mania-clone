export type TileType = "floor" | "wall" | "door" | "window";

export interface Decoration {
  id: string;
  type: "decoration";
  decorationId: string; // ID from EQUIPMENT
  x: number;
  y: number;
}

export interface PlacedItem {
  id: string; // Unique instance ID
  equipmentId: string; // Prototype ID (e.g. "stove-1")
  type: "stove" | "counter" | "table" | "decoration";
  x: number;
  y: number;
  rotation: 0 | 1 | 2 | 3;
}
