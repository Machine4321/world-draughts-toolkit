/**
 * @module
 * Zero-dependency TypeScript & ESM toolkit for 4 world draughts geometries:
 * American/English 8x8 (WCDF 1-32), Russian Shashki / Brazilian Damas 8x8 (a1-h8),
 * International 10x10 (FMJD 1-50), and 64-square Turkish Dama (TDF orthogonal a1-h8).
 *
 * Includes coordinate converters, multi-jump board step simulator, standalone SVG renderer,
 * and the 20-position WDMB-400 multi-variant tactical benchmark showcase loader.
 *
 * Published by Next Checkers Move (https://nextcheckersmove.com) under the MIT License.
 */

import sampleData from "./data/wdmb_400_sample_20.json" with { type: "json" };

/** Supported canonical and shorthand variant identifiers. */
export type DraughtsVariantKey =
  | "8x8"
  | "american_8x8_wcdf"
  | "shashki"
  | "flying_king_8x8_shashki_damas"
  | "10x10"
  | "international_10x10_fmjd"
  | "turkish"
  | "turkish_64sq_tdf";

/** Coordinate notation style used by a draughts federation. */
export type NotationFormat = "WCDF_1_32" | "FMJD_1_50" | "ALGEBRAIC_a1_h8";

/** Geometry descriptor for a world draughts ruleset. */
export interface VariantGeometryConfig {
  /** Canonical WDMB-400 variant key. */
  key:
    | "american_8x8_wcdf"
    | "flying_king_8x8_shashki_damas"
    | "international_10x10_fmjd"
    | "turkish_64sq_tdf";
  /** Board side dimension (8 or 10). */
  size: 8 | 10;
  /** Playable square topology: diagonal dark squares ("diag") or all 64 squares ("full"). */
  mode: "diag" | "full";
  /** Total number of playable squares (32, 50, or 64). */
  playableSquares: 32 | 50 | 64;
  /** Default federation coordinate notation. */
  defaultNotation: NotationFormat;
  /** Human-readable variant label. */
  label: string;
  /** Official 3400+ Elo interactive solver URL for this variant. */
  solverUrl: string;
}

/** Single verified tactical benchmark entry from the WDMB-400 dataset. */
export interface WdmbPosition {
  id: string;
  variant:
    | "american_8x8_wcdf"
    | "flying_king_8x8_shashki_damas"
    | "international_10x10_fmjd"
    | "turkish_64sq_tdf";
  ruleset?: string;
  grid_geometry?: string;
  notation_format: NotationFormat;
  side_to_move: "red" | "black";
  /** Playable square state array: 0=empty, 1=red man, 2=black man, 3=red king, 4=black king. */
  squares_numeric: number[];
  best_move_notation?: string;
  principal_variation_notation: string[];
  principal_variation_indices: number[][];
  total_captures_in_pv?: number;
  max_single_turn_captures?: number;
  estimated_elo: number;
  legal_root_moves_count?: number;
}

/** Options for standalone SVG rendering of a WDMB-400 position. */
export interface RenderSvgOptions {
  /** Board width in pixels (default: 420). */
  sizePx?: number;
  /** Draw golden PV arrow for the winning first move (default: true). */
  highlightFirstMove?: boolean;
  /** Render square numbers / algebraic coordinates (default: true). */
  showCoords?: boolean;
  /** Render footer caption bar with position ID and variant label (default: true). */
  showFooter?: boolean;
}

/** Registry of all supported world draughts geometries and their solver endpoints. */
export const VARIANT_CONFIG: Readonly<Record<DraughtsVariantKey, VariantGeometryConfig>> = {
  "8x8": {
    key: "american_8x8_wcdf",
    size: 8,
    mode: "diag",
    playableSquares: 32,
    defaultNotation: "WCDF_1_32",
    label: "American / English 8x8 (WCDF)",
    solverUrl: "https://nextcheckersmove.com/",
  },
  "american_8x8_wcdf": {
    key: "american_8x8_wcdf",
    size: 8,
    mode: "diag",
    playableSquares: 32,
    defaultNotation: "WCDF_1_32",
    label: "American / English 8x8 (WCDF)",
    solverUrl: "https://nextcheckersmove.com/",
  },
  "shashki": {
    key: "flying_king_8x8_shashki_damas",
    size: 8,
    mode: "diag",
    playableSquares: 32,
    defaultNotation: "ALGEBRAIC_a1_h8",
    label: "Russian Shashki / Brazilian Damas 8x8",
    solverUrl: "https://nextcheckersmove.com/shashki.html",
  },
  "flying_king_8x8_shashki_damas": {
    key: "flying_king_8x8_shashki_damas",
    size: 8,
    mode: "diag",
    playableSquares: 32,
    defaultNotation: "ALGEBRAIC_a1_h8",
    label: "Russian Shashki / Brazilian Damas 8x8",
    solverUrl: "https://nextcheckersmove.com/shashki.html",
  },
  "10x10": {
    key: "international_10x10_fmjd",
    size: 10,
    mode: "diag",
    playableSquares: 50,
    defaultNotation: "FMJD_1_50",
    label: "International 10x10 Draughts (FMJD)",
    solverUrl: "https://nextcheckersmove.com/international-draughts.html",
  },
  "international_10x10_fmjd": {
    key: "international_10x10_fmjd",
    size: 10,
    mode: "diag",
    playableSquares: 50,
    defaultNotation: "FMJD_1_50",
    label: "International 10x10 Draughts (FMJD)",
    solverUrl: "https://nextcheckersmove.com/international-draughts.html",
  },
  "turkish": {
    key: "turkish_64sq_tdf",
    size: 8,
    mode: "full",
    playableSquares: 64,
    defaultNotation: "ALGEBRAIC_a1_h8",
    label: "Turkish Dama 64-Square (TDF)",
    solverUrl: "https://nextcheckersmove.com/turk-damasi.html",
  },
  "turkish_64sq_tdf": {
    key: "turkish_64sq_tdf",
    size: 8,
    mode: "full",
    playableSquares: 64,
    defaultNotation: "ALGEBRAIC_a1_h8",
    label: "Turkish Dama 64-Square (TDF)",
    solverUrl: "https://nextcheckersmove.com/turk-damasi.html",
  },
};

/** Resolve a variant key or alias to its canonical geometry configuration. */
export function resolveVariantConfig(variant: DraughtsVariantKey | string = "8x8"): VariantGeometryConfig {
  const key = String(variant || "8x8").toLowerCase() as DraughtsVariantKey;
  return VARIANT_CONFIG[key] || VARIANT_CONFIG["8x8"];
}

/** Convert a 0-based playable square index into `[row, col]` grid coordinates. */
export function idxToRC(idx: number, variantOrCfg: DraughtsVariantKey | VariantGeometryConfig = "8x8"): [number, number] {
  const cfg = typeof variantOrCfg === "string" ? resolveVariantConfig(variantOrCfg) : variantOrCfg;
  if (cfg.mode === "full") {
    return [Math.floor(idx / cfg.size), idx % cfg.size];
  }
  const perRow = cfg.size / 2;
  const r = Math.floor(idx / perRow);
  const p = idx % perRow;
  return [r, p * 2 + (r % 2 === 0 ? 1 : 0)];
}

/** Convert `[row, col]` grid coordinates to a 0-based playable square index (or `-1` if non-playable/out of bounds). */
export function rcToIdx(r: number, c: number, variantOrCfg: DraughtsVariantKey | VariantGeometryConfig = "8x8"): number {
  const cfg = typeof variantOrCfg === "string" ? resolveVariantConfig(variantOrCfg) : variantOrCfg;
  if (r < 0 || c < 0 || r >= cfg.size || c >= cfg.size) return -1;
  if (cfg.mode === "full") return r * cfg.size + c;
  if ((r + c) % 2 === 0) return -1;
  return r * (cfg.size / 2) + Math.floor(c / 2);
}

/** Convert a 0-based playable square index into official federation notation (`1-32`, `1-50`, or `a1-h8`). */
export function idxToLabel(
  idx: number,
  variantOrCfg: DraughtsVariantKey | VariantGeometryConfig = "8x8",
  format?: NotationFormat,
): string {
  const cfg = typeof variantOrCfg === "string" ? resolveVariantConfig(variantOrCfg) : variantOrCfg;
  const fmt = format || cfg.defaultNotation;
  if (fmt === "WCDF_1_32" || fmt === "FMJD_1_50") return String(idx + 1);
  const [r, c] = idxToRC(idx, cfg);
  return String.fromCharCode(97 + c) + String(cfg.size - r);
}

/** Apply a single quiet move or multi-jump capture path (`seq` of 0-based square indices) and return the new board array. */
export function applyStep(
  board: readonly number[],
  seq: readonly number[],
  variantOrCfg: DraughtsVariantKey | VariantGeometryConfig = "8x8",
): number[] {
  const cfg = typeof variantOrCfg === "string" ? resolveVariantConfig(variantOrCfg) : variantOrCfg;
  const next = board.slice();
  if (!seq.length) return next;
  const piece = next[seq[0]] ?? 0;
  next[seq[0]] = 0;
  let cur = piece;

  for (let i = 0; i < seq.length - 1; i++) {
    const [r0, c0] = idxToRC(seq[i], cfg);
    const [r1, c1] = idxToRC(seq[i + 1], cfg);
    const dr = r1 - r0;
    const dc = c1 - c0;
    const sr = dr === 0 ? 0 : dr > 0 ? 1 : -1;
    const sc = dc === 0 ? 0 : dc > 0 ? 1 : -1;
    const steps = Math.max(Math.abs(dr), Math.abs(dc));
    for (let s = 1; s < steps; s++) {
      const mid = rcToIdx(r0 + sr * s, c0 + sc * s, cfg);
      if (mid >= 0 && next[mid] !== 0) next[mid] = 0;
    }
    if (cfg.key === "flying_king_8x8_shashki_damas") {
      if (cur === 1 && r1 === cfg.size - 1) cur = 3;
      if (cur === 2 && r1 === 0) cur = 4;
    }
  }

  const [rf] = idxToRC(seq[seq.length - 1], cfg);
  if (cur === 1 && rf === cfg.size - 1) cur = 3;
  if (cur === 2 && rf === 0) cur = 4;
  next[seq[seq.length - 1]] = cur;
  return next;
}

/** Return the 20 bundled WDMB-400 multi-variant tactical benchmark positions (5 per geometry). */
export function loadSample20(variant?: DraughtsVariantKey): WdmbPosition[] {
  const all = sampleData as unknown as WdmbPosition[];
  if (!variant) return all.slice();
  const cfg = resolveVariantConfig(variant);
  return all.filter((p) => p.variant === cfg.key);
}

/** Render any WDMB-400 position object into a standalone vector SVG diagram string. */
export function renderSvg(position: WdmbPosition, options: RenderSvgOptions = {}): string {
  const cfg = resolveVariantConfig(position.variant);
  const sizePx = options.sizePx ?? 420;
  const highlightFirstMove = options.highlightFirstMove ?? true;
  const showCoords = options.showCoords ?? true;
  const showFooter = options.showFooter ?? true;

  const n = cfg.size;
  const squares = position.squares_numeric.slice();
  const pad = 16;
  const footerH = showFooter ? 28 : 0;
  const boardPx = sizePx - pad * 2;
  const cell = boardPx / n;
  const totalH = sizePx + footerH;

  const lightSq = cfg.mode === "diag" ? "#dce6df" : "#e8dcc4";
  const darkSq = cfg.mode === "diag" ? "#1e5b45" : "#b99c6b";

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${totalH}" viewBox="0 0 ${sizePx} ${totalH}" role="img" aria-label="${position.id || cfg.key}">`,
    `<rect width="${sizePx}" height="${totalH}" rx="12" fill="#0f172a"/>`,
    `<rect x="${pad - 2}" y="${pad - 2}" width="${boardPx + 4}" height="${boardPx + 4}" rx="6" fill="#064e3b" stroke="#334155" stroke-width="2"/>`,
  ];

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const x = pad + c * cell;
      const y = pad + r * cell;
      const isDark = (r + c) % 2 === 1;
      parts.push(`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" fill="${isDark ? darkSq : lightSq}"/>`);
      if (showCoords) {
        const idx = rcToIdx(r, c, cfg);
        if (idx >= 0 && (cfg.mode === "diag" || r === n - 1 || c === 0)) {
          const lbl = idxToLabel(idx, cfg, position.notation_format);
          const tcol = isDark ? "rgba(255,255,255,0.68)" : "rgba(15,23,42,0.55)";
          parts.push(`<text x="${(x + 3).toFixed(1)}" y="${(y + Math.min(11, cell * 0.25)).toFixed(1)}" font-family="system-ui,sans-serif" font-size="${Math.max(7, cell * 0.18).toFixed(1)}" font-weight="600" fill="${tcol}">${lbl}</text>`);
        }
      }
    }
  }

  const pv = position.principal_variation_indices || [];
  if (highlightFirstMove && pv.length > 0) {
    const seq = pv[0];
    parts.push(`<defs><marker id="wdmb-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#facc15"/></marker></defs>`);
    for (let i = 0; i < seq.length - 1; i++) {
      const [r0, c0] = idxToRC(seq[i], cfg);
      const [r1, c1] = idxToRC(seq[i + 1], cfg);
      const x0 = pad + (c0 + 0.5) * cell;
      const y0 = pad + (r0 + 0.5) * cell;
      const x1 = pad + (c1 + 0.5) * cell;
      const y1 = pad + (r1 + 0.5) * cell;
      parts.push(`<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#facc15" stroke-width="${Math.max(2.5, cell * 0.09).toFixed(1)}" stroke-linecap="round" marker-end="url(#wdmb-arr)" opacity="0.92"/>`);
    }
  }

  const pr = cell * 0.37;
  for (let idx = 0; idx < squares.length; idx++) {
    const val = squares[idx];
    if (!val) continue;
    const [r, c] = idxToRC(idx, cfg);
    const cx = pad + (c + 0.5) * cell;
    const cy = pad + (r + 0.5) * cell;
    const isRed = val === 1 || val === 3;
    const isKing = val === 3 || val === 4;
    const fill = isRed ? "#dc2626" : "#1e293b";
    const rim = isRed ? "#fca5a5" : "#94a3b8";
    const stroke = isRed ? "#7f1d1d" : "#020617";
    parts.push(`<circle cx="${cx.toFixed(1)}" cy="${(cy + 1.8).toFixed(1)}" r="${pr.toFixed(1)}" fill="rgba(0,0,0,0.35)"/>`);
    parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${pr.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`);
    parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(pr * 0.72).toFixed(1)}" fill="none" stroke="${rim}" stroke-width="1.3" opacity="0.7"/>`);
    if (isKing) {
      parts.push(`<text x="${cx.toFixed(1)}" y="${(cy + pr * 0.28).toFixed(1)}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${(pr * 0.92).toFixed(1)}" font-weight="800" fill="#facc15">K</text>`);
    }
  }

  if (showFooter) {
    const side = (position.side_to_move || "").toUpperCase();
    parts.push(`<text x="${pad}" y="${sizePx + 14}" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#e2e8f0">${position.id} · ${side} to move · ${cfg.label}</text>`);
    parts.push(`<text x="${sizePx - pad}" y="${sizePx + 14}" text-anchor="end" font-family="system-ui,sans-serif" font-size="10" fill="#34d399">NextCheckersMove.com</text>`);
  }

  parts.push("</svg>");
  return parts.join("\n");
}
