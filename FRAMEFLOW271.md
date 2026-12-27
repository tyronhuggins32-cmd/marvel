# Build 2.71 — Frameflow

Performance-focused update to 2.70, with unchanged story, physics collision records,
controls, authored models and high-quality graphics presets.

- Static architecture is submitted as exact indexed, material-compatible spatial
  batches. Original geometry, normals, UVs, material tint and ownership are
  retained. Visible source meshes temporarily mask their own render layer, and
  each batch's index list follows detached, destroyed or hidden sources.
  Sources whose transform/material/geometry changes fall back to their original
  draw path. The source meshes are never removed from the gameplay scene.
- Distance and projected-size detail budgets discard distant trim rather than
  arbitrarily reducing the nearby model. Large building silhouettes remain.
  Actors receive whole-root frustum culling; distant cars use one original-shape
  vertex-colored silhouette with the near vehicle preserved. A worker uses
  meshoptimizer (MIT, license included) for error-bounded distant actor index
  buffers, keeping original attributes and skeleton/morph data. Close models
  remain full detail; the worker can fail safely back to original rendering.
- Adaptive resolution retains all four settings including explicit 4K Ultra.
  Sustained pressure reduces dynamic shadow updates and costly postprocessing
  before restoring detail once stable; ordinary menus hold the last frame.
- WebGL2 backpressure prevents queuing stale frames while the GPU is busy.
  Camera input uses bounded real elapsed time and simulation keeps updating.
- Idle Rapier broadphase does not step when no dynamic rubble exists; the
  existing physical player sweep remains unchanged, and kinematic position is
  synchronized. Ben's sole skin contact uses a cached exact bone palette and one
  terrain correction. Nearby NPCs retain full pose cadence; far civilian poses
  update less frequently without altering their movement or collision physics.

## Verification and limitations
Mobile-sized WebGL software-rendered comparison, 844×390 CSS viewport, matched
175,845 drawing-buffer pixels. Four County camera headings on 2.70:
3,446 / 4,068 / 2,828 / 4,047 submitted scene calls (mean 3,597).
First Frameflow camera run: 1,003 / 957 / 868 / 970 (mean 950, ~74% fewer).
Flight sample: 233 scene calls. The tests rendered actual County walking,
camera rotation and flight; screenshots were inspected. Timing is strongly
affected by software shader compilation and the actual iPhone GPU is untested.
This is not a verified tenfold frame-rate improvement; high-quality settings
remain available with adaptive scaling.
