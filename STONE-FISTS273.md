# Build 2.73 — Stone Fists

This is a presentation-only rebuild of Ben's regular punches and hand acting,
following the uploaded Marvel Rivals reference clip. The observed reference
uses a compact heavyweight silhouette, alternating body turns, readable
knuckle silhouettes, quick extension and a settled return. No source game
assets, audio, or footage are incorporated.

The previous hand update used two consecutive damped curls. At short attack
durations the visible finger chain could lag the existing contact window.
The corrected system samples the original action clock directly, with
individual proximal/middle/distal phalanx tracks for the three fingers
and delayed thumb opposition. A relaxed hand is visible at rest, a compact
fist is established before the visual contact panel, and fingers sequentially
release during follow-through. It uses the existing single continuous skinned
surface and all 44 existing bones, so no disconnected finger props or separate
fist swaps occur. Existing carry, petting, guarding and open sweeps remain.
The shoulder/arm pose library now has ten revised full-body silhouettes,
including distinct anticipation, contact and follow-through panels. The
display transition for the short-duration punch tracks is faster and the
forearm/wrist roll is coordinated over the action clock. Collision, controls,
attack damage and durations are unchanged.

The targeted tests in `tests/ben-hand-motion273.test.mjs` exercise both
mirrored hands, visible tip travel, full closure, held panel and release.
`qa/ben-fists273-game.cjs` enters live game free roam, walks with the simulated
controller, performs an actual keyboard attack, examines hands and rendered
game imagery at action phases, and verifies recovery. Browser-emulated
gameplay is not physical-phone/PS5 verification.
