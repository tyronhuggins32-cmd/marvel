# Human Torch and Annual 17 world — build 1.83

## Aerial performance
Thirty independently authored full-body looping poses in the actual Johnny rig:
ten hover variations, twelve travel silhouettes, eight contextual ascent,
descent, bank, braking and Nova poses. The director chooses a new compatible
pose at random after 60–120 seconds of active flight, and crossfades contextual
changes. Launch/landing retain their authored movement. The hidden previous
hard-coded override that flattened the old pose library has been removed.
Visual casting is animated with five comic gestures and a hand-attached glowing
ornament. The existing fictional projectile's collision, game logic and damage
rules are not modified; only its visible art is attached to the gesture.

- Precision analog input, capped acceleration and braking preserve physical
  motion. Existing controller tiers remain; mobile can also adjust flight tier
  and hold the contextual DESCEND button. Altitude, current aerial pose and
  shuffle countdown are on the flight HUD.
- Five Flame On visual variations, an opaque scarlet inked sculpt and connected
  golden ribbons attached to the articulated body. The original head remains.
  Existing Nova trail changes and ground visual footprints from the parallel
  repository update are retained.
- Part 4 retains the Annual 17 Johnny/Julie/emergency recording story, with 11
  optional discoverable locations, an optional timed sightseeing score,
  refined original Manhattan façades, rooftop details, articulated Julie and
  Baxter research terrace. No new mandatory gate or separate King's Crossing.
- All 24 residences have distinct period façade details and fixtures. The
  industrial dairy plant has explorable fictional production halls, roof
  cutaways, structural beams, vats and carton props. All house fixture ownership
  and public sidewalks are retained.

## Verification
- 30 unique continuous animation outputs and 60–120-second random scheduling,
  five visual casting clips, analog curve limits and existing flight states
  passed unit tests. Actual WebGL drove and observed all 30 catalog entries,
  with rendered samples; actual Flame On/off and an existing fictional cast
  triggered the new presentation in a separate test segment.
- 11 sky anchors, 30 city buildings and 73 fixed records pass actual geometry and
  render tests, including clear Julie/Baxter approaches. Actual Baxter trace
  actions reached the original town with all 358 active obstacles paired with
  registered collision records.
- All 24 actual residence assemblies pass complete owned-mesh and collider
  cleanup; two normal-control WebGL sprint tests left only cosmetic rubble.
  Factory interior and exterior viewpoints were inspected in actual WebGL.
- Desktop/emulated mobile rendering, not physical iPhone or DualSense play.
  This is not a claim of an uninterrupted entire-issue run or exact comic scan
  reproduction.
