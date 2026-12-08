const r = require('./reload.cjs');
module.exports = async (o) => { await r(o); o.log('ERRS', o.errs.filter((e) => !/GPU stall|toNonIndexed|GL Driver/.test(e)).join('\n')); };
