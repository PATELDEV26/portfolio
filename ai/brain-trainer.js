(() => {
  'use strict';

  function createMLP(hiddenSize = 8) {
    const w1 = Array.from({ length: hiddenSize }, () => [
      (Math.random() - 0.5) * 1.8,
      (Math.random() - 0.5) * 1.8
    ]);
    const b1 = Array.from({ length: hiddenSize }, () => (Math.random() - 0.5) * 0.4);
    const w2 = Array.from({ length: hiddenSize }, () => (Math.random() - 0.5) * 1.4);
    let b2 = 0;

    function forward(x, y) {
      const h = new Array(hiddenSize);
      for (let j = 0; j < hiddenSize; j++) {
        const z = w1[j][0] * x + w1[j][1] * y + b1[j];
        h[j] = Math.tanh(z);
      }
      let outZ = b2;
      for (let j = 0; j < hiddenSize; j++) {
        outZ += w2[j] * h[j];
      }
      const out = 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, outZ))));
      return { h, out };
    }

    function predict(x, y) {
      return forward(x, y).out;
    }

    function trainEpoch(points, lr = 0.45) {
      const n = points.length;
      if (!n) return 0;

      const dw1 = Array.from({ length: hiddenSize }, () => [0, 0]);
      const db1 = new Array(hiddenSize).fill(0);
      const dw2 = new Array(hiddenSize).fill(0);
      let db2 = 0;
      let correct = 0;

      for (const pt of points) {
        const { h, out } = forward(pt.x, pt.y);
        if ((out >= 0.5 ? 1 : 0) === pt.label) correct++;

        const dz = out - pt.label;
        db2 += dz;
        for (let j = 0; j < hiddenSize; j++) {
          dw2[j] += dz * h[j];
          const dh = dz * w2[j] * (1 - h[j] * h[j]);
          db1[j] += dh;
          dw1[j][0] += dh * pt.x;
          dw1[j][1] += dh * pt.y;
        }
      }

      const scale = lr / n;
      b2 -= db2 * scale;
      for (let j = 0; j < hiddenSize; j++) {
        w2[j] -= dw2[j] * scale;
        b1[j] -= db1[j] * scale;
        w1[j][0] -= dw1[j][0] * scale;
        w1[j][1] -= dw1[j][1] * scale;
      }

      return Math.round((correct / n) * 100);
    }

    return { predict, trainEpoch };
  }

  function mount(container, onComplete) {
    if (!container) return;

    let activeLabel = 1; // 1 = Red, 0 = Blue
    let points = [];
    let net = createMLP(8);
    let training = false;
    let epochs = 0;
    let rafId = 0;
    let done = false;

    container.innerHTML = `
      <div class="trainer-wrap">
        <div class="trainer-toolbar">
          <div class="trainer-group" role="group" aria-label="Dot color selector">
            <button type="button" class="btn btn-small trainer-dot-btn active" data-color="1">● Red Dot</button>
            <button type="button" class="btn btn-small trainer-dot-btn" data-color="0">● Blue Dot</button>
          </div>
          <div class="trainer-group">
            <button type="button" class="btn btn-ghost btn-small" id="trainer-sample-btn">Sample Dots</button>
            <button type="button" class="btn btn-ghost btn-small" id="trainer-clear-btn">Clear</button>
          </div>
        </div>

        <div class="trainer-canvas-row">
          <canvas id="trainer-canvas" class="trainer-canvas" width="260" height="260" aria-label="Click to place red or blue training dots"></canvas>
          <div class="trainer-stats">
            <div class="stat-box">
              <span class="stat-label">ACCURACY</span>
              <span class="stat-val" id="trainer-acc">0%</span>
              <div class="acc-track"><div class="acc-fill" id="trainer-acc-fill"></div></div>
            </div>
            <div class="stat-box">
              <span class="stat-label">EPOCHS</span>
              <span class="stat-val" id="trainer-epochs">0</span>
            </div>
            <p class="trainer-status" id="trainer-status" aria-live="polite">Click the canvas to place red and blue dots, then press Train.</p>
            <button type="button" class="btn btn-primary" id="trainer-run-btn">Train Network</button>
          </div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#trainer-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const accEl = container.querySelector('#trainer-acc');
    const accFillEl = container.querySelector('#trainer-acc-fill');
    const epochsEl = container.querySelector('#trainer-epochs');
    const statusEl = container.querySelector('#trainer-status');
    const runBtn = container.querySelector('#trainer-run-btn');

    function renderCanvas() {
      if (!ctx || !canvas) return;
      const w = canvas.width;
      const h = canvas.height;
      const cell = 10;

      // Decision boundary grid
      for (let py = 0; py < h; py += cell) {
        for (let px = 0; px < w; px += cell) {
          const nx = ((px + cell * 0.5) / w) * 2 - 1;
          const ny = ((py + cell * 0.5) / h) * 2 - 1;
          const p = net.predict(nx, ny);
          if (p >= 0.5) {
            const a = Math.min(0.45, (p - 0.5) * 0.9);
            ctx.fillStyle = `rgba(255, 106, 26, ${a.toFixed(3)})`;
          } else {
            const a = Math.min(0.45, (0.5 - p) * 0.9);
            ctx.fillStyle = `rgba(46, 230, 214, ${a.toFixed(3)})`;
          }
          ctx.fillRect(px, py, cell, cell);
        }
      }

      // Subtle axes
      ctx.strokeStyle = 'rgba(182, 197, 217, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Training dots
      for (const pt of points) {
        const cx = ((pt.x + 1) / 2) * w;
        const cy = ((pt.y + 1) / 2) * h;
        ctx.beginPath();
        ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = pt.label === 1 ? '#ff6a1a' : '#2ee6d6';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0b0f14';
        ctx.stroke();
      }
    }

    function updateMetrics(acc) {
      if (accEl) accEl.textContent = `${acc}%`;
      if (accFillEl) accFillEl.style.width = `${acc}%`;
      if (epochsEl) epochsEl.textContent = String(epochs);
    }

    function stopTraining() {
      training = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function finishCalibration() {
      if (done) return;
      done = true;
      stopTraining();
      if (statusEl) statusEl.textContent = 'Target >= 90% reached! Brain calibrated — installing NovaSift...';
      window.setTimeout(() => {
        onComplete();
      }, 420);
    }

    function stepTraining() {
      if (!training || done) return;
      let acc = 0;
      for (let i = 0; i < 6; i++) {
        epochs++;
        acc = net.trainEpoch(points, 0.45);
      }
      renderCanvas();
      updateMetrics(acc);

      if (acc >= 90 && epochs >= 18) {
        finishCalibration();
        return;
      }
      if (epochs >= 600) {
        stopTraining();
        if (statusEl) statusEl.textContent = `Accuracy ${acc}%. Try clearer dot separation or press Skip training.`;
        return;
      }
      rafId = window.requestAnimationFrame(stepTraining);
    }

    canvas?.addEventListener('click', (e) => {
      if (done) return;
      const r = canvas.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      points.push({ x: nx, y: ny, label: activeLabel });
      renderCanvas();
      window.FactoryAudio?.playClick();
    });

    container.querySelectorAll('.trainer-dot-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLabel = Number(btn.dataset.color);
        container.querySelectorAll('.trainer-dot-btn').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    container.querySelector('#trainer-sample-btn')?.addEventListener('click', () => {
      stopTraining();
      net = createMLP(8);
      epochs = 0;
      points = [
        { x: -0.55, y: -0.45, label: 1 },
        { x: -0.35, y: -0.65, label: 1 },
        { x: -0.65, y: -0.15, label: 1 },
        { x: -0.25, y: -0.25, label: 1 },
        { x: 0.45, y: 0.35, label: 0 },
        { x: 0.65, y: 0.55, label: 0 },
        { x: 0.25, y: 0.65, label: 0 },
        { x: 0.55, y: 0.15, label: 0 }
      ];
      renderCanvas();
      updateMetrics(0);
      if (statusEl) statusEl.textContent = 'Sample dots loaded. Press Train Network.';
    });

    container.querySelector('#trainer-clear-btn')?.addEventListener('click', () => {
      stopTraining();
      points = [];
      net = createMLP(8);
      epochs = 0;
      renderCanvas();
      updateMetrics(0);
      if (statusEl) statusEl.textContent = 'Canvas cleared. Place red and blue dots.';
    });

    runBtn?.addEventListener('click', () => {
      const hasRed = points.some((p) => p.label === 1);
      const hasBlue = points.some((p) => p.label === 0);
      if (!hasRed || !hasBlue) {
        if (statusEl) statusEl.textContent = 'Place at least one red and one blue dot (or click Sample Dots).';
        return;
      }
      stopTraining();
      training = true;
      if (statusEl) statusEl.textContent = 'Training tiny network in your browser...';
      rafId = window.requestAnimationFrame(stepTraining);
    });

    renderCanvas();
    return { destroy: stopTraining, createMLP };
  }

  window.BrainTrainer = { mount, createMLP };
})();
