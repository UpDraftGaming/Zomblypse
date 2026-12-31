import * as THREE from 'three';

export type ThrowableId = 'FLARE' | 'GRENADE' | 'MOLOTOV';

export interface ThrowableDef {
  id: ThrowableId;
  key: string;
  name: string;
  unlockLevel: number;
  fuseTime: number;
  radius: number;
  damage: number;
  color: number;
}

export const THROWABLES: Record<ThrowableId, ThrowableDef> = {
  FLARE: {
    id: 'FLARE',
    key: '5',
    name: 'RED ROAD FLARE',
    unlockLevel: 1,
    fuseTime: 10.0, // Burns for 10s, illuminating & distracting zombies
    radius: 12,
    damage: 0,
    color: 0xff1122,
  },
  GRENADE: {
    id: 'GRENADE',
    key: '6',
    name: 'M67 FRAG GRENADE',
    unlockLevel: 3,
    fuseTime: 2.2,
    radius: 8.5,
    damage: 260,
    color: 0xffaa00,
  },
  MOLOTOV: {
    id: 'MOLOTOV',
    key: '7',
    name: 'MOLOTOV COCKTAIL',
    unlockLevel: 4,
    fuseTime: 0.4, // Shatters quickly and burns for 6s
    radius: 7.0,
    damage: 65, // Damage per second
    color: 0xff5500,
  },
};

export const THROWABLE_ORDER: ThrowableId[] = ['FLARE', 'GRENADE', 'MOLOTOV'];

export interface ActiveThrowable {
  type: ThrowableId;
  mesh: THREE.Group;
  light: THREE.PointLight;
  vel: THREE.Vector3;
  timer: number;
  burning: boolean;
}

export function launchThrowable(
  scene: THREE.Scene,
  camera: THREE.Camera,
  type: ThrowableId,
  list: ActiveThrowable[]
) {
  const def = THROWABLES[type];
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: type === 'FLARE' ? 0xaa1111 : type === 'GRENADE' ? 0x2d3b28 : 0x553311,
    roughness: 0.5,
  });

  const body = new THREE.Mesh(
    type === 'GRENADE'
      ? new THREE.SphereGeometry(0.11, 10, 10)
      : new THREE.CylinderGeometry(0.04, 0.04, 0.26, 8),
    bodyMat
  );
  group.add(body);

  const light = new THREE.PointLight(def.color, type === 'FLARE' ? 14 : 2, def.radius * 2.2);
  group.add(light);

  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  group.position.copy(camera.position).addScaledVector(dir, 0.7);
  group.position.y -= 0.2;

  const vel = dir.multiplyScalar(14);
  vel.y += 4.2;

  scene.add(group);
  list.push({
    type,
    mesh: group,
    light,
    vel,
    timer: def.fuseTime,
    burning: type === 'FLARE',
  });
}
