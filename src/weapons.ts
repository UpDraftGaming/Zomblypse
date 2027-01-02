import * as THREE from 'three';

export type WeaponId =
  | 'PISTOL'
  | 'SHOTGUN'
  | 'MAGNUM'
  | 'KNIFE'
  | 'SAWED_OFF'
  | 'CROSSBOW'
  | 'FLAMETHROWER';

export interface WeaponDef {
  id: WeaponId;
  key: string;
  name: string;
  unlockLevel: number;
  cottageExclusive?: boolean;
  damage: number;
  pellets: number;
  spread: number;
  maxAmmo: number;
  fireRateMs: number;
  reloadTimeMs: number;
  range: number;
  knockback: number;
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  PISTOL: {
    id: 'PISTOL',
    key: '1',
    name: '9MM TACTICAL PISTOL',
    unlockLevel: 1,
    damage: 35,
    pellets: 1,
    spread: 0.008,
    maxAmmo: 12,
    fireRateMs: 220,
    reloadTimeMs: 1000,
    range: 75,
    knockback: 0.65,
  },
  SHOTGUN: {
    id: 'SHOTGUN',
    key: '2',
    name: '12-GAUGE PUMP SHOTGUN',
    unlockLevel: 2,
    damage: 24,
    pellets: 6,
    spread: 0.085,
    maxAmmo: 6,
    fireRateMs: 750,
    reloadTimeMs: 1450,
    range: 28,
    knockback: 1.8,
  },
  MAGNUM: {
    id: 'MAGNUM',
    key: '3',
    name: '.44 HEAVY MAGNUM',
    unlockLevel: 3,
    damage: 95,
    pellets: 1,
    spread: 0.003,
    maxAmmo: 6,
    fireRateMs: 480,
    reloadTimeMs: 1300,
    range: 85,
    knockback: 1.3,
  },
  KNIFE: {
    id: 'KNIFE',
    key: '4',
    name: 'COMBAT SURVIVAL KNIFE',
    unlockLevel: 1,
    damage: 55,
    pellets: 1,
    spread: 0.05,
    maxAmmo: 999,
    fireRateMs: 360,
    reloadTimeMs: 0,
    range: 3.0,
    knockback: 1.1,
  },
  SAWED_OFF: {
    id: 'SAWED_OFF',
    key: '8',
    name: 'SAWED-OFF DOUBLE BARREL',
    unlockLevel: 99,
    cottageExclusive: true,
    damage: 34,
    pellets: 8,
    spread: 0.12,
    maxAmmo: 2,
    fireRateMs: 280,
    reloadTimeMs: 1150,
    range: 22,
    knockback: 2.6,
  },
  CROSSBOW: {
    id: 'CROSSBOW',
    key: '9',
    name: 'HEAVY HUNTING CROSSBOW',
    unlockLevel: 99,
    cottageExclusive: true,
    damage: 185,
    pellets: 1,
    spread: 0.001,
    maxAmmo: 1,
    fireRateMs: 400,
    reloadTimeMs: 950,
    range: 95,
    knockback: 1.9,
  },
  FLAMETHROWER: {
    id: 'FLAMETHROWER',
    key: '0',
    name: 'NAPALM FLAMETHROWER',
    unlockLevel: 99,
    cottageExclusive: true,
    damage: 18,
    pellets: 4,
    spread: 0.11,
    maxAmmo: 60,
    fireRateMs: 85,
    reloadTimeMs: 1800,
    range: 14,
    knockback: 0.35,
  },
};

export const WEAPON_ORDER: WeaponId[] = [
  'PISTOL',
  'SHOTGUN',
  'MAGNUM',
  'KNIFE',
  'SAWED_OFF',
  'CROSSBOW',
  'FLAMETHROWER',
];

export function buildWeaponModels(): {
  models: Record<WeaponId, THREE.Group>;
  muzzleLight: THREE.PointLight;
} {
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1a1c20, metalness: 0.85, roughness: 0.25 });
  const chromeMetal = new THREE.MeshStandardMaterial({ color: 0x8a929a, metalness: 0.92, roughness: 0.18 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2313, roughness: 0.85 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.95, roughness: 0.15 });
  const napalmMat = new THREE.MeshStandardMaterial({ color: 0x8a1c0e, metalness: 0.6, roughness: 0.4 });
  const sightMat = new THREE.MeshBasicMaterial({ color: 0x00ff66 });

  // 1. Pistol
  const pistol = new THREE.Group();
  const pSlide = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.065, 0.29), darkMetal);
  const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.16, 0.075), woodMat);
  pGrip.position.set(0, -0.08, 0.085);
  pGrip.rotation.x = 0.26;
  const pSight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.014, 0.014), sightMat);
  pSight.position.set(0, 0.042, -0.13);
  pistol.add(pSlide, pGrip, pSight);
  pistol.position.set(0.24, -0.22, -0.42);

  // 2. Shotgun
  const shotgun = new THREE.Group();
  const sBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 12), darkMetal);
  sBarrel.rotation.x = Math.PI / 2;
  sBarrel.position.set(0, 0.03, -0.18);
  const sPump = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 0.24), woodMat);
  sPump.position.set(0, -0.015, -0.16);
  const sStock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.28), woodMat);
  sStock.position.set(0, -0.05, 0.22);
  shotgun.add(sBarrel, sPump, sStock);
  shotgun.position.set(0.26, -0.24, -0.48);
  shotgun.visible = false;

  // 3. Magnum
  const magnum = new THREE.Group();
  const mBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.36), chromeMetal);
  mBarrel.position.set(0, 0.03, -0.04);
  const mCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.09, 12), darkMetal);
  mCyl.rotation.x = Math.PI / 2;
  mCyl.position.set(0, 0.02, 0.07);
  const mGrip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.17, 0.08), woodMat);
  mGrip.position.set(0, -0.08, 0.13);
  mGrip.rotation.x = 0.3;
  magnum.add(mBarrel, mCyl, mGrip);
  magnum.position.set(0.24, -0.22, -0.42);
  magnum.visible = false;

  // 4. Knife
  const knife = new THREE.Group();
  const kHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.14, 10), woodMat);
  kHandle.rotation.x = Math.PI / 2.4;
  const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.045, 0.22), bladeMat);
  kBlade.position.set(0, 0.04, -0.15);
  kBlade.rotation.x = -0.25;
  knife.add(kHandle, kBlade);
  knife.position.set(0.26, -0.25, -0.38);
  knife.visible = false;

  // 5. Sawed-Off Double Barrel (Cottage Exclusive)
  const sawedOff = new THREE.Group();
  const bLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 12), darkMetal);
  bLeft.rotation.x = Math.PI / 2;
  bLeft.position.set(-0.026, 0.03, -0.1);
  const bRight = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 12), darkMetal);
  bRight.rotation.x = Math.PI / 2;
  bRight.position.set(0.026, 0.03, -0.1);
  const soGrip = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.14, 0.22), woodMat);
  soGrip.position.set(0, -0.05, 0.15);
  soGrip.rotation.x = 0.28;
  sawedOff.add(bLeft, bRight, soGrip);
  sawedOff.position.set(0.25, -0.23, -0.44);
  sawedOff.visible = false;

  // 6. Heavy Hunting Crossbow (Cottage Exclusive)
  const crossbow = new THREE.Group();
  const cbBody = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.65), woodMat);
  const cbLimb = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.025, 0.05), darkMetal);
  cbLimb.position.set(0, 0.03, -0.28);
  const cbBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.45, 8), sightMat);
  cbBolt.rotation.x = Math.PI / 2;
  cbBolt.position.set(0, 0.048, -0.15);
  crossbow.add(cbBody, cbLimb, cbBolt);
  crossbow.position.set(0.25, -0.23, -0.46);
  crossbow.visible = false;

  // 7. Napalm Flamethrower (Cottage Exclusive)
  const flamethrower = new THREE.Group();
  const ftNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.65, 12), darkMetal);
  ftNozzle.rotation.x = Math.PI / 2;
  ftNozzle.position.set(0, 0.02, -0.16);
  const ftTank = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.28, 12), napalmMat);
  ftTank.position.set(0.06, -0.07, -0.05);
  const ftPilot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff6600 }));
  ftPilot.position.set(0, 0.02, -0.5);
  flamethrower.add(ftNozzle, ftTank, ftPilot);
  flamethrower.position.set(0.27, -0.24, -0.48);
  flamethrower.visible = false;

  const muzzleLight = new THREE.PointLight(0xff9922, 0, 12);
  muzzleLight.position.set(0.22, -0.15, -0.75);

  return {
    models: {
      PISTOL: pistol,
      SHOTGUN: shotgun,
      MAGNUM: magnum,
      KNIFE: knife,
      SAWED_OFF: sawedOff,
      CROSSBOW: crossbow,
      FLAMETHROWER: flamethrower,
    },
    muzzleLight,
  };
}
