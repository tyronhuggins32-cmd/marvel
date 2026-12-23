# Annual 17 campaign overhaul
The existing Marvel game remains the foundation. The player's campaign begins with Sharon, then the Fantastic Four enter only when the narrative reaches them. Retain the established hero controls, characters, maps and Annual 18/19 content. This is a staged implementation, not a claim that all ten chapters are playable.

| Chapter One part | Reference pages | Playable milestone |
|---|---|---|
| 1 Stranded | 02–06 | Existing 21-panel director; roadside inspection, open-top roadster, field exploration, chain-link climb, strange liquid, farmer encounter. |
| 2 King's Crossing | 07–11 | Sharon remains playable. Police interview, hotel registration, café conversation, garage, return to hotel; child's canine transformation and tracking. Implemented first-pass environment/dialogue. |
| 3 Something Is Wrong | 12–18 | Next: hotel room and nightmare, story-triggered environmental changes, escape and fictional contact sequence. |
| 4 Flame On | 19–20 | Johnny’s playable Manhattan flight, Julie Angel and Baxter Building transition; reuse flight control system. |
| 5 The Investigation | 21–22 | Baxter interior and cooperative clue board. |
| 6 Undercover | 23–28 | Parallel team roles, hotel and processing plant, protect and rescue Sharon. |
| 7 The Skrull Legacy | 29–31 | Interactive, visually distinct retro flashback. |
| 8 Clobberin’ Time | 32–34 | Hero switching, civilian protection, fictional transformed creature containment, environmental physics. |
| 9 The Cure | 35–37 | Abstract sci-fi puzzle and cooperative restoration sequence. |
| 10 Legacy | 38 | Epilogue, departure, unresolved implication; free exploration and next annual unlock. |

Build 1.55 work-in-progress: Chapter One Parts 1–2 continuity, 5 interactive town encounters, new explorable town interiors, ordinary human gait and acceleration corrections, improved roadster and fence, animation boot safety. Parts 3–10 were planned; the legacy superhero sequence stays accessible as a separate preview until the campaign reaches it.

QA: test from the normal launcher; validate body transform and render boot, vehicle inspection, climb, fluid reveal, farmer→town transition, all town dialogue choices, door/collision, canine transformation, pause/resume, mobile frame time and physical controller compatibility. Do not treat source assertions or QA encounter shortcuts as end-to-end exploration testing.

### Character-reference anchors (all three source CBZ files inspected)
- **Sharon Selleck:** Annual 17 pp. 2–4, 7–9, 11. Oversized smoke-tinted round spectacles, messy short feathered crown and longer layered nape, navy jacket initially carried then worn, striped red-and-white top, denim shorts, red flats, ochre satchel. Keep the ordinary human silhouette distinct from Sue.
- **Sue Storm:** Annual 17 pp. 21, 24, 38; Annual 18 pp. 17, 29; Annual 19 pp. 22, 39. Annual 17/18's full short golden curls frame her face. In Annual 19 her longer swept-back curls are a distinct later hairstyle, not the Part 1 look. The era's uniform has dark/blue fabric, broad white collar, white belt/gloves/boots and circular chest badge. Preserve the distinct slim adult proportions.
- **Reed Richards:** Annual 17 pp. 21, 24, 38; Annual 18 pp. 17, 29; Annual 19 pp. 22, 39. Mature angular face, defined cheekbones, narrow jaw, short swept brown wave and white temple hair. The reference suit shares the period white collar, white belt, forearm gloves and boots. Do not make Reed a Johnny recolor.

## Build 1.56 checkpoint
Annual 17 is one chapter with ten parts; Parts 1–3 now form Sharon’s opening arc. Part 3 (pages 12–18) introduces the hotel nightmare, closed garage, interrupted call, unnerving street and public telephone; subsequent parts remain planned. Vehicle geometries and hero rigs are reference-led. Ground movement uses acceleration, braking, velocity integration and collision sweeps rather than assigning route positions; scene transitions remain scripted.

## Build 1.57
- Johnny was rebuilt by volume-remeshing original anatomical sculpt surfaces in Blender, followed by bone-heat weight solve: a single closed 22,000-triangle connected body, real nine-bone rig, separately sculpted head and single fused hairstyle; suit boundary shader follows the skin. Flame-on retains the same sculpted features. No source comic page is distributed.
- Chapter One Parts 1–3 remain Sharon’s playable opening. Part Two and Three use the same town; the hero campaign imports the exact same central landmark mesh builder and collision layout. Part Three adds the connected hotel guest room, night/dream mood changes, quiet suspense and the public phone sequence. The same-origin completion signal starts a playable Johnny flight into the existing hero campaign, with landing and investigation objectives.
- The campaign remains in Chapter One, Parts 1–4. The existing hero mechanics and later annual content are retained, not presented as complete panel-by-panel adaptations. Real Manhattan, Julie and Baxter-specific Part 4 scenes remain future work.

### Reference-led opening gameplay
Chapter One, Part 1 now requires eight player-driven interactions: inspect the
engine, read the road map, flag the passing farm truck, collect the satchel,
climb the farm fence, examine a crop, inspect the milk-like irrigation and
speak to the farmer. The journal records confirmed observations and later town
dialogue responses. Direction and distance cues locate story landmarks only;
they never steer the player. The original Part 2/3 town and hero handoff remain.
Q / Square / SHOVE is a short non-combat character animation that blends back
into locomotion. J / Share / FIELD NOTES opens the observations.

### Shared King’s Crossing and survival checkpoint
The countryside is an extension of the shared free-roam town, connected at the
southern approach. Both hero and Sharon scenes use the same common world
factory, landmark positions and physical building collisions. Part 1 normally
ends without relocating Sharon; she can walk directly into town in Part 2.
A visible fiction-only field distortion, the passing truck and later pursuit
pressure affect Sharon’s abstract health meter. If it reaches zero, a brief
blackout transitions to her actual Lord’s Hotel room, restoring health with a
short recovery grace. Early failures preserve all discovered notes and continue
at the start of Part 2 rather than marking unplayed panels as completed; later
failures retain the current story encounter. No new town loads during these
transitions.

### Map placement and optional hero activities
The shared King’s Crossing geometry is the source of truth in both story and
hero play. Public roads and actual house/landmark footprints are independently
audited, including the dairy service yard, mission approach, and recreation
pad. The gate mission marker now points to the accessible side until opening;
strength interactions consume their input so a nearby parked car is not
accidentally picked up.

Ben's fictional breakaway residence is one owned virtual prop: sprint or
existing super-strength interactions remove all of its tracked visuals,
fixtures and collision records together, with a brief comic dust effect.
No permanent wall fragments or invisible blockers remain.

The hero pause menu offers two repeatable optional activities in the Annual
17 town: Johnny’s eight-gate skyline flight circuit and Ben’s three equipment
deliveries on the training pad. The controls use the existing flight/lift
systems, completion is independent of mandatory story objectives, and local
best times are saved. Activities during a mandatory cargo/rescue mission are
disabled to avoid conflicting controls.

The campaign playthrough found a treatment-station progression bottleneck:
the original objective waited for every nearby transformed resident to be
defeated. After Reed's existing synthesis puzzle, standing near the console
now activates a visible fictional inhibitor field and stabilizes the
sequence; LIFT can assist at the console. The dispersal trial then restores
the transformed residents as civilians and opens the existing cargo objective.
A failed treatment encounter can retry from the courtyard without restarting
Sharon's story. This preserves the cooperative cure emphasis of Annual 17.

## Build 1.80 — Annual 17 page coverage and horror pass

All 38 reference pages (including the cover) were individually reviewed; the
adaptation uses the page guide in the pause menu and original environment art
rather than distributing source scans. Page sequences are playable:
- pp. 2–18: opening route, town interactions, six-second nightmare with original
  supernatural silhouettes, an interrupted call, much darker streets, visible
  roadside apparitions, fictional pressure, the culvert and final phone scene.
  A direct Part 3 entry is provided so the horror can be replayed.
- pp. 19–22: Manhattan flight, Julie, Baxter emergency signal, interactive
  recording and map-tracing terminals, then the same King's Crossing.
- pp. 23–28: the hotel register, Sue's search cue, a period rental van, dairy
  processing equipment, and playable Johnny rescue/escort of the same skinned
  Sharon asset. Hero changes are directed story transitions; subsequent motion
  remains physics based.
- pp. 29–31: three illustrated interactive retro archive records, then the
  fictional anomalous vegetation sample.
- pp. 32–37: the heroes' protective courtyard objectives, existing transformed
  resident encounters, fictional inhibitor and cargo objectives, and three
  aerial restoration checkpoints.
- p. 38: recovery meeting, departure and the ominous delivery; completion stops
  Annual 17 and unlocks Annual 18 in the chapter selector rather than beginning
  the next issue automatically.

QA evidence: actual WebGL nightmare and Part 3's nine interactions to the
telephone handoff; actual undercover register/search/van actions; actual vat,
rescue and escort interactions; all three archive question/answer/continue
actions; specimen/field steps; aerial restoration checkpoints and recovery/
delivery interactions; actual Baxter recording/map/departure inputs and same
town restoration (352 physical collider records). Tests positioned the player
between objectives where noted, and separately exercised normal controls.
This is segmented verification, not an uninterrupted end-to-end run or a
physical iPhone/DualSense test. Historical evidence and the cure are fictional
and abstract. No scans or panel dialogue are bundled.
