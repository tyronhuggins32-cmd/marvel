# Build 2.70 — Project CLOBBER I

This is the first implemented checkpoint informed by the shared **Thing Combat Overhaul / Project CLOBBER** design. The existing PS5 controls, other abilities, damage values and physics collision system remain. This release does not claim the proposed 90-animation Ben library, cinematic takedowns or new 25-level mastery progression.

## Enemy combat
- Seven existing Annual 17/18 combat enemy forms (four transformed resident silhouettes, three Skrull silhouettes), with 15 different fantasy attack families and five individually keyed performance variations per form: **75 per form, 525 total**. Every variation changes staged silhouettes, body poses, rhythm and recovery, not just speed. Source profiles retain bounded game range and power. The 15 families also have actual distinct virtual contact-region shapes, such as ripple cones, paired fantasy lobes, fans and outer halo rings.
- Opponents observe visible ongoing attack windups and player dodges. State machine: read, prepare, dodge or roll, recover. Local acceleration and actual scenery collision determine displacement; a short dodge immunity requires successful movement. Recovery and cooldowns keep the behavior readable; no future input reading. Attack concurrency remains bounded. The normal hit rules apply outside the active evade window.
- Ground indicators show the rendered impact region. Direction locks during windup, allowing the player to leave the marked region. No new real-world harm methods or damage values.

## Ben's combat
- All ten existing selectable punches use their own full-body pose tracks, secondary arm action, foot support targets and recovery, instead of the old five display reels. Both granite sweeps remain separate. Fists close with articulated thumbs and fingers.
- Directional attack input can select a visible virtual enemy in a different direction, within the bounded combat approach range. Scenery visibility checks reject obstructed targets. Ben accelerates and turns through ordinary collision-checked physics toward the chosen target; no teleportation or pathfinding.
- Farther directional engagement uses the existing driving-punch performance. Buffered attacks and previously existing combo mechanics are preserved. Nearby group encounters gently pull the camera farther out without taking away manual rotation.
- Triangle (keyboard F) is a contextual counter during a readable enemy windup, otherwise it retains the previous power-action function. Existing jump, bulldoze, guard, throw, ground pound and character switching are retained.

## Verification
- All 525 pose signatures finite and unique; 16 actual enemy WebGL views including rolls and variation silhouettes. Dedicated tests cover the 15 contact-region families, bounded evasion/actual movement, direction selection, and counter eligibility.
- Ten real Ben keyboard attacks tested, 20 production-model studio angles and two rendered gameplay closeups; hand/waist rendering reviewed. Full game play tests confirm enemy dodge/roll/read of V dodge, directional input selecting a target beyond ordinary reach and physical approach, windup indicator and contextual counter.
- All 60 previous County dispatch cases still pass the director regression test. Actual iPhone and physical PS5/DualSense hardware have not been tested.
