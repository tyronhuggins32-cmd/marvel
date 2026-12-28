# Build 2.76 — Frame Core

Target: 60 FPS where the browser and device support it, a full 4K target on
capable hardware, and no removal of game mechanics, worlds or character assets.
The previous on-device recording was taken in a paused menu, not active
gameplay. This release does not claim a measured physical-phone 4K/60 result.

## Changes

- Exact cell-based broadphase for core scenery collision queries, traffic,
  enemy movement, resident and animal movement, camera blocking and fast
  player sweeps. Original predicates and record order are preserved; moving
  vehicles are checked live, and destructible geometry changes invalidate the
  grid. No reduced collision radius, physics steps, health, or gameplay content.
- Reuse Ben's existing per-pose skin matrices and dense hand-clearance lookup
  for ordinary movement; every sampled point and correction uses the same
  original pose, weights and clearance margin. No hand animation is removed.
- Include an off-camera static caster in large geometry batches only when it
  can intersect a live directional shadow map. Unknown shadow types retain
  the original conservative behavior. No shadow quality or distance decrease.
- When the 3D scene resolution is already below output density, evaluate
  the expensive illustrated resolve at the scene's actual pixel count and
  present it in one native-output sample with the comic paper pattern at
  output resolution. Full-resolution and full 4K shading keep the existing
  original single-pass path. No additional downscaling of either target.
- Calibrate idle browser cadence so a confirmed 60 Hz browser that falls
  to 30 Hz under load cannot be mistaken for a healthy 30 Hz display cap.
  Correct output/scene ratio synchronization across adaptive tier changes.
  All four original graphics settings remain.
- Fewer repeated identical DOM label mutations. Optional local-only
  performance capture now includes 16.67 ms frame-budget misses and the
  collision broadphase. An additional `&gpu=1` diagnostic optionally measures
  elapsed GPU commands if the browser supports nonblocking timer queries.
  The standard capture does not add these queries. No telemetry is sent.

## Results and limits

In a 440 × 748 emulated portrait gameplay trace, 28,393 indexed collision
queries visited 416,087 candidates instead of 11,896,511 full-array
candidates (96.5% fewer candidates; not an FPS claim). Randomized regression
checked 1,602 exact queries, including first-record ordering, movement and
removal. Ben's 144 pose regression produced identical sampled clearance,
correction count and worst margins before/after, with no remaining margin
misses in either case.

The matched Cinematic software-WebGL scene rendered 324 calls, 436,899
triangles and identical scene/output pixel dimensions for both post paths.
The expensive illustrated filter ran on 135,078 pixels rather than 740,520
(81.8% fewer heavy-pass pixels), and warm force-render durations were
115.1 / 39.9 / 29.6 ms for the old resolve vs 73.0 / 36.3 / 28.8 ms for the
split resolve. These are software-browser measurements, not physical
device FPS. The cold cloud shader/driver startup is still slow. A proposed
matrix-cache experiment was rejected: its measured stationary-scene
matrix pass was slower than native Three.js (11.71 vs 5.75 ms), so the
native path remains in production.

All four presets rendered actual gameplay, including walking, Torch flight,
and Sharon's engine inspection, clue scan, gate and first-person field.
Story checkpoints and controller mappings are unchanged. The QA browser
has no hardware GPU; 4K/60 with every feature, zero frame-time spikes and
physical iPhone/controller performance are not verified. The current 4K
target is maintained, with the existing adaptive renderer as a fallback.

A final non-forced portrait Cinematic run recorded one cold submission in
37.8 s and five warm submissions in 8.5 s on the cloud software renderer.
This test confirms a serious software-rendering limitation remains and
does not demonstrate a constant frame rate. It is not the owner's iPhone.
The live diagnostic is needed during actual gameplay to distinguish
device frame cadence, GPU overload and browser-specific issues.
