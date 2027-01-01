import React, { useState } from 'react';
import { sound } from './sound';
import { THROWABLES, THROWABLE_ORDER, ThrowableId } from './throwables';
import { WEAPONS, WEAPON_ORDER, WeaponId } from './weapons';

interface PauseMenuProps {
  level: number;
  kills: number;
  hp: number;
  maxHp: number;
  activeWeapon: WeaponId;
  activeThrowable: ThrowableId;
  throwableCounts: Record<ThrowableId, number>;
  onResume: () => void;
  onRestart: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  level,
  kills,
  hp,
  maxHp,
  activeWeapon,
  activeThrowable,
  throwableCounts,
  onResume,
  onRestart,
}) => {
  const [muted, setMuted] = useState(sound.muted);

  const handleToggleMute = () => {
    setMuted(sound.toggleMute());
  };

  return (
    <div
      className="overlay-screen"
      style={{ background: 'rgba(0, 0, 0, 0.85)', backdropFilter: 'blur(5px)', padding: '20px' }}
    >
      <h1 style={{ fontSize: '3rem', color: '#e0e0e0', textShadow: '0 0 12px #555' }}>PAUSED</h1>
      <p style={{ color: '#999', marginBottom: '12px' }}>Catch your breath. The forest is frozen.</p>

      <div
        style={{
          background: '#111',
          border: '1px solid #333',
          padding: '16px 24px',
          borderRadius: '6px',
          minWidth: '380px',
          maxWidth: '480px',
          textAlign: 'left',
          lineHeight: 1.65,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span><strong>LEVEL:</strong> {level} (Endless)</span>
          <span><strong>KILLS:</strong> {kills}</span>
          <span><strong>HP:</strong> {hp} / {maxHp}</span>
        </div>

        <hr style={{ borderColor: '#2a2a2a', margin: '10px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: '#ccc' }}><strong>GAME AUDIO:</strong></span>
          <button
            onClick={handleToggleMute}
            style={{
              marginTop: 0,
              padding: '6px 16px',
              fontSize: '0.85rem',
              background: muted ? '#550000' : '#1b2b1b',
              borderColor: muted ? '#ff3333' : '#44aa44',
            }}
          >
            {muted ? '🔇 SOUND: OFF' : '🔊 SOUND: ON'}
          </button>
        </div>

        <hr style={{ borderColor: '#2a2a2a', margin: '10px 0' }} />

        <div style={{ fontSize: '0.85rem', color: '#aaa' }}>
          <div style={{ color: '#00aaff', marginBottom: '4px' }}><strong>GUNS &amp; MELEE (KEYS 1–4):</strong></div>
          {WEAPON_ORDER.map((wId) => {
            const w = WEAPONS[wId];
            const unlocked = level >= w.unlockLevel;
            const equipped = activeWeapon === wId;
            return (
              <div key={w.id} style={{ color: equipped ? '#fff' : unlocked ? '#bbb' : '#555' }}>
                [{w.key}] {w.name} {equipped ? '◀ EQUIPPED' : unlocked ? '' : `(Unlocks Lv${w.unlockLevel})`}
              </div>
            );
          })}

          <div style={{ color: '#ff6600', marginTop: '8px', marginBottom: '4px' }}>
            <strong>THROWABLES (KEYS 5–7 · PRESS [G] TO THROW):</strong>
          </div>
          {THROWABLE_ORDER.map((tId) => {
            const t = THROWABLES[tId];
            const unlocked = level >= t.unlockLevel;
            const equipped = activeThrowable === tId;
            return (
              <div key={t.id} style={{ color: equipped ? '#ffcc99' : unlocked ? '#bbb' : '#555' }}>
                [{t.key}] {t.name} ({throwableCounts[tId]}) {equipped ? '◀ READY' : unlocked ? '' : `(Unlocks Lv${t.unlockLevel})`}
              </div>
            );
          })}

          <hr style={{ borderColor: '#2a2a2a', margin: '10px 0' }} />
          <div style={{ color: '#888', fontSize: '0.8rem' }}>
            [WASD] Move · [Click] Attack · [R] Reload · [G] Throw · [P / Esc] Pause
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', marginTop: '14px' }}>
        <button onClick={onResume}>RESUME SURVIVAL</button>
        <button onClick={onRestart} style={{ background: '#222', borderColor: '#666' }}>
          RESTART RUN
        </button>
      </div>
    </div>
  );
};
