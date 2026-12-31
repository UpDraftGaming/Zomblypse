import React, { useState } from 'react';
import { GameCanvas, PlayerStats } from './GameCanvas';
import { PauseMenu } from './PauseMenu';
import { sound } from './sound';
import { WEAPONS, WEAPON_ORDER, WeaponId } from './weapons';
import { MobileWarning } from './MobileWarning';

export default function App() {
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'PAUSED' | 'LEVELUP' | 'GAMEOVER'>('START');
  const [activeWeapon, setActiveWeapon] = useState<WeaponId>('PISTOL');
  const [reloading, setReloading] = useState(false);
  const [damageFlash, setDamageFlash] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);

  const [stats, setStats] = useState<PlayerStats>({
    hp: 100,
    maxHp: 100,
    ammoByWeapon: {
      PISTOL: 12,
      SHOTGUN: 6,
      MAGNUM: 6,
      KNIFE: 999,
    },
    maxAmmoBonus: 0,
    damageBonus: 0,
    speed: 7.5,
    level: 1,
    xp: 0,
    xpToNext: 100,
    kills: 0,
  });

  const startGame = () => {
    sound.startHorrorAmbience();
    setActiveWeapon('PISTOL');
    setReloading(false);
    setStats({
      hp: 100,
      maxHp: 100,
      ammoByWeapon: {
        PISTOL: 12,
        SHOTGUN: 6,
        MAGNUM: 6,
        KNIFE: 999,
      },
      maxAmmoBonus: 0,
      damageBonus: 0,
      speed: 7.5,
      level: 1,
      xp: 0,
      xpToNext: 100,
      kills: 0,
    });
    setGameState('PLAYING');
    setResetSignal((prev) => prev + 1);
  };

  const pauseGame = () => {
    document.exitPointerLock();
    setGameState('PAUSED');
  };

  const resumeGame = () => {
    setGameState('PLAYING');
    document.querySelector('canvas')?.requestPointerLock();
  };

  const applyUpgrade = (type: 'DAMAGE' | 'MAGAZINE' | 'HEALTH') => {
    setStats((prev) => {
      const nextBonus = type === 'MAGAZINE' ? prev.maxAmmoBonus + 2 : prev.maxAmmoBonus;
      return {
        ...prev,
        damageBonus: type === 'DAMAGE' ? prev.damageBonus + 12 : prev.damageBonus,
        maxAmmoBonus: nextBonus,
        maxHp: type === 'HEALTH' ? prev.maxHp + 30 : prev.maxHp,
        hp: type === 'HEALTH' ? prev.maxHp + 30 : Math.min(prev.maxHp, prev.hp + 25),
        ammoByWeapon:
          type === 'MAGAZINE'
            ? {
                PISTOL: WEAPONS.PISTOL.maxAmmo + nextBonus,
                SHOTGUN: WEAPONS.SHOTGUN.maxAmmo + nextBonus,
                MAGNUM: WEAPONS.MAGNUM.maxAmmo + nextBonus,
                KNIFE: 999,
              }
            : prev.ammoByWeapon,
      };
    });
    setGameState('PLAYING');
    document.querySelector('canvas')?.requestPointerLock();
  };

  const currentWeaponDef = WEAPONS[activeWeapon];
  const currentAmmo = stats.ammoByWeapon[activeWeapon];
  const currentMaxAmmo = currentWeaponDef.maxAmmo + stats.maxAmmoBonus;

  return (
    <>
     <MobileWarning />
      <GameCanvas
        gameState={gameState}
        setGameState={setGameState}
        stats={stats}
        setStats={setStats}
        activeWeapon={activeWeapon}
        setActiveWeapon={setActiveWeapon}
        reloading={reloading}
        setReloading={setReloading}
        setDamageFlash={setDamageFlash}
        resetSignal={resetSignal}
      />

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

              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div className="stat-box">KILLS: {stats.kills}</div>
                <button
                  onClick={pauseGame}
                  style={{
                    marginTop: 0,
                    padding: '10px 18px',
                    fontSize: '1rem',
                    pointerEvents: 'auto',
                    background: 'rgba(20,20,20,0.85)',
                    borderColor: '#555',
                  }}
                >
                  || PAUSE [P]
                </button>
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
                <div style={{ fontSize: '1.4rem', color: activeWeapon !== 'KNIFE' && currentAmmo <= 2 ? '#ff4444' : '#fff' }}>
                  {reloading
                    ? 'RELOADING...'
                    : activeWeapon === 'KNIFE'
                    ? 'COMBAT KNIFE [MELEE]'
                    : `${currentWeaponDef.name}: ${currentAmmo} / ${currentMaxAmmo}`}
                </div>

                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
                  {WEAPON_ORDER.map((wId) => {
                    const w = WEAPONS[wId];
                    const unlocked = stats.level >= w.unlockLevel;
                    const isSelected = activeWeapon === wId;
                    return (
                      <span
                        key={w.id}
                        style={{
                          padding: '3px 8px',
                          fontSize: '0.78rem',
                          border: `1px solid ${isSelected ? '#00aaff' : '#333'}`,
                          background: isSelected ? '#0c2738' : '#111',
                          color: unlocked ? '#eee' : '#555',
                        }}
                      >
                        [{w.key}] {w.id} {unlocked ? '' : `(Lv${w.unlockLevel})`}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {gameState === 'PAUSED' && (
        <PauseMenu
          level={stats.level}
          kills={stats.kills}
          hp={stats.hp}
          maxHp={stats.maxHp}
          activeWeapon={activeWeapon}
          onResume={resumeGame}
          onRestart={startGame}
        />
      )}

      {gameState === 'START' && (
        <div className="overlay-screen">
          <h1>ZOMBLYPSE</h1>
          <p style={{ maxWidth: '500px', lineHeight: '1.6', color: '#aaa' }}>
            Survive the dark forest. Unlock the 12-Gauge Shotgun at Level 2 and .44 Magnum at Level 3. Press [P] or [ESC] anytime if it gets too intense.
          </p>
          <button onClick={startGame}>ENTER THE DARKNESS</button>
        </div>
      )}

      {gameState === 'LEVELUP' && (
        <div className="overlay-screen">
          <h2 style={{ color: '#00aaff', fontSize: '2.5rem' }}>LEVEL {stats.level} REACHED</h2>
          {stats.level === 2 && (
            <p style={{ color: '#ffaa00', marginTop: '6px' }}>NEW WEAPON UNLOCKED: [2] 12-GAUGE PUMP SHOTGUN!</p>
          )}
          {stats.level === 3 && (
            <p style={{ color: '#ffaa00', marginTop: '6px' }}>NEW WEAPON UNLOCKED: [3] .44 HEAVY MAGNUM!</p>
          )}
          <div className="upgrade-grid">
            <div className="upgrade-card" onClick={() => applyUpgrade('DAMAGE')}>
              <h3 style={{ color: '#ff5555' }}>Hollow-Point Rounds</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '10px', color: '#ccc' }}>+12 All Weapon Damage &amp; Heal 25 HP</p>
            </div>
            <div className="upgrade-card" onClick={() => applyUpgrade('MAGAZINE')}>
              <h3 style={{ color: '#ffaa00' }}>Bandolier &amp; Mags</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '10px', color: '#ccc' }}>+2 Max Ammo (All Guns) &amp; Full Refill</p>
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
