# Generic later-arc civilian art pass

Scope: the existing `buildCivilian` instances used for restored King County
residents, Annual 18 wedding guests, and Attilan district residents. Other named
characters, shared county residents, rescued props, AI, story progression, physics,
collision and movement remain unchanged.

The former separate primitive limbs, sphere eyes and mitten hands are replaced
with the game's existing closed sculpted civilian anatomy (4,602 body vertices,
2,952 head vertices), skinned through the same twelve-bone pose contract used by
the proven county cast. The existing five shirt, pants, skin and hair palettes and
root scales are retained exactly. Four existing anatomical variants are reused,
with a distinct adjusted face and short blonde bob for the fifth archetype.
Surface-fitted brows/eyes, ears, noses, lips, hair strands and restrained blinking
replace generic geometric facial shapes.

Each archetype receives its own fitted clothing relief (collar, lapel, seams,
placket, cuffs, belt, pockets) with actual barycentrically transferred skinning.
Attilan versions use narrow ceremonial contrast and geometric fasteners instead
of county workwear; the original outfit base colors are preserved. Shared
geometry/material templates keep instances efficient. Ankles follow the original
`poseCivilian` motion; no new movement or decision logic.

Validation: `tests/civilian-cast249.test.mjs` tests all five designs in both
regions, closed connected body topology, normalized finite posed anatomy, exact
palette and root scale, skinning, idle/walk/stop and eyelid motion over 1,500
frames. `qa/civilian-cast249-game.cjs` checks existing actual Attilan story resume,
guest and district actors, moving positions and screenshot renders in the default
Illustrated/Balanced style. This is a reference-led web-game art improvement,
not a claim to commercial GTA V asset quality or physical-device validation.

## Three wedding rescue guests

The three existing rescue markers now mount the same connected civilian rig in
purple, teal and gold (the exact old palette, including blue trousers and skin).
The visual-only mount follows the unchanged parent lying-to-standing transforms,
uses a face-up orientation, gently bends limbs during the existing rise, and
turns to face the existing exit direction after standing. A bounded local
vertical correction keeps the drawn feet/body above the floor during recovery.
No change is made to rescue eligibility, timing, input, movement, task progress,
completion, slab transforms or marker positioning.

`tests/rescued-civilian249.test.mjs` verifies all 3 distinct palettes through 81
samples of the old transform trajectory, every skin vertex finite, sampled ground
clearance and untouched owner transforms. `qa/rescued-civilian249-preview.cjs`
uses a QA-only art preview in the existing story checkpoint, restores transforms,
and does not advance or credit the rescue.
