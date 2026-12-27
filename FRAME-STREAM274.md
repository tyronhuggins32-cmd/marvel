# Build 2.74 — Frame Stream

This release uses the Marvel-only engineering skill pack's measure → isolate
→ change → verify workflow. It targets the reported first camera turn and
ongoing camera/traversal lag in Balanced and Cinematic, without lowering
their configured resolution floors or changing collision/movement.

## Root-cause observations

A passive real render path on mobile-sized Chromium/SwiftShader (not an
iPhone benchmark) found a cold first-frame interval of 19.8s on 2.73,
2.56s in static atlas startup and 9.21s in underlying first render, with
many skipped GPU submissions. The actual scene had 52 multi-material boxes,
high-resolution character surfaces and duplicate silhouette shells. The
force-rendered benchmark alone could not establish first-turn responsiveness.

## Changes

- Source-level padded frustum culling inside spatial atlas/static batches:
  prevent invisible geometry from being submitted. Actual source meshes,
  maps, transforms, properties and dynamic ownership remain authoritative.
  Preserve off-camera casters on shadow refresh; restore all masks.
- Consolidate exact disjoint face-material groups, using the original
  per-face tint, UV transforms, roughness, metalness and texture layers.
  Unsupported/shared-vertex groups retain their original draw path.
- Prebake 51 error-bounded index tiers for 24 verified content keys; preserve
  original vertex attributes, UVs, skin weights and close-up geometry.
  The original worker remains the fallback on any unmatched source mesh.
  A micro tier serves objects projected to 42px or smaller, and the
  previously authored quad-corner reduction is available for small faces.
- Resolve authored head LOD before rendering; omit redundant back-face ink
  shells at small screen sizes in illustrated mode, retaining material
  detail and full close-up silhouettes. Existing scene edges still render.
- The original rig palette now supplies an equivalent custom depth shader,
  so Cinematic keeps batching even with real shadows enabled. Its cached
  shadow updates are less frequent while stationary and concentrated in a
  smaller, higher-texel-density near region. Contact shadows remain live.
- New opt-in device timing recorder, `?perf=1`, shows/copies local frame
  intervals, render submissions, skipped draws and quality. No network
  telemetry, no forced draws, no personal data collection.

## Verification

At the same 175,845 scene pixels in four County camera directions, 2.74
submitted **495 / 539 / 413 / 501** draws (mean 487), versus 2.72's
625 / 634 / 550 / 629 (mean 609.5), a further 20.1% reduction. The 2.74
triangle counts were 767,265 / 731,428 / 561,441 / 698,751. City/far-field
detail was not removed. The matched 2.74 warm revisit rendered in 33.1ms
in this software test; the isolated adaptive Balanced view rendered at
1139×526 output, 759×351 internal (same quality floor as 2.72).
Cinematic actual WebGL passes retained visible shadow maps and palette
batches. Walking, camera rotation, flight, and actual rendered frames tested.
Synthetic timings are variable and do not prove physical phone FPS or a
10x time speedup. Artist quality of existing models is not claimed to be
GTA-level.

The Part 4 story is split into 4A Manhattan (Johnny, Julie, Baxter) and
4B King's Crossing arrival/investigation, preserving saved checkpoints and
natural travel progress. Separate menu entries, direct route and resume
were tested.

For future regeneration of the pinned LOD tiers, run `qa/bake-lod274.cjs`
against the original asset graph (REPO, BASE, CHROMIUM, CDN_VENDOR, PACK,
REPORT as described in the other QA scripts). It emits original-index
meshoptimizer outputs, which must be verified before replacing the static
packs; mismatched content automatically uses the worker. All baked source
keys and encoded index bounds are validated by render-clip274.test.mjs.

The final passive opt-in capture also completed on both presets, with 13
prebaked geometry keys ready at the first draw. The software renderer still
had a severe initial GPU stall (25.2s Balanced and 26.9s Cinematic in those
runs), so the colder first-control timing is **not** verified improved in
this environment. This is why the optional on-device capture exists; the
draw-count result is a workload measurement, not a promise of smooth FPS.
