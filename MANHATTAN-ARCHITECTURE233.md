# Manhattan architecture — Part Four visual pass

The period-city art uses original procedural architecture, not extracted Spider-Man assets. Annual 17 pages 19–20 remain the source of the scene's Johnny/Julie/Baxter staging. Environment improvements include nine building families, textured masonry, genuinely recessed sash openings, street-level storefronts, varied cornices and trim, rooftop mechanical detail, skyline setbacks, and coherent road/sidewalk materials.

The rendering pass uses shared materials, batched facade and prop instances, frustum-bounded batches, low-triangle window frames and glass planes, and lower-detail mobile windows. All 30 building positions, 73 physical collider records, all eleven flight anchors and floor bounds are unchanged compared with the prior build on desktop and mobile. This is an architectural/art upgrade, not a gameplay rewrite.

## Verification
- Both `tests/part4-manhattan.test.mjs` and `tests/part4-interior214.test.mjs` pass against Three.js r160. Exact old/new collider, anchor and floor-bound comparisons also pass at both presets.
- 29 facades comprise 3,364 window modules and 126 storefront modules. Static Node scene mesh nodes: 436 mobile / 717 desktop (old 600 / 796); total instances: 18,764 mobile / 26,700 desktop (old 4,728 at both). Instance count is not a draw-call count. Browser frame metrics are taken separately by the QA hook.
- Actual game smoke test uses the main menu, Chapter One Part Four, Illustrated/Balanced, ordinary movement input and rooftop/entrance interactions where applicable. Run `qa/manhattan233-smoke.cjs` with the configured Playwright Chromium path, locally supplied three/rapier vendor files and base HTTP URL.
- The graphical target is an improved original illustrated city with coherent depth and materials. No claim of PS5 Spider-Man asset or rendering parity; physical iPhone or PlayStation controller testing remains separate.
