import type { Container3D } from '@pixi/3d';
import type { AxesHelper3D } from './AxesHelper3D.js';

export interface AxesHelperProps {
  instance?: AxesHelper3D;
  parent?: Container3D;
  length?: number;
  thickness?: number;
  xray?: boolean;
}