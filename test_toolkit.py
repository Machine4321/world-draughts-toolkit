import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "python"))

from world_draughts import VARIANT_META, index_to_label, index_to_rc, load_sample_20, rc_to_index, render_svg

samples = load_sample_20()
assert len(samples) == 20, f"Expected 20 samples, got {len(samples)}"

for variant in VARIANT_META:
    n_sq = VARIANT_META[variant]["squares"]
    for idx in range(n_sq):
        r, c = index_to_rc(idx, variant)
        assert rc_to_index(r, c, variant) == idx, f"Roundtrip failed {variant} idx={idx}"
        lbl = index_to_label(idx, variant)
        assert len(lbl) >= 1

for pos in samples:
    svg = render_svg(pos, size_px=380)
    assert svg.startswith("<svg") and svg.endswith("</svg>")
    assert pos["id"] in svg
    assert "NextCheckersMove.com" in svg

print(f"Python toolkit tests PASSED: {len(samples)} sample positions, 4/4 geometry roundtrips, SVG outputs verified.")
