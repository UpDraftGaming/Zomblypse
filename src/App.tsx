import React, { useState } from 'react';
import { ExtractionState } from './extractionFinale';
import { GameCanvas, PlayerStats } from './GameCanvas';
import { MobileWarning } from './MobileWarning';
import { PauseMenu } from './PauseMenu';
import { sound } from './sound';
import { THROWABLES, THROWABLE_ORDER, ThrowableId } from './throwables';
import { WEAPONS, WEAPON_ORDER, WeaponId } from './weapons';

export type GameStateType = 'START' | 'PLAYING' | 'PAUSED' | 'LEVELUP' | 'GAMEOVER' | 'EXTRACTED';

export default function App() {
  const [gameState, setGameState] = useState<GameStateType>('START');
  const [activeWeapon, setActiveWeapon] = useState<WeaponId>('PISTOL');
  const [activeThrowable, setActiveThrowable] = useState<ThrowableId>('FLARE');
  const [throwableCounts, setThrowableCounts] = useState<Record<ThrowableId, number>>({
    FLARE: 3,
    GRENADE: 2,
    MOLOTOV: 2,
  });
  const [bossHp, setBossHp] = useState<{ hp: number; maxHp: number } | null>(null);
  const [extractionStatus, setExtractionStatus] = useState<ExtractionState | null>(null);
  const [pickupBanner, setPickupBanner] = useState<string | null>(null);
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
    setActiveThrowable('FLARE');
    setThrowableCounts({ FLARE: 3, GRENADE: 2, MOLOTOV: 2 });
    setBossHp(null);
    setExtractionStatus(null);
    setPickupBanner(null);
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

    setThrowableCounts((prev) => ({
      FLARE: prev.FLARE + 1,
      GRENADE: prev.GRENADE + 1,
      MOLOTOV: prev.MOLOTOV + 1,
    }));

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
        activeThrowable={activeThrowable}
        setActiveThrowable={setActiveThrowable}
        throwableCounts={throwableCounts}
        setThrowableCounts={setThrowableCounts}
        setBossHp={setBossHp}
        setExtractionStatus={setExtractionStatus}
        setPickupBanner={setPickupBanner}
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

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                {bossHp && (
                  <div className="stat-box" style={{ borderColor: '#ff2222', minWidth: '280px', textAlign: 'center' }}>
                    <div style={{ color: '#ff3333', fontWeight: 'bold', letterSpacing: '1px' }}>
                      MUTATED ABOMINATION
                    </div>
                    <div className="hp-bar" style={{ width: '100%' }}>
                      <div className="hp-fill" style={{ width: `${Math.max(0, (bossHp.hp / bossHp.maxHp) * 100)}%` }} />
                    </div>
                  </div>
                )}

                {extractionStatus && extractionStatus.active && (
                  <div
                    className="stat-box"
                    style={{
                      borderColor: '#00ff66',
                      background: 'rgba(0, 35, 15, 0.88)',
                      color: '#66ffaa',
                      textAlign: 'center',
                      fontWeight: 'bold',
                    }}
                  >
                    {extractionStatus.insideZone
                      ? `🚁 HELICOPTER EXTRACTION IN: ${extractionStatus.timeRemaining}s (HOLD THE ZONE!)`
                      : `🚁 LEVEL 30 RESCUE LZ DETECTED — ${extractionStatus.distanceMeters}m AWAY`}
                  </div>
                )}

                {pickupBanner && (
                  <div
                    className="stat-box"
                    style={{ borderColor: '#00ccff', color: '#88eeff', padding: '6px 14px', fontSize: '0.9rem' }}
                  >
                    {pickupBanner}
                  </div>
                )}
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
                <div style={{ fontSize: '1.35rem', color: activeWeapon !== 'KNIFE' && currentAmmo <= 2 ? '#ff4444' : '#fff' }}>
                  {reloading
                    ? 'RELOADING...'
                    : activeWeapon === 'KNIFE'
                    ? 'COMBAT KNIFE [MELEE]'
                    : `${currentWeaponDef.name}: ${currentAmmo} / ${currentMaxAmmo}`}
                </div>

                <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', marginTop: '8px' }}>
                  {WEAPON_ORDER.map((wId) => {
                    const w = WEAPONS[wId];
                    const unlocked = stats.level >= w.unlockLevel;
                    const isSelected = activeWeapon === wId;
                    return (
                      <span
                        key={w.id}
                        style={{
                          padding: '3px 8px',
                          fontSize: '0.75rem',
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

                <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', marginTop: '6px' }}>
                  {THROWABLE_ORDER.map((tId) => {
                    const t = THROWABLES[tId];
                    const unlocked = stats.level >= t.unlockLevel;
                    const isSelected = activeThrowable === tId;
                    return (
                      <span
                        key={t.id}
                        style={{
                          padding: '3px 8px',
                          fontSize: '0.75rem',
                          border: `1px solid ${isSelected ? '#ff6600' : '#333'}`,
                          background: isSelected ? '#331400' : '#111',
                          color: unlocked ? '#ffcc99' : '#555',
                        }}
                      >
                        [{t.key}] {t.id} ({throwableCounts[tId]}) {unlocked ? '' : `Lv${t.unlockLevel}`}
                      </span>
                    );
                  })}
                  <span style={{ fontSize: '0.75rem', color: '#888', alignSelf: 'center', marginLeft: '4px' }}>
                    [G] Throw
                  </span>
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
          activeThrowable={activeThrowable}
          throwableCounts={throwableCounts}
          onResume={resumeGame}
          onRestart={startGame}
        />
      )}

      {gameState === 'START' && (
        <div className="overlay-screen">
          <h1>ZOMBLYPSE</h1>
          <p style={{ maxWidth: '520px', lineHeight: '1.6', color: '#aaa' }}>
            Survive the pitch-black forest. Scavenge supply drops, unlock heavy weapons &amp; grenades, and reach Level 30 to call in the rescue helicopter.
          </p>
          <button onClick={startGame}>ENTER THE DARKNESS</button>
        </div>
      )}

      {gameState === 'LEVELUP' && (
        <div className="overlay-screen">
          <h2 style={{ color: '#00aaff', fontSize: '2.5rem' }}>LEVEL {stats.level} REACHED</h2>
          {stats.level === 2 && (
            <p style={{ color: '#ffaa00', marginTop: '6px' }}>UNLOCKED: [2] 12-GAUGE PUMP SHOTGUN!</p>
          )}
          {stats.level === 3 && (
            <p style={{ color: '#ffaa00', marginTop: '6px' }}>UNLOCKED: [3] .44 MAGNUM &amp; [6] M67 FRAG GRENADES!</p>
          )}
          {stats.level === 4 && (
            <p style={{ color: '#ff6600', marginTop: '6px' }}>UNLOCKED: [7] MOLOTOV COCKTAILS!</p>
          )}
          {stats.level % 5 === 0 && (
            <p style={{ color: '#ff2222', marginTop: '6px', fontWeight: 'bold' }}>WARNING: MUTATED ABOMINATION APPROACHING!</p>
          )}
          {stats.level === 30 && (
            <p style={{ color: '#00ff66', marginTop: '6px', fontWeight: 'bold' }}>
              RESCUE HELICOPTER INBOUND! FOLLOW THE GREEN SKY-BEAM TO EXTRACT!
            </p>
          )}
          <div className="upgrade-grid">
            <div className="upgrade-card" onClick={() => applyUpgrade('DAMAGE')}>
              <h3 style={{ color: '#ff5555' }}>Hollow-Point Rounds</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '10px', color: '#ccc' }}>+12 Weapon Damage, +25 HP &amp; +1 Throwables</p>
            </div>
            <div className="upgrade-card" onClick={() => applyUpgrade('MAGAZINE')}>
              <h3 style={{ color: '#ffaa00' }}>Bandolier &amp; Mags</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '10px', color: '#ccc' }}>+2 Max Ammo (All Guns), Full Refill &amp; +1 Throwables</p>
            </div>
            <div className="upgrade-card" onClick={() => applyUpgrade('HEALTH')}>
              <h3 style={{ color: '#55ff55' }}>Adrenaline Shot</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '10px', color: '#ccc' }}>+30 Max HP, Full Heal &amp; +1 Throwables</p>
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

      {gameState === 'EXTRACTED' && (
        <div className="overlay-screen">
          <h1 style={{ color: '#00ff66', textShadow: '0 0 20px #00ff66' }}>EXTRACTED!</h1>
          <p style={{ maxWidth: '500px', lineHeight: '1.6', color: '#ccc', fontSize: '1.1rem' }}>
            You survived the forest to Level {stats.level}, held the Landing Zone, and escaped with <strong>{stats.kills} kills</strong>!
          </p>
          <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
            <button onClick={resumeGame} style={{ background: '#004d26', borderColor: '#00ff66' }}>
              STAY IN ENDLESS MODE
            </button>
            <button onClick={startGame} style={{ background: '#222', borderColor: '#666' }}>
              NEW RUN
            </button>
          </div>
        </div>
      )}
    </>
  );
}
