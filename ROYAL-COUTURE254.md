# Build 2.54: Royal Atelier

This render-only pass completes the first anatomical wardrobe pass for the
seven named Annual #18 Inhumans. Existing Crystal, Medusa and Black Bolt are
untouched. Karnak, Gorgon, Triton and the wedding officiant use retargeted,
separately skinned anatomical garments from the existing licensed CC0
MakeHuman-based County templates (see COUNTY-BODY251.md). Their existing
faces, actor positions, movement authority, dialogue, scene progression and
collision checks are retained.

- Karnak: tailored green tunic over white sleeves, green trousers, distinct
  helm and black mask; the existing tunic panels, belt and cuff details.
- Gorgon: broad build with red vest, olive mantle, bare anatomical hands and
  arms, silver cuffs/belt and a sculpted cloven-toe silhouette.
- Triton: olive-green anatomical form with scale relief, purple harness,
  waistband and boots; original fins and head retained.
- Officiant: draped ivory ceremonial robe with an anatomical underlayer,
  articulated uncovered hands, and preserved original head and robe trim.

The geometry is retargeted in bind space to each character's unchanged
14-joint hierarchy. Each mesh has normalized skin weights, with hand
weights transferred to the independently articulated wrist. Garment colors
and cloth/scale detail are bounded material effects, not large external
textures; geometry is cached per character and Three namespace.

Reference: user-supplied Fantastic Four Annual #18 (1984), especially
pages 16–21 and 40. No comic scans are distributed with the game.

Verification:
- `tests/royal-couture254.test.mjs`: four complete individual skeletons,
  normalized weights and finite skin deformation through sampled walk
  poses; five existing civilian/gait/head LOD regression suites.
- `qa/royal-couture254-smoke.cjs`: actual WebGL isolated cast and ceremony
  views, legacy anchor/collision/conversation and portrait assertions.
- `qa/royal-couture254-game.cjs`: production Attilan views, independent
  cast motion and investigation state. Physical mobile/controller and
  AAA visual parity are not asserted.
