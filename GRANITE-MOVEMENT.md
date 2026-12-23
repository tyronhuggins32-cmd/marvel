# Build 1.93 — Granite Movement
A focused update to the owner's preferred classic Thing appearance, not another model replacement.

- Preserve 1.92's face, head, banded navy trunks and large orange rock atlas. Increase the visible model uniformly by 7.5%; keep its rig anchors. Correct stretched UVs on visible palm and sole caps; refine chest, shoulder, lower arm, broad knuckles, thigh/calf taper, and the toe contour. Use a larger hand-plate texture scale for less granular fists. Reference: Annual 17 pp. 21–22, 25, 32–33; Annual 18 for the period comic art direction.
- Original dedicated walking and running tracks: separately keyed contact, release, swing, heel roll, arm and elbow phases. Retain the grounded world-space feet, including at the new scale, and add damped acceleration, braking and turn-responsive body motion. Visual inspiration: Marvel Rivals' heavyweight superhuman presentation, not imported proprietary animations.
- Rebuild the visible block as a clear stylized comic brace, with a distinct entry, held pose, and release. A restrained visual ring indicates the entry only. Existing guard rules, stamina, damage resolution and controls are unchanged.
- Preserve Ben's separate scenery input, jump and camera improvements. No changes to damage, targeting or structural simulation.
- Tests: `tests/ben-locomotion193.test.mjs` for continuous pose sampling and the brace layer; `qa/ben-locomotion193-smoke.cjs` for actual input and rendered gameplay walk/run samples and block transition; prior portrait feedback smoke for jump and scenery regression.
