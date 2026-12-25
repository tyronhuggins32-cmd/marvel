# Second female generic civilian and shoe-rim refinement

Extends the previously verified gold-body pilot to the existing red/blouse
archetype only. The 9,201-vertex connected feminine anatomy is retargeted from
the same project's documented CC0 MakeHuman-derived source. Red keeps its own
original shorter root scale, red shirt/blue trousers/skin/hair palette and distinct
face. A gentle separate torso/hip rest morph, shorter fitted sleeve, and different
blouse proportions preserve her silhouette rather than making both actors identical.
Three independent skinned garment shells reuse the existing twelve motion drivers;
all NPC movement, navigation, collision and mission logic is unchanged.

Both female archetypes replace the prior alpha-cut shoe upper edge with a real
planar clipped and tapered shoe rim, with additional tucked cuff overlap. New edge vertices inherit interpolated original
bone weights; the trouser cuff overlaps the upper edge, eliminating exposed sharp
fragments while preserving the old sole, shoe material and ankle driver.

Tests: `tests/civilian-body252.test.mjs` verifies exact palettes, shoe-rim plane,
21k sampled animated garment offsets per role, finite deformation and ground
contact. Existing generic and rescue regression tests pass. The actual QA script
`qa/civilian-body252-game.cjs` compares existing Story Attilan checkpoint art,
red front/side/rear/walk and isolated close shoe views for both female roles. It
uses QA-only camera isolation with other actors immediately restored. No actual
hardware verification or GTA V asset parity is implied.
