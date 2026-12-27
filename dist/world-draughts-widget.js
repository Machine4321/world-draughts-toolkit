/**
 * <world-draughts-board> — Zero-Dependency Multi-Variant Draughts Web Component
 * Supports: 8x8 WCDF, Shashki/Damas 8x8, 10x10 FMJD, 64-sq Turkish Dama TDF
 * MIT License — Copyright (c) 2026 Next Checkers Move (https://nextcheckersmove.com)
 */
(function () {
  if (typeof customElements !== "undefined" && customElements.get("world-draughts-board")) return;

  const VARIANT_CONFIG = {
    "8x8": { key: "american_8x8_wcdf", size: 8, mode: "diag", label: "American / English 8×8", solverUrl: "https://nextcheckersmove.com/" },
    "american_8x8_wcdf": { key: "american_8x8_wcdf", size: 8, mode: "diag", label: "American / English 8×8", solverUrl: "https://nextcheckersmove.com/" },
    "shashki": { key: "flying_king_8x8_shashki_damas", size: 8, mode: "diag", label: "Shashki / Damas 8×8", solverUrl: "https://nextcheckersmove.com/shashki.html" },
    "flying_king_8x8_shashki_damas": { key: "flying_king_8x8_shashki_damas", size: 8, mode: "diag", label: "Shashki / Damas 8×8", solverUrl: "https://nextcheckersmove.com/shashki.html" },
    "10x10": { key: "international_10x10_fmjd", size: 10, mode: "diag", label: "International 10×10 FMJD", solverUrl: "https://nextcheckersmove.com/international-draughts.html" },
    "international_10x10_fmjd": { key: "international_10x10_fmjd", size: 10, mode: "diag", label: "International 10×10 FMJD", solverUrl: "https://nextcheckersmove.com/international-draughts.html" },
    "turkish": { key: "turkish_64sq_tdf", size: 8, mode: "full", label: "Turkish Dama 64-sq TDF", solverUrl: "https://nextcheckersmove.com/turk-damasi.html" },
    "turkish_64sq_tdf": { key: "turkish_64sq_tdf", size: 8, mode: "full", label: "Turkish Dama 64-sq TDF", solverUrl: "https://nextcheckersmove.com/turk-damasi.html" }
  };

  // Built-in verified showcase combinations (1 per geometry, zero fetch required)
  const BUILTIN_POSITIONS = {"american_8x8_wcdf":{"id":"WDMB-WCDF-053","variant":"american_8x8_wcdf","notation_format":"WCDF_1_32","side_to_move":"red","squares_numeric":[1,0,1,1,2,0,0,1,0,0,0,0,0,0,2,2,0,0,0,2,0,0,2,0,2,0,0,2,0,0,0,0],"principal_variation_notation":["8-11","15x8","3x12x19x26","20-16","26-30"],"principal_variation_indices":[[7,10],[14,7],[2,11,18,25],[19,15],[25,29]],"estimated_elo":2520},"flying_king_8x8_shashki_damas":{"id":"WDMB-SHAS-035","variant":"flying_king_8x8_shashki_damas","notation_format":"ALGEBRAIC_a1_h8","side_to_move":"red","squares_numeric":[1,1,1,1,1,0,1,1,1,2,1,1,0,0,0,0,2,0,0,0,0,2,0,2,2,2,2,2,2,0,2,2],"principal_variation_notation":["e7xc5xa3xc1xg5","c3-b4","b8-c7","b4-a5","d8-e7"],"principal_variation_indices":[[6,13,20,29,15],[21,16],[0,5],[16,12],[1,6]],"estimated_elo":2170},"international_10x10_fmjd":{"id":"WDMB-FMJD-040","variant":"international_10x10_fmjd","notation_format":"FMJD_1_50","side_to_move":"black","squares_numeric":[0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,1,0,1,0,0,0,0,0,1,2,1,1,0,0,0,0,0,0,0,2,2,2,0,2,2,0,0,0,2,2,0,2,0,0],"principal_variation_notation":["37-32","28x37","41x32x21x12x3x14x23","6-11","23-18"],"principal_variation_indices":[[36,31],[27,36],[40,31,20,11,2,13,22],[5,10],[22,17]],"estimated_elo":2550},"turkish_64sq_tdf":{"id":"WDMB-TURK-052","variant":"turkish_64sq_tdf","notation_format":"ALGEBRAIC_a1_h8","side_to_move":"black","squares_numeric":[0,0,4,0,0,0,0,0,1,1,0,1,0,1,0,0,0,1,0,0,1,0,1,0,1,0,0,0,0,1,0,1,0,2,0,1,0,0,2,0,2,2,0,0,2,2,2,0,2,2,2,2,2,0,0,2,0,0,0,0,0,0,0,0],"principal_variation_notation":["b4-b5","b6xb4","b3xb5","a5xc5","c8xc4xe4xe7xg7xg5xd5xd8"],"principal_variation_indices":[[33,25],[17,33],[41,25],[24,26],[2,34,36,12,14,30,27,3]],"estimated_elo":2550}};

  function idxToRC(idx, cfg) {
    if (cfg.mode === "full") return [Math.floor(idx / cfg.size), idx % cfg.size];
    const perRow = cfg.size / 2;
    const r = Math.floor(idx / perRow);
    const p = idx % perRow;
    return [r, p * 2 + (r % 2 === 0 ? 1 : 0)];
  }

  function rcToIdx(r, c, cfg) {
    if (r < 0 || c < 0 || r >= cfg.size || c >= cfg.size) return -1;
    if (cfg.mode === "full") return r * cfg.size + c;
    if ((r + c) % 2 === 0) return -1;
    return r * (cfg.size / 2) + Math.floor(c / 2);
  }

  function idxToLabel(idx, cfg, fmt) {
    if (fmt === "WCDF_1_32" || fmt === "FMJD_1_50") return String(idx + 1);
    const [r, c] = idxToRC(idx, cfg);
    return String.fromCharCode(97 + c) + (cfg.size - r);
  }

  function applyStep(board, seq, cfg) {
    const next = board.slice();
    const piece = next[seq[0]];
    next[seq[0]] = 0;
    let cur = piece;
    for (let i = 0; i < seq.length - 1; i++) {
      const [r0, c0] = idxToRC(seq[i], cfg);
      const [r1, c1] = idxToRC(seq[i + 1], cfg);
      const dr = r1 - r0, dc = c1 - c0;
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

  const BaseElement = typeof HTMLElement !== "undefined" ? HTMLElement : class {};

  class WorldDraughtsBoard extends BaseElement {
    static get observedAttributes() { return ["variant", "position"]; }

    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._step = 0;
      this._selected = null;
      this._status = "";
      this._challenge = false;
      this._board = [];
      this._pos = null;
      this._cfg = VARIANT_CONFIG["8x8"];
    }

    connectedCallback() {
      this._loadFromAttributes();
      this._render();
    }

    attributeChangedCallback() {
      if (this.isConnected) {
        this._loadFromAttributes();
        this._render();
      }
    }

    setPosition(posObj) {
      this._pos = posObj;
      this._cfg = VARIANT_CONFIG[posObj.variant] || VARIANT_CONFIG["8x8"];
      this._reset();
    }

    _loadFromAttributes() {
      const vAttr = (this.getAttribute("variant") || "8x8").toLowerCase();
      this._cfg = VARIANT_CONFIG[vAttr] || VARIANT_CONFIG["8x8"];
      const posAttr = this.getAttribute("position");
      if (posAttr) {
        try {
          const parsed = JSON.parse(posAttr);
          this._pos = parsed;
          this._cfg = VARIANT_CONFIG[parsed.variant] || this._cfg;
        } catch {
          this._pos = BUILTIN_POSITIONS[this._cfg.key];
        }
      } else {
        this._pos = BUILTIN_POSITIONS[this._cfg.key];
      }
      this._reset(false);
    }

    _reset(doRender = true) {
      this._step = 0;
      this._selected = null;
      this._board = (this._pos.squares_numeric || []).slice();
      this._status = `${(this._pos.side_to_move || "red").toUpperCase()} to move`;
      if (doRender) this._render();
    }

    _stepForward() {
      const pv = this._pos.principal_variation_indices || [];
      if (this._step >= pv.length) {
        this._status = "Line complete! Replay or try another variant.";
        this._render();
        return;
      }
      const seq = pv[this._step];
      this._board = applyStep(this._board, seq, this._cfg);
      const moveTxt = (this._pos.principal_variation_notation || [])[this._step] || "";
      this._step += 1;
      this._selected = null;
      this._status = `Move ${this._step}/${pv.length}: ${moveTxt}`;
      this._render();
    }

    _onSquareClick(idx) {
      if (!this._challenge) return;
      const pv = this._pos.principal_variation_indices || [];
      if (!pv.length) return;
      const expected = pv[0];
      if (this._selected === null) {
        if (this._board[idx] !== 0) {
          this._selected = idx;
          this._status = `Selected ${idxToLabel(idx, this._cfg, this._pos.notation_format)} — click target square`;
          this._render();
        }
        return;
      }
      if (this._selected === idx) {
        this._selected = null;
        this._status = "Selection cleared.";
        this._render();
        return;
      }
      const startOk = this._selected === expected[0];
      const endOk = idx === expected[expected.length - 1] || (expected.length > 2 && idx === expected[1]);
      if (startOk && endOk) {
        this._challenge = false;
        this._stepForward();
        this._status = `Correct! ${(this._pos.principal_variation_notation || [])[0]}`;
      } else {
        this._selected = null;
        this._status = "Not the forced winning move — try again or click Step.";
      }
      this._render();
    }

    _render() {
      const cfg = this._cfg;
      const pos = this._pos;
      const n = cfg.size;
      const pv = pos.principal_variation_indices || [];
      const nextSeq = this._step < pv.length ? pv[this._step] : null;
      const cellPx = 100 / n;
      const light = cfg.mode === "diag" ? "#dce6df" : "#e8dcc4";
      const dark = cfg.mode === "diag" ? "#1e5b45" : "#b99c6b";

      let squaresHtml = "";
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const isDark = (r + c) % 2 === 1;
          const idx = rcToIdx(r, c, cfg);
          const val = idx >= 0 ? (this._board[idx] || 0) : 0;
          const sel = idx >= 0 && this._selected === idx;
          const lbl = idx >= 0 && (cfg.mode === "diag" || r === n - 1 || c === 0)
            ? `<span class="coord" style="color:${isDark ? "rgba(255,255,255,.62)" : "rgba(15,23,42,.55)"}">${idxToLabel(idx, cfg, pos.notation_format)}</span>`
            : "";
          let piece = "";
          if (val !== 0) {
            const isRed = val === 1 || val === 3;
            const isKing = val === 3 || val === 4;
            piece = `<span class="piece ${isRed ? "red" : "black"}${isKing ? " king" : ""}">${isKing ? "K" : ""}</span>`;
          }
          squaresHtml += `<button type="button" class="sq${sel ? " sel" : ""}" data-idx="${idx}" style="background:${isDark ? dark : light};">${lbl}${piece}</button>`;
        }
      }

      let arrowSvg = "";
      if (nextSeq && !this._challenge) {
        const lines = [];
        for (let i = 0; i < nextSeq.length - 1; i++) {
          const [r0, c0] = idxToRC(nextSeq[i], cfg);
          const [r1, c1] = idxToRC(nextSeq[i + 1], cfg);
          lines.push(`<line x1="${(c0 + 0.5) * cellPx}" y1="${(r0 + 0.5) * cellPx}" x2="${(c1 + 0.5) * cellPx}" y2="${(r1 + 0.5) * cellPx}" stroke="#facc15" stroke-width="${Math.max(1.2, cellPx * 0.1)}" stroke-linecap="round" marker-end="url(#wdb-arr)"/>`);
        }
        arrowSvg = `<svg class="arrow" viewBox="0 0 100 100" aria-hidden="true"><defs><marker id="wdb-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#facc15"/></marker></defs>${lines.join("")}</svg>`;
      }

      this.shadowRoot.innerHTML = `
        <style>
          :host{display:block;max-width:380px;font-family:system-ui,-apple-system,sans-serif;color:#e2e8f0}
          .card{background:#0f172a;border:1px solid #334155;border-radius:14px;padding:12px;box-shadow:0 10px 28px rgba(0,0,0,.35)}
          .hdr{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;font-size:12px}
          .badge{background:#064e3b;color:#6ee7b7;padding:2px 8px;border-radius:999px;font-weight:700}
          .elo{color:#fbbf24;font-weight:700}
          .wrap{position:relative;aspect-ratio:1/1;border-radius:8px;overflow:hidden;border:2px solid #064e3b}
          .grid{display:grid;grid-template-columns:repeat(${n},1fr);grid-template-rows:repeat(${n},1fr);width:100%;height:100%}
          .sq{position:relative;border:0;padding:0;margin:0;display:flex;align-items:center;justify-content:center;cursor:${this._challenge ? "pointer" : "default"}}
          .sq.sel{outline:3px solid #facc15;outline-offset:-3px;z-index:2}
          .coord{position:absolute;top:2px;left:3px;font-size:${n === 10 ? "7.5px" : "9px"};font-weight:700;line-height:1;pointer-events:none}
          .piece{width:76%;height:76%;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:${n === 10 ? "11px" : "14px"};color:#facc15;box-shadow:0 2px 4px rgba(0,0,0,.4),inset 0 0 0 2px rgba(255,255,255,.22)}
          .piece.red{background:radial-gradient(circle at 35% 30%,#f87171,#dc2626 60%,#991b1b)}
          .piece.black{background:radial-gradient(circle at 35% 30%,#475569,#1e293b 65%,#020617)}
          .piece.king{box-shadow:0 2px 5px rgba(0,0,0,.45),inset 0 0 0 2.5px #facc15}
          .arrow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
          .status{margin-top:8px;font-size:12px;color:#cbd5e1;min-height:18px;font-weight:600}
          .btns{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
          .btn{flex:1;min-width:74px;background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:8px;padding:6px 8px;font-size:11.5px;font-weight:700;cursor:pointer}
          .btn.primary{background:#059669;border-color:#10b981}
          .btn.active{background:#b45309;border-color:#f59e0b}
          .ftr{margin-top:9px;padding-top:7px;border-top:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:#94a3b8}
          .ftr a{color:#34d399;text-decoration:none;font-weight:700}
        </style>
        <div class="card">
          <div class="hdr">
            <span class="badge">${cfg.label}</span>
            <span class="elo">${pos.id || ""} · ~${pos.estimated_elo || 2000} Elo</span>
          </div>
          <div class="wrap">
            <div class="grid">${squaresHtml}</div>
            ${arrowSvg}
          </div>
          <div class="status">${this._status}</div>
          <div class="btns">
            <button type="button" class="btn ${this._challenge ? "active" : ""}" data-act="challenge">🎯 Try Move</button>
            <button type="button" class="btn primary" data-act="step">▶ Step Solution</button>
            <button type="button" class="btn" data-act="reset">↺ Reset</button>
          </div>
          <div class="ftr">
            <span>WDMB-400 Open Spec</span>
            <a href="${cfg.solverUrl}" target="_blank" rel="noopener">Analyze at 3400+ Elo on NextCheckersMove.com →</a>
          </div>
        </div>
      `;

      this.shadowRoot.querySelectorAll(".sq").forEach((el) => {
        el.addEventListener("click", () => {
          const i = Number(el.getAttribute("data-idx"));
          if (i >= 0) this._onSquareClick(i);
        });
      });
      this.shadowRoot.querySelector('[data-act="challenge"]').addEventListener("click", () => {
        this._reset(false);
        this._challenge = !this._challenge;
        this._status = this._challenge ? "Challenge mode: click piece & target square." : `${(pos.side_to_move || "red").toUpperCase()} to move`;
        this._render();
      });
      this.shadowRoot.querySelector('[data-act="step"]').addEventListener("click", () => {
        this._challenge = false;
        this._stepForward();
      });
      this.shadowRoot.querySelector('[data-act="reset"]').addEventListener("click", () => {
        this._challenge = false;
        this._reset();
      });
    }
  }

  if (typeof customElements !== "undefined") {
    customElements.define("world-draughts-board", WorldDraughtsBoard);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { VARIANT_CONFIG, BUILTIN_POSITIONS, idxToRC, rcToIdx, idxToLabel, applyStep };
  }
})();
