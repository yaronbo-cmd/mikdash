const base = require('./look.cjs');
module.exports = async (o) => {
  await base(o); const { pg, shot, wait, log, errs } = o;
  for (const [n, p, t] of [['sw', [-170, 120, 170], [-60, 0, 60]], ['top', [10, 260, 160], [0, 0, 0]], ['ne', [170, 140, -170], [0, 0, 0]]]) {
    await pg.evaluate(([p, t]) => { const T = window.__T; T.game.h109 && T.game.h109.pause && 0; T.controls.enabled = true; T.camera.position.set(...p); T.controls.target.set(...t); T.controls.update(); window.__H151_HOLD = { p, t }; }, [p, t]);
    await wait(300); await shot(n);
  }
  log('errs', errs.slice(0, 12).join('\n'));
};
