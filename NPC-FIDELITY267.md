# NPC model quality audit — Build 2.67

The visual target is the anatomy, garments, natural facial detail, and
performance of modern third-person action games (GTA V is the reference
quality benchmark). This build does not use assets from that game. It is
not a claim of matching its authored models or photorealism.

## Changes
- Fitted shoulder width/height correction to the whole ordinary civilian
  cast and its shared garment/skin/relief geometry, with matching bone
  positions. Heavy characters retain their distinctive silhouette.
- Real bounded outward fabric folds on separately skinned tops and
  trousers; shorter overextended shoe toes. Original mesh indices, skin
  weights and motion/collision controllers remain unchanged.
- Better neck overlap at the head and shirt boundary and a more irregular
  scalp edge. Preserved identity-specific hair, facial topology, costumes
  and eyes. 
- Shared rest-space material detail for garments, leather, skin and hair,
  with antialiasing for distant pixels. No new per-actor texture allocations
  or particle effects. Original character palettes remain intact.
- Material treatment also applied to Julie, the named Inhumans, ceremonial
  cast, lunar characters, transformed creatures, Skrull cast and animals.
- Replaced the remaining two older primitive story encounter models (café
  cook and watching child) with the existing connected human anatomy rigs
  and individually fitted period garments. Story logic and outer dimensions
  remain unchanged; the cook has a pleated hat and the child a smaller
  body and proportionally larger head.

## Coverage
The isolated WebGL scene renders all 53 roster entries/variants, including
15 County models, 11 Attilan civilian variants, Julie, seven named royal
characters, four lunar characters, seven comic enemies, six creature
sightings and two pets. The cook and child receive a separate rendered
test. These are actual meshes and poses, not concept art. The same cached
asset modules are used in free roam and the story.

## Acceptance
Rig and weight checks passed; illustrated cloth and skin details remain
bound to anatomy. 53 atlas entries were rendered from front, three-quarter
and rear, plus portraits of named humanoid figures and County civilians.
Physical-device GPU performance is not certified.

GTA V's commercial-quality sculpting, face/eye/hair work, fully authored
cloth meshes and high-resolution PBR asset pipeline remain a higher bar.
The current procedurally adapted assets are an incremental improvement,
not AAA parity. Named superhero costumes/alien body shapes appropriately
retain the comic designs rather than realistic ordinary human anatomy.
