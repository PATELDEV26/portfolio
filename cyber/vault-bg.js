(() => {
  'use strict';

  const canvas = document.getElementById('vault-bg');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let width = 0;
  let height = 0;
  let reduceEffects = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = 0;
  let tick = 0;
  const sparks = [];

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnUnlockSparks(x, y, count = 20) {
    if (reduceEffects) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1,
        life: 1,
        color: i % 3 === 0 ? '#ff6a1a' : '#39ff88'
      });
    }
  }

  function drawFrame() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(57, 255, 136, 0.04)';
    ctx.lineWidth = 1;
    const step = 44;
    for (let x = 0; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.12;
      s.life -= 0.035;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillRect(s.x, s.y, 3, 3);
      ctx.globalAlpha = 1;
    }
  }

  function loop() {
    if (!document.hidden && !reduceEffects) {
      tick++;
      drawFrame();
    }
    if (!reduceEffects) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  function setReduceEffects(val) {
    reduceEffects = Boolean(val);
    if (reduceEffects) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      sparks.length = 0;
      drawFrame();
    } else if (!rafId) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  window.addEventListener('resize', () => {
    resize();
    drawFrame();
  });

  document.addEventListener('DOMContentLoaded', () => {
    resize();
    drawFrame();
    if (!reduceEffects) rafId = window.requestAnimationFrame(loop);
  });

  window.VaultBg = { spawnUnlockSparks, setReduceEffects };
})();
