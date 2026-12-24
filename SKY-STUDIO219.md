# Sky Studio — optional Johnny activity

Replaces the free-roam sequential skyline gate course with an any-order aerial studio in King's Crossing. Does not modify Part 4 Manhattan or campaign progression, physical flight, controls, character models, combat or other heroes.

- Postcard: stabilize the existing hover motion in a broad floating viewfinder (2.6 seconds of stable pose).
- Lantern Lift: fly into the base of a large amber plume, then actually ascend in the same volume; quality rewards smooth centered flight.
- Cloud Surf: begin high in a blue cloud and descend through the volume; no timing deadline.
- Sky Art: sketch a freeform curved trail in a broad canopy, with the actual trajectory rendered as a dotted ribbon. A straight pass doesn't qualify.
- Three optional souvenirs award additional points. HUD shows all four cards, active meter, nearest studio compass/altitude, souvenirs, score and medal. Tasks can be completed in any order, failed attempts reset without damage or penalties, replay through pause.
- Non-combat, only active in King County and not with hostile encounters; automatically clears when leaving the town, and uses no new input bindings. Previous skyline timer save is untouched; new best scores use a separate key.

Validation: `node tests/sky-studio219.test.mjs` checks all four actual motion state machines, curved path requirement, stability, no invalid teleports, optional souvenirs/replay scoring and rank. `qa/sky-studio219-smoke.cjs` exercises simulated generic-controller input in rendered WebGL (QA repositioning between sites only); physically tested iPhone and controller not claimed.
