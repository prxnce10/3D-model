# AI MALL 2050 — Interactive 3D Model
Three.js (r128) + WebGL. No build step.
## Run locally
```
cd ai-mall-2050
python3 -m http.server 8000     # or: npx serve
```
Open http://localhost:8000 (internet needed once for the Three.js CDN scripts).
## Controls
Drag = orbit · wheel = zoom · right-drag = pan · click a floor = fly to it (floors above are cut away).
Panel: Exterior / Interior / Floors 0-3 / Roof / Day / Night / Reset, plus per-floor and roof visibility toggles.
## Layout
index.html · css/style.css · js/main.js (all geometry, materials, lighting, UI)
Footprint 80x56 m ellipse, 4 floors x 6 m, atrium void 24x18 m through floors 1-3.
