import * as THREE from 'three';
import { ZombieEntity } from './entities';

export interface DetachedLimb {
  mesh: THREE.Object3D;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
}

const bloodPools: THREE.Mesh[] = [];
const MAX_POOLS = 55;

export function spawnBloodPool(scene: THREE.Scene, pos: THREE.Vector3, scale = 1.0) {
  const radius = (0.45 + Math.random() * 0.45) * scale;
  const geo = new THREE.CircleGeometry(radius, 14);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x3b0202,
    roughness: 0.15, // Wet glossy blood reflection under flashlight
    metalness: 0.2,
    depthWrite: false,
  });

  const pool = new THREE.Mesh(geo, mat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(pos.x, 0.015, pos.z);
  scene.add(pool);

  bloodPools.push(pool);
  if (bloodPools.length > MAX_POOLS) {
    const oldest = bloodPools.shift();
    if (oldest) scene.remove(oldest);
  }
}

export function clearBloodPools(scene: THREE.Scene) {
  bloodPools.forEach((p) => scene.remove(p));
  bloodPools.length = 0;
}

export function tryDismemberZombie(
  scene: THREE.Scene,
  zombie: ZombieEntity,
  hitPoint: THREE.Vector3,
  damage: number,
  detachedList: DetachedLimb[]
) {
  // Only heavy hits or headshots blow off parts
  if (damage < 55 && hitPoint.y <= 1.55) return;

  const worldPos = new THREE.Vector3();

  // Blow off head on lethal/heavy headshot
  if (hitPoint.y > 1.55 && zombie.head.visible && zombie.hp <= 40) {
    zombie.head.getWorldPosition(worldPos);
    zombie.head.visible = false;

    const flyingHead = zombie.head.clone();
    flyingHead.visible = true;
    flyingHead.position.copy(worldPos);
    scene.add(flyingHead);

    detachedList.push({
      mesh: flyingHead,
      vel: new THREE.Vector3((Math.random() - 0.5) * 4, 3.8, (Math.random() - 0.5) * 4),
      rotVel: new THREE.Vector3(6, 5, 4),
      life: 3.5,
    });
    spawnBloodPool(scene, zombie.mesh.position, 1.3);
    return;
  }

  // Blow off left or right arm on heavy torso/side blast
  const side = Math.random() > 0.5 ? zombie.leftArm : zombie.rightArm;
  if (side.visible && damage >= 65) {
    side.getWorldPosition(worldPos);
    side.visible = false;

    const flyingArm = side.clone();
    flyingArm.visible = true;
    flyingArm.position.copy(worldPos);
    scene.add(flyingArm);

    detachedList.push({
      mesh: flyingArm,
      vel: new THREE.Vector3((Math.random() - 0.5) * 5, 2.8, (Math.random() - 0.5) * 5),
      rotVel: new THREE.Vector3(8, 3, 6),
      life: 3.0,
    });
    spawnBloodPool(scene, zombie.mesh.position, 0.9);
  }
}
