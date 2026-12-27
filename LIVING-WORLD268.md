# Build 2.68 — Living World

## Physical actors
- The existing locomotion authority is velocity, acceleration, braking and the collision sweep; no navigation-mesh paths or position-stepped route animation were introduced for NPCs.
- Nearby ambient County and Manhattan adults and Attilan residents have bounded damped capsule separation, gravity/ground support, and scene geometry clearance. The player horizontal sweep treats visible civilians and pets as capsule footprints, with a retreat rule for overlapping scripted spawns. Named conversation anchors, ceremonial actors and scripted pursuit progression remain controlled by their stories. Existing enemy movement/gravity and damage are unchanged.
- Shared civilian models have 14 weighted joints, including wrists, with independently damped hand follow-through. Seven enemy variants and six sightseeing variants have bone hierarchies with joint blending. Julie and the royal cast retain their weighted skeletal rigs. This is not an unrestricted ragdoll system; local physical contact and skeletal spring animation preserve story timing and character art.

## Wildlife
- Cats and dogs now use 21-joint connected bodies with revised contours/materials, grounded movement, damped tail/ears, 11 individually distinct animation states (stand, watch, sniff, stretch, sit, paw, groom, shake, stroll, trot, scamper).
- 9 feathered pigeons replace the old two-wing sphere decorations using 9-joint skeletal attachments and 8 aerial states; geometry batched by bone into no more than 9 draws per bird. Animals have independent health and stamina records, restorative rest and energy-dependent pacing. Cat max 35, dog max 60, pigeon max 20; nearby pet health and animation appear on the HUD. These health records are not new civilian damage/combat mechanics.
- Existing dog-petting action, rural pets and story transformation dog use the revised model. Animal art is stylized and has not reached a commercial AAA asset benchmark.

## Fantastic Four dispatch
- A scripted County incident must be witnessed by a visible nearby NPC with clear sight lines. The witness observes and reports once. Police respond, then Reed relays the incident location to Ben, Johnny, Sue and himself; shared coordinates, radar direction and a world badge are retained through character switching. The original peaceful escort/precinct holding scene resolves the report. No external messages are sent.
- The previous story world, mission layout, character controls, and individual existing hero abilities remain.

## Verification
- Dedicated tests cover contact force, time-step invariance, retreat, vertical clearance, skeleton weights and finite joint deformation, 11 pet states/8 bird states, pet health/recovery, and witness/relay state transition. County geometry, wellness, existing civilian anatomy, enemy pose and Manhattan regressions checked.
- WebGL actor previews: 33 civilian/creature entries and 13 animal camera/pose views. Functional rendered gameplay: mobile-sized County contact, original police flow and switch-persistent relay. Physical iPhone/DualSense performance and complete uninterrupted campaign remain unverified.
