// Stellar Voyage — audio.js
// One job: tiny synthesized sounds (Web Audio, no audio files). Everything is
// guarded: if the browser has no audio, the game plays on silently.

const VoyageAudio = (function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  // One short blip: frequency slides from `from` to `to` over `seconds`.
  function blip(from, to, seconds, gainValue, type) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      if (ac.state === 'suspended') ac.resume();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(from, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), ac.currentTime + seconds);
      gain.gain.setValueAtTime(gainValue, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + seconds + 0.02);
    } catch (e) {
      // Sound is garnish; never let it break the game.
    }
  }

  return {
    unlock: function () { ensure(); },
    thrust: function () { blip(90, 70, 0.12, 0.03, 'sawtooth'); },
    scan: function () { blip(1200, 500, 0.35, 0.05, 'sine'); },
    discover: function () {
      blip(520, 520, 0.12, 0.06, 'triangle');
      setTimeout(function () { blip(780, 780, 0.18, 0.06, 'triangle'); }, 110);
    },
    dock: function () { blip(300, 620, 0.25, 0.05, 'sine'); },
    alarm: function () { blip(220, 160, 0.3, 0.06, 'square'); },
    toggleMute: function () { muted = !muted; return muted; },
  };
})();
