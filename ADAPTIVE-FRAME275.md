# Build 2.75 — Adaptive Frame

The user's iPhone report at the menu had 240 RAF callbacks in 8 seconds
(approximately 30 Hz), but zero rendered gameplay frames. The menu
intentionally draws once and then stops. It is not a game FPS measurement.

This pass targets playability on actual mobile viewports and all four
quality categories. Existing character, story, physical movement, collision
and controller behavior remain. No new gameplay features.

## Changes based on profiling

- In a 440 × 748 portrait simulated-phone CPU profile, previous secondary
  cloth/hair geometry deformation consumed roughly 404 ms of samples in
  5.5 seconds, and scenery VFX broadphase/particle scans were another
  prominent expense. On mobile, 22 hero surfaces now use spring-vector
  uniforms and bounded vertex-shader displacement instead of continuously
  rewriting and uploading CPU vertex arrays. Existing springs, radial
  surface limits, outfit masks, and CPU fallback remain. The story's
  clothing uses the same GPU path; accessory motion retains its existing
  CPU physics. Simulation profile no longer showed the former deformation
  and scenery-update functions among the top hotspots.
- Scenery particle obstacle queries use an exact cell broadphase and
  harmless cosmetic refresh cadence; gameplay collision is untouched.
- Geometry detail uses each already-generated LOD's actual error relative
  to screen coverage. Small spherical parts reuse original indexed vertices
  with verified surface deviation; full near inspection is preserved.
  Animated rigid palettes also skip off-camera parts while retaining
  shadow casters during an actual shadow update.
- Adaptive frame budget tracks actual submission cadence, measured CPU
  render duration, and RAF baseline (30 or 60 Hz). A stable 30 Hz browser
  does not trigger a needless permanent reduction. Each of the four
  presets starts conservatively on mobile and sheds additional scene
  detail/fill/shadow work only if the device struggles; it restores detail
  after sustained healthy delivery. Display canvas density stays stable.
  At emergency load the internal scene scale can fall below the previous
  floor, prioritizing playability instead of leaving the game stalled.
- Under sustained pressure the shader uses a lightweight approximation
  of image-based and specular lighting without replacing textures or
  character material effects. The full lighting path returns without
  recompilation after load recovers.
- Mobile render pacing uses browser/compositor RAF instead of explicitly
  flushing and synchronously polling WebGL fences between every frame.
  Normal render submissions and simulation timings remain separately
  measured. This avoids suspected synchronization overhead, but is not
  a measurement of physical iPhone frames actually presented.
- Optional diagnostics remain local, reject captures in the paused menu,
  include active scene/preset, and support re-testing and copying. No
  telemetry or automatic upload.

## Verified results

On mobile-sized actual WebGL, the four quality presets rendered and
walking/flight passed. At emergency pressure the software test rendered
approximately 280k–434k scene triangles and 82k–171k internal scene
pixels, depending on preset and camera. Those are workload metrics, not
a commercial-quality or physical phone FPS guarantee. The current CPU
profile removed the original full-buffer cosmetic deformation bottleneck.

A continuous, non-forced Cinematic portrait sweep on the same candidate
engine with the previous explicit fence path produced 2 submitted frames
in 10.4 s and 37 skipped callbacks. The native RAF alternative produced
14 submissions in 9.1 s, median submission gap 44.5ms and zero explicit
fence skips. The cloud software renderer remains very slow on cold
program creation and occasionally stalls on warm motion; tests are
variable, and this result does not establish sustained iPhone FPS.
It is why the next device capture must be recorded during active play.

Targeted regression tests: all-preset adaptive stress and recovery,
original-index geometry and spatial query parity, CPU spring constraints,
render clipping/ownership, quality recovery, campaign checkpoints.
Actual WebGL all-preset renderer, GPU secondary surfaces, walking and
flight, and Sharon engine inspection/gate/field sequence checked.
