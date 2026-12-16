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
    /** the master level (0 … 1): the bow fades the world's sounds */
    level(v) { level = v; if (!ac) return; master.gain.setTargetAtTime(0.8 * v, ac.currentTime, 0.08); },
    get levelNow() { return level; },
  };
}
