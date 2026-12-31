import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { sound } from './sound';
import { createHorrorTextures } from './textures';
import {
  BloodParticle,
  createDetailedPistol,
  spawnBloodSplatter,
  spawnTerrifyingZombie,
  ZombieEntity,
} from './entities';

export interface PlayerStats {
  hp: number;
  maxHp: number;
  ammo: number;
  maxAmmo: number;
  damage: number;
  speed: number;
  level: number;
  xp: number;
  xpToNext: number;
  kills: number;
}

interface GameCanvasProps {
  gameState: 'START' | 'PLAYING' | 'LEVELUP' | 'GAMEOVER';
  setGameState: React.Dispatch<React.SetStateAction<'START' | 'PLAYING' | 'LEVELUP' | 'GAMEOVER'>>;
  stats: PlayerStats;
  setStats: React.Dispatch<React.SetStateAction<PlayerStats>>;
  reloading: boolean;
  setReloading: React.Dispatch<React.SetStateAction<boolean>>;
  setDamageFlash: React.Dispatch<React.SetStateAction<number>>;
  resetSignal: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  gameState,
  setGameState,
  stats,
  setStats,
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

  const reloadingRef = useRef(reloading);
  reloadingRef.current = reloading;

  const resetRef = useRef<(() => void) | null>(null);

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

    // Faint cold moonlight
    const ambient = new THREE.AmbientLight(0x0b1018, 0.45);
    scene.add(ambient);

    // Shadow-casting tactical flashlight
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

    const { pistol, slide, muzzleLight } = createDetailedPistol();
    camera.add(pistol);
    scene.add(camera);

    // Textured muddy ground receiving shadows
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

    // Gnarled shadow-casting dead trees
    const treeMat = new THREE.MeshStandardMaterial({
      map: barkTex,
      bumpMap: barkTex,
      bumpScale: 0.12,
      roughness: 1,
    });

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
      }
    }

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
    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === 'KeyR' && gameStateRef.current === 'PLAYING') {
        triggerReload();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== renderer.domElement) return;
      camera.rotation.y -= e.movementX * 0.0022;
      camera.rotation.x -= e.movementY * 0.0022;
      camera.rotation.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, camera.rotation.x));
    };

    const triggerReload = () => {
      if (reloadingRef.current || statsRef.current.ammo === statsRef.current.maxAmmo) return;
      setReloading(true);
      sound.playReload();
      setTimeout(() => {
        setStats((prev) => ({ ...prev, ammo: prev.maxAmmo }));
        setReloading(false);
      }, 1100);
    };

    const onMouseDown = () => {
      if (gameStateRef.current !== 'PLAYING') return;
      if (document.pointerLockElement !== renderer.domElement) {
        renderer.domElement.requestPointerLock();
        return;
      }
      if (reloadingRef.current) return;

      if (statsRef.current.ammo <= 0) {
        triggerReload();
        return;
      }

      sound.playGunshot();
      setStats((prev) => ({ ...prev, ammo: prev.ammo - 1 }));
      pistol.position.z = -0.32;
      pistol.rotation.x = 0.3;
      slide.position.z = 0.06;
      muzzleLight.intensity = 9;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

      const zombieMeshes = zombies.map((z) => z.mesh);
      const intersects = raycaster.intersectObjects(zombieMeshes, true);

      if (intersects.length > 0) {
        const hitPoint = intersects[0].point;
        spawnBloodSplatter(scene, hitPoint, bloodParticles);

        let hitObj: THREE.Object3D | null = intersects[0].object;
        while (hitObj && !zombieMeshes.includes(hitObj as THREE.Group)) {
          hitObj = hitObj.parent;
        }
        const hitIndex = zombies.findIndex((z) => z.mesh === hitObj);
        if (hitIndex !== -1) {
          const target = zombies[hitIndex];
          // Extra headshot damage if hit high
          const isHeadshot = hitPoint.y > 1.55;
          target.hp -= isHeadshot ? statsRef.current.damage * 1.6 : statsRef.current.damage;
          sound.playZombieHit();

          const knockDir = new THREE.Vector3().subVectors(target.mesh.position, camera.position).normalize();
          target.mesh.position.addScaledVector(knockDir, 0.65);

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
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);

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

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Pistol & slide recoil recovery
      pistol.position.z += (-0.42 - pistol.position.z) * 14 * dt;
      pistol.rotation.x += (0 - pistol.rotation.x) * 14 * dt;
      slide.position.z += (0 - slide.position.z) * 18 * dt;
      muzzleLight.intensity = Math.max(0, muzzleLight.intensity - 65 * dt);

      // Eerie subtle flashlight flicker
      if (Math.random() < 0.015) {
        flashlight.intensity = 4 + Math.random() * 6;
      } else {
        flashlight.intensity += (12 - flashlight.intensity) * 10 * dt;
      }

      // Update blood particles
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

      if (gameStateRef.current === 'PLAYING') {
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

          // Realistic walking head-bob & weapon sway
          headBobTimer += dt * 11;
          camera.position.y = 1.7 + Math.sin(headBobTimer) * 0.055;
          pistol.position.y = -0.22 + Math.cos(headBobTimer * 2) * 0.008;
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

          // Creepy shambling limb animation
          z.walkPhase += dt * z.speed * 3.2;
          z.leftLeg.rotation.x = Math.sin(z.walkPhase) * 0.55;
          z.rightLeg.rotation.x = -Math.sin(z.walkPhase) * 0.55;
          z.leftArm.rotation.x = Math.sin(z.walkPhase) * 0.15;
          z.rightArm.rotation.x = -Math.sin(z.walkPhase) * 0.15;
          z.mesh.rotation.z = Math.sin(z.walkPhase) * 0.06;

          if (dist > 1.35) {
            toPlayer.normalize();
            z.mesh.position.addScaledVector(toPlayer, z.speed * dt);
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
      window.removeEventListener('resize', onResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, [setDamageFlash, setGameState, setReloading, setStats]);

  return <div ref={mountRef} style={{ width: '100%', height: '100%' }} />;
};
