/*
 * Adapted from PixiJS 3D's Theme Kit AngleHelper:
 * https://github.com/pixijs/3d/tree/main/examples/shared/theme/AngleHelper.ts
 * Copyright (c) 2026 PixiJS
 *
 * MIT License
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

import {
	ConeGeometry,
	Container3D,
	FlatMaterial,
	Geometry3D,
	Mesh3D,
	Quaternion,
	Vector3
} from '@pixi/3d';
import type { Container3DOptions, Destroy3DOptions, PointData3D } from '@pixi/3d';

export interface AngleHelper3DOptions extends Omit<Container3DOptions, 'parent'> {
	parent: Container3D;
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

const ARC_SEGMENTS = 48;
const ARC_SIDES = 6;
const WEDGE_OPACITY = 0.22;
const HEAD_LENGTH = 4;
const HEAD_WIDTH = 3;
const UP = { x: 0, y: 1, z: 0 };
const LOCAL_Z = { x: 0, y: 0, z: 1 };

export class AngleHelper3D extends Container3D {
	private readonly arc: Geometry3D;
	private readonly arcMesh: Mesh3D;
	private readonly wedge: Geometry3D | null;
	private readonly wedgeMesh: Mesh3D | null;
	private readonly headGeometry: ConeGeometry | null;
	private readonly headMesh: Mesh3D | null;
	private readonly mainMaterial: FlatMaterial;
	private readonly wedgeMaterial: FlatMaterial | null;
	private readonly meshes: Mesh3D[] = [];
	private readonly geometries: Geometry3D[] = [];
	private _radius: number;
	private _thickness: number;
	private _radians: number;
	private _color: number;
	private _opacity: number;
	private readonly start = new Vector3();
	private readonly wanted = new Vector3();
	private readonly axis = new Vector3();
	private readonly twist = new Quaternion();
	private readonly direction = new Vector3();

	constructor({
		radius = 1,
		thickness = 0.03,
		radians = 0,
		wedge = true,
		head = true,
		color = 0xff5c9a,
		opacity = 1,
		xray = false,
		axis,
		from,
		parent,
		...containerOptions
	}: AngleHelper3DOptions) {
		validatePositive(radius, 'radius');
		validatePositive(thickness, 'thickness');
		validateAngle(radians);
		validateOpacity(opacity);
		if ((axis === undefined) !== (from === undefined)) {
			throw new TypeError('AngleHelper axis and from must be provided together.');
		}
		if (axis && from) validateAxisAndFrom(axis, from);

		super({ ...containerOptions, parent, eventMode: 'none' });

		this._radius = radius;
		this._thickness = thickness;
		this._radians = radians;
		this._color = color;
		this._opacity = opacity;
		this.mainMaterial = createMaterial(color, opacity, xray);
		this.wedgeMaterial = wedge ? createMaterial(color, opacity * WEDGE_OPACITY, xray) : null;

		const arcVertices = (ARC_SEGMENTS + 1) * ARC_SIDES;
		this.arc = new Geometry3D({
			positions: new Float32Array(arcVertices * 3),
			normals: planeNormals(arcVertices),
			indices: createTubeIndices(),
			dynamic: true
		});
		this.geometries.push(this.arc);
		this.arcMesh = this.addMesh(this.arc, this.mainMaterial);

		this.wedge = wedge
			? new Geometry3D({
					positions: new Float32Array((ARC_SEGMENTS + 2) * 3),
					normals: planeNormals(ARC_SEGMENTS + 2),
					indices: createFanIndices(),
					dynamic: true
				})
			: null;
		if (this.wedge) this.geometries.push(this.wedge);
		this.wedgeMesh =
			this.wedge && this.wedgeMaterial ? this.addMesh(this.wedge, this.wedgeMaterial) : null;

		this.headGeometry = head
			? new ConeGeometry({ radius: 1, height: 1, radialSegments: 16 })
			: null;
		if (this.headGeometry) this.geometries.push(this.headGeometry);
		this.headMesh = this.headGeometry ? this.addMesh(this.headGeometry, this.mainMaterial) : null;

		if (axis && from) this.setAxis(axis, from);
		this.build();
	}

	get radians(): number {
		return this._radians;
	}

	set radians(value: number) {
		validateAngle(value);
		if (this.destroyed || value === this._radians) return;
		this._radians = value;
		this.build();
	}

	get radius(): number {
		return this._radius;
	}

	set radius(value: number) {
		validatePositive(value, 'radius');
		if (this.destroyed || value === this._radius) return;
		this._radius = value;
		this.build();
	}

	get thickness(): number {
		return this._thickness;
	}

	set thickness(value: number) {
		validatePositive(value, 'thickness');
		if (this.destroyed || value === this._thickness) return;
		this._thickness = value;
		this.build();
	}

	get color(): number {
		return this._color;
	}

	set color(value: number) {
		if (this.destroyed || value === this._color) return;
		this._color = value;
		this.mainMaterial.baseColor = value;
		if (this.wedgeMaterial) this.wedgeMaterial.baseColor = value;
	}

	get opacity(): number {
		return this._opacity;
	}

	set opacity(value: number) {
		validateOpacity(value);
		if (this.destroyed || value === this._opacity) return;
		this._opacity = value;
		this.mainMaterial.alpha = value;
		if (this.wedgeMaterial) this.wedgeMaterial.alpha = value * WEDGE_OPACITY;
	}

	public setAxis(axis: PointData3D, from: PointData3D): this {
		validateAxisAndFrom(axis, from);
		if (this.destroyed) return this;
		this.axis.copyFrom(axis);
		this.axis.normalize();

		this.wanted.copyFrom(from).addScaledVector(this.axis, -this.axis.dot(from));
		this.wanted.normalize();

		this.quaternion.setFromUnitVectors(LOCAL_Z, this.axis);
		this.start.set(1, 0, 0).applyQuaternion(this.quaternion);
		const cosine = this.start.dot(this.wanted);
		const sine = this.axis.dot(this.start.cross(this.wanted));
		this.quaternion.premultiply(this.twist.setFromAxisAngle(this.axis, Math.atan2(sine, cosine)));

		return this;
	}

	public override destroy(options?: Destroy3DOptions): void {
		if (this.destroyed) return;

		for (const mesh of this.meshes) mesh.destroy();
		for (const geometry of this.geometries) geometry.destroy(true);
		this.mainMaterial.destroy();
		this.wedgeMaterial?.destroy();
		super.destroy(options);
	}

	private addMesh(geometry: Geometry3D, material: FlatMaterial): Mesh3D {
		const mesh = new Mesh3D({
			geometry,
			material,
			castShadow: false,
			receiveShadow: false,
			eventMode: 'none',
			parent: this
		});
		this.meshes.push(mesh);
		return mesh;
	}

	private build(): void {
		if (this.destroyed) return;

		const angle = this._radians;
		const radius = this._radius;
		const turn = Math.sign(angle);
		const headAngle = this.headMesh
			? Math.min((this._thickness * HEAD_LENGTH) / radius, Math.abs(angle) / 2) * turn
			: 0;
		const headLength = Math.abs(headAngle) * radius;
		const sweep = angle - headAngle;
		const positions = this.arc.positions;
		const halfThickness = this._thickness / 2;

		for (let i = 0; i <= ARC_SEGMENTS; i++) {
			const arcAngle = (sweep * i) / ARC_SEGMENTS;
			const cosine = Math.cos(arcAngle);
			const sine = Math.sin(arcAngle);

			for (let j = 0; j < ARC_SIDES; j++) {
				const sideAngle = (j / ARC_SIDES) * Math.PI * 2 * turn;
				const outerRadius = radius + Math.cos(sideAngle) * halfThickness;
				const offset = (i * ARC_SIDES + j) * 3;

				positions[offset] = cosine * outerRadius;
				positions[offset + 1] = sine * outerRadius;
				positions[offset + 2] = Math.sin(sideAngle) * halfThickness;
			}
		}
		this.arc.attributes.aPosition.buffer.update();

		if (this.wedge) {
			const wedgePositions = this.wedge.positions;
			wedgePositions.fill(0, 0, 3);
			for (let i = 0; i <= ARC_SEGMENTS; i++) {
				const wedgeAngle = (angle * i) / ARC_SEGMENTS;
				const offset = (i + 1) * 3;

				wedgePositions[offset] = Math.cos(wedgeAngle) * radius;
				wedgePositions[offset + 1] = Math.sin(wedgeAngle) * radius;
				wedgePositions[offset + 2] = 0;
			}
			this.wedge.attributes.aPosition.buffer.update();
		}

		const visible = turn !== 0;
		this.arcMesh.visible = visible;
		if (this.wedgeMesh) this.wedgeMesh.visible = visible;
		if (!this.headMesh) return;
		this.headMesh.visible = visible;
		if (!visible) return;

		this.direction.set(-Math.sin(sweep) * turn, Math.cos(sweep) * turn, 0);
		this.headMesh.quaternion.setFromUnitVectors(UP, this.direction);
		this.headMesh.scale.set(halfThickness * HEAD_WIDTH, headLength, halfThickness * HEAD_WIDTH);
		this.headMesh.position.set(
			Math.cos(sweep) * radius + (this.direction.x * headLength) / 2,
			Math.sin(sweep) * radius + (this.direction.y * headLength) / 2,
			0
		);
	}
}

function createMaterial(color: number, alpha: number, xray: boolean): FlatMaterial {
	const material = new FlatMaterial({
		baseColor: color,
		alphaMode: 'blend',
		alpha,
		doubleSided: true,
		fog: false
	});
	if (xray) material.state.depthTest = false;
	return material;
}

function planeNormals(vertices: number): Float32Array {
	const normals = new Float32Array(vertices * 3);
	for (let i = 2; i < normals.length; i += 3) normals[i] = 1;
	return normals;
}

function createTubeIndices(): Uint16Array {
	const indices = new Uint16Array(ARC_SEGMENTS * ARC_SIDES * 6);
	let offset = 0;

	for (let i = 0; i < ARC_SEGMENTS; i++) {
		for (let j = 0; j < ARC_SIDES; j++) {
			const a = i * ARC_SIDES + j;
			const b = i * ARC_SIDES + ((j + 1) % ARC_SIDES);
			const c = a + ARC_SIDES;
			const d = b + ARC_SIDES;

			indices.set([a, c, b, b, c, d], offset);
			offset += 6;
		}
	}

	return indices;
}

function createFanIndices(): Uint16Array {
	const indices = new Uint16Array(ARC_SEGMENTS * 3);
	for (let i = 0; i < ARC_SEGMENTS; i++) indices.set([0, i + 1, i + 2], i * 3);
	return indices;
}

function validatePositive(value: number, name: string): void {
	if (!Number.isFinite(value) || value <= 0) {
		throw new RangeError(`AngleHelper ${name} must be a positive number.`);
	}
}

function validateAngle(value: number): void {
	if (!Number.isFinite(value)) {
		throw new RangeError('AngleHelper radians must be a finite number.');
	}
}

function validateOpacity(value: number): void {
	if (!Number.isFinite(value) || value < 0 || value > 1) {
		throw new RangeError('AngleHelper opacity must be between 0 and 1.');
	}
}

function validateAxisAndFrom(axis: PointData3D, from: PointData3D): void {
	const axisLength = Math.hypot(axis.x, axis.y, axis.z);
	if (!Number.isFinite(axisLength) || axisLength === 0) {
		throw new RangeError('AngleHelper axis must have finite, non-zero length.');
	}
	if (![from.x, from.y, from.z].every(Number.isFinite)) {
		throw new RangeError('AngleHelper from must contain finite values.');
	}

	const projection =
		(axis.x * from.x + axis.y * from.y + axis.z * from.z) / (axisLength * axisLength);
	const x = from.x - axis.x * projection;
	const y = from.y - axis.y * projection;
	const z = from.z - axis.z * projection;
	if (Math.hypot(x, y, z) === 0) {
		throw new RangeError('AngleHelper from must not be parallel to axis.');
	}
}
