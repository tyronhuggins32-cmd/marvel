# Cosmetic character secondary physics
The old Johnny/Sharon ad-hoc secondary vertex offsets are superseded by a
shared, fixed-substep damped-spring solver driven by each actual model
parent's world velocity, acceleration and angular velocity. Four independent
regions on each mesh use separate springs with mesh-specific stiffness and
damping. Position jumps reset the motion sample to prevent flying hair.

- Johnny: swept scalp crest and existing independent skinned uniform shell;
  material/flame form is preserved. Clothing is constrained against the
  underlying body geometry's rest normals. No new attack or gameplay changes.
- Reed: separate crest and silver temple groups, torso and articulated suit
  limbs. Sue: softer shoulder-length curl groups and her fitted suit limbs.
  Seams/cuffs, chest emblems and hair roots are pinned. A separate conservative
  collar limit avoids pushing the lower nape downward through the collar.
- Ben: original blue trunks simulate independently for player and companion;
  his stone body is intentionally rigid and bald.
- Sharon: outfit-specific masked displacement only across actual cloth regions
  of the original skinned sculpt; restored rest-coordinate shading on fabric
  and hair avoids texture swimming. Feathered hair has independent softer
  springs, radial scalp envelope and collar limit. Shoulder strap, flap,
  satchel and loose jacket portions move using independent angular pendulums
  with pinned attachment points.

This deliberately models bounded cosmetic body-envelope/garment clearance, not
general-purpose triangle-level cloth collision or full strand self-collision.
The peaceful exploration and royal-city companion bodies now have bounded radius contacts: sweep checks prevent deeper overlap, existing static collision prevents corrections through walls, and soft correction moves companions rather than the controlled hero. Existing navigation, combat hitboxes, static obstacles, attack behavior, and story progression stay unchanged. This is not universal object or triangle-level collision. Existing bone weights,
costume silhouettes, hair geometry and materials remain.

Tests: tests/character-secondary.test.mjs; original Johnny and Sharon sculpt
regressions; qa/character-secondary-smoke.cjs (real keyboard movement,
independent mesh metrics, browser rendering with mobile viewport). Physical
iPhone/DualSense testing remains separate.
