/**
 * Rich Web Audio synthesizer for varied, suspenseful game sound effects.
 */
window.BawiboAudio = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0, endFreq = null) {
    if (muted) return;
    const audio = ensureCtx();
    if (!audio) return;
    const startTime = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  function playNoiseBurst(duration = 0.18, volume = 0.12, delay = 0, filterFreq = 1200) {
    if (muted) return;
    const audio = ensureCtx();
    if (!audio) return;
    const bufferSize = Math.floor(audio.sampleRate * duration);
    const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = audio.createBufferSource();
    noise.buffer = buffer;

    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;

    const gain = audio.createGain();
    const startTime = audio.currentTime + delay;
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    noise.start(startTime);
  }

  return {
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      return muted;
    },
    click: () => playTone(560, 0.055, 'triangle', 0.11),
    rpsSelect: () => {
      playTone(440, 0.06, 'triangle', 0.14, 0, 680);
      playTone(760, 0.08, 'sine', 0.12, 0.045);
    },
    roundStart: () => {
      playTone(392, 0.08, 'triangle', 0.11, 0);
      playTone(523.25, 0.12, 'triangle', 0.14, 0.09);
    },
    spinTick: (step = 0) => {
      const freqs = [460, 520, 580];
      playTone(freqs[step % 3], 0.03, 'triangle', 0.05);
    },
    tick: (secLeft = 3) => {
      const freq = secLeft <= 1 ? 1040 : secLeft <= 2 ? 880 : secLeft <= 3 ? 740 : 600;
      const vol = secLeft <= 3 ? 0.13 : 0.06;
      playTone(freq, 0.06, 'sine', vol);
    },
    win: () => {
      playTone(523.25, 0.11, 'triangle', 0.16, 0);
      playTone(659.25, 0.11, 'triangle', 0.16, 0.09);
      playTone(783.99, 0.22, 'triangle', 0.18, 0.18);
    },
    rankUp: () => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.14, 'sine', 0.15, i * 0.08));
    },
    draw: () => {
      playTone(440, 0.11, 'sine', 0.12, 0);
      playTone(466.16, 0.13, 'sine', 0.12, 0.12);
    },
    lose: () => {
      playTone(340, 0.14, 'sawtooth', 0.1, 0, 290);
      playTone(250, 0.28, 'sawtooth', 0.11, 0.14, 180);
    },
    timeout: () => {
      playTone(320, 0.14, 'square', 0.09, 0);
      playTone(240, 0.22, 'square', 0.09, 0.16);
    },
    hpEmpty: () => {
      const notes = [330, 293.66, 261.63, 196];
      notes.forEach((n, i) => playTone(n, 0.22, 'sawtooth', 0.11, i * 0.15));
    },
    fireworkPop: () => {
      playNoiseBurst(0.22, 0.14, 0, 950);
      playTone(900 + Math.random() * 500, 0.12, 'sine', 0.07, 0.04, 1600);
    },
    champion: () => {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => playTone(n, i === notes.length - 1 ? 0.55 : 0.14, 'triangle', 0.19, i * 0.11));
      playNoiseBurst(0.28, 0.15, 0.35, 1100);
      playNoiseBurst(0.28, 0.15, 0.72, 1400);
    },
    quizCorrect: () => {
      playTone(587.33, 0.1, 'sine', 0.15, 0);
      playTone(880, 0.22, 'sine', 0.17, 0.1);
    },
    quizWrong: () => {
      playTone(220, 0.18, 'sawtooth', 0.12, 0);
      playTone(185, 0.28, 'sawtooth', 0.12, 0.18);
    },
    hpRestore: () => {
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((n, i) => playTone(n, 0.16, 'triangle', 0.16, i * 0.08));
    },
    roomJoin: () => {
      playTone(523.25, 0.09, 'sine', 0.12, 0);
      playTone(659.25, 0.12, 'sine', 0.12, 0.09);
    }
  };
})();
