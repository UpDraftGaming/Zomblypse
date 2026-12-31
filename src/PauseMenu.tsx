import React from 'react';
import { WEAPONS, WEAPON_ORDER, WeaponId } from './weapons';

interface PauseMenuProps {
  level: number;
  kills: number;
  hp: number;
  maxHp: number;
  activeWeapon: WeaponId;
  onResume: () => void;
  onRestart: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  level,
  kills,
  hp,
  maxHp,
  activeWeapon,
  onResume,
  onRestart,
}) => {
  return (
    <div className="overlay-screen" style={{ background: 'rgba(0, 0, 0, 0.82)', backdropFilter: 'blur(4px)' }}>
      <h1 style={{ fontSize: '3.2rem', color: '#e0e0e0', textShadow: '0 0 12px #555' }}>PAUSED</h1>
      <p style={{ color: '#999', marginBottom: '18px' }}>Take a breath. The horde is frozen.</p>

      <div
        style={{
          background: '#111',
          border: '1px solid #333',
          padding: '18px 28px',
          borderRadius: '6px',
          minWidth: '340px',
          textAlign: 'left',
          lineHeight: 1.8,
        }}
      >
        <div><strong>CURRENT LEVEL:</strong> {level}</div>
        <div><strong>ZOMBIES KILLED:</strong> {kills}</div>
        <div><strong>HEALTH:</strong> {hp} / {maxHp}</div>
        <div><strong>EQUIPPED:</strong> {WEAPONS[activeWeapon].name}</div>

        <hr style={{ borderColor: '#2a2a2a', margin: '12px 0' }} />

        <div style={{ fontSize: '0.85rem', color: '#aaa' }}>
          <div style={{ color: '#fff', marginBottom: '4px' }}><strong>ARSENAL &amp; CONTROLS:</strong></div>
          {WEAPON_ORDER.map((wId) => {
            const w = WEAPONS[wId];
            const unlocked = level >= w.unlockLevel;
            return (
              <div key={w.id} style={{ color: unlocked ? '#ccc' : '#666' }}>
                [{w.key}] {w.name} {unlocked ? '' : `(Unlocks at Level ${w.unlockLevel})`}
              </div>
            );
          })}
          <div style={{ marginTop: '8px', color: '#888' }}>
            [WASD] Move · [Click] Attack · [R] Reload · [P / Esc] Pause
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', marginTop: '10px' }}>
        <button onClick={onResume}>RESUME SURVIVAL</button>
        <button
          onClick={onRestart}
          style={{ background: '#222', borderColor: '#666' }}
        >
          RESTART RUN
        </button>
      </div>
    </div>
  );
};
