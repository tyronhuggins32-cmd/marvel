# Ben Grimm visual leap pass 255

This pass changes only the display rig and comic panel marks. It does not change
jump speed/height, controller mappings, ground detection, collider dimensions,
existing abilities, damage, collision, or scene objects.

* Charged leap now loads the knees and pelvis visibly, draws both arms back,
  then stretches into a different long silhouette. Short, medium and maximum
  charge have distinct keyed takes; the middle phase tucks before the descent.
* Ordinary air phases follow the already resolved vertical velocity. A short
  smooth takeoff interval prevents skipping the extension at low frame rates.
* The existing comic descent/grounded recovery presentation uses new authored
  poses with a compressed contact panel and progressive stand-up.
* The body articulation uses the existing abdomen, chest, clavicles and wrist
  bones, with bounded secondary tracks blended over the original rig. The
  grounded skin floor measurement remains unchanged.
* The new marks are nine fixed visual meshes, anchored to the already existing
  visual position. They expire and are hidden with reduced motion or effects-off.

Verification: `tests/ben-air208.test.mjs`, `tests/ben-air-floor224.test.mjs`,
`tests/ben-air255-art.test.mjs`, and `qa/ben-air255-smoke.cjs`.
The actual browser test uses standard virtual controller X/Circle and the
performance preset on a mobile-sized viewport. Physical devices are not asserted.
