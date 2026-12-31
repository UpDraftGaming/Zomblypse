import * as THREE from 'three';

export interface ZombieEntity {
  mesh: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  head: THREE.Group;
  hp: number;
  maxHp: number;
  speed: number;
  walkPhase: number;
}

export interface BloodParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

export function createDetailedPistol(): { pistol: THREE.Group; slide: THREE.Mesh; muzzleLight: THREE.PointLight } {
  const pistol = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x18191c, metalness: 0.85, roughness: 0.25 });
  const slideMat = new THREE.MeshStandardMaterial({ color: 0x2b2e33, metalness: 0.9, roughness: 0.2 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.9 });

  // Lower frame & trigger guard
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.045, 0.28), frameMat);
  frame.position.set(0, 0.01, 0);

  // Recoiling top slide
  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.055, 0.29), slideMat);
  slide.position.set(0, 0.055, 0);

  // Glowing tritium night sights
  const sightMat = new THREE.MeshBasicMaterial({ color: 0x00ff66 });
  const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.014, 0.014), sightMat);
  frontSight.position.set(0, 0.088, -0.13);
  const rearSightL = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.012, 0.01), sightMat);
  rearSightL.position.set(-0.014, 0.088, 0.13);
  const rearSightR = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.012, 0.01), sightMat);
  rearSightR.position.set(0.014, 0.088, 0.13);

  // Angled textured grip
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.16, 0.075), gripMat);
  grip.position.set(0, -0.075, 0.085);
  grip.rotation.x = 0.26;

  // Under-barrel tactical flashlight attachment
  const tacLight = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.11, 12), frameMat);
  tacLight.rotation.x = Math.PI / 2;
  tacLight.position.set(0, -0.022, -0.08);

  const muzzleLight = new THREE.PointLight(0xff9922, 0, 12);
  muzzleLight.position.set(0, 0.06, -0.22);

  pistol.add(frame, slide, frontSight, rearSightL, rearSightR, grip, tacLight, muzzleLight);
  pistol.position.set(0.24, -0.22, -0.42);

  return { pistol, slide, muzzleLight };
}

export function spawnTerrifyingZombie(
  scene: THREE.Scene,
  level: number,
  skinTex: THREE.Texture,
  clothesTex: THREE.Texture
): ZombieEntity {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    map: skinTex,
    bumpMap: skinTex,
    bumpScale: 0.03,
    roughness: 0.75,
  });

  const clothesMat = new THREE.MeshStandardMaterial({
    map: clothesTex,
    bumpMap: clothesTex,
    bumpScale: 0.04,
    roughness: 0.9,
  });

  // Hunched organic torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.62, 8, 14), clothesMat);
  torso.position.set(0, 1.18, 0.08);
  torso.rotation.x = 0.28; // Creepy forward hunch
  torso.castShadow = true;
  root.add(torso);

  // Head group tilted unnaturally
  const head = new THREE.Group();
  head.position.set(0, 1.72, 0.24);
  head.rotation.z = (Math.random() - 0.5) * 0.45; // Disturbing neck tilt

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 16), skinMat);
  skull.scale.set(0.92, 1.15, 0.98);
  skull.castShadow = true;
  head.add(skull);

  // Sunken dark eye sockets & piercing glowing eyes
  const socketMat = new THREE.MeshBasicMaterial({ color: 0x050202 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1e00 });

  [-0.075, 0.075].forEach((xOffset) => {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), socketMat);
    socket.position.set(xOffset, 0.03, 0.17);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    eye.position.set(xOffset, 0.03, 0.195);
    head.add(socket, eye);
  });

  // Gaping dark mouth
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), socketMat);
  mouth.scale.set(1.1, 1.4, 0.6);
  mouth.position.set(0, -0.09, 0.17);
  head.add(mouth);

  root.add(head);

  // Articulated reaching arms
  const makeArm = (side: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.34, 1.45, 0.16);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.65, 6, 10), skinMat);
    limb.position.set(0, -0.1, 0.32);
    limb.rotation.x = Math.PI / 2.3;
    limb.castShadow = true;
    armPivot.add(limb);
    root.add(armPivot);
    return armPivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Shambling legs
  const legGeo = new THREE.CapsuleGeometry(0.095, 0.68, 6, 10);
  const leftLeg = new THREE.Mesh(legGeo, clothesMat);
  leftLeg.position.set(-0.14, 0.45, 0);
  leftLeg.castShadow = true;

  const rightLeg = new THREE.Mesh(legGeo, clothesMat);
  rightLeg.position.set(0.14, 0.45, 0);
  rightLeg.castShadow = true;

  root.add(leftLeg, rightLeg);

  const angle = Math.random() * Math.PI * 2;
  const radius = 26 + Math.random() * 18;
  root.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  scene.add(root);

  const maxHp = 65 + (level - 1) * 20;
  return {
    mesh: root,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    head,
    hp: maxHp,
    maxHp,
    speed: 2.4 + Math.random() * 1.2 + level * 0.15,
    walkPhase: Math.random() * Math.PI * 2,
  };
}

export function spawnBloodSplatter(scene: THREE.Scene, pos: THREE.Vector3, list: BloodParticle[]) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x7a0404 });
  const geo = new THREE.SphereGeometry(0.035, 6, 6);
  for (let i = 0; i < 10; i++) {
    const drop = new THREE.Mesh(geo, mat);
    drop.position.copy(pos);
    scene.add(drop);
    list.push({
      mesh: drop,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 4,
        1 + Math.random() * 2.5,
        (Math.random() - 0.5) * 4
      ),
      life: 0.45 + Math.random() * 0.25,
    });
  }
}
