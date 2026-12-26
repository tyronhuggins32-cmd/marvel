# King County — connected street atlas

The original 44m chunk grid omitted the central nine cells. Eight roads in
the expanded districts stopped in the grass at that seam, while the central
north/south cross-town roads and two side streets also had unfinished ends.
At the outer map edge all 28 exits hit the playable fence rather than a
continuous route.

The revised atlas keeps the authored town, all 61 residences, all 821
streamed trees, civilian navigation restrictions, story/civic locations
and game collision rules. Six additional connector roads join the old
east/west core to the expanded grid and link the northern and southern
feeders. The new narrow scenic perimeter loop turns
every world-edge stub into a connected junction; background hills were
moved outside it to avoid concealing the pavement. Main Street and its
approach retain their original widths and deck elevation. Road seams,
sidewalk cuts, drains and stripes use the shared world-mapped surface
materials. The outside edge of the perimeter uses no floating sidewalk.

Broad asphalt, sidewalks, curbs and lane markings are persistent across
chunk unloads, so roads no longer vanish into empty grass while a hero
is airborne. Only five shared material batches (1,778 instances) draw
the complete expanded road network; decorative joint lines/drains, houses,
trees and interiors still stream normally. Two old allotment pads and
crossing-adjacent lamp/bin feet now sit off the asphalt.

The atlas is the single source for core road meshes, streamed road
records, ground exclusion, sidewalk plan and the pre-existing traffic
network. Automatic civilian routes retain the existing plant exclusion
and traffic radius; the added perimeter is a player-explorable scenic
route, not an expansion of the automatic traffic radius.

Verification:
- 131 actual deck segments, 207 connected centre-line nodes, 283 links,
  zero unfinished centre-line endpoints inside the complete county atlas.
- 12,207 half-metre route samples remain on pavement with a 0.51m virtual
  character capsule clear of all authored collision records.
- All 34 new connector/perimeter pieces avoid houses, civic parcels and
  tree/building collision records. All 32 allotment/lamp/bin footprints
  remain outside asphalt.
- Existing street material, civilian traffic routing, house ownership,
  driver exclusion around the plant, hotel recovery, and all story and
  hero objective location checks pass.
- The geometry test uses the actual shared-world and streamed county
  records; the independent WebGL preview captures real scene modules at the former east/north/south seams and
  outer loop turn.
