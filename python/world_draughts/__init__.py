"""Pure-Python Multi-Variant Draughts Toolkit & WDMB-400 Loader.

Zero third-party dependencies. Supports:
- american_8x8_wcdf (8x8, 32 dark squares, WCDF 1-32)
- flying_king_8x8_shashki_damas (8x8, 32 dark squares, a1-h8 algebraic)
- international_10x10_fmjd (10x10, 50 dark squares, FMJD 1-50)
- turkish_64sq_tdf (8x8, all 64 squares orthogonal, a1-h8 algebraic)

Published by Next Checkers Move (https://nextcheckersmove.com).
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

__version__ = "1.0.2"

VARIANT_META: Dict[str, Dict[str, Any]] = {
    "american_8x8_wcdf": {"size": 8, "squares": 32, "mode": "diag", "notation": "WCDF_1_32", "label": "American / English 8x8"},
    "flying_king_8x8_shashki_damas": {"size": 8, "squares": 32, "mode": "diag", "notation": "ALGEBRAIC_a1_h8", "label": "Shashki / Damas 8x8"},
    "international_10x10_fmjd": {"size": 10, "squares": 50, "mode": "diag", "notation": "FMJD_1_50", "label": "International 10x10 FMJD"},
    "turkish_64sq_tdf": {"size": 8, "squares": 64, "mode": "full", "notation": "ALGEBRAIC_a1_h8", "label": "Turkish Dama 64-sq TDF"},
}


def index_to_rc(idx: int, variant: str) -> Tuple[int, int]:
    """Convert a 0-based square index into (row, col) with row 0 at top."""
    meta = VARIANT_META[variant]
    size = meta["size"]
    if meta["mode"] == "full":
        if not (0 <= idx < size * size):
            raise ValueError(f"Index {idx} out of range for {variant}")
        return idx // size, idx % size
    per_row = size // 2
    if not (0 <= idx < size * per_row):
        raise ValueError(f"Index {idx} out of range for {variant}")
    r = idx // per_row
    p = idx % per_row
    c = p * 2 + (1 if r % 2 == 0 else 0)
    return r, c


def rc_to_index(row: int, col: int, variant: str) -> Optional[int]:
    """Convert (row, col) into a 0-based playable square index, or None if light square."""
    meta = VARIANT_META[variant]
    size = meta["size"]
    if not (0 <= row < size and 0 <= col < size):
        return None
    if meta["mode"] == "full":
        return row * size + col
    if (row + col) % 2 == 0:
        return None
    return row * (size // 2) + (col // 2)


def index_to_label(idx: int, variant: str) -> str:
    """Format a 0-based square index in the variant's official federation notation."""
    meta = VARIANT_META[variant]
    if meta["notation"] in ("WCDF_1_32", "FMJD_1_50"):
        return str(idx + 1)
    r, c = index_to_rc(idx, variant)
    return f"{chr(97 + c)}{meta['size'] - r}"


def load_jsonl(path: str | Path) -> List[Dict[str, Any]]:
    """Load the full WDMB-400 benchmark JSONL file."""
    rows: List[Dict[str, Any]] = []
    with open(path, "r", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if line:
                rows.append(json.loads(line))
    return rows


def load_sample_20(path: Optional[str | Path] = None) -> List[Dict[str, Any]]:
    """Load the bundled 20-position showcase sample (5 per variant)."""
    if path is None:
        pkg_sample = Path(__file__).resolve().parent / "wdmb_400_sample_20.json"
        if pkg_sample.exists():
            path = pkg_sample
        else:
            path = Path(__file__).resolve().parents[2] / "data" / "wdmb_400_sample_20.json"
    with open(path, "r", encoding="utf-8") as fh:
        return json.load(fh)


def _between_captures(p0: int, p1: int, squares: List[int], variant: str) -> List[int]:
    r0, c0 = index_to_rc(p0, variant)
    r1, c1 = index_to_rc(p1, variant)
    dr = (r1 - r0)
    dc = (c1 - c0)
    sr = 0 if dr == 0 else (1 if dr > 0 else -1)
    sc = 0 if dc == 0 else (1 if dc > 0 else -1)
    steps = max(abs(dr), abs(dc))
    jumped: List[int] = []
    for s in range(1, steps):
        sq = rc_to_index(r0 + sr * s, c0 + sc * s, variant)
        if sq is not None and squares[sq] != 0:
            jumped.append(sq)
    return jumped


def render_svg(
    position: Dict[str, Any],
    size_px: int = 420,
    highlight_first_move: bool = True,
    show_coords: bool = True,
    show_footer: bool = True,
) -> str:
    """Render any WDMB-400 position dictionary as a crisp standalone SVG string."""
    variant = position["variant"]
    meta = VARIANT_META[variant]
    n = meta["size"]
    squares = list(position["squares_numeric"])
    pad = 16
    footer_h = 28 if show_footer else 0
    board_px = size_px - pad * 2
    cell = board_px / n
    total_h = size_px + footer_h

    light_sq = "#dce6df" if meta["mode"] == "diag" else "#e8dcc4"
    dark_sq = "#1e5b45" if meta["mode"] == "diag" else "#b99c6b"
    parts: List[str] = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size_px}" height="{total_h}" viewBox="0 0 {size_px} {total_h}" role="img" aria-label="{position.get("id", variant)}">',
        f'<rect width="{size_px}" height="{total_h}" rx="12" fill="#0f172a"/>',
        f'<rect x="{pad-2}" y="{pad-2}" width="{board_px+4}" height="{board_px+4}" rx="6" fill="#064e3b" stroke="#334155" stroke-width="2"/>',
    ]

    for r in range(n):
        for c in range(n):
            x = pad + c * cell
            y = pad + r * cell
            is_dark = (r + c) % 2 == 1
            fill = dark_sq if is_dark else light_sq
            parts.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{cell:.2f}" height="{cell:.2f}" fill="{fill}"/>')
            if show_coords:
                idx = rc_to_index(r, c, variant)
                if idx is not None and (meta["mode"] == "diag" or r == n - 1 or c == 0):
                    lbl = index_to_label(idx, variant)
                    tx = x + 3
                    ty = y + min(11.0, cell * 0.25)
                    tcol = "rgba(255,255,255,0.68)" if is_dark else "rgba(15,23,42,0.55)"
                    parts.append(f'<text x="{tx:.1f}" y="{ty:.1f}" font-family="system-ui,sans-serif" font-size="{max(7, cell*0.18):.1f}" font-weight="600" fill="{tcol}">{lbl}</text>')

    # Optional arrow for first PV move
    pv = position.get("principal_variation_indices") or []
    if highlight_first_move and pv:
        seq = pv[0]
        parts.append('<defs><marker id="wdmb-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#facc15"/></marker></defs>')
        for i in range(len(seq) - 1):
            r0, c0 = index_to_rc(seq[i], variant)
            r1, c1 = index_to_rc(seq[i + 1], variant)
            x0, y0 = pad + (c0 + 0.5) * cell, pad + (r0 + 0.5) * cell
            x1, y1 = pad + (c1 + 0.5) * cell, pad + (r1 + 0.5) * cell
            parts.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#facc15" stroke-width="{max(2.5, cell*0.09):.1f}" stroke-linecap="round" marker-end="url(#wdmb-arr)" opacity="0.92"/>')

    # Draw pieces (1=red man, 2=black man, 3=red king, 4=black king)
    pr = cell * 0.37
    for idx, val in enumerate(squares):
        if val == 0:
            continue
        r, c = index_to_rc(idx, variant)
        cx = pad + (c + 0.5) * cell
        cy = pad + (r + 0.5) * cell
        is_red = val in (1, 3)
        is_king = val in (3, 4)
        fill = "#dc2626" if is_red else "#1e293b"
        rim = "#fca5a5" if is_red else "#94a3b8"
        stroke = "#7f1d1d" if is_red else "#020617"
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy+1.8:.1f}" r="{pr:.1f}" fill="rgba(0,0,0,0.35)"/>')
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{pr:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{pr*0.72:.1f}" fill="none" stroke="{rim}" stroke-width="1.3" opacity="0.7"/>')
        if is_king:
            parts.append(
                f'<text x="{cx:.1f}" y="{cy + pr*0.28:.1f}" text-anchor="middle" '
                f'font-family="system-ui,sans-serif" font-size="{pr*0.92:.1f}" font-weight="800" fill="#facc15">K</text>'
            )

    if show_footer:
        pid = position.get("id", variant)
        side = position.get("side_to_move", "").upper()
        parts.append(
            f'<text x="{pad}" y="{size_px + 14}" font-family="system-ui,sans-serif" font-size="11" '
            f'font-weight="700" fill="#e2e8f0">{pid} · {side} to move · {meta["label"]}</text>'
        )
        parts.append(
            f'<text x="{size_px - pad}" y="{size_px + 14}" text-anchor="end" font-family="system-ui,sans-serif" '
            f'font-size="10" fill="#34d399">NextCheckersMove.com</text>'
        )

    parts.append("</svg>")
    return "\n".join(parts)
