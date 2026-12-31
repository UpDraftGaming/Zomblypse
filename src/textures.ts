import * as THREE from 'three';

function makeCanvasTexture(
  size: number,
  drawFn: (ctx: CanvasRenderingContext2D, size: number) => void,
  repeat = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  drawFn(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

export function createHorrorTextures() {
  // 1. Muddy, mossy forest floor with bump depth
  const groundTex = makeCanvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#12100e';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 9000; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 1 + Math.random() * 4;
      ctx.fillStyle = Math.random() > 0.3 ? 'rgba(28, 24, 19, 0.5)' : 'rgba(14, 22, 12, 0.45)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 28);

  // 2. Cracked, gnarled tree bark
  const barkTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#1b1511';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? '#0c0907' : '#2a211b';
      ctx.fillRect(Math.random() * s, Math.random() * s, 2 + Math.random() * 4, 15 + Math.random() * 45);
    }
  }, 2);

  // 3. Rotting zombie skin with veins and grime
  const zombieSkinTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#4e5848';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(30, 38, 28, 0.35)' : 'rgba(95, 105, 85, 0.25)';
      ctx.beginPath();
      ctx.arc(Math.random() * s, Math.random() * s, 2 + Math.random() * 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dark veins and wounds
    ctx.strokeStyle = 'rgba(65, 10, 10, 0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 35; i++) {
      ctx.beginPath();
      let vx = Math.random() * s;
      let vy = Math.random() * s;
      ctx.moveTo(vx, vy);
      for (let step = 0; step < 5; step++) {
        vx += (Math.random() - 0.5) * 25;
        vy += (Math.random() - 0.5) * 25;
        ctx.lineTo(vx, vy);
      }
      ctx.stroke();
    }
  });

  // 4. Blood-stained tattered coat fabric
  const zombieClothesTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#1f2226';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = 'rgba(10, 10, 12, 0.4)';
      ctx.fillRect(Math.random() * s, Math.random() * s, 6, 6);
    }
    // Blood splatters on torso
    for (let i = 0; i < 25; i++) {
      ctx.fillStyle = 'rgba(110, 8, 8, 0.65)';
      ctx.beginPath();
      ctx.arc(Math.random() * s, Math.random() * s, 4 + Math.random() * 16, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return { groundTex, barkTex, zombieSkinTex, zombieClothesTex };
}
