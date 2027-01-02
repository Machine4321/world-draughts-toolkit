# world-draughts-toolkit

Zero-dependency open-source toolkit for **4 major world draughts & checkers geometries**, published by **[Next Checkers Move](https://nextcheckersmove.com)** under the MIT License.

🌐 **Interactive Live Playground (20 WDMB-400 Positions):** [https://machine4321.github.io/world-draughts-toolkit/](https://machine4321.github.io/world-draughts-toolkit/)

- **`<world-draughts-board>` Web Component** (`dist/world-draughts-widget.js`): 1-line embeddable interactive board supporting **Try Move** challenge mode and **Step Solution** replay.
- **Pure-Python Library** (`python/world_draughts/`): Official coordinate mapping (`WCDF 1–32`, `FMJD 1–50`, `a1–h8` algebraic/orthogonal), `WDMB-400` dataset loader, and standalone vector SVG renderer.
- **Bundled Showcase Sample** (`data/wdmb_400_sample_20.json`): 20 engine-verified multi-variant tactical positions (5 per geometry) from the open **WDMB-400** benchmark.

## Quick Install

### 1-Line HTML Embed (jsDelivr CDN)

```html
<script src="https://cdn.jsdelivr.net/gh/Machine4321/world-draughts-toolkit@v1.0.0/dist/world-draughts-widget.js"></script>
<world-draughts-board variant="10x10"></world-draughts-board>
```

Supported `variant` values: `8x8` (WCDF American/English), `shashki` (Russian Shashki / Brazilian Damas), `10x10` (FMJD International Draughts), `turkish` (64-square TDF Turkish Dama).

### TypeScript / Deno / Modern ESM (JSR)

```bash
npx jsr add @nextcheckersmove/world-draughts-toolkit
```

```ts
import { loadSample20, idxToLabel, renderSvg } from "@nextcheckersmove/world-draughts-toolkit";

const positions = loadSample20("10x10");
console.log(positions[0].id, idxToLabel(positions[0].principal_variation_indices[0][0], "10x10"));
const svg = renderSvg(positions[0], { sizePx: 420 });
```

### Node.js / Bundlers (npm)

```bash
npm install world-draughts-toolkit
```

```js
const { idxToLabel, applyStep } = require("world-draughts-toolkit");
const sample = require("world-draughts-toolkit/sample");
```

### Python (PyPI, zero dependencies)

```bash
pip install world-draughts
```

```python
from world_draughts import load_sample_20, index_to_label, render_svg

positions = load_sample_20()
print(positions[0]["id"], index_to_label(positions[0]["principal_variation_indices"][0][0], positions[0]["variant"]))
svg = render_svg(positions[0], size_px=420)
with open("board.svg", "w", encoding="utf-8") as f:
    f.write(svg)
```

## Full Dataset & Live Tools

- **Interactive Explorer & Web Component Playground:** [https://machine4321.github.io/world-draughts-toolkit/](https://machine4321.github.io/world-draughts-toolkit/)
- **Live 3400+ Elo AI Solver, Scanner & 360 Puzzles:** [https://nextcheckersmove.com](https://nextcheckersmove.com)
- **Club & Blog Iframe Studio:** [https://nextcheckersmove.com/widgets.html](https://nextcheckersmove.com/widgets.html)
- **Official CERN Zenodo DOI (CC BY 4.0):** [10.5281/zenodo.25684242](https://doi.org/10.5281/zenodo.25684242) ([record](https://zenodo.org/records/25684242))
- **Full WDMB-400 Dataset (Hugging Face, CC BY 4.0):** [NextCheckersMove/world-draughts-tactical-benchmark](https://huggingface.co/datasets/NextCheckersMove/world-draughts-tactical-benchmark)
- **Kaggle Public Analysis Notebook:** [WDMB-400 Multi-Variant Draughts Analysis](https://www.kaggle.com/code/nextcheckersmove/wdmb-400-multi-variant-draughts-analysis)
- **Full WDMB-400 Dataset (Kaggle, CC BY 4.0):** [nextcheckersmove/world-draughts-tactical-benchmark](https://www.kaggle.com/datasets/nextcheckersmove/world-draughts-tactical-benchmark)
- **Archive.org Mirror:** [world-draughts-multivariant-tactical-benchmark-wdmb-400](https://archive.org/details/world-draughts-multivariant-tactical-benchmark-wdmb-400)

## License

MIT — Copyright (c) 2026 **Next Checkers Move** (`support@nextcheckersmove.com`).
