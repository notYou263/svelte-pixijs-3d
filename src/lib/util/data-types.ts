import { Vector3 } from '@pixi/3d';

export type Vector3Like =
  | number
  | [number, number, number]
  | { x: number; y: number; z: number }
  | Vector3;

export type EulerLike =
  | number
  | [number, number, number]
  | { x: number; y: number; z: number };

/**
 * Parses a value into a Vector3 or updates an existing object with .set(x, y, z)
 */
interface Vector3Target {
  set(x: number, y: number, z: number): unknown;
  copyFrom?: (value: any) => unknown;
}

export function parseVector3(val: Vector3Like, out?: Vector3Target): Vector3Target {
  const target = out ?? new Vector3();
  if (typeof val === 'number') {
    target.set(val, val, val);
  } else if (Array.isArray(val)) {
    target.set(val[0] ?? 0, val[1] ?? 0, val[2] ?? 0);
  } else if (val && typeof val === 'object' && 'x' in val) {
    const vector = val as { x?: number; y?: number; z?: number };
    target.set(vector.x ?? 0, vector.y ?? 0, vector.z ?? 0);
  } else if (val && typeof val === 'object' && typeof target.copyFrom === 'function' && 'copyFrom' in val) {
    target.copyFrom(val);
  }
  return target;
}

export function isVector3(val: unknown): val is Vector3 {
  return !!val && typeof val === 'object' && typeof (val as any).set === 'function';
}


