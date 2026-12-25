# Gold-blouse civilian pilot: anatomical body and separate clothing

Scope: only the existing generic gold/blonde archetype (including the existing
wedding and district residents and their existing matching rescue variant).
All other generic bodies, current textured faces, county actors, movement,
navigation, collisions, story and gameplay remain unchanged.

Reuses Julie's validated retarget of the project's licensed MakeHuman-derived
female anatomical source. The 9,201-vertex body models shoulders, forearms and
hands continuously, with articulated five-finger anatomy rather than mitten-like
shapes. The previous driving skeleton still has twelve bones; the source hand
weights inherit their corresponding existing elbow bones and ankle/hip lengths
remain the proven locomotion contract. The source skin has only its intentional
hidden neck boundary, covered by the existing face/neck overlap.

Three independent fitted skinned clothing meshes (gold blouse, blue full trousers,
and dark shoes) follow the same skinning transforms. Cloth ease, separate sleeve
and waist overlap, bound trim, fabric creases and separate shoe soles provide
material separation rather than simply coloring bare body vertices. The previous
raised collar and period ceremonial ornament are reprojected onto the outer
fitted garment surface. Every original actor palette and root scale is preserved.

Validation: `tests/civilian-body251.test.mjs` checks 120 idle/walk/stop poses,
21,520 weighted garment offsets (minimum .00763, maximum .02331 model units) and
finite shoe skin with sampled minimum sole height .00373. Generic and rescued
civilian regression tests pass. `qa/civilian-body251-game.cjs` previews actual
existing Attilan guests and autonomous walking civilians in Illustrated/Balanced;
the QA-only camera temporarily hides neighboring actors solely for inspection and
restores them immediately. This is one visual pilot, not GTA V asset parity or
physical hardware verification.
