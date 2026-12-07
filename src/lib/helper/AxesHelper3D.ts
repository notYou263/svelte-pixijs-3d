import {
  ConeGeometry,
  Container3D,
  CylinderGeometry,
  FlatMaterial,
  Mesh3D,
  SphereGeometry,
} from '@pixi/3d';
import type { Destroy3DOptions, Geometry3D } from '@pixi/3d';

export interface AxesHelper3DOptions {
  parent: Container3D;
  length?: number;
  thickness?: number;
  xray?: boolean;
}

const AXES = [
  { color: 0xff5c5c, direction: { x: 1, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: -Math.PI / 2 } },
  { color: 0x3fd47e, direction: { x: 0, y: 1, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
  { color: 0x3b9bff, direction: { x: 0, y: 0, z: 1 }, rotation: { x: Math.PI / 2, y: 0, z: 0 } },
] as const;

export class AxesHelper3D extends Container3D {
  private readonly geometries: Geometry3D[];
  private readonly materials: FlatMaterial[] = [];
  private readonly meshes: Mesh3D[] = [];

  constructor({ parent, length = 1, thickness = 0.04, xray = false }: AxesHelper3DOptions) {
    if (!Number.isFinite(length) || length <= 0) {
      throw new RangeError('AxesHelper length must be a positive number.');
    }
    if (!Number.isFinite(thickness) || thickness <= 0) {
      throw new RangeError('AxesHelper thickness must be a positive number.');
    }

    super({ parent, eventMode: 'none' });

    const headLength = Math.min(thickness * 4, length * 0.4);
    const shaftLength = length - headLength;
    const shaftGeometry = new CylinderGeometry({
      radiusTop: thickness / 2,
      radiusBottom: thickness / 2,
      height: shaftLength,
      radialSegments: 8,
    });
    const headGeometry = new ConeGeometry({
      radius: thickness * 1.5,
      height: headLength,
      radialSegments: 8,
    });
    const originGeometry = new SphereGeometry({ radius: thickness * 1.4 });

    this.geometries = [shaftGeometry, headGeometry, originGeometry];

    for (const axis of AXES) {
      const material = this.createMaterial(axis.color, xray);
      const positionAlongAxis = (distance: number) => ({
        x: axis.direction.x * distance,
        y: axis.direction.y * distance,
        z: axis.direction.z * distance,
      });
      this.addMesh(shaftGeometry, material, positionAlongAxis(shaftLength / 2), axis.rotation);
      this.addMesh(
        headGeometry,
        material,
        positionAlongAxis(shaftLength + headLength / 2),
        axis.rotation
      );
    }

    const originMaterial = this.createMaterial(0xf3f4f6, xray);
    this.addMesh(originGeometry, originMaterial, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
  }

  public override destroy(options?: Destroy3DOptions): void {
    if (this.destroyed) return;

    for (const mesh of this.meshes) mesh.destroy();
    for (const geometry of this.geometries) geometry.destroy(true);
    for (const material of this.materials) material.destroy();

    super.destroy(options);
  }

  private createMaterial(color: number, xray: boolean): FlatMaterial {
    const material = new FlatMaterial({
      baseColor: color,
      fog: false,
      alphaMode: xray ? 'blend' : 'opaque',
    });
    if (xray) material.state.depthTest = false;
    this.materials.push(material);
    return material;
  }

  private addMesh(
    geometry: Geometry3D,
    material: FlatMaterial,
    position: { x: number; y: number; z: number },
    rotation: { x: number; y: number; z: number }
  ): void {
    this.meshes.push(
      new Mesh3D({
        geometry,
        material,
        position,
        rotation,
        castShadow: false,
        receiveShadow: false,
        eventMode: 'none',
        parent: this,
      })
    );
  }
}