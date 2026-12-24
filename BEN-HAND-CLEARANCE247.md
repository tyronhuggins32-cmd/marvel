# Ben 2.47: natural resting and walking hand clearance

The original connected sculpt, fingers, arms and clothing are retained. The
ordinary idle/walking/running shoulder angle gives the hand a slightly larger
natural side margin, and a final draw-only pose layer inspects representative
vertices from the real current skinned torso, hips, and hands. It detects a
potential side overlap in the sampled silhouette, then rotates the corresponding
shoulder outward only as much as needed within bounded angles. No vertices are
removed, no bone is translated, and the game simulation, controller and speed are
unchanged. The layer is disabled during any nonordinary pose, carry, guard, pet,
jump charge or airborne state. Attack and object grip pose logic are untouched.

`tests/ben-hand-clearance247.test.mjs` evaluates 144 opposed gait/arm poses of the
unified stone rig, including intentionally inward arm poses. 66 required relief;
all maintained the sampled surface margin after solving. The number is a sampled
visual-clearance metric, not a full triangle collision simulation. The live QA
captures ordinary actual inputs, idle / walk / sprint / stop, and records both
sides' posed clearance estimates. No physical-device test is implied.
