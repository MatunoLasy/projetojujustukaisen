// ===== Áudio sintetizado (Web Audio) — sem arquivos externos =====
const SFX = (() => {
  let ctx = null, master, sfxBus, musicBus, noiseBuf;
  let sfxVol = 0.8, musicVol = 0.45;
  let music = null;

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.7;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = sfxVol; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = musicVol; musicBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function tone(o) {
    if (!ctx) return;
    const t = ctx.currentTime + (o.delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, t);
    if (o.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.freqEnd), t + o.dur);
    const v = o.vol === undefined ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    let node = osc;
    if (o.filter) {
      const f = ctx.createBiquadFilter(); f.type = o.filter; f.frequency.value = o.ff || 1200; f.Q.value = o.q || 1;
      osc.connect(f); node = f;
    }
    node.connect(g); g.connect(o.bus || sfxBus);
    osc.start(t); osc.stop(t + o.dur + 0.05);
  }

  function noise(o) {
    if (!ctx) return;
    const t = ctx.currentTime + (o.delay || 0);
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    src.playbackRate.value = o.rate || 1;
    const f = ctx.createBiquadFilter(); f.type = o.filter || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 1000, t);
    if (o.freqEnd) f.frequency.exponentialRampToValueAtTime(o.freqEnd, t + o.dur);
    f.Q.value = o.q || 1;
    const g = ctx.createGain();
    const v = o.vol === undefined ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f); f.connect(g); g.connect(o.bus || sfxBus);
    src.start(t, Math.random()); src.stop(t + o.dur + 0.05);
  }

  const S = {
    whoosh(p = 1) { noise({ freq: 600 * p, freqEnd: 2500 * p, dur: 0.14, vol: 0.18, q: 0.8 }); },
    heavyWhoosh() { noise({ freq: 300, freqEnd: 1400, dur: 0.25, vol: 0.25, q: 0.7 }); },
    hit(power = 1) {
      noise({ freq: 1800, freqEnd: 300, dur: 0.08 + 0.05 * power, vol: 0.35 + 0.1 * power, q: 0.6, filter: 'lowpass' });
      tone({ type: 'sine', freq: 160 + 40 / power, freqEnd: 45, dur: 0.12 + 0.08 * power, vol: 0.5 });
      if (power > 1.4) tone({ type: 'square', freq: 90, freqEnd: 30, dur: 0.25, vol: 0.12 });
    },
    block() { tone({ type: 'triangle', freq: 900, freqEnd: 500, dur: 0.07, vol: 0.2 }); noise({ freq: 4000, dur: 0.05, vol: 0.12, q: 3 }); },
    slash() {
      noise({ freq: 5000, freqEnd: 1500, dur: 0.12, vol: 0.25, q: 2, filter: 'highpass' });
      tone({ type: 'sawtooth', freq: 2400, freqEnd: 700, dur: 0.08, vol: 0.05 });
    },
    blue() {
      tone({ type: 'sine', freq: 200, freqEnd: 900, dur: 0.45, vol: 0.25 });
      tone({ type: 'triangle', freq: 400, freqEnd: 1600, dur: 0.4, vol: 0.12, delay: 0.05 });
      noise({ freq: 400, freqEnd: 3000, dur: 0.5, vol: 0.1, q: 4 });
    },
    red() {
      tone({ type: 'sawtooth', freq: 120, freqEnd: 40, dur: 0.5, vol: 0.25, filter: 'lowpass', ff: 900 });
      noise({ freq: 3000, freqEnd: 200, dur: 0.35, vol: 0.3, q: 0.7 });
    },
    purple() {
      tone({ type: 'sawtooth', freq: 55, freqEnd: 30, dur: 1.6, vol: 0.3, filter: 'lowpass', ff: 600 });
      tone({ type: 'sine', freq: 880, freqEnd: 110, dur: 1.4, vol: 0.18 });
      noise({ freq: 200, freqEnd: 6000, dur: 1.2, vol: 0.2, q: 0.5 });
    },
    fire() {
      noise({ freq: 400, freqEnd: 120, dur: 0.8, vol: 0.4, q: 0.4, filter: 'lowpass' });
      tone({ type: 'sawtooth', freq: 80, freqEnd: 40, dur: 0.7, vol: 0.15 });
    },
    explosion() {
      noise({ freq: 800, freqEnd: 60, dur: 0.9, vol: 0.5, q: 0.3, filter: 'lowpass' });
      tone({ type: 'sine', freq: 90, freqEnd: 25, dur: 0.7, vol: 0.5 });
    },
    blackFlash() {
      tone({ type: 'square', freq: 60, freqEnd: 25, dur: 0.5, vol: 0.3 });
      noise({ freq: 6000, freqEnd: 400, dur: 0.4, vol: 0.4, q: 0.5 });
      tone({ type: 'sawtooth', freq: 1500, freqEnd: 100, dur: 0.3, vol: 0.12 });
    },
    electric() {
      for (let i = 0; i < 4; i++) noise({ freq: rand(2000, 6000), dur: 0.05, vol: 0.18, q: 6, delay: i * 0.04 });
      tone({ type: 'square', freq: 220, freqEnd: 110, dur: 0.2, vol: 0.06 });
    },
    howl() {
      tone({ type: 'sawtooth', freq: 300, freqEnd: 600, dur: 0.35, vol: 0.06, filter: 'lowpass', ff: 1200 });
      tone({ type: 'sawtooth', freq: 600, freqEnd: 380, dur: 0.4, vol: 0.05, filter: 'lowpass', ff: 1200, delay: 0.3 });
    },
    chain() { for (let i = 0; i < 5; i++) tone({ type: 'triangle', freq: rand(1800, 2600), dur: 0.04, vol: 0.08, delay: i * 0.025 }); },
    jump() { tone({ type: 'sine', freq: 200, freqEnd: 400, dur: 0.1, vol: 0.08 }); },
    land() { noise({ freq: 300, dur: 0.06, vol: 0.15, filter: 'lowpass' }); },
    menuMove() { tone({ type: 'triangle', freq: 880, freqEnd: 1100, dur: 0.06, vol: 0.12 }); },
    menuConfirm() {
      tone({ type: 'triangle', freq: 660, dur: 0.1, vol: 0.15 });
      tone({ type: 'triangle', freq: 990, dur: 0.18, vol: 0.15, delay: 0.07 });
    },
    menuBack() { tone({ type: 'triangle', freq: 600, freqEnd: 300, dur: 0.12, vol: 0.12 }); },
    gong() {
      tone({ type: 'sine', freq: 110, dur: 2.2, vol: 0.35, attack: 0.01 });
      tone({ type: 'sine', freq: 165.5, dur: 1.8, vol: 0.15 });
      tone({ type: 'sine', freq: 237, dur: 1.4, vol: 0.08 });
      noise({ freq: 900, dur: 0.3, vol: 0.12, q: 0.6 });
    },
    domain() {
      // Acorde grave e sinistro + subida
      [55, 82.4, 110, 130.8].forEach((f, i) => tone({ type: 'sawtooth', freq: f, dur: 3, vol: 0.09, filter: 'lowpass', ff: 700, attack: 0.3, delay: i * 0.03 }));
      tone({ type: 'sine', freq: 220, freqEnd: 1760, dur: 1.4, vol: 0.12, delay: 0.1 });
      noise({ freq: 200, freqEnd: 5000, dur: 1.5, vol: 0.15, q: 0.6 });
      S.gong();
    },
    ko() {
      tone({ type: 'sine', freq: 120, freqEnd: 30, dur: 1.2, vol: 0.5 });
      noise({ freq: 1200, freqEnd: 80, dur: 1.2, vol: 0.35, filter: 'lowpass' });
      S.gong();
    },
    announce() {
      tone({ type: 'sawtooth', freq: 220, dur: 0.25, vol: 0.12, filter: 'lowpass', ff: 1500 });
      tone({ type: 'sawtooth', freq: 330, dur: 0.35, vol: 0.12, filter: 'lowpass', ff: 1500, delay: 0.12 });
      noise({ freq: 150, dur: 0.3, vol: 0.3, filter: 'lowpass' });
    },
  };

  // ===== Música procedural =====
  const SCALE = [146.83, 155.56, 196.0, 220.0, 233.08, 293.66, 311.13, 392.0, 440.0, 466.16]; // escala "In" em Ré
  function startMusic(kind) {
    if (!ctx) return;
    if (music && music.kind === kind) return;
    stopMusic();
    const bpm = kind === 'fight' ? 150 : kind === 'domain' ? 70 : 96;
    const step = 60 / bpm / 4;
    let next = ctx.currentTime + 0.1, i = 0;
    const rng = seeded(kind.length * 977);
    const melody = Array.from({ length: 32 }, () => (rng() < 0.45 ? Math.floor(rng() * SCALE.length) : -1));
    const bass = [0, 0, 2, 0, 1, 0, 2, 3];
    const timer = setInterval(() => {
      while (next < ctx.currentTime + 0.25) {
        const s = i % 16, bar = Math.floor(i / 16);
        const dt = next - ctx.currentTime;
        if (kind === 'fight') {
          if (s % 4 === 0) { tone({ type: 'sine', freq: 110, freqEnd: 38, dur: 0.22, vol: 0.5, delay: dt, bus: musicBus }); }
          if (s === 4 || s === 12) noise({ freq: 1800, dur: 0.12, vol: 0.18, q: 0.7, delay: dt, bus: musicBus });
          if (s % 2 === 0) noise({ freq: 8000, dur: 0.03, vol: 0.05, q: 1, filter: 'highpass', delay: dt, bus: musicBus });
          if (s % 2 === 0) {
            const bf = SCALE[bass[(Math.floor(i / 2)) % 8]] / 2;
            tone({ type: 'sawtooth', freq: bf, dur: step * 1.8, vol: 0.09, filter: 'lowpass', ff: 500, delay: dt, bus: musicBus });
          }
          const m = melody[i % 32];
          if (m >= 0 && bar % 4 !== 3) tone({ type: 'triangle', freq: SCALE[m] * 2, dur: 0.25, vol: 0.06, delay: dt, bus: musicBus });
        } else if (kind === 'menu') {
          if (s === 0 || s === 10) tone({ type: 'sine', freq: 70, freqEnd: 40, dur: 0.5, vol: 0.45, delay: dt, bus: musicBus });
          if (s === 0 && bar % 2 === 0) {
            [0, 2, 4].forEach(k => tone({ type: 'sawtooth', freq: SCALE[k], dur: step * 30, vol: 0.025, filter: 'lowpass', ff: 700, attack: 0.6, delay: dt, bus: musicBus }));
          }
          const m = melody[i % 32];
          if (m >= 0 && s % 2 === 0) tone({ type: 'triangle', freq: SCALE[m] * 2, dur: 0.6, vol: 0.05, delay: dt, bus: musicBus });
        } else {
          if (s === 0) tone({ type: 'sine', freq: 55, dur: 1.5, vol: 0.35, delay: dt, bus: musicBus });
          if (s === 8 && rng() < 0.5) tone({ type: 'sine', freq: SCALE[Math.floor(rng() * 5) + 5] * 2, dur: 1.2, vol: 0.04, delay: dt, bus: musicBus });
        }
        next += step; i++;
      }
    }, 50);
    music = { kind, timer };
  }
  function stopMusic() { if (music) { clearInterval(music.timer); music = null; } }

  function setVolumes(sv, mv) {
    sfxVol = sv; musicVol = mv;
    if (sfxBus) sfxBus.gain.value = sv;
    if (musicBus) musicBus.gain.value = mv;
  }

  return { init, play: (n, ...a) => { if (ctx && S[n]) S[n](...a); }, startMusic, stopMusic, setVolumes, get vols() { return [sfxVol, musicVol]; } };
})();
