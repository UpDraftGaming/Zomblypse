import React, { useEffect, useState } from 'react';

export const MobileWarning: React.FC = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkDevice = () => {
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const smallScreen = window.innerWidth <= 900;
      const mobileAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );
      setIsMobile((hasTouch && smallScreen) || mobileAgent);
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  if (!isMobile || dismissed) return null;

  return (
    <div
      className="overlay-screen"
      style={{
        zIndex: 9999,
        background: 'rgba(5, 5, 5, 0.96)',
        padding: '24px',
      }}
    >
      <div
        style={{
          border: '1px solid #800000',
          background: '#110808',
          padding: '28px 24px',
          borderRadius: '8px',
          maxWidth: '420px',
          boxShadow: '0 0 25px rgba(180, 0, 0, 0.35)',
        }}
      >
        <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>⚠️📱</div>
        <h2 style={{ color: '#ff3333', fontSize: '1.6rem', letterSpacing: '2px' }}>
          DESKTOP REQUIRED
        </h2>
        <p style={{ color: '#ccc', marginTop: '12px', lineHeight: 1.6, fontSize: '0.95rem' }}>
          <strong>ZombLypse</strong> currently requires a <strong>mouse &amp; keyboard</strong> (WASD + Pointer Lock). Mobile touch controls are not supported yet!
        </p>
        <p style={{ color: '#888', marginTop: '10px', fontSize: '0.85rem' }}>
          Open this link on a PC, Mac, or Chromebook to enter the forest.
        </p>
        <button
          onClick={() => setDismissed(true)}
          style={{
            marginTop: '18px',
            padding: '10px 20px',
            fontSize: '0.9rem',
            background: '#222',
            borderColor: '#555',
          }}
        >
          I HAVE A KEYBOARD / CONTINUE ANYWAY
        </button>
      </div>
    </div>
  );
};
