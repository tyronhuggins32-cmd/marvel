# Build 1.59 — character performance
The movement simulation remains physics-based. The animation layer consumes actual ground displacement instead of commanding a path or changing gameplay outcomes.

- Johnny: five anchored walk intentions and five idle gestures; 12-joint continuous body/garment rig, animated ankles and chest, counter-rotating head, blinking, fire-form continuity, airborne follow-through.
- Reed and Sue: five individual walk / idle sets, two-link leg solving, pelvis-relative torso movement and head/arm follow-through.
- Ben: five heavy-grounded walk and five idle intentions, including companion locomotion, with preserved existing ability states.
- Sharon: five grounded walk and idle intentions, linked hip/knee/ankle and shoulder/elbow/wrist poses, with existing climb, jump, camera and horror transitions retained.
- Residents and transformed characters: individual civilian variations, smooth joint poses, actual displacement-driven pace; environmental mood remains unchanged.
- Physical surface shading, restrained silhouettes, daylight fill and soft character contact shadows. Mobile continues to avoid expensive real-time shadow maps.

Check `tests/motion-quality.test.mjs` (set THREE_MODULE_PATH to the game's Three.js ES module), `tests/johnny-sculpt-smoke.mjs`, `tests/movement-physics.test.mjs` and the browser-specific gait QA in `tests/gait-qa.spec.mjs`.
