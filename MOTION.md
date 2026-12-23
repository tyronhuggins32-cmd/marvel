# Build 1.59 — character performance
The movement simulation remains physics-based. The animation layer consumes actual ground displacement instead of commanding a path or changing gameplay outcomes.

- Johnny: five anchored walk intentions and five idle gestures; 12-joint continuous body/garment rig, animated ankles and chest, counter-rotating head, blinking, fire-form continuity, airborne follow-through.
- Reed and Sue: five individual walk / idle sets, two-link leg solving, pelvis-relative torso movement and head/arm follow-through.
- Ben: five heavy-grounded walk and five idle intentions, including companion locomotion, with preserved existing ability states.
- Sharon: five grounded walk and idle intentions, linked hip/knee/ankle and shoulder/elbow/wrist poses, with existing climb, jump, camera and horror transitions retained.
- Residents and transformed characters: individual civilian variations, smooth joint poses, actual displacement-driven pace; environmental mood remains unchanged.
- Physical surface shading, restrained silhouettes, daylight fill and soft character contact shadows. Mobile continues to avoid expensive real-time shadow maps.

Check `tests/motion-quality.test.mjs` (set THREE_MODULE_PATH to the game's Three.js ES module), `tests/johnny-sculpt-smoke.mjs`, `tests/movement-physics.test.mjs` and the browser-specific gait QA in `tests/gait-qa.spec.mjs`.

# Build 1.60 — performance and presentation follow-up
- Five additional run cycles per main performer; walk-to-run blend uses different authored targets for each character.
- Opposite arm/leg counter-swing, stance contacts anchored through actual movement and turns, release on lifts/teleports, acceleration and landing follow-through.
- Johnny's original face sculpt has three small relative expression morphs and varied blinking; the existing skinned garment remains independent of the body.
- Shared graphics presets: Performance, Balanced, Cinematic; adaptive resolution, optional mobile shadows, preserved physical scene materials, soft sky reflection, original organic foliage, flat road paint, and wind-blown roadside grass based on Annual 17 pages 2–4.
- The motion layer never moves the simulation's player or changes collisions.
- Run the motion, rig, physics and visual-quality tests for numerical verification; run the actual WebGL QA separately for visual inspection.
- Rechecked Annual 17 pages 2–4, 7, 12, and 19–21: original countryside silhouettes, costumes, and story atmosphere remain the visual baseline. The comic scans are not bundled with the game.

# Build 1.61 — cinematic performance follow-up
- Twelve visual flight silhouettes with asymmetric launch, banking, ascent, cruise, Nova, dive, braking, hovering and touchdown. Pose selection follows actual velocity and altitude rather than moving the physics actor. Per-joint blending, head/chest counter-rotation, ankle follow-through and a bounded flight lens are visual only.
- Joint-attached short flame aura and subtle warm light; the existing long Nova trail remains Nova-only. The sculpted flame head stays visible.
- Reference-led softer blond groom, inertial hair motion and separate joint-local garment folds.
- Five full-body contextual gestures: inspecting, conversing, listening, telephone, discovery. Sharon and townspeople play these only around ordinary story interactions. Compact dialogue choices and wall-swept two-shot camera reveal the gestures. Dialog choices, story outcomes, collisions, controls and saves are unchanged.
- References reviewed: Annual 17 pp.19–20, Annual 19 p.11. No comic pages are included in this repository.

### Reference-led fictional creature performances
Annual 17's transformed creatures are now represented by distinct original
blue, violet and olive silhouettes rather than the same generic model. The
Skrull variants retain their classic uniforms and use the same presentation
pipeline. Each archetype has four authored performances (one standard move
and three individually keyed fantasy/comic special effects) instead of a
shared randomized animation pool. The existing arcade health, character
controls, movement and collision remain authoritative; the artwork and
animation module never calculates real-world harm, changes targeting, or
moves the actor around obstacles. Interrupted or defeated performances
cancel their visual effects.

### Illustrated Annual 17 art direction
The default Illustrated art mode renders the live 3D scene through an
original ink-contour, softened cel-lighting and printed halftone pass.
It works in Sharon's campaign and hero free roam; the control menu offers
Clean mode as an alternative, and both engines share the saved preference.
The comic-inspired caption and issue headings are original UI rather than
reproduced comic panels. No scans are distributed in the game.

The recurring crimson winged resident on Annual 17 pages 32–33 is now a
fourth transformed form, with articulated membrane wings and four original
stylized fantasy performances. Blue, violet and olive transformed
silhouettes retain their own reference-led updates. The seven current
forms (four transformed residents and three Skrull variants) have 28 distinct
animation performances in total; physical and story rules remain unchanged.
