(function (root, factory) {
  root.PhDSim = root.PhDSim || {};
  root.PhDSim.audio = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  let ctx = null;
  let enabled = false;

  function ensureCtx() {
    if (!ctx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    return ctx;
  }

  function beep(freq, dur, type = 'sine', gainVal = 0.04) {
    if (!enabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = gainVal;
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      osc.stop(ac.currentTime + dur);
    } catch (_) {}
  }

  return {
    setEnabled(val) { enabled = Boolean(val); },
    isEnabled() { return enabled; },
    click() { beep(520, 0.05, 'triangle', 0.025); },
    choice() { beep(660, 0.09, 'sine', 0.035); },
    accept() {
      beep(523, 0.1, 'triangle', 0.04);
      setTimeout(() => beep(659, 0.12, 'triangle', 0.04), 80);
      setTimeout(() => beep(784, 0.18, 'triangle', 0.04), 160);
    },
    warn() { beep(240, 0.18, 'sawtooth', 0.03); }
  };
});
