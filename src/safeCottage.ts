import * as THREE from 'three';
import { WeaponId } from './weapons';

export interface PortalDoor {
  x: number;
  z: number;
  exitX: number;
  exitZ: number;
  label: string;
}

export interface CottageInteractable {
  pos: THREE.Vector3;
  prompt: string;
  action: 'EXIT_COTTAGE' | 'HEAL_STATION' | 'AMMO_STATION' | 'UNLOCK_SAWED_OFF' | 'UNLOCK_CROSSBOW' | 'UNLOCK_FLAMETHROWER';
  mesh?: THREE.Object3D;
}

export class SafeCottageManager {
  public isInside = false;
  private returnPos = new THREE.Vector3(0, 1.7, 0);
  private interiorGroup = new THREE.Group();
  private exteriorDoors: PortalDoor[] = [];
  private interactables: CottageInteractable[] = [];
  private readonly COTTAGE_ORIGIN = new THREE.Vector3(250, 0, 250);

  public init(scene: THREE.Scene, cabinSpots: { x: number; z: number }[]) {
    // 1. Add glowing portal doors to the front of each exterior shack in the forest
    const doorMat = new THREE.MeshStandardMaterial({
      color: 0x3b2313,
      emissive: 0xff6611,
      emissiveIntensity: 0.35,
      roughness: 0.7,
    });

    cabinSpots.forEach((spot, idx) => {
      const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.18), doorMat);
      doorMesh.position.set(spot.x, 1.1, spot.z + 2.28);
      scene.add(doorMesh);

      this.exteriorDoors.push({
        x: spot.x,
        z: spot.z + 2.6,
        exitX: spot.x,
        exitZ: spot.z + 3.4,
        label: `SHACK #${idx + 1}`,
      });
    });

    // 2. Build the cozy, safe cottage interior far away at (250, 0, 250)
    const ox = this.COTTAGE_ORIGIN.x;
    const oz = this.COTTAGE_ORIGIN.z;
    this.interiorGroup.position.set(ox, 0, oz);

    const floorMat = new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.85 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x382516, roughness: 0.9 });
    const tableMat = new THREE.MeshStandardMaterial({ color: 0x1e140c, roughness: 0.8 });

    // Floor, Ceiling & 4 Solid Walls (12m x 12m room)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, 12), floorMat);
    floor.position.y = -0.1;
    floor.receiveShadow = true;

    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, 12), wallMat);
    ceiling.position.y = 3.8;

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(12, 3.8, 0.3), wallMat);
    backWall.position.set(0, 1.9, -6);

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(12, 3.8, 0.3), wallMat);
    frontWall.position.set(0, 1.9, 6);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.8, 12), wallMat);
    leftWall.position.set(-6, 1.9, 0);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.8, 12), wallMat);
    rightWall.position.set(6, 1.9, 0);

    // Warm safe-room lantern light
    const warmLight = new THREE.PointLight(0xffaa55, 18, 18);
    warmLight.position.set(0, 3.1, 0);

    // Exit Door inside cottage
    const exitDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 2.4, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x1b4d2b, emissive: 0x00ff66, emissiveIntensity: 0.3 })
    );
    exitDoor.position.set(0, 1.2, 5.8);

    // Left Table: First-Aid & Throwables Kit
    const medTable = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 1.2), tableMat);
    medTable.position.set(-4.2, 0.45, -2.5);
    const medKit = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.35, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x22ff44, emissive: 0x11aa22, emissiveIntensity: 0.6 })
    );
    medKit.position.set(-4.2, 1.08, -2.5);

    // Right Table: Ammo Reloading Bench
    const ammoTable = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 1.2), tableMat);
    ammoTable.position.set(4.2, 0.45, -2.5);
    const ammoBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.4, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xffaa00, emissive: 0xaa6600, emissiveIntensity: 0.6 })
    );
    ammoBox.position.set(4.2, 1.1, -2.5);

    // Back Wall: Secret Smuggler Weapon Rack (3 Exclusive Weapons)
    const weaponRack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.0, 1.2), tableMat);
    weaponRack.position.set(0, 0.5, -4.8);

    const sawedOffPickup = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.18, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xaa5522, emissive: 0xff4400, emissiveIntensity: 0.5 })
    );
    sawedOffPickup.position.set(-1.8, 1.25, -4.8);

    const crossbowPickup = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.16, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x00ccff, emissive: 0x0088cc, emissiveIntensity: 0.5 })
    );
    crossbowPickup.position.set(0, 1.25, -4.8);

    const flamePickup = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.25, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xff2200, emissive: 0xff5500, emissiveIntensity: 0.6 })
    );
    flamePickup.position.set(1.8, 1.25, -4.8);

    this.interiorGroup.add(
      floor,
      ceiling,
      backWall,
      frontWall,
      leftWall,
      rightWall,
      warmLight,
      exitDoor,
      medTable,
      medKit,
      ammoTable,
      ammoBox,
      weaponRack,
      sawedOffPickup,
      crossbowPickup,
      flamePickup
    );
    scene.add(this.interiorGroup);

    // Register interior interactable coordinates
    this.interactables = [
      {
        pos: new THREE.Vector3(ox, 1.7, oz + 5.2),
        prompt: 'Press [E] to EXIT SAFE COTTAGE into the forest',
        action: 'EXIT_COTTAGE',
      },
      {
        pos: new THREE.Vector3(ox - 3.6, 1.7, oz - 2.5),
        prompt: 'Press [E] to USE MEDKIT & RESUPPLY GRENADES',
        action: 'HEAL_STATION',
      },
      {
        pos: new THREE.Vector3(ox + 3.6, 1.7, oz - 2.5),
        prompt: 'Press [E] to REFILL ALL WEAPON AMMO',
        action: 'AMMO_STATION',
      },
      {
        pos: new THREE.Vector3(ox - 1.8, 1.7, oz - 4.1),
        prompt: 'Press [E] to TAKE [8] SAWED-OFF DOUBLE BARREL (Cottage Exclusive)',
        action: 'UNLOCK_SAWED_OFF',
        mesh: sawedOffPickup,
      },
      {
        pos: new THREE.Vector3(ox, 1.7, oz - 4.1),
        prompt: 'Press [E] to TAKE [9] HEAVY HUNTING CROSSBOW (Cottage Exclusive)',
        action: 'UNLOCK_CROSSBOW',
        mesh: crossbowPickup,
      },
      {
        pos: new THREE.Vector3(ox + 1.8, 1.7, oz - 4.1),
        prompt: 'Press [E] to TAKE [0] NAPALM FLAMETHROWER (Cottage Exclusive)',
        action: 'UNLOCK_FLAMETHROWER',
        mesh: flamePickup,
      },
    ];
  }

  public getNearbyPrompt(playerPos: THREE.Vector3, unlockedCottageWeapons: WeaponId[]): string | null {
    if (!this.isInside) {
      for (const door of this.exteriorDoors) {
        if (Math.hypot(playerPos.x - door.x, playerPos.z - door.z) < 2.3) {
          return `Press [E] to ENTER SAFE COTTAGE (${door.label})`;
        }
      }
      return null;
    }

    for (const item of this.interactables) {
      if (item.action === 'UNLOCK_SAWED_OFF' && unlockedCottageWeapons.includes('SAWED_OFF')) continue;
      if (item.action === 'UNLOCK_CROSSBOW' && unlockedCottageWeapons.includes('CROSSBOW')) continue;
      if (item.action === 'UNLOCK_FLAMETHROWER' && unlockedCottageWeapons.includes('FLAMETHROWER')) continue;

      if (Math.hypot(playerPos.x - item.pos.x, playerPos.z - item.pos.z) < 2.2) {
        return item.prompt;
      }
    }
    return null;
  }

  public tryInteract(
    camera: THREE.PerspectiveCamera,
    unlockedCottageWeapons: WeaponId[]
  ): CottageInteractable['action'] | 'ENTERED_COTTAGE' | null {
    if (!this.isInside) {
      for (const door of this.exteriorDoors) {
        if (Math.hypot(camera.position.x - door.x, camera.position.z - door.z) < 2.3) {
          this.returnPos.set(door.exitX, 1.7, door.exitZ);
          this.isInside = true;
          camera.position.set(this.COTTAGE_ORIGIN.x, 1.7, this.COTTAGE_ORIGIN.z + 4.2);
          camera.rotation.set(0, 0, 0);
          return 'ENTERED_COTTAGE';
        }
      }
      return null;
    }

    for (const item of this.interactables) {
      if (item.action === 'UNLOCK_SAWED_OFF' && unlockedCottageWeapons.includes('SAWED_OFF')) continue;
      if (item.action === 'UNLOCK_CROSSBOW' && unlockedCottageWeapons.includes('CROSSBOW')) continue;
      if (item.action === 'UNLOCK_FLAMETHROWER' && unlockedCottageWeapons.includes('FLAMETHROWER')) continue;

      if (Math.hypot(camera.position.x - item.pos.x, camera.position.z - item.pos.z) < 2.2) {
        if (item.action === 'EXIT_COTTAGE') {
          this.isInside = false;
          camera.position.copy(this.returnPos);
          return 'EXIT_COTTAGE';
        }
        if (item.mesh) {
          item.mesh.visible = false;
        }
        return item.action;
      }
    }
    return null;
  }

  public clampInteriorWalls(pos: THREE.Vector3) {
    if (!this.isInside) return;
    const ox = this.COTTAGE_ORIGIN.x;
    const oz = this.COTTAGE_ORIGIN.z;
    pos.x = Math.max(ox - 5.2, Math.min(ox + 5.2, pos.x));
    pos.z = Math.max(oz - 5.2, Math.min(oz + 5.2, pos.z));
  }

  public reset() {
    this.isInside = false;
    this.interactables.forEach((i) => {
      if (i.mesh) i.mesh.visible = true;
    });
  }
}
