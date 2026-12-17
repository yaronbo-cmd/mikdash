/* ── s173 (build 173) ── sod/sound.js — the secret's sounds, made in WebAudio (no files; spec §15.3): the room's quiet air, the short
 * dry "טק" of a plain slab, the deep long sound of the odd one (a GAME INVENTION, so written in the knowledge centre: §0.7, §7), the
 * 13 rising notes of the lights, the seams' gold, the peak's chord. The master fades while the child bows (§8: "הצלילים נחלשים").
 * Starts on the first touch (the browsers' rule). ── /s173 ── */
export function createSound() {
  let ac = null, noise = null, master = null, bedG = null, level = 1;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return true; }
    try {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return false;
      ac = new AC(); master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
      const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      noise = b;
      // the room's air: a soft low wind over the open chamber
      const bed = ac.createBufferSource(); bed.buffer = noise; bed.loop = true;
      const bf = ac.createBiquadFilter(); bf.type = 'lowpass'; bf.frequency.value = 300;
      bedG = ac.createGain(); bedG.gain.value = 0.05; bed.connect(bf).connect(bedG).connect(master); bed.start();
      return true;
    } catch (e) { ac = null; return false; }
  }
  function burst({ dur = 0.2, f = 1200, type = 'bandpass', g = 0.4, q = 1, at = 0 }) {
    if (!ac) return;
    const s = ac.createBufferSource(); s.buffer = noise;
    const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const gn = ac.createGain(), t0 = ac.currentTime + at;
    gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(g, t0 + 0.004); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(fl).connect(gn).connect(master); s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
  }
  function tone({ f = 440, dur = 0.6, g = 0.2, type = 'sine', at = 0, to = null, attack = 0.006 }) {
    if (!ac) return;
    const o = ac.createOscillator(), gn = ac.createGain(), t0 = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t0); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(g, t0 + attack); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(gn).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
  return {
    init,
    get on() { return !!ac; },
    /** a plain slab: short and dry */
    tak() { burst({ dur: 0.05, f: 2600, q: 2.2, g: 0.5 }); tone({ f: 900, dur: 0.04, g: 0.08, type: 'square' }); },
    /** the odd slab: deep and long (a game invention) */
    deep() { tone({ f: 62, to: 50, dur: 1.6, g: 0.55, attack: 0.01 }); tone({ f: 124, to: 104, dur: 0.9, g: 0.16 }); burst({ dur: 0.45, f: 180, type: 'lowpass', g: 0.5 }); burst({ dur: 1.2, f: 420, q: 6, g: 0.06, at: 0.05 }); },
    /** the seams glow gold: a soft shimmer */
    glow() { [0, 4, 7, 12].forEach((s, i) => tone({ f: 523.25 * Math.pow(2, s / 12), dur: 1.1, g: 0.05, type: 'triangle', at: i * 0.06 })); },
    /** the i-th light's rising note (0 … 12) */
    note(i) { const f = 293.66 * Math.pow(2, PENTA[i % PENTA.length] / 12); tone({ f, dur: 1.4, g: 0.12, type: 'triangle' }); tone({ f: f * 2, dur: 0.8, g: 0.03 }); },
    /** the peak's chord with the flash */
    peak() { [0, 7, 12, 16, 19, 24].forEach((s, i) => tone({ f: 146.83 * Math.pow(2, s / 12), dur: 3.2, g: 0.09, type: i % 2 ? 'sine' : 'triangle', at: i * 0.02, attack: 0.05 })); burst({ dur: 1.4, f: 5000, type: 'highpass', g: 0.05 }); },
    // ── s173b ── parts 4–6: the jumps' lock, the 8-note scale of the climb, the arch's resonance, the torch, the 1981 sounds (game sound
    // design only: the three echo layers are not a recording and not a witness, §0.7)
    lock() { tone({ f: 392, dur: 0.5, g: 0.14, type: 'triangle' }); tone({ f: 587.33, dur: 0.9, g: 0.1, type: 'triangle', at: 0.08 }); burst({ dur: 0.06, f: 2400, q: 3, g: 0.25 }); },
    scale8(i) { const S = [0, 2, 4, 5, 7, 9, 11, 12]; const f = 261.63 * Math.pow(2, S[Math.max(0, Math.min(7, i))] / 12); tone({ f, dur: 1.2, g: 0.12, type: 'triangle' }); tone({ f: f / 2, dur: 1.4, g: 0.05 }); },
    resonance() { [0, 7, 12, 19].forEach((s, i) => tone({ f: 98 * Math.pow(2, s / 12), dur: 4.2, g: 0.1 - i * 0.015, type: 'sine', attack: 0.3, at: i * 0.05 })); burst({ dur: 2.5, f: 700, q: 9, g: 0.05 }); },
    layers() { [0, 4, 7, 11, 14, 19, 24].forEach((s, i) => tone({ f: 130.81 * Math.pow(2, s / 12), dur: 4.5, g: 0.07, type: i % 2 ? 'sine' : 'triangle', at: i * 0.12, attack: 0.2 })); },
    torch() { burst({ dur: 0.5, f: 900, type: 'lowpass', g: 0.25 }); burst({ dur: 0.9, f: 300, q: 0.7, g: 0.12, at: 0.1 }); },
    step(mud) { if (mud) { burst({ dur: 0.18, f: 260, type: 'lowpass', g: 0.35 }); burst({ dur: 0.12, f: 900, q: 4, g: 0.06, at: 0.05 }); } else burst({ dur: 0.05, f: 1500, q: 1.5, g: 0.12 }); },
    drop(g = 0.18) { tone({ f: 1400, to: 700, dur: 0.18, g, type: 'sine' }); tone({ f: 2100, to: 1300, dur: 0.1, g: g * 0.3, at: 0.02 }); },
    splash() { burst({ dur: 0.45, f: 1800, q: 0.8, g: 0.3 }); burst({ dur: 0.3, f: 500, type: 'lowpass', g: 0.25 }); },
    pour(on) { if (!ac) return; if (on && !this._p) { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.9; const g = ac.createGain(); g.gain.value = 0.12; s.connect(f).connect(g).connect(master); s.start(); this._p = { s, f }; } else if (!on && this._p) { try { this._p.s.stop(); } catch (e) { /* */ } this._p = null; } },
    pourLevel(v) { if (this._p) this._p.f.frequency.value = 500 + 900 * v; },
    thud() { tone({ f: 70, to: 55, dur: 0.35, g: 0.35 }); burst({ dur: 0.12, f: 400, type: 'lowpass', g: 0.3 }); },
    echo(k) { // the three layers: 0 drops, 1 far steps, 2 a deep echo, almost music
      if (k === 0) for (let i = 0; i < 4; i++) { const f = 1100 + Math.random() * 700; tone({ f, to: f * 0.55, dur: 0.2, g: 0.06, at: i * 0.3 + Math.random() * 0.1 }); }
      else if (k === 1) for (let i = 0; i < 4; i++) burst({ dur: 0.09, f: 380, type: 'lowpass', g: 0.08, at: i * 0.32 });
      else { tone({ f: 73.42, dur: 1.6, g: 0.12, attack: 0.25 }); tone({ f: 110, dur: 1.4, g: 0.05, attack: 0.3, at: 0.1 }); tone({ f: 146.83, dur: 1.2, g: 0.03, attack: 0.3, at: 0.2 }); } },
    hush() { if (master) master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.15); setTimeout(() => { if (master) master.gain.setTargetAtTime(0.8 * level, ac.currentTime, 0.2); }, 500); },
    // ── /s173b ──
    // ── s173c ── part 8, "המתליע בלילה": a hollow knock on a log, the candle's lighting, a wrong decision
    hollowLog() { tone({ f: 190, to: 120, dur: 0.28, g: 0.3 }); burst({ dur: 0.22, f: 420, q: 1.2, g: 0.35 }); burst({ dur: 0.5, f: 260, type: 'lowpass', g: 0.12, at: 0.04 }); },
    deepLog() { tone({ f: 420, to: 380, dur: 0.07, g: 0.22, type: 'triangle' }); burst({ dur: 0.05, f: 1600, q: 2, g: 0.3 }); },
    light() { burst({ dur: 0.35, f: 2600, q: 0.6, g: 0.12 }); burst({ dur: 0.8, f: 500, type: 'lowpass', g: 0.08, at: 0.1 }); },
    miss() { tone({ f: 220, to: 160, dur: 0.45, g: 0.16, type: 'triangle' }); },
    /** the master level (0 … 1): the bow fades the world's sounds */
    level(v) { level = v; if (!ac) return; master.gain.setTargetAtTime(0.8 * v, ac.currentTime, 0.08); },
    get levelNow() { return level; },
  };
}
