import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { sound } from './sound';

interface Zombie {
  mesh: THREE.Group;
  hp: number;
  maxHp: number;
  speed: number;
}

interface PlayerStats {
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

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'LEVELUP' | 'GAMEOVER'>('START');
  const [reloading, setReloading] = useState(false);
  const [damageFlash, setDamageFlash] = useState(0);

  const [stats, setStats] = useState<PlayerStats>({
    hp: 100,
    maxHp: 100,
    ammo: 12,
    maxAmmo: 12,
    damage: 35,
    speed: 7.5,
    level: 1,
    xp: 0,
    xpToNext: 100,
    kills: 0,
  });

  const statsRef = useRef(stats);
  statsRef.current = stats;

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const reloadingRef = useRef(reloading);
  reloadingRef.current = reloading;

  const sceneDataRef = useRef<{
    zombies: Zombie[];
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    pistol: THREE.Group;
    muzzleLight: THREE.PointLight;
  } | null>(null);

  const spawnZombie = (scene: THREE.Scene, level: number) => {
    const zombieGroup = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2d422d, roughness: 0.9 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0x4a5d4a, roughness: 0.8 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1100 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.45), bodyMat);
    torso.position.y = 1.1;
    zombieGroup.add(torso);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), headMat);
    head.position.y = 1.95;
    zombieGroup.add(head);

    const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), eyeMat);
    leftEye.position.set(-0.12, 1.98, 0.25);
    const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), eyeMat);
    rightEye.position.set(0.12, 1.98, 0.25);
    zombieGroup.add(leftEye, rightEye);

    const armGeo = new THREE.BoxGeometry(0.22, 0.22, 0.85);
    const leftArm = new THREE.Mesh(armGeo, headMat);
    leftArm.position.set(-0.52, 1.4, 0.35);
    const rightArm = new THREE.Mesh(armGeo, headMat);
    rightArm.position.set(0.52, 1.4, 0.35);
    zombieGroup.add(leftArm, rightArm);

    const angle = Math.random() * Math.PI * 2;
    const radius = 28 + Math.random() * 18;
    zombieGroup.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);

    scene.add(zombieGroup);

    const maxHp = 60 + (level - 1) * 20;
    return {
      mesh: zombieGroup,
      hp: maxHp,
      maxHp,
      speed: 2.3 + Math.random() * 1.1 + level * 0.15,
    };
  };
  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030406);
    scene.fog = new THREE.FogExp2(0x030406, 0.048);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 1.7, 0);
    camera.rotation.order = 'YXZ';

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    mountRef.current.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0x111822, 0.6);
    scene.add(ambient);

    const flashlight = new THREE.SpotLight(0xfffaed, 6, 38, Math.PI / 5, 0.45, 1);
    flashlight.position.set(0, 0, 0);
    flashlight.target.position.set(0, 0, -1);
    camera.add(flashlight);
    camera.add(flashlight.target);

    const pistol = new THREE.Group();
    const gunMat = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, metalness: 0.8, roughness: 0.3 });
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.36), gunMat);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.22, 0.1), gunMat);
    grip.position.set(0, -0.12, 0.1);
    grip.rotation.x = 0.25;
    pistol.add(barrel, grip);
    pistol.position.set(0.28, -0.24, -0.45);

    const muzzleLight = new THREE.PointLight(0xffaa00, 0, 8);
    muzzleLight.position.set(0, 0.05, -0.25);
    pistol.add(muzzleLight);
    camera.add(pistol);
    scene.add(camera);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshStandardMaterial({ color: 0x121412, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 1 });
    for (let i = 0; i < 45; i++) {
      const tree = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.55, 9, 7), pillarMat);
      const x = (Math.random() - 0.5) * 110;
      const z = (Math.random() - 0.5) * 110;
      if (Math.hypot(x, z) > 6) {
        tree.position.set(x, 4.5, z);
        scene.add(tree);
      }
    }

    const zombies: Zombie[] = [];
    sceneDataRef.current = { zombies, scene, camera, pistol, muzzleLight };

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
      pistol.position.z = -0.35;
      pistol.rotation.x = 0.25;
      muzzleLight.intensity = 5;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

      const zombieMeshes = zombies.map((z) => z.mesh);
      const intersects = raycaster.intersectObjects(zombieMeshes, true);

      if (intersects.length > 0) {
        let hitObj: THREE.Object3D | null = intersects[0].object;
        while (hitObj && !zombieMeshes.includes(hitObj as THREE.Group)) {
          hitObj = hitObj.parent;
        }
        const hitIndex = zombies.findIndex((z) => z.mesh === hitObj);
        if (hitIndex !== -1) {
          const target = zombies[hitIndex];
          target.hp -= statsRef.current.damage;
          sound.playZombieHit();

          const knockDir = new THREE.Vector3().subVectors(target.mesh.position, camera.position).normalize();
          target.mesh.position.addScaledVector(knockDir, 0.7);

          if (target.hp <= 0) {
            scene.remove(target.mesh);
            zombies.splice(hitIndex, 1);

            setStats((prev) => {
              const gainedXp = 35;
              const newXp = prev.xp + gainedXp;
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
    let animId = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      pistol.position.z += (-0.45 - pistol.position.z) * 12 * dt;
      pistol.rotation.x += (0 - pistol.rotation.x) * 12 * dt;
      muzzleLight.intensity = Math.max(0, muzzleLight.intensity - 40 * dt);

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
          camera.position.x = Math.max(-60, Math.min(60, camera.position.x));
          camera.position.z = Math.max(-60, Math.min(60, camera.position.z));
        }

        spawnTimer += dt;
        const spawnInterval = Math.max(0.9, 3.0 - statsRef.current.level * 0.2);
        if (spawnTimer >= spawnInterval && zombies.length < 18 + statsRef.current.level * 3) {
          spawnTimer = 0;
          zombies.push(spawnZombie(scene, statsRef.current.level));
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

          if (dist > 1.4) {
            toPlayer.normalize();
            z.mesh.position.addScaledVector(toPlayer, z.speed * dt);
          } else if (attackCooldown <= 0) {
            attackCooldown = 0.9;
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
  }, []);
  const startGame = () => {
    if (sceneDataRef.current) {
      const { zombies, scene, camera } = sceneDataRef.current;
      zombies.forEach((z) => scene.remove(z.mesh));
      zombies.length = 0;
      camera.position.set(0, 1.7, 0);
      camera.rotation.set(0, 0, 0);
    }
    setStats({
      hp: 100,
      maxHp: 100,
      ammo: 12,
      maxAmmo: 12,
      damage: 35,
      speed: 7.5,
      level: 1,
      xp: 0,
      xpToNext: 100,
      kills: 0,
    });
    setGameState('PLAYING');
    mountRef.current?.querySelector('canvas')?.requestPointerLock();
  };

  const applyUpgrade = (type: 'DAMAGE' | 'MAGAZINE' | 'HEALTH') => {
    setStats((prev) => {
      if (type === 'DAMAGE') {
        return { ...prev, damage: prev.damage + 15, hp: Math.min(prev.maxHp, prev.hp + 20) };
      }
      if (type === 'MAGAZINE') {
        const nextMax = prev.maxAmmo + 4;
        return { ...prev, maxAmmo: nextMax, ammo: nextMax, hp: Math.min(prev.maxHp, prev.hp + 20) };
      }
      const nextMaxHp = prev.maxHp + 30;
      return { ...prev, maxHp: nextMaxHp, hp: nextMaxHp };
    });
    setGameState('PLAYING');
    mountRef.current?.querySelector('canvas')?.requestPointerLock();
  };

  return (
    <>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {damageFlash > 0 && <div key={damageFlash} className="damage-flash" />}

      {gameState === 'PLAYING' && (
        <>
          <div className="crosshair" />
          <div className="hud">
            <div className="top-bar">
              <div className="stat-box">
                <div>LEVEL {stats.level}</div>
                <div className="xp-bar">
                  <div className="xp-fill" style={{ width: `${(stats.xp / stats.xpToNext) * 100}%` }} />
                </div>
              </div>
              <div className="stat-box">
                <div>KILLS: {stats.kills}</div>
              </div>
            </div>

            <div className="bottom-bar">
              <div className="stat-box">
                <div>HP: {stats.hp} / {stats.maxHp}</div>
                <div className="hp-bar">
                  <div className="hp-fill" style={{ width: `${(stats.hp / stats.maxHp) * 100}%` }} />
                </div>
              </div>

              <div className="stat-box" style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.5rem', color: stats.ammo <= 3 ? '#ff4444' : '#fff' }}>
                  {reloading ? 'RELOADING...' : `PISTOL: ${stats.ammo} / ${stats.maxAmmo}`}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#888', marginTop: '4px' }}>
                  [WASD] Move · [Click] Shoot · [R] Reload
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {gameState === 'START' && (
        <div className="overlay-screen">
          <h1>ZOMBLYPSE</h1>
          <p style={{ maxWidth: '460px', lineHeight: '1.6', color: '#aaa' }}>
            Survive the pitch-black forest with your flashlight and 9mm pistol. Kill zombies to gain XP and level up your weapon.
          </p>
          <button onClick={startGame}>ENTER THE DARKNESS</button>
        </div>
      )}

      {gameState === 'LEVELUP' && (
        <div className="overlay-screen">
          <h2 style={{ color: '#00aaff', fontSize: '2.5rem' }}>LEVEL {stats.level} REACHED</h2>
          <p style={{ color: '#aaa', marginTop: '8px' }}>Choose an upgrade to survive:</p>
          <div className="upgrade-grid">
            <div className="upgrade-card" onClick={() => applyUpgrade('DAMAGE')}>
              <h3 style={{ color: '#ff5555' }}>Hollow-Point Rounds</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '10px', color: '#ccc' }}>+15 Pistol Damage &amp; Heal 20 HP</p>
            </div>
            <div className="upgrade-card" onClick={() => applyUpgrade('MAGAZINE')}>
              <h3 style={{ color: '#ffaa00' }}>Extended Mag</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '10px', color: '#ccc' }}>+4 Max Ammo &amp; Instant Reload</p>
            </div>
            <div className="upgrade-card" onClick={() => applyUpgrade('HEALTH')}>
              <h3 style={{ color: '#55ff55' }}>Adrenaline Shot</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '10px', color: '#ccc' }}>+30 Max HP &amp; Full Heal</p>
            </div>
          </div>
        </div>
      )}

      {gameState === 'GAMEOVER' && (
        <div className="overlay-screen">
          <h1>YOU DIED</h1>
          <p style={{ fontSize: '1.2rem', color: '#ccc' }}>
            Reached Level {stats.level} · {stats.kills} Zombies Eliminated
          </p>
          <button onClick={startGame}>TRY AGAIN</button>
        </div>
      )}
    </>
  );
}
