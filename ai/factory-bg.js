(() => {
  'use strict';

  const canvas = document.getElementById('factory-bg');
  const ctx = canvas ? canvas.getContext('2d') : null;

  let width = 0;
  let height = 0;
  let pointerX = 0.5;
  let pointerY = 0.5;
  let reduceEffects = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = 0;
  let tick = 0;

  const steamPuffs = [];
  const sparks = [];
  const codeLines = [
    'init UNIT-DEV-01;',
    'cosine_sim(genres, cast);',
    'socket.on("message", emit);',
    'prompt_eval(layer_1..5);',
    'canvas.render(bfs, dijkstra);',
    'export_json(parsed_rows);'
  ];

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnSteam() {
    steamPuffs.push({
      x: width * 0.14 + (Math.random() - 0.5) * 18,
      y: height * 0.72,
      r: 6 + Math.random() * 8,
      vy: -0.55 - Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.24
    });
  }

  function spawnBurst(x, y, count = 18) {
    if (reduceEffects) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 4.2;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.4,
        life: 1,
        color: i % 2 === 0 ? '#ff6a1a' : '#2ee6d6'
      });
    }
  }

  function drawRoboticArm(baseX, baseY, angleA, angleB) {
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.strokeStyle = 'rgba(46, 230, 214, 0.22)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const jx = Math.cos(angleA) * 70;
    const jy = Math.sin(angleA) * 70;
    ctx.lineTo(jx, jy);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(139, 92, 246, 0.28)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(jx, jy);
    const ex = jx + Math.cos(angleA + angleB) * 56;
    const ey = jy + Math.sin(angleA + angleB) * 56;
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.fillStyle = '#ff6a1a';
    ctx.beginPath();
    ctx.arc(ex, ey, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMonitor(x, y, w, h, scrollOffset) {
    ctx.save();
    ctx.fillStyle = 'rgba(13, 21, 31, 0.85)';
    ctx.strokeStyle = 'rgba(46, 230, 214, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.beginPath();
    ctx.rect(x + 4, y + 4, w - 8, h - 8);
    ctx.clip();

    ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillStyle = 'rgba(46, 230, 214, 0.55)';
    for (let i = 0; i < codeLines.length; i++) {
      const ly = y + 18 + ((i * 18 + scrollOffset) % (h + 16)) - 10;
      ctx.fillText(codeLines[i], x + 8, ly);
    }
    ctx.restore();
  }

  function drawFrame() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    const px = (pointerX - 0.5) * 22;
    const py = (pointerY - 0.5) * 14;

    // Subtle lab grid
    ctx.strokeStyle = 'rgba(46, 230, 214, 0.04)';
    ctx.lineWidth = 1;
    const step = 48;
    for (let gx = (px % step); gx < width; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = (py % step); gy < height; gy += step) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }

    // Neon MIND FOUNDRY backdrop sign
    ctx.save();
    const flicker = reduceEffects ? 0.85 : 0.72 + Math.sin(tick * 0.08) * 0.14;
    ctx.font = '700 22px Space Grotesk, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(46, 230, 214, ${(0.28 * flicker).toFixed(3)})`;
    ctx.shadowColor = 'rgba(46, 230, 214, 0.5)';
    ctx.shadowBlur = 18;
    ctx.fillText('MIND FOUNDRY // SECTOR 01', width * 0.5 - px * 0.4, 98 - py * 0.3);
    ctx.restore();

    // Parallax monitors & overhead robotic arms
    if (width > 640) {
      drawMonitor(width * 0.06 - px * 0.5, height * 0.24 - py * 0.4, 175, 92, tick * 0.4);
      drawMonitor(width * 0.78 - px * 0.5, height * 0.28 - py * 0.4, 175, 92, tick * 0.55);

      const swing = reduceEffects ? 0 : Math.sin(tick * 0.025) * 0.35;
      drawRoboticArm(width * 0.18 - px * 0.7, 68, 1.15 + swing, 0.75 - swing * 0.6);
      drawRoboticArm(width * 0.82 - px * 0.7, 68, 2.0 - swing, -0.75 + swing * 0.6);
    }

    // Steam puffs
    if (!reduceEffects && tick % 24 === 0 && steamPuffs.length < 18) {
      spawnSteam();
    }
    for (let i = steamPuffs.length - 1; i >= 0; i--) {
      const s = steamPuffs[i];
      if (!reduceEffects) {
        s.x += s.vx;
        s.y += s.vy;
        s.r += 0.14;
        s.alpha -= 0.0022;
      }
      if (s.alpha <= 0) {
        steamPuffs.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(182, 197, 217, ${s.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Welding / install sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.14;
      sp.life -= 0.032;
      if (sp.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillRect(sp.x, sp.y, 3, 3);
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
      steamPuffs.length = 0;
      drawFrame();
    } else if (!rafId) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      if (width > 0 && height > 0) {
        pointerX = e.clientX / width;
        pointerY = e.clientY / height;
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    resize();
    drawFrame();
  });

  document.addEventListener('DOMContentLoaded', () => {
    resize();
    drawFrame();
    if (!reduceEffects) {
      rafId = window.requestAnimationFrame(loop);
    }
  });

  window.FactoryBg = {
    spawnBurst,
    setReduceEffects
  };
})();
