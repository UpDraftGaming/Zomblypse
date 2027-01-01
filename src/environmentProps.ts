import * as THREE from 'three';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface WorldPropsSystem {
  colliders: BoxCollider[];
  meshes: THREE.Object3D[];
  update: (now: number) => void;
}

export function buildHorrorEnvironment(scene: THREE.Scene): WorldPropsSystem {
  const colliders: BoxCollider[] = [];
  const meshes: THREE.Object3D[] = [];
  const policeLights: { red: THREE.PointLight; blue: THREE.PointLight; phase: number }[] = [];

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x241911, roughness: 0.95 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 1.0 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x36383a, roughness: 0.9 });
  const rustCarMat = new THREE.MeshStandardMaterial({ color: 0x181c22, metalness: 0.6, roughness: 0.6 });

  const addBoxCollider = (x: number, z: number, width: number, depth: number) => {
    colliders.push({
      minX: x - width / 2 - 0.35,
      maxX: x + width / 2 + 0.35,
      minZ: z - depth / 2 - 0.35,
      maxZ: z + depth / 2 + 0.35,
    });
  };

  // 1. Three Abandoned Wooden Shacks (with eerie dim lanterns inside)
  const cabinSpots = [
    { x: -24, z: -22 },
    { x: 26, z: -18 },
    { x: -18, z: 28 },
  ];

  cabinSpots.forEach(({ x, z }) => {
    const cabin = new THREE.Group();
    cabin.position.set(x, 0, z);

    const walls = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 4.5), woodMat);
    walls.position.y = 1.6;
    walls.castShadow = true;
    walls.receiveShadow = true;

    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.0, 4), roofMat);
    roof.position.y = 4.2;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;

    const porchLight = new THREE.PointLight(0xff7722, 3.5, 11);
    porchLight.position.set(0, 2.5, 2.6);

    cabin.add(walls, roof, porchLight);
    scene.add(cabin);
    meshes.push(walls);
    addBoxCollider(x, z, 5.5, 4.5);
  });

  // 2. Three Wrecked Police Cruisers with Flashing Red & Blue Emergency Lights
  const carSpots = [
    { x: 14, z: 16, rot: 0.5 },
    { x: -32, z: 8, rot: -1.1 },
    { x: 8, z: -34, rot: 2.2 },
  ];

  carSpots.forEach(({ x, z, rot }, idx) => {
    const car = new THREE.Group();
    car.position.set(x, 0, z);
    car.rotation.y = rot;

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 4.4), rustCarMat);
    chassis.position.y = 0.65;
    chassis.castShadow = true;
    chassis.receiveShadow = true;

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.65, 2.2), rustCarMat);
    roof.position.set(0, 1.35, -0.2);
    roof.castShadow = true;

    const redLight = new THREE.PointLight(0xff0011, 6, 15);
    redLight.position.set(-0.45, 1.8, -0.2);

    const blueLight = new THREE.PointLight(0x0044ff, 6, 15);
    blueLight.position.set(0.45, 1.8, -0.2);

    car.add(chassis, roof, redLight, blueLight);
    scene.add(car);
    meshes.push(chassis);

    // Axis-aligned bounding box for collision
    const bound = Math.abs(Math.cos(rot)) * 2.1 + Math.abs(Math.sin(rot)) * 4.4;
    const boundZ = Math.abs(Math.sin(rot)) * 2.1 + Math.abs(Math.cos(rot)) * 4.4;
    addBoxCollider(x, z, bound, boundZ);

    policeLights.push({ red: redLight, blue: blueLight, phase: idx * 2.1 });
  });

  // 3. Twenty Creepy Weathered Gravestones
  for (let i = 0; i < 20; i++) {
    const gx = (Math.random() - 0.5) * 95;
    const gz = (Math.random() - 0.5) * 95;
    if (Math.hypot(gx, gz) < 8) continue;

    const grave = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.35, 0.22), stoneMat);
    grave.position.set(gx, 0.65, gz);
    grave.rotation.y = (Math.random() - 0.5) * 0.5;
    grave.rotation.z = (Math.random() - 0.5) * 0.18;
    grave.castShadow = true;
    grave.receiveShadow = true;
    scene.add(grave);
    meshes.push(grave);
    addBoxCollider(gx, gz, 0.75, 0.35);
  }

  const update = (now: number) => {
    const t = now * 0.006;
    for (const p of policeLights) {
      const flash = Math.sin(t + p.phase);
      p.red.intensity = flash > 0 ? 8 : 0.2;
      p.blue.intensity = flash <= 0 ? 8 : 0.2;
    }
  };

  return { colliders, meshes, update };
}

export function resolvePropCollisions(pos: THREE.Vector3, colliders: BoxCollider[]) {
  for (const b of colliders) {
    if (pos.x > b.minX && pos.x < b.maxX && pos.z > b.minZ && pos.z < b.maxZ) {
      const dLeft = Math.abs(pos.x - b.minX);
      const dRight = Math.abs(b.maxX - pos.x);
      const dTop = Math.abs(pos.z - b.minZ);
      const dBottom = Math.abs(b.maxZ - pos.z);
      const min = Math.min(dLeft, dRight, dTop, dBottom);

      if (min === dLeft) pos.x = b.minX;
      else if (min === dRight) pos.x = b.maxX;
      else if (min === dTop) pos.z = b.minZ;
      else pos.z = b.maxZ;
    }
  }
}
