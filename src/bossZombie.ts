import * as THREE from 'three';

export interface BossEntity {
  mesh: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  hp: number;
  maxHp: number;
  speed: number;
  slamCooldown: number;
  walkPhase: number;
}

export function spawnAbominationBoss(
  scene: THREE.Scene,
  level: number,
  skinTex: THREE.Texture,
  clothesTex: THREE.Texture
): BossEntity {
  const root = new THREE.Group();

  const bossSkin = new THREE.MeshStandardMaterial({
    map: skinTex,
    color: 0x6b2828, // Blood-infused mutated flesh
    bumpMap: skinTex,
    bumpScale: 0.06,
    roughness: 0.65,
  });

  const armorMat = new THREE.MeshStandardMaterial({
    map: clothesTex,
    color: 0x151518,
    roughness: 0.9,
  });

  // Towering 10-foot hulking torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.68, 1.4, 10, 16), bossSkin);
  torso.position.set(0, 2.1, 0.15);
  torso.rotation.x = 0.25;
  torso.castShadow = true;
  root.add(torso);

  // Mutated shoulder tumors
  const tumor1 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), bossSkin);
  tumor1.position.set(-0.65, 2.75, 0.1);
  const tumor2 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), bossSkin);
  tumor2.position.set(0.68, 2.55, 0.2);
  root.add(tumor1, tumor2);

  // Deformed skull with 4 glowing orange-red eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), bossSkin);
  head.position.set(0, 3.15, 0.45);
  head.castShadow = true;

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff3300 });
  [
    [-0.14, 3.22, 0.82],
    [0.14, 3.22, 0.82],
    [-0.22, 3.1, 0.78],
    [0.22, 3.1, 0.78],
  ].forEach(([ex, ey, ez]) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
    eye.position.set(ex, ey, ez);
    root.add(eye);
  });
  root.add(head);

  // Massive clubbing arms
  const makeBossArm = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.88, 2.6, 0.2);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.5, 8, 12), bossSkin);
    arm.position.set(0, -0.35, 0.55);
    arm.rotation.x = Math.PI / 2.6;
    arm.castShadow = true;
    pivot.add(arm);
    root.add(pivot);
    return pivot;
  };

  const leftArm = makeBossArm(-1);
  const rightArm = makeBossArm(1);

  // Thick pillar legs
  const legGeo = new THREE.CapsuleGeometry(0.26, 1.1, 8, 12);
  const leftLeg = new THREE.Mesh(legGeo, armorMat);
  leftLeg.position.set(-0.36, 0.85, 0);
  const rightLeg = new THREE.Mesh(legGeo, armorMat);
  rightLeg.position.set(0.36, 0.85, 0);
  root.add(leftLeg, rightLeg);

  // Eerie red aura light under the boss so you can see it stalking through the fog
  const bossAura = new THREE.PointLight(0xaa0000, 5, 14);
  bossAura.position.set(0, 2.2, 0);
  root.add(bossAura);

  const angle = Math.random() * Math.PI * 2;
  root.position.set(Math.cos(angle) * 32, 0, Math.sin(angle) * 32);
  scene.add(root);

  const maxHp = 650 + (level - 5) * 180;
  return {
    mesh: root,
    leftArm,
    rightArm,
    hp: maxHp,
    maxHp,
    speed: 2.6 + Math.min(1.5, level * 0.08),
    slamCooldown: 0,
    walkPhase: 0,
  };
}
