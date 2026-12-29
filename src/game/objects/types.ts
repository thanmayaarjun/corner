import type { VoxelModel } from './voxel';

export type AssetCategory = 'Furniture' | 'Decor' | 'Nature' | 'Architecture' | 'Interactive' | 'Shapes';

/** Furniture is a long list, so it is sorted into these. */
export const FURNITURE_GROUPS = ['Seating', 'Beds', 'Tables', 'Storage', 'Kitchen', 'Bathroom', 'Leisure'] as const;
export type FurnitureGroup = (typeof FURNITURE_GROUPS)[number];

export interface AssetLight { color: string; intensity: number; at: [number, number, number] }

type Build = (m: VoxelModel, c: Record<string, number>) => void;
/** The piece that moves when an object turns on: a door leaf, a chest lid. Coordinates match `build`. */
export interface MovingPart {
  build: Build;
  pivot: [number, number, number];
  /** Degrees. */
  turn?: [number, number, number];
  shift?: [number, number, number];
  scale?: [number, number, number];
  /** Swings back and forth and settles, like a bell. */
  ring?: boolean;
}

export interface AssetDef {
  id: string;
  name: string;
  category: AssetCategory;
  /** Furniture only. */
  group?: FurnitureGroup;
  /** Extra search words. */
  tags: string;
  /** Floor assets originate at bottom centre; wall assets at bottom centre of their back face. */
  mount: 'floor' | 'wall';
  /** Named, recolourable slots with their defaults. */
  colors: Record<string, string>;
  light?: AssetLight;
  /** Wall assets that always reach the floor, such as doors. */
  grounded?: boolean;
  /** Wall assets that other things can stand on. */
  holds?: boolean;
  /** Draws everything except the moving part, which is added on top. */
  build: Build;
  moving?: MovingPart;
  /** Editing aid: never drawn in Play or in thumbnails of a world. */
  helper?: boolean;
}
