const assert = require('assert');
const wd = require('./dist/world-draughts-widget.js');

const variants = ['american_8x8_wcdf', 'flying_king_8x8_shashki_damas', 'international_10x10_fmjd', 'turkish_64sq_tdf'];
for (const v of variants) {
  const cfg = wd.VARIANT_CONFIG[v];
  const pos = wd.BUILTIN_POSITIONS[v];
  assert(cfg && pos, `Missing cfg/pos for ${v}`);
  const count = cfg.mode === 'full' ? 64 : (cfg.size * cfg.size) / 2;
  assert.strictEqual(pos.squares_numeric.length, count, `Wrong board length for ${v}`);
  for (let i = 0; i < count; i++) {
    const [r, c] = wd.idxToRC(i, cfg);
    assert.strictEqual(wd.rcToIdx(r, c, cfg), i, `Roundtrip failed ${v} i=${i}`);
  }
  const next = wd.applyStep(pos.squares_numeric, pos.principal_variation_indices[0], cfg);
  assert.strictEqual(next.length, count);
  assert.strictEqual(next[pos.principal_variation_indices[0][0]], 0, `Start square not cleared for ${v}`);
}
console.log('Widget logic tests PASSED: 4/4 geometries, coordinate roundtrips & PV step verified.');
