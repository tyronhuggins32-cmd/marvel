# Build 2.72 — Crystal Clear
The second performance checkpoint addresses both visual clarity and rendering
work. No campaign, input mapping, player collision or character animation
is replaced.

## Renderer
- A WebGL2 512-pixel texture-array atlas combines thousands of architecture
  surfaces into spatial draw cells. Original diffuse maps, UV transformations,
  vertex tint, surface roughness, metallic response and texture-height relief
  remain. Independently owned moving, hidden, demolished or modified surfaces
  fall back to the original draw path. Unsupported contexts retain 2.71's
  material-compatible batches. Transparent/custom shader surfaces keep their
  original renderer.
- Rigid rig attachments share a GPU transform palette, preserving their exact
  component transforms, mesh proportions and compatible materials. Independently
  skinned/morphing/custom-shader surfaces keep their original paths. Flame On
  bypasses the rigid palette to preserve its own transformation effects.
- An asynchronous, content-addressed mesh-index cache creates error-bounded
  near/far LODs (0.38% and 0.9% target error). Selection is based on projected
  size; close-ups retain full geometry. Original vertices, weights, UVs, morph
  data and simulation meshes remain. Only the color-pass index list is
  substituted, and it is restored after drawing.
- Stable higher-resolution presentation canvas with independent adaptive 3D
  render target, bounded edge-adaptive sharpening, subtler halftone, contact
  occlusion and existing illustrated style. Balanced mobile rendering no
  longer drops below 0.90 CSS pixel ratio; 4K Ultra remains available. Actual
  GPU fence elapsed time informs load shedding, not merely the RAF rate.
- New pooled soft contact shadows use the actual sidewalk/road/roof support
  elevation, including people and cars. A spatial pavement lookup retains
  the same collision rectangles and avoids repeatedly scanning the entire map.

## Measured browser workload
Same mobile-sized WebGL County camera fixture at 175,845 scene-buffer pixels:
- 2.70: 3,446 / 4,068 / 2,828 / 4,047 calls (mean 3,597).
- 2.71: 1,003 / 957 / 868 / 970 calls (mean 950).
- 2.72: 625 / 634 / 550 / 629 calls (mean 610; ~83% less than 2.70 and
  ~36% less than 2.71), before the one instanced contact-shadow draw.
- 5,239 scenery meshes are covered by 60 atlas cells/batches in the tested
  County scene. 316 rigid attachments participate in 43 compatible batches.
- Screen-error LOD saved 107,432–131,072 triangles in the measured camera
  samples; background cache construction continues without blocking the
  simulation loop. A warm revisit also passed.
- At a 844×390 CSS viewport the adaptive scene rendered 759×351 (266,409
  pixels) into a stable 1,139×526 presentation canvas (599,114 pixels), rather
  than shrinking the visible canvas as load increased.

Actual mobile-sized software WebGL renders and controller simulation do not
establish physical iPhone FPS. The original 10× lag target is not represented
as a verified device speedup.
