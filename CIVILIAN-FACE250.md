# Generic civilian portrait quality iteration

The previous connected civilian body, clothing relief, names/palettes and
12-bone animation hook are unchanged. The five existing generic archetypes
now use the project's already documented MakeHuman CC0 human anatomical face
assets (see `JOHNNY-ANATOMY229.md` and `SHARON-ART229.md`), with their own
rest-space morphs for nose bridge and tip, cheek volume, jaw, chin, lip and brow.
The male base has 17,940 vertices; the female base has 4,227. The face textures
and bump maps use the existing authorized atlas files and are tinted toward the
original actor-specific skin palette; lower neck pigmentation converges to the
body material. The neck geometry overlaps the existing torso without modifying
its topology. Source UV seams receive matched normals.

The eyes use ocular globes fitted to the anatomical socket locations, separate
iris/sclera rendering, gentle gaze motion and coordinated eyelid deformation.
Subtle smile and brow morphs add life without changing any animation state,
controller mapping or NPC decision. The existing individual hair silhouettes
are refitted to the revised head geometry, with fitted shell clearance and a textured receding scalp stubble band
bonded directly to the gray-haired resident’s skin rather than overlapping ears. No game-ripped assets, external media, or NPC
behavior changes are involved.

Validation: `tests/civilian-face250.test.mjs` verifies five distinct landmark
signatures, textured source topology, finite facial morphs and orbital ray
probes. Existing generic and rescued civilian tests verify all prior palette,
skinning and motion contracts. `qa/civilian-face250-game.cjs` compares actual
same-camera 2.49 and new portraits using the existing Attilan checkpoint,
records all five models plus side/rear angles and checks render errors. It is
not a claim of exact GTA V asset parity or physical phone/controller testing.
