(() => {
  'use strict';

  let ctx = null;
  let muted = true;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freqStart, freqEnd, duration, type = 'triangle', peak = 0.05, delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function toggleMute() {
    muted = !muted;
    if (!muted) {
      ensureContext();
      tone(640, 880, 0.06, 'sine', 0.04);
    }
    return muted;
  }

  function playClick() {
    tone(560, 380, 0.035, 'triangle', 0.035);
  }

  function playError() {
    tone(190, 140, 0.09, 'sawtooth', 0.04, 0);
    tone(150, 110, 0.1, 'sawtooth', 0.04, 0.1);
  }

  function playUnlock() {
    tone(120, 68, 0.14, 'sawtooth', 0.05, 0);
    tone(440, 660, 0.14, 'sine', 0.045, 0.04);
    tone(660, 880, 0.16, 'triangle', 0.04, 0.1);
  }

  function playVaultOpen() {
    tone(95, 42, 0.35, 'sawtooth', 0.06, 0);
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((f, i) => {
      tone(f, f, 0.2, 'triangle', 0.048, 0.14 + i * 0.11);
    });
  }

  window.VaultAudio = {
    isMuted: () => muted,
    toggleMute,
    playClick,
    playError,
    playUnlock,
    playVaultOpen
  };
})();
