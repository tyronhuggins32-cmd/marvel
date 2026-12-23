# Annual 17 actual WebGL campaign run (V1.75 baseline)

The run used headless Chromium with the real Three.js/Rapier modules and actual game UI; QA-only positioning reduced travel between objectives, but no mission completion state was set. This is an objective-flow test, not a proof that every street route is navigable. Later fixes were made concurrently and need a fresh run.

- Passed all eight opening Sharon interactions and fourteen town dialogue beats, with no deaths and 100 health. Verified persistent completion and the actual Part 4 handoff into Johnny's approach.
- Passed Johnny arrival, town-resident interactions, both delivery interactions, the genetic analysis choice, all three sample collections, both plant access interactions, both heat-relay objectives, courtyard gate interaction, and inhibitor-synthesis balance minigame.
- Baseline crate and access markers overlapped a parked vehicle and prop respectively; successful LIFT also picked an unrelated prop. Baseline gate marker was behind the barrier. These were reported and changed in the new build by the owning agent.
- Failed the treatment-station encounter: entered synthesis at 69 health, cleared the minigame, attempted the normal movement/action interface, ended at chapter 3 with `MISSION FAILED` and zero health; two transformed entities remained; station hold remained 0%. The baseline only charges hold while no active entities are within four units of the station. This is an observed progression bottleneck, not proof that the encounter cannot be completed.
- Treatment dispersal, cargo transfer, award, Annual 18, and Annual 19 were not reached or verified. Physical iPhone and controller were not tested.

`annual17-campaign-playthrough.cjs` reproduces the objective-flow path through inhibitor synthesis. Its syntax was checked, but the complete script has not been rerun as a batch against the finished new build.

## Corrected working-tree checkpoint (published target 1.78)

On a fresh game page, QA setup placed the actual scene at chapter 3 with 69 health and four transformed residents (not an uninterrupted repeat of the earlier playthrough). No further progression state was directly set. Both the actual ADJUST synthesis and SYNCHRONIZE timing trials passed. The player used LIFT to assist field stabilization, reaching 8/8 without losing health. The inhibitor mist restored seven residents, leaving no hostiles. Ben's actual LIFT pickup and release at the cargo ring advanced to the award objective. Actual proximity to the table reached chapter 20, mission `Chapter One complete`, with health 69, seven restored residents, and no remaining hostiles. This validates the corrected downstream objective flow through the Annual 17 finale. The script `annual17-finale-checkpoint.cjs` records this checkpoint test; later annuals remain separate and unverified.

A current shared-map geometry audit found no obstacle overlap at the Baxter briefing (34,28), Fantasticar (30,24), Attilan guests, security terminals, rescue points, safe point or summons marker. This does not verify later story transitions. The fresh run's post-award inspection was interrupted by an invalid test-only screenshot selector, since fixed in the checkpoint script; no later-annual completion is claimed.
