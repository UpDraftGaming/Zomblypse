import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { sound } from './sound';
import { createHorrorTextures } from './textures';
import {
  BloodParticle,
  spawnBloodSplatter,
  spawnTerrifyingZombie,
  ZombieEntity,
} from './entities';
import { buildWeaponModels, WEAPON_ORDER, WeaponId, WEAPONS } from './weapons';

export interface PlayerStats {
  hp: number;
  maxHp: number;
  ammoByWeapon: Record<WeaponId, number>;
  maxAmmoBonus: number;
  damageBonus: number;
  speed: number;
  level: number;
  xp: number;
  xpToNext: number;
  kills: number;
}

interface GameCanvasProps {
  gameState: 'START' | 'PLAYING' | 'PAUSED' | 'LEVELUP' | 'GAMEOVER';
  setGameState: React.Dispatch<React.SetStateAction<'START' | 'PLAYING' | 'PAUSED' | 'LEVELUP' | 'GAMEOVER'>>;
  stats: PlayerStats;
  setStats: React.Dispatch<React.SetStateAction<PlayerStats>>;
  activeWeapon: WeaponId;
  setActiveWeapon: React.Dispatch<React.SetStateAction<WeaponId>>;
  reloading: boolean;
  setReloading: React.Dispatch<React.SetStateAction<boolean>>;
  setDamageFlash: React.Dispatch<React.SetStateAction<number>>;
  resetSignal: number;
}

interface TreeCollider {
  x: number;
  z: number;
  radius: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  gameState,
  setGameState,
  stats,
  setStats,
  activeWeapon,
  setActiveWeapon,
  reloading,
  setReloading,
  setDamageFlash,
  resetSignal,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const activeWeaponRef = useRef(activeWeapon);
  activeWeaponRef.current = activeWeapon;

  const reloadingRef = useRef(reloading);
  reloadingRef.current = reloading;

  const resetRef = useRef<(() => void) | null>(null);
  const weaponModelsRef = useRef<Record<WeaponId, THREE.Group> | null>(null);

  useEffect(() => {
    if (weaponModelsRef.current) {
      WEAPON_ORDER.forEach((id) => {
        weaponModelsRef.current![id].visible = id === activeWeapon;
      });
    }
  }, [activeWeapon]);

  useEffect(() => {
    if (resetSignal > 0 && resetRef.current) {
      resetRef.current();
    }
  }, [resetSignal]);

  useEffect(() => {
    if (!mountRef.current) return;

    const { groundTex, barkTex, zombieSkinTex, zombieClothesTex } = createHorrorTextures();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020304);
    scene.fog = new THREE.FogExp2(0x020304, 0.055);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 90);
    camera.position.set(0, 1.7, 0);
    camera.rotation.order = 'YXZ';

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    mountRef.current.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0x0b1018, 0.45);
    scene.add(ambient);

    const flashlight = new THREE.SpotLight(0xfff4dc, 12, 42, Math.PI / 5.2, 0.5, 1.1);
    flashlight.castShadow = true;
    flashlight.shadow.mapSize.width = 1024;
    flashlight.shadow.mapSize.height = 1024;
    flashlight.shadow.camera.near = 0.5;
    flashlight.shadow.camera.far = 42;
    flashlight.position.set(0.2, -0.15, -0.3);
    flashlight.target.position.set(0, -0.1, -5);
    camera.add(flashlight);
    camera.add(flashlight.target);

    const { models, muzzleLight } = buildWeaponModels();
    weaponModelsRef.current = models;
    Object.values(models).forEach((m) => camera.add(m));
    camera.add(muzzleLight);
    scene.add(camera);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(150, 150),
      new THREE.MeshStandardMaterial({
        map: groundTex,
        bumpMap: groundTex,
        bumpScale: 0.08,
        roughness: 0.95,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const treeMat = new THREE.MeshStandardMaterial({
      map: barkTex,
      bumpMap: barkTex,
      bumpScale: 0.12,
      roughness: 1,
    });

    const treeColliders: TreeCollider[] = [];
    const treeMeshes: THREE.Mesh[] = [];

    for (let i = 0; i < 65; i++) {
      const trunkHeight = 8 + Math.random() * 6;
      const radiusBottom = 0.35 + Math.random() * 0.35;
      const tree = new THREE.Mesh(
        new THREE.CylinderGeometry(radiusBottom * 0.55, radiusBottom, trunkHeight, 9),
        treeMat
      );
      const x = (Math.random() - 0.5) * 120;
      const z = (Math.random() - 0.5) * 120;
      if (Math.hypot(x, z) > 6) {
        tree.position.set(x, trunkHeight / 2, z);
        tree.rotation.z = (Math.random() - 0.5) * 0.14;
        tree.rotation.x = (Math.random() - 0.5) * 0.14;
        tree.castShadow = true;
        tree.receiveShadow = true;
        scene.add(tree);

        treeMeshes.push(tree);
        treeColliders.push({ x, z, radius: radiusBottom + 0.38 });
      }
    }

    const resolveTreeCollisions = (pos: THREE.Vector3, entityRadius = 0.35) => {
      for (const t of treeColliders) {
        const dx = pos.x - t.x;
        const dz = pos.z - t.z;
        const dist = Math.hypot(dx, dz);
        const minDist = t.radius + entityRadius;
        if (dist < minDist && dist > 0.0001) {
          const push = (minDist - dist) / dist;
          pos.x += dx * push;
          pos.z += dz * push;
        }
      }
    };
    const zombies: ZombieEntity[] = [];
    const bloodParticles: BloodParticle[] = [];

    resetRef.current = () => {
      zombies.forEach((z) => scene.remove(z.mesh));
      zombies.length = 0;
      bloodParticles.forEach((b) => scene.remove(b.mesh));
      bloodParticles.length = 0;
      camera.position.set(0, 1.7, 0);
      camera.rotation.set(0, 0, 0);
      renderer.domElement.requestPointerLock();
    };

    const keys: Record<string, boolean> = {};
    let lastFireTime = 0;

    const triggerReload = () => {
      const wId = activeWeaponRef.current;
      const wDef = WEAPONS[wId];
      if (wId === 'KNIFE' || reloadingRef.current) return;
      const maxMag = wDef.maxAmmo + statsRef.current.maxAmmoBonus;
      if (statsRef.current.ammoByWeapon[wId] >= maxMag) return;

      setReloading(true);
      sound.playReload();
      setTimeout(() => {
        setStats((prev) => ({
          ...prev,
          ammoByWeapon: {
            ...prev.ammoByWeapon,
            [wId]: wDef.maxAmmo + prev.maxAmmoBonus,
          },
        }));
        setReloading(false);
      }, wDef.reloadTimeMs);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;

      if (e.code === 'KeyP') {
        if (gameStateRef.current === 'PLAYING') {
          document.exitPointerLock();
          setGameState('PAUSED');
        } else if (gameStateRef.current === 'PAUSED') {
          setGameState('PLAYING');
          renderer.domElement.requestPointerLock();
        }
        return;
      }

      if (gameStateRef.current !== 'PLAYING') return;

      if (e.code === 'KeyR') {
        triggerReload();
      }

      const keyMap: Record<string, WeaponId> = {
        Digit1: 'PISTOL',
        Digit2: 'SHOTGUN',
        Digit3: 'MAGNUM',
        Digit4: 'KNIFE',
      };
      if (keyMap[e.code] && !reloadingRef.current) {
        const chosen = keyMap[e.code];
        if (statsRef.current.level >= WEAPONS[chosen].unlockLevel) {
          setActiveWeapon(chosen);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onPointerLockChange = () => {
      if (document.pointerLockElement !== renderer.domElement && gameStateRef.current === 'PLAYING') {
        setGameState('PAUSED');
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== renderer.domElement) return;
      camera.rotation.y -= e.movementX * 0.0022;
      camera.rotation.x -= e.movementY * 0.0022;
      camera.rotation.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, camera.rotation.x));
    };

    const onMouseDown = () => {
      if (gameStateRef.current !== 'PLAYING') return;
      if (document.pointerLockElement !== renderer.domElement) {
        renderer.domElement.requestPointerLock();
        return;
      }
      if (reloadingRef.current) return;

      const wId = activeWeaponRef.current;
      const wDef = WEAPONS[wId];
      const now = performance.now();
      if (now - lastFireTime < wDef.fireRateMs) return;

      if (wId !== 'KNIFE' && statsRef.current.ammoByWeapon[wId] <= 0) {
        triggerReload();
        return;
      }

      lastFireTime = now;

      if (wId !== 'KNIFE') {
        sound.playGunshot();
        setStats((prev) => ({
          ...prev,
          ammoByWeapon: {
            ...prev.ammoByWeapon,
            [wId]: prev.ammoByWeapon[wId] - 1,
          },
        }));
        models[wId].position.z += 0.11;
        models[wId].rotation.x = 0.28;
        muzzleLight.intensity = wId === 'SHOTGUN' ? 14 : 10;
      } else {
        models.KNIFE.position.z = -0.58;
        models.KNIFE.rotation.x = -0.65;
      }

      const zombieMeshes = zombies.map((z) => z.mesh);
      const allTargets = [...zombieMeshes, ...treeMeshes];

      for (let p = 0; p < wDef.pellets; p++) {
        const spreadX = (Math.random() - 0.5) * wDef.spread;
        const spreadY = (Math.random() - 0.5) * wDef.spread;
        const raycaster = new THREE.Raycaster();
        raycaster.far = wDef.range;
        raycaster.setFromCamera(new THREE.Vector2(spreadX, spreadY), camera);

        const intersects = raycaster.intersectObjects(allTargets, true);
        if (intersects.length > 0) {
          if (treeMeshes.includes(intersects[0].object as THREE.Mesh)) {
            continue;
          }

          const hitPoint = intersects[0].point;
          spawnBloodSplatter(scene, hitPoint, bloodParticles);

          let hitObj: THREE.Object3D | null = intersects[0].object;
          while (hitObj && !zombieMeshes.includes(hitObj as THREE.Group)) {
            hitObj = hitObj.parent;
          }
          const hitIndex = zombies.findIndex((z) => z.mesh === hitObj);
          if (hitIndex !== -1) {
            const target = zombies[hitIndex];
            const isHeadshot = hitPoint.y > 1.55;
            const totalDmg = wDef.damage + statsRef.current.damageBonus / wDef.pellets;
            target.hp -= isHeadshot ? totalDmg * 1.6 : totalDmg;
            sound.playZombieHit();

            const knockDir = new THREE.Vector3().subVectors(target.mesh.position, camera.position).normalize();
            target.mesh.position.addScaledVector(knockDir, wDef.knockback / wDef.pellets);
            resolveTreeCollisions(target.mesh.position, 0.4);

            if (target.hp <= 0) {
              scene.remove(target.mesh);
              zombies.splice(hitIndex, 1);

              setStats((prev) => {
                const newXp = prev.xp + 35;
                const newKills = prev.kills + 1;
                if (newXp >= prev.xpToNext) {
                  sound.playLevelUp();
                  document.exitPointerLock();
                  setGameState('LEVELUP');
                  return {
                    ...prev,
                    kills: newKills,
                    level: prev.level + 1,
                    xp: newXp - prev.xpToNext,
                    xpToNext: Math.round(prev.xpToNext * 1.35),
                  };
                }
                return { ...prev, kills: newKills, xp: newXp };
              });
            }
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    document.addEventListener('pointerlockchange', onPointerLockChange);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    let lastTime = performance.now();
    let spawnTimer = 0;
    let attackCooldown = 0;
    let headBobTimer = 0;
    let animId = 0;

    const baseZ: Record<WeaponId, number> = {
      PISTOL: -0.42,
      SHOTGUN: -0.48,
      MAGNUM: -0.42,
      KNIFE: -0.38,
    };

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      WEAPON_ORDER.forEach((id) => {
        const m = models[id];
        m.position.z += (baseZ[id] - m.position.z) * 14 * dt;
        m.rotation.x += (0 - m.rotation.x) * 14 * dt;
      });
      muzzleLight.intensity = Math.max(0, muzzleLight.intensity - 65 * dt);

      if (gameStateRef.current === 'PLAYING') {
        if (Math.random() < 0.015) {
          flashlight.intensity = 4 + Math.random() * 6;
        } else {
          flashlight.intensity += (12 - flashlight.intensity) * 10 * dt;
        }

        for (let i = bloodParticles.length - 1; i >= 0; i--) {
          const b = bloodParticles[i];
          b.life -= dt;
          b.vel.y -= 9.8 * dt;
          b.mesh.position.addScaledVector(b.vel, dt);
          if (b.life <= 0) {
            scene.remove(b.mesh);
            bloodParticles.splice(i, 1);
          }
        }

        const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), camera.rotation.y);
        const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), camera.rotation.y);
        const move = new THREE.Vector3();

        if (keys['KeyW'] || keys['ArrowUp']) move.add(forward);
        if (keys['KeyS'] || keys['ArrowDown']) move.sub(forward);
        if (keys['KeyD'] || keys['ArrowRight']) move.add(right);
        if (keys['KeyA'] || keys['ArrowLeft']) move.sub(right);

        if (move.lengthSq() > 0) {
          move.normalize().multiplyScalar(statsRef.current.speed * dt);
          camera.position.add(move);
          camera.position.x = Math.max(-65, Math.min(65, camera.position.x));
          camera.position.z = Math.max(-65, Math.min(65, camera.position.z));
          resolveTreeCollisions(camera.position, 0.35);

          headBobTimer += dt * 11;
          camera.position.y = 1.7 + Math.sin(headBobTimer) * 0.055;
        } else {
          camera.position.y += (1.7 - camera.position.y) * 8 * dt;
        }

        spawnTimer += dt;
        const spawnInterval = Math.max(0.85, 2.8 - statsRef.current.level * 0.2);
        if (spawnTimer >= spawnInterval && zombies.length < 20 + statsRef.current.level * 3) {
          spawnTimer = 0;
          zombies.push(spawnTerrifyingZombie(scene, statsRef.current.level, zombieSkinTex, zombieClothesTex));
        }

        attackCooldown = Math.max(0, attackCooldown - dt);
        for (const z of zombies) {
          const toPlayer = new THREE.Vector3(
            camera.position.x - z.mesh.position.x,
            0,
            camera.position.z - z.mesh.position.z
          );
          const dist = toPlayer.length();
          z.mesh.lookAt(camera.position.x, 0, camera.position.z);

          z.walkPhase += dt * z.speed * 3.2;
          z.leftLeg.rotation.x = Math.sin(z.walkPhase) * 0.55;
          z.rightLeg.rotation.x = -Math.sin(z.walkPhase) * 0.55;
          z.leftArm.rotation.x = Math.sin(z.walkPhase) * 0.15;
          z.rightArm.rotation.x = -Math.sin(z.walkPhase) * 0.15;
          z.mesh.rotation.z = Math.sin(z.walkPhase) * 0.06;

          if (dist > 1.35) {
            toPlayer.normalize();
            z.mesh.position.addScaledVector(toPlayer, z.speed * dt);
            resolveTreeCollisions(z.mesh.position, 0.4);
          } else if (attackCooldown <= 0) {
            attackCooldown = 0.85;
            setDamageFlash((prev) => prev + 1);
            sound.playZombieHit();
            setStats((prev) => {
              const nextHp = prev.hp - 15;
              if (nextHp <= 0) {
                document.exitPointerLock();
                setGameState('GAMEOVER');
                return { ...prev, hp: 0 };
              }
              return { ...prev, hp: nextHp };
            });
          }
        }
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('resize', onResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, [setActiveWeapon, setDamageFlash, setGameState, setReloading, setStats]);

  return <div ref={mountRef} style={{ width: '100%', height: '100%' }} />;
};
