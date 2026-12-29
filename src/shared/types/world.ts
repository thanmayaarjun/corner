/**
 * The world document. The website, editor, play view and storage all
 * read and write this one shape. Bump SCHEMA_VERSION on breaking changes and
 * add a migration in shared/storage/worldSchema.ts.
 *
 * Units: 1 = one voxel. The room interior spans -48..48 on X and Z, floor at Y=0.
 */
export const SCHEMA_VERSION = 1;

export type Vec3 = [number, number, number];

export type WallPattern = 'plain' | 'stripes' | 'panel' | 'tiles' | 'dots' | 'brick' | 'botanical';
export type FloorPattern = 'plain' | 'planks' | 'checker' | 'tiles' | 'grass';
export type LightingId = 'bright' | 'golden' | 'overcast' | 'dusk' | 'night';
export type SkyId = 'plain' | 'clouds' | 'stars' | 'sunset';
export type CameraId = 'standard' | 'wide' | 'low' | 'top';

export interface WallSurface { color: string; pattern: WallPattern }
export interface FloorSurface { color: string; pattern: FloorPattern }

/** Adjustments on top of the chosen lighting preset. Anything missing follows the preset. */
export interface LightTuning {
  /** Multipliers of the preset: 1 leaves it alone. */
  ambient?: number;
  sun?: number;
  lamps?: number;
  glow?: number;
  sunColor?: string;
  /** Degrees: compass direction, and height above the horizon. */
  sunAngle?: number;
  sunHeight?: number;
  shadows?: boolean;
  /** 0 is crisp. */
  shadowBlur?: number;
}

export interface WorldEnvironment {
  themeId: string | null;
  background: string;
  sky?: SkyId;
  lighting: LightingId;
  light?: LightTuning;
  camera: CameraId;
  showWalls: boolean;
  leftWall: WallSurface;
  rightWall: WallSurface;
  floor: FloorSurface;
  grid: { visible: boolean; size: number };
}

/** Surface finish. An object without one uses the plain matte look. All values run 0..1, glow 0..2. */
export interface ObjectMaterial { roughness: number; metalness: number; opacity: number; glow: number }
/** Light given off by an object. Lamps have their own defaults, used when this is missing. */
export interface ObjectLight { on: boolean; color: string; brightness: number }

/** What sets a rule off. All but `start` and `all` happen to the object that owns the rule. */
export type TriggerId = 'click' | 'near' | 'enter' | 'leave' | 'on' | 'off' | 'all' | 'start';
/** What a rule does to its target. This list is closed on purpose: worlds carry data, never code. */
export type ActionId = 'toggle' | 'on' | 'off' | 'show' | 'hide' | 'collect' | 'say' | 'teleport' | 'finish';
export interface Rule {
  id: string;
  when: TriggerId;
  do: ActionId;
  /** Object id. Missing means the object that owns the rule. */
  target?: string;
  /** For `say` and `finish`. */
  text?: string;
  /** Runs only while every one of these is on, open or collected. */
  needs?: string[];
  /** Said instead when `needs` isn't met. */
  otherwise?: string;
  /** Seconds. */
  delay?: number;
  once?: boolean;
}

/** How an object moves between off and on. `part` uses the moving part built into the model, such as a door leaf. */
export type MotionId = 'none' | 'part' | 'swing' | 'turn' | 'slide' | 'rise';
/** Amount is degrees for swing and turn, voxels for slide and rise. */
export interface Motion { kind: MotionId; amount: number; seconds: number }

export type LoopId = 'none' | 'spin' | 'bob' | 'sway' | 'pulse' | 'flicker';
export interface Loop { kind: LoopId; speed: number; amount: number; /** Only while the object is on. */ whileOn?: boolean }

/** How an object behaves in Play. Anything missing follows the asset's own defaults. */
export interface ObjectPlay {
  rules?: Rule[];
  motion?: Motion;
  loop?: Loop;
  startOn?: boolean;
  /** Seconds after which it switches itself off again; 0 stays on. */
  resetAfter?: number;
  /** Whether it blocks someone walking. */
  solid?: boolean;
}

/** World-wide play settings. */
export interface WorldPlay {
  /** A character walks around. On unless false. */
  walk?: boolean;
  /** `near`: the character must get close to use things. */
  reach?: 'any' | 'near';
}

export interface WorldObject {
  id: string;
  assetId: string;
  name?: string;
  position: Vec3;
  /** Euler rotation in degrees. */
  rotation: Vec3;
  scale: Vec3;
  /** Overrides for the asset's named colour slots. */
  colors?: Record<string, string>;
  material?: ObjectMaterial;
  light?: ObjectLight;
  play?: ObjectPlay;
  visible?: boolean;
  locked?: boolean;
}

export interface World {
  schemaVersion: number;
  id: string;
  name: string;
  description?: string;
  createdAt: number;
  modifiedAt: number;
  environment: WorldEnvironment;
  play?: WorldPlay;
  objects: WorldObject[];
}
