(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth <= 760;

  let targetProgress = 0;
  let currentProgress = 0;
  let mouseX = 0;
  let mouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let rafId = 0;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r}, ${g}, ${b})`;
  }

  const PHASES = [
    { at: 0.0, top: [46, 82, 134], mid: [152, 186, 218], bot: [255, 206, 178], label: 'DAWN' },
    { at: 0.35, top: [54, 136, 212], mid: [135, 198, 245], bot: [216, 238, 255], label: 'DAY' },
    { at: 0.68, top: [46, 28, 82], mid: [132, 64, 138], bot: [255, 106, 26], label: 'GOLDEN HOUR' },
    { at: 1.0, top: [10, 10, 12], mid: [16, 16, 15], bot: [22, 21, 28], label: 'NIGHT' }
  ];

  function sampleSky(p) {
    let a = PHASES[0];
    let b = PHASES[PHASES.length - 1];
    for (let i = 0; i < PHASES.length - 1; i++) {
      if (p >= PHASES[i].at && p <= PHASES[i + 1].at) {
        a = PHASES[i];
        b = PHASES[i + 1];
        break;
      }
    }
    const span = Math.max(0.001, b.at - a.at);
    const t = Math.max(0, Math.min(1, (p - a.at) / span));
    return {
      top: lerpColor(a.top, b.top, t),
      mid: lerpColor(a.mid, b.mid, t),
      bot: lerpColor(a.bot, b.bot, t),
      label: t < 0.5 ? a.label : b.label
    };
  }

  function applyScene(p) {
    const skyEl = document.getElementById('sky-backdrop');
    const glowEl = document.getElementById('sky-horizon-glow');
    const starsEl = document.getElementById('layer-stars');
    const sunEl = document.getElementById('sun-orb');
    const moonEl = document.getElementById('moon-orb');
    const cloudsEl = document.getElementById('layer-clouds');
    const skylineEl = document.getElementById('layer-skyline');
    const hillsEl = document.getElementById('layer-hills');
    const fgEl = document.getElementById('layer-foreground');
    const windowsEl = document.getElementById('skyline-windows');
    const labelEl = document.getElementById('time-of-day-label');

    const sky = sampleSky(p);
    if (skyEl) {
      skyEl.style.background = `linear-gradient(180deg, ${sky.top} 0%, ${sky.mid} 48%, ${sky.bot} 100%)`;
    }
    if (labelEl) {
      labelEl.textContent = sky.label;
    }

    const mp = reducedMotion || isMobile() ? 0 : 1;
    const mx = smoothMouseX * mp;
    const my = smoothMouseY * mp;

    if (sunEl) {
      const sunX = lerp(16, 78, Math.min(1, p / 0.82));
      const sunY = 54 - Math.sin(Math.min(1, p / 0.82) * Math.PI) * 38;
      const sunOp = p < 0.78 ? 1 : Math.max(0, 1 - (p - 0.78) / 0.14);
      sunEl.style.opacity = sunOp.toFixed(3);
      sunEl.style.transform = `translate3d(${(sunX + mx * 1.2).toFixed(2)}vw, ${(sunY + my * 1.2).toFixed(2)}vh, 0)`;
    }

    if (moonEl) {
      const moonOp = p > 0.72 ? Math.min(1, (p - 0.72) / 0.18) : 0;
      moonEl.style.opacity = moonOp.toFixed(3);
      moonEl.style.transform = `translate3d(${(72 + mx * 1.1).toFixed(2)}vw, ${(16 + (1 - moonOp) * 14 + my * 1.1).toFixed(2)}vh, 0)`;
    }

    if (starsEl) {
      const starOp = p > 0.68 ? Math.min(0.95, (p - 0.68) / 0.25) : 0;
      starsEl.style.opacity = starOp.toFixed(3);
      starsEl.style.transform = `translate3d(${(mx * 8).toFixed(1)}px, ${(my * 6).toFixed(1)}px, 0)`;
    }

    if (glowEl) {
      const duskGlow = p > 0.45 && p < 0.9 ? Math.sin(((p - 0.45) / 0.45) * Math.PI) : p <= 0.45 ? 0.55 : 0.08;
      glowEl.style.opacity = duskGlow.toFixed(3);
    }

    if (cloudsEl) {
      const cloudOp = p < 0.75 ? 0.85 : Math.max(0.18, 0.85 - (p - 0.75) * 2.2);
      cloudsEl.style.opacity = cloudOp.toFixed(3);
      cloudsEl.style.transform = `translate3d(${(-p * 60 + mx * 14).toFixed(1)}px, ${(my * 8).toFixed(1)}px, 0)`;
    }

    if (skylineEl) {
      skylineEl.style.transform = `translate3d(${(mx * 18).toFixed(1)}px, ${(my * 8 + p * 18).toFixed(1)}px, 0)`;
    }

    if (windowsEl) {
      const winOp = p > 0.65 ? Math.min(0.95, (p - 0.65) / 0.22) : 0;
      windowsEl.querySelectorAll('rect').forEach((r, idx) => {
        r.style.opacity = idx % 3 === 0 ? (winOp * 0.65).toFixed(2) : winOp.toFixed(2);
      });
    }

    if (hillsEl) {
      hillsEl.style.transform = `translate3d(${(mx * 26).toFixed(1)}px, ${(my * 12 + p * 26).toFixed(1)}px, 0)`;
    }

    if (fgEl) {
      fgEl.style.transform = `translate3d(${(mx * 34).toFixed(1)}px, ${(my * 14).toFixed(1)}px, 0)`;
    }
  }

  function updateScrollTarget() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    targetProgress = Math.max(0, Math.min(1, window.scrollY / max));
  }

  function frame() {
    if (!document.hidden) {
      if (reducedMotion) {
        currentProgress = targetProgress;
        smoothMouseX = 0;
        smoothMouseY = 0;
      } else {
        currentProgress = lerp(currentProgress, targetProgress, 0.12);
        smoothMouseX = lerp(smoothMouseX, mouseX, 0.08);
        smoothMouseY = lerp(smoothMouseY, mouseY, 0.08);
      }
      applyScene(currentProgress);
    }
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(frame);
    }
  }

  window.addEventListener('scroll', () => {
    updateScrollTarget();
    if (reducedMotion) applyScene(targetProgress);
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (reducedMotion || isMobile()) return;
    mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;

    const glow = document.getElementById('cursor-glow');
    if (glow) {
      glow.style.transform = `translate3d(${e.clientX - 170}px, ${e.clientY - 170}px, 0)`;
    }
  }, { passive: true });

  document.addEventListener('DOMContentLoaded', () => {
    updateScrollTarget();
    applyScene(targetProgress);
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(frame);
    }
  });

  window.StudioScene = {
    getProgress: () => currentProgress
  };
})();
