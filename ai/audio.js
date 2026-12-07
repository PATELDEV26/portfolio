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

  function tone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.05, delay = 0) {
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
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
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
      tone(520, 680, 0.06, 'triangle', 0.04);
    }
    return muted;
  }

  function playClick() {
    tone(480, 320, 0.04, 'triangle', 0.035);
  }

  function playInstall() {
    tone(140, 72, 0.14, 'sawtooth', 0.055, 0);
    tone(520, 880, 0.12, 'sine', 0.045, 0.04);
  }

  function playVoiceBeep() {
    tone(440, 660, 0.08, 'square', 0.03, 0);
    tone(660, 880, 0.09, 'sine', 0.04, 0.09);
  }

  function playBootFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      tone(freq, freq, 0.18, 'triangle', 0.05, i * 0.1);
    });
  }

  window.FactoryAudio = {
    isMuted: () => muted,
    toggleMute,
    playClick,
    playInstall,
    playVoiceBeep,
    playBootFanfare
  };
})();
