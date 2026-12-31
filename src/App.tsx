import React, { useState } from 'react';
import { GameCanvas, PlayerStats } from './GameCanvas';
import { sound } from './sound';

export default function App() {
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'LEVELUP' | 'GAMEOVER'>('START');
  const [reloading, setReloading] = useState(false);
  const [damageFlash, setDamageFlash] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);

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

  const startGame = () => {
    sound.startHorrorAmbience();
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
    setResetSignal((prev) => prev + 1);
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
    document.querySelector('canvas')?.requestPointerLock();
  };

  return (
    <>
      <GameCanvas
        gameState={gameState}
        setGameState={setGameState}
        stats={stats}
        setStats={setStats}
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
                  {reloading ? 'RELOADING...' : `9MM PISTOL: ${stats.ammo} / ${stats.maxAmmo}`}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#888', marginTop: '4px' }}>
                  [WASD] Move · [Click] Shoot (Headshots 1.6x) · [R] Reload
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {gameState === 'START' && (
        <div className="overlay-screen">
          <h1>ZOMBLYPSE</h1>
          <p style={{ maxWidth: '480px', lineHeight: '1.6', color: '#aaa' }}>
            Trapped in a pitch-black forest with a flickering tactical flashlight and a 9mm pistol. Aim for the head, survive the horde, and level up.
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
