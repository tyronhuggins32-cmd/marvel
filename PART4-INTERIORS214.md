# Part 4 • Julie Angel and the Baxter Building

Reference: Fantastic Four Annual 17 pp. 19–22. The room architecture, character
sculpt, clothing, panorama illustrations, map art, and props are original and
inspired by the pictured palette and silhouettes; no scanned pages are shipped.

- Julie: continuous 7,752-vertex body and 4,752-vertex face, 12-bone
  articulation, fitted short-sleeved white shirt, red sports shorts, scrunched
  blue socks and dark/white period trainers, shorter sculpted black curls,
  surface-fitted illustrated eyes and blink, talking and blended carry poses.
- Apartment: olive armchair, maroon carpet, radiator, wood-framed curtained
  window, telephone and living-room props from p.19. Optional observations
  supplement the required telephone sequence.
- Baxter exterior: re-segmented tinted pane windows with facade columns, structural
  fins and landing inlay around the existing open rooftop apron.
- Four large distinct Baxter floor stages: reception/gallery, family residence,
  engineering workshop, and communications/operations. Every floor contains
  furnishings, optional discoveries, room/entrance paths and an elevator marker.
  Command floor recreates the illustrated recording consoles and giant yellow
  New York location trace display as an original model/material.
- Ceiling is a one-sided mesh: enclosed from below, cutaway when viewed above.
  Floor transitions use distinct stages at y=0 because the existing movement
  engine models colliders as ground-based volumes. This preserves ordinary
  physics movement, collision and accessibility on each floor; it does not
  pretend to be a fully seamless continuous-height skyscraper.

### Integration

`sceneManhattan.baxterInterior.showFloor(id)` returns the floor record and hides
the other stages. The root scene is independently owned; hide the outdoor city
when using the interior and call `hide()` upon exit. Each record contains
`spawn`, `elevator`, `julieSpot`, `discoveries[]`, `colliders[]`, `bounds`,
description and group. Command has `crewSpots`, `recording`, `map`,
`departure`. The caller clears outdoor collider records and registers only
the active floor. `poseJulie({dt,carry,talking,walk,playerPosition})` changes
the child pose without changing the actor root position or parent.

### Verification

```
THREE_MODULE_PATH=/path/to/three.module.js node tests/part4-manhattan.test.mjs
THREE_MODULE_PATH=/path/to/three.module.js node tests/part4-interior214.test.mjs
```

The first test covers prior Manhattan anchors, open landing pads and aerial
routes. The second tests a 0.20-unit grid flood fill with 0.31-unit clearance
of all floors and all discovery, crew, elevator and arrival points. It checks
the continuous Julie model and child-only carry pose. On desktop Chromium
WebGL, `qa/part4-art214-preview.cjs` rendered and inspected the authored
3D assets (using the same Three r160 and mobile geometry detail); no shader
failures. Integrated progression and physical device performance are
separate checks.
