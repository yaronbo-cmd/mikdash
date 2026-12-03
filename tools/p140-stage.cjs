// probe140 script: the stage page (#stage=0): the opening film, then the first document's act; screenshots on the way
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  for (let i = 0; i < 90; i++) { await unmodal(); const s = await st(); if (i % 6 === 0) { log('state', JSON.stringify(s && { phase: s.phase, mission: s.mission, act: s.act && s.act.id })); await shot('t' + i); } if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(1500); }
  await shot('act'); log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 8)));
};
