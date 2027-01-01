import * as THREE from 'three';

export type LootType = 'MEDKIT' | 'AMMO' | 'ADRENALINE';

export interface LootDrop {
  type: LootType;
  mesh: THREE.Group;
  life: number;
}

export function maybeSpawnLootDrop(
  scene: THREE.Scene,
  pos: THREE.Vector3,
  list: LootDrop[],
  forceDrop = false
) {
  // 28% drop chance from regular zombies, 100% from bosses
  if (!forceDrop && Math.random() > 0.28) return;

  const roll = Math.random();
  const type: LootType = roll < 0.42 ? 'AMMO' : roll < 0.8 ? 'MEDKIT' : 'ADRENALINE';

  const group = new THREE.Group();
  group.position.set(pos.x, 0.55, pos.z);

  const colorMap: Record<LootType, number> = {
    MEDKIT: 0x22ff44,
    AMMO: 0xffaa00,
    ADRENALINE: 0x00ccff,
  };

  const box = new THREE.Mesh(
    type === 'ADRENALINE'
      ? new THREE.CylinderGeometry(0.08, 0.08, 0.42, 10)
      : new THREE.BoxGeometry(0.38, 0.28, 0.38),
    new THREE.MeshStandardMaterial({
      color: colorMap[type],
      emissive: colorMap[type],
      emissiveIntensity: 0.7,
      roughness: 0.3,
    })
  );

  const glow = new THREE.PointLight(colorMap[type], 3.5, 6);
  group.add(box, glow);
  scene.add(group);

  list.push({
    type,
    mesh: group,
    life: 25.0, // Disappears after 25 seconds if uncollected
  });
}

export function updateLootDrops(
  scene: THREE.Scene,
  playerPos: THREE.Vector3,
  list: LootDrop[],
  dt: number,
  now: number,
  onCollect: (type: LootType) => void
) {
  for (let i = list.length - 1; i >= 0; i--) {
    const item = list[i];
    item.life -= dt;
    item.mesh.rotation.y += 2.2 * dt;
    item.mesh.position.y = 0.55 + Math.sin(now * 0.004 + i) * 0.12;

    const dist = Math.hypot(playerPos.x - item.mesh.position.x, playerPos.z - item.mesh.position.z);
    if (dist < 1.55) {
      onCollect(item.type);
      scene.remove(item.mesh);
      list.splice(i, 1);
      continue;
    }

    if (item.life <= 0) {
      scene.remove(item.mesh);
      list.splice(i, 1);
    }
  }
}
