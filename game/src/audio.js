// All sound is synthesized with WebAudio at the moment it is needed:
// no audio files, nothing to load, and a mute toggle on M.

export function createAudio() {
  let ctx = null;
  let muted = false;

  const ensure = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  const tone = (freqFrom, freqTo, seconds, type, volume, delay = 0) => {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  };

  return {
    unlock: () => ensure(),
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    shoot() { tone(880, 320, 0.09, 'square', 0.05); },
    foeDown(multiplier) { tone(300 + multiplier * 60, 60, 0.22, 'sawtooth', 0.12); },
    graze() { tone(1500, 1900, 0.06, 'sine', 0.05); },
    shipHit() { tone(220, 40, 0.5, 'sawtooth', 0.2); tone(90, 30, 0.6, 'triangle', 0.2, 0.02); },
    waveStart(wave) { tone(392, 392, 0.1, 'square', 0.08); tone(523, 523, 0.1, 'square', 0.08, 0.1); tone(659 + wave * 8, 659 + wave * 8, 0.16, 'square', 0.09, 0.2); },
    gameOver() { tone(523, 523, 0.18, 'triangle', 0.14); tone(415, 415, 0.18, 'triangle', 0.14, 0.18); tone(311, 233, 0.42, 'triangle', 0.16, 0.36); },
  };
}
