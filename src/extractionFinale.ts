import * as THREE from 'three';

export interface ExtractionState {
  active: boolean;
  insideZone: boolean;
  timeRemaining: number; // 60-second final holdout once you reach the LZ
  distanceMeters: number;
}

export class ExtractionManager {
  public zoneGroup: THREE.Group | null = null;
  private beaconLight: THREE.PointLight | null = null;
  private zonePos = new THREE.Vector3(38, 0, -38);
  private holdoutTimer = 60.0;
  public active = false;
  public extracted = false;

  public startExtraction(scene: THREE.Scene) {
    if (this.active) return;
    this.active = true;
    this.extracted = false;
    this.holdoutTimer = 60.0;

    // Place extraction landing zone far across the forest
    this.zonePos.set(38, 0, -38);
    const group = new THREE.Group();
    group.position.copy(this.zonePos);

    // Glowing green landing zone ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.8, 32),
      new THREE.MeshBasicMaterial({ color: 0x00ff66, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;

    // Towering vertical green sky-beam so you can see the LZ from anywhere in the dark
    const skyBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 1.2, 65, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x00ff66,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
      })
    );
    skyBeam.position.y = 32.5;

    const light = new THREE.PointLight(0x00ff66, 18, 28);
    light.position.y = 3.5;

    group.add(ring, skyBeam, light);
    scene.add(group);
    this.zoneGroup = group;
    this.beaconLight = light;
  }

  public reset(scene: THREE.Scene) {
    if (this.zoneGroup) {
      scene.remove(this.zoneGroup);
      this.zoneGroup = null;
    }
    this.active = false;
    this.extracted = false;
    this.holdoutTimer = 60.0;
  }

  public update(
    playerPos: THREE.Vector3,
    dt: number,
    now: number
  ): { status: ExtractionState | null; justExtracted: boolean } {
    if (!this.active || this.extracted) {
      return { status: null, justExtracted: false };
    }

    if (this.beaconLight) {
      this.beaconLight.intensity = 14 + Math.sin(now * 0.008) * 5;
    }

    const dist = Math.hypot(playerPos.x - this.zonePos.x, playerPos.z - this.zonePos.z);
    const insideZone = dist <= 4.8;

    if (insideZone) {
      this.holdoutTimer = Math.max(0, this.holdoutTimer - dt);
      if (this.holdoutTimer <= 0) {
        this.extracted = true;
        return {
          status: {
            active: true,
            insideZone: true,
            timeRemaining: 0,
            distanceMeters: 0,
          },
          justExtracted: true,
        };
      }
    }

    return {
      status: {
        active: true,
        insideZone,
        timeRemaining: Math.ceil(this.holdoutTimer),
        distanceMeters: Math.round(dist),
      },
      justExtracted: false,
    };
  }
}
