import * as THREE from 'three';

export type WeaponId = 'PISTOL' | 'SHOTGUN' | 'MAGNUM' | 'KNIFE';

export interface WeaponDef {
  id: WeaponId;
  key: string;
  name: string;
  damage: number;
  maxAmmo: number;
  fireRateMs: number;
  reloadTimeMs: number;
  pellets: number;
  spread: number;
  range: number;
  knockback: number;
  unlockLevel: number;
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  PISTOL: {
    id: 'PISTOL',
    key: '1',
    name: '9MM TACTICAL PISTOL',
    damage: 35,
    maxAmmo: 12,
    fireRateMs: 220,
    reloadTimeMs: 1100,
    pellets: 1,
    spread: 0.008,
    range: 70,
    knockback: 0.65,
    unlockLevel: 1,
  },
  SHOTGUN: {
    id: 'SHOTGUN',
    key: '2',
    name: '12-GAUGE PUMP SHOTGUN',
    damage: 24,
    maxAmmo: 6,
    fireRateMs: 750,
    reloadTimeMs: 1650,
    pellets: 6,
    spread: 0.085,
    range: 28,
    knockback: 1.6,
    unlockLevel: 2,
  },
  MAGNUM: {
    id: 'MAGNUM',
    key: '3',
    name: '.44 HEAVY MAGNUM',
    damage: 95,
    maxAmmo: 6,
    fireRateMs: 480,
    reloadTimeMs: 1400,
    pellets: 1,
    spread: 0.004,
    range: 85,
    knockback: 1.35,
    unlockLevel: 3,
  },
  KNIFE: {
    id: 'KNIFE',
    key: '4',
    name: 'COMBAT SURVIVAL KNIFE',
    damage: 55,
    maxAmmo: 999,
    fireRateMs: 360,
    reloadTimeMs: 0,
    pellets: 1,
    spread: 0.05,
    range: 2.8,
    knockback: 1.1,
    unlockLevel: 1,
  },
};

export const WEAPON_ORDER: WeaponId[] = ['PISTOL', 'SHOTGUN', 'MAGNUM', 'KNIFE'];

export function buildWeaponModels(): {
  models: Record<WeaponId, THREE.Group>;
  muzzleLight: THREE.PointLight;
} {
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x18191c, metalness: 0.85, roughness: 0.25 });
  const chromeSteel = new THREE.MeshStandardMaterial({ color: 0x8a929a, metalness: 0.92, roughness: 0.18 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.85 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
  const sightMat = new THREE.MeshBasicMaterial({ color: 0x00ff66 });

  const muzzleLight = new THREE.PointLight(0xff9922, 0, 14);
  muzzleLight.position.set(0.24, -0.14, -0.65);

  // 1. 9mm Pistol
  const pistol = new THREE.Group();
  const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.045, 0.28), darkSteel);
  const pSlide = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.055, 0.29), darkSteel);
  pSlide.position.set(0, 0.05, 0);
  const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.16, 0.075), gripMat);
  pGrip.position.set(0, -0.075, 0.085);
  pGrip.rotation.x = 0.26;
  const pSight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.014, 0.014), sightMat);
  pSight.position.set(0, 0.085, -0.13);
  pistol.add(pFrame, pSlide, pGrip, pSight);
  pistol.position.set(0.24, -0.22, -0.42);

  // 2. 12-Gauge Shotgun
  const shotgun = new THREE.Group();
  const sBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.68, 12), darkSteel);
  sBarrel.rotation.x = Math.PI / 2;
  sBarrel.position.set(0, 0.03, -0.18);
  const sTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 10), darkSteel);
  sTube.rotation.x = Math.PI / 2;
  sTube.position.set(0, -0.005, -0.12);
  const sPump = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12), woodMat);
  sPump.rotation.x = Math.PI / 2;
  sPump.position.set(0, -0.005, -0.18);
  const sStock = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.34), woodMat);
  sStock.position.set(0, -0.04, 0.22);
  sStock.rotation.x = -0.18;
  shotgun.add(sBarrel, sTube, sPump, sStock);
  shotgun.position.set(0.25, -0.24, -0.48);
  shotgun.visible = false;

  // 3. .44 Heavy Magnum
  const magnum = new THREE.Group();
  const mBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.06, 0.36), chromeSteel);
  mBarrel.position.set(0, 0.045, -0.08);
  const mCylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.11, 14), chromeSteel);
  mCylinder.rotation.x = Math.PI / 2;
  mCylinder.position.set(0, 0.03, 0.12);
  const mGrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.17, 0.08), woodMat);
  mGrip.position.set(0, -0.07, 0.18);
  mGrip.rotation.x = 0.32;
  magnum.add(mBarrel, mCylinder, mGrip);
  magnum.position.set(0.24, -0.21, -0.42);
  magnum.visible = false;

  // 4. Combat Knife
  const knife = new THREE.Group();
  const kHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.16, 10), gripMat);
  kHandle.rotation.x = Math.PI / 2.4;
  kHandle.position.set(0, -0.04, 0.05);
  const kGuard = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.02), darkSteel);
  kGuard.position.set(0, 0.01, -0.02);
  const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.042, 0.26), chromeSteel);
  kBlade.position.set(0, 0.03, -0.15);
  kBlade.rotation.x = -0.2;
  knife.add(kHandle, kGuard, kBlade);
  knife.position.set(0.26, -0.22, -0.38);
  knife.visible = false;

  return {
    models: {
      PISTOL: pistol,
      SHOTGUN: shotgun,
      MAGNUM: magnum,
      KNIFE: knife,
    },
    muzzleLight,
  };
}
