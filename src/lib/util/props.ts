import * as PIXI3D from '@pixi/3d';
import { isVector3, parseVector3, type Vector3Like } from './data-types.js';

export interface ApplyPropsOptions<T> {
  apply?: Record<string, (value: any, instance: T) => void>;
  onApply?: (prop: string, value: any) => void;
}

export function createApplyProps<T, P extends Record<string, any> = any>(instance: T, opts?: ApplyPropsOptions<T>) {
  const defaultApply = opts?.apply;
  return {
    applyProps: (props: P) => applyProps(instance, props as Record<string, any>, defaultApply),
    applyProp: (prop: string, value: any) => {
      applyProp(instance, prop, value, defaultApply?.[prop]);
      opts?.onApply?.(prop, value);
    },
  };
}

export function applyProps<T>(instance: T, props: Record<string, any>, apply?: Record<string, (value: any, instance: T) => void>) {
  for (const [prop, value] of Object.entries(props)) {
    applyProp(instance, prop, value, apply?.[prop]);
  }
}

export function applyProp<T>(instance: any, prop: string | null, value: any, apply?: (value: any, instance: T) => void) {
  if (!instance || value === undefined) {
    return;
  }
  if (prop === null) {
    apply?.(value, instance);
    return;
  }

  const instanceValue = instance[prop];
  if (instanceValue === value) {
    return;
  }

  if (apply) {
    apply(value, instance);
    return;
  }

  // Handle Vector3 / position / rotation / scale objects
  if (
    (prop === 'position' || prop === 'rotation' || prop === 'angle' || prop === 'scale' || prop === 'pivot') &&
    (Array.isArray(value) || typeof value === 'number' || (value && typeof value === 'object'))
  ) {
    if (instanceValue && typeof instanceValue.set === 'function') {
      parseVector3(value as Vector3Like, instanceValue);
      return;
    } else {
      instance[prop] = value;
    }
  } else {
    instance[prop] = value;
  }
}
