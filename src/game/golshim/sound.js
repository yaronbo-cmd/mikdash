/* ── g170 (build 170) ── golshim/sound.js — the sea's sounds, made in WebAudio (no files): the rush of a wave that swells as it
 * nears (it is also a hint), a different "splash" for each landing grade, a small bell per gate, the shore's drums (no shofar),
 * the whoosh of "תפסת!", a splash for a fall. Starts on the first touch (browsers' rule). ── /g170 ── */
export function createSound() {
  let ac = null, noise = null, rush = null, rushG = null, master = null, on = true, windG = null;
  function init() {
    if (ac) return true;
    try {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return false;
      ac = new AC(); master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
      const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      noise = b;
      // the sea bed: a quiet low surf, and the wave's rush on top of it
      const bed = ac.createBufferSource(); bed.buffer = noise; bed.loop = true;
      const bf = ac.createBiquadFilter(); bf.type = 'lowpass'; bf.frequency.value = 420;
      const bg = ac.createGain(); bg.gain.value = 0.07; bed.connect(bf).connect(bg).connect(master); bed.start();
      rush = ac.createBufferSource(); rush.buffer = noise; rush.loop = true;
      const rf = ac.createBiquadFilter(); rf.type = 'bandpass'; rf.frequency.value = 900; rf.Q.value = 0.6;
      rushG = ac.createGain(); rushG.gain.value = 0; rush.connect(rf).connect(rushG).connect(master); rush.start();
      // the wind of speed (speed addendum §A2): a high hiss that rises with the raftlet's speed
      { const ws = ac.createBufferSource(); ws.buffer = noise; ws.loop = true; const wf = ac.createBiquadFilter(); wf.type = 'highpass'; wf.frequency.value = 2600; windG = ac.createGain(); windG.gain.value = 0; ws.connect(wf).connect(windG).connect(master); ws.start(); }
      return true;
    } catch (e) { ac = null; return false; }
  }
  function burst({ dur = 0.4, f = 1200, type = 'lowpass', g = 0.5, q = 0.8, at = 0, sweep = null }) {
    if (!ac || !on) return;
    const s = ac.createBufferSource(); s.buffer = noise;
    const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const gn = ac.createGain(); const t0 = ac.currentTime + at;
    gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(g, t0 + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    if (sweep) { fl.frequency.setValueAtTime(sweep[0], t0); fl.frequency.exponentialRampToValueAtTime(sweep[1], t0 + dur); }
    s.connect(fl).connect(gn).connect(master); s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
  }
  function tone({ f = 880, dur = 0.5, g = 0.25, type = 'sine', at = 0, to = null }) {
    if (!ac || !on) return;
    const o = ac.createOscillator(), gn = ac.createGain(), t0 = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t0); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(g, t0 + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(gn).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  const drum = (at, f = 90, g = 0.6) => { tone({ f, to: f * 0.5, dur: 0.35, g, at }); burst({ dur: 0.08, f: 300, g: 0.15, at }); };
  const PLAY = {
    waveBorn: () => burst({ dur: 1.4, f: 500, type: 'lowpass', g: 0.12, sweep: [250, 700] }),
    window: () => tone({ f: 520, dur: 0.12, g: 0.06, type: 'triangle' }),
    catch: () => { burst({ dur: 0.55, type: 'bandpass', g: 0.35, sweep: [500, 2400] }); tone({ f: 440, to: 880, dur: 0.3, g: 0.08, type: 'triangle' }); },
    pass: () => burst({ dur: 0.7, f: 600, g: 0.12, sweep: [900, 300] }),
    break: () => burst({ dur: 1.1, f: 2200, type: 'highpass', g: 0.22 }),
    jump: () => burst({ dur: 0.3, type: 'bandpass', g: 0.25, sweep: [800, 3000] }),
    hop: () => burst({ dur: 0.18, type: 'bandpass', g: 0.15, sweep: [900, 2000] }),
    'land-perfect': () => { burst({ dur: 0.35, f: 1800, g: 0.5, type: 'bandpass', q: 1.4 }); tone({ f: 784, dur: 0.25, g: 0.12 }); tone({ f: 1175, dur: 0.35, g: 0.1, at: 0.08 }); },
    'land-excellent': () => { burst({ dur: 0.4, f: 1300, g: 0.45, type: 'bandpass' }); tone({ f: 660, dur: 0.25, g: 0.08 }); },
    'land-good': () => burst({ dur: 0.45, f: 900, g: 0.45 }),
    belly: () => { burst({ dur: 0.6, f: 500, g: 0.7 }); tone({ f: 160, to: 90, dur: 0.3, g: 0.2 }); },
    fall: () => { burst({ dur: 1.0, f: 700, g: 0.8, sweep: [1500, 300] }); tone({ f: 300, to: 120, dur: 0.5, g: 0.15, type: 'triangle' }); },
    bell: () => { tone({ f: 1318, dur: 0.6, g: 0.16 }); tone({ f: 1976, dur: 0.4, g: 0.06 }); },
    miss: () => tone({ f: 330, to: 260, dur: 0.25, g: 0.06, type: 'triangle' }),
    rock: () => { burst({ dur: 0.25, f: 260, g: 0.6 }); tone({ f: 110, to: 70, dur: 0.25, g: 0.3 }); },
    streak: () => { tone({ f: 660, dur: 0.12, g: 0.1 }); tone({ f: 880, dur: 0.12, g: 0.1, at: 0.1 }); tone({ f: 1320, dur: 0.25, g: 0.12, at: 0.2 }); },
    full: () => { for (const [f, a] of [[523, 0], [659, 0.06], [784, 0.12], [1046, 0.18]]) tone({ f, dur: 0.6, g: 0.09, at: a, type: 'triangle' }); },
    push: () => burst({ dur: 0.6, f: 700, g: 0.2 }),
    whoosh: () => burst({ dur: 0.7, type: 'bandpass', g: 0.3, q: 0.9, sweep: [1800, 500] }),
    gull: () => { tone({ f: 1900, to: 1500, dur: 0.12, g: 0.05, type: 'triangle' }); tone({ f: 2100, to: 1600, dur: 0.14, g: 0.04, type: 'triangle', at: 0.16 }); },
    shore: () => { for (let i = 0; i < 8; i++) drum(i * 0.22, i % 4 === 3 ? 70 : 95, i % 4 === 3 ? 0.7 : 0.5); burst({ dur: 1.4, f: 500, g: 0.25 }); },
    best: () => { for (let i = 0; i < 12; i++) drum(i * 0.16, i % 2 ? 120 : 80, 0.6); for (const [f, a] of [[523, 0.2], [659, 0.4], [784, 0.6], [1046, 0.8]]) tone({ f, dur: 0.7, g: 0.1, at: a, type: 'triangle' }); },
  };
  return {
    init, get ready() { return !!ac; },
    play(k) { try { if (init() && ac.state === 'suspended') ac.resume(); const f = PLAY[k]; if (f) f(); } catch (e) { /* sound never breaks the game */ } },
    /** 0…1: how near the next wave is (the rush swells) */
    rush(k) { try { if (rushG) rushG.gain.setTargetAtTime(0.32 * Math.max(0, Math.min(1, k)), ac.currentTime, 0.15); } catch (e) { /* */ } },
    /** 0…1: the wind of speed */
    wind(k) { try { if (windG) windG.gain.setTargetAtTime(0.16 * Math.max(0, Math.min(1.3, k)), ac.currentTime, 0.2); } catch (e) { /* */ } },
    mute(m) { on = !m; if (master) master.gain.value = m ? 0 : 0.7; },
    stop() { try { if (ac) ac.close(); } catch (e) { /* */ } ac = null; },
  };
}
