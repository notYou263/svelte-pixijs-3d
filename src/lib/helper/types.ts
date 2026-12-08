import type { Container3D, Container3DOptions, PointData3D } from '@pixi/3d';
import type { AxesHelper3D } from './AxesHelper3D.js';
import type { AngleHelper3D } from './AngleHelper3D.js';
import type { Vector3Like } from '../util/data-types.js';

export interface AxesHelperProps {
	instance?: AxesHelper3D;
	parent?: Container3D;
	length?: number;
	thickness?: number;
	xray?: boolean;
}

export interface AngleHelperProps extends Omit<Container3DOptions, 'position'> {
	instance?: AngleHelper3D;
	parent?: Container3D;
	position?: Vector3Like;
	radius?: number;
	thickness?: number;
	radians?: number;
	wedge?: boolean;
	head?: boolean;
	color?: number;
	opacity?: number;
	xray?: boolean;
	axis?: PointData3D;
	from?: PointData3D;
}
