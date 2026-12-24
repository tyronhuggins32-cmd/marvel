# Ben 2.42: ordinary lifting presentation

A visual-only carry layer for the existing crate, barrel, service cargo and vehicle
interactions. No changes to input, physics, item pick eligibility, gameplay values,
object placement, collision or release mechanics. Existing prop animation duration
and path are retained; car location still follows its original two-knuckle anchor.

- Object-specific authored anticipation, reach, raise and settling envelopes for
  body drop, torso lean and gaze. The carriage pose uses planted stride and visual
  terrain IK for all held props rather than only service crates. The authored body,
  connected finger rig and existing hand shape remain intact.
- Both hands align to distinct existing mesh surfaces; round items use radial
  surface points, rectangular props use opposing surfaces or bottom support.
  Candidate targets favor reachable, bounded limb solutions and never alter the prop
  transform. Car hands use broad upward palm support without relocating the old anchor.
- Fingers progressively close, stay curved around objects rather than constantly
  clenched, and ease back to ordinary animation. Service placement uses a short
  visual-only settling recovery after the unchanged delivery action.
- The same authored character and independent gameplay movement are retained.

Validation: `tests/ben-carry242.test.mjs` verifies stage continuity, finite bounded
poses, target reach in eight rotated crate/barrel setups, unchanged prop transforms,
and cargo recovery. `qa/ben-carry242-smoke.cjs` checks the existing actual input
sequence, real movement, rig visibility and contacts in WebGL for each object.
The QA fixture positions the player near each object solely to isolate the scenario.
Mobile-size emulation is not physical handset/controller testing.
