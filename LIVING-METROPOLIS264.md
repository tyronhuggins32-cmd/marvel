# Build 2.64 • Living Metropolis

The new Manhattan exterior is an original 1980s-inspired city district built
around actual superhero traversal. It is not a retexture of the old box grid.
The game retains the story positions of Julie Angel's roof, the Baxter roof,
all 11 sky tour landmarks, the existing apartment/Baxter interiors, and campaign
continuity.

## Environment
- 52 playable primary building lots across the old core and 22 additional
  surrounding lots. Eight architecture families: stepped Art Deco, curtain-wall
  towers, terraced hotels, brownstone rows, factories, theater, civic and loft.
- 180 authored base/upper floor plates: upper floors have matching physical
  collision volumes, not arbitrary invisible rectangular obstructions.
- Deep window recesses, distinct glazing, piers, cornices, balconies, storefronts,
  theater signage, stone portals, roof terraces, a lattice crane and water tanks.
  Distant playable buildings retain properly scaled facade tiles and roof decks.
- 19 interconnected avenue/cross-street centre lines, paved blocks and 12
  landscaped pocket plazas. A riverfront promenade, 3 accessible piers and
  suspension bridge extend the map to +/-104.3 game units. Far towers beyond
  the boundary are visual background, not playable collision.
- Seven mobile / ten desktop ambient animated pedestrians reuse the existing
  sculpt library. They use acceleration and collision-clear motion, slow down
  and look upward when Johnny flies nearby. This is ambient presentation,
  not an all-new NPC cast or combat AI.
- The optional River Run has 10 clear airborne gates (start plus 9 checkpoints).
  It starts through the first gate, gives elapsed time and a best score for the
  current session, and never blocks story advancement.

## County connectivity
See COUNTY-ROADS264.md: 131 paved segments, all 207 centre nodes connected,
283 links, no unfinished road endpoints. The persistent road atlas keeps distant
roads visible while scenery streams.

## Freeflow traversal
See FREEFLOW264.md: the 2.63 80-clip library stays intact. Fixed-tick momentum,
independent facing, lateral drift, L3 short afterburner, reverse glide, low
skimming, facade ascent/rebound, rolling/running touchdown and reactive existing
flame ribbons. Existing story, other heroes and combat controls preserved.
No new audio, full new grounded parkour library, visual motion-blur setting or
physical iPhone/PS5 FPS certification is claimed.

## Performance
Detailed building relief is activated by nearby lot distance with hysteresis.
The 180 structural shell meshes are grouped into a few shared material batches with baked facade UVs; their unchanged collision proxies stay separate. Far silhouettes and all collision records remain; the unit fixture at the
central avenue activates 7/50 detailed non-landmark lots on mobile versus 50
when uncropped. Road atlas is kept separate from streamed detail. Existing
adaptive renderer, fixed-tick collision, Nova trail optimization retained.
Visual fidelity is reference-inspired, not a claim of GTA V or Spider-Man
asset parity.
