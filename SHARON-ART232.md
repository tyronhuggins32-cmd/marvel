# Sharon 2.32 — visible skin and articulated hierarchy

Original MakeHuman CC0 body and head topology/weights used by the existing Sharon model; only exposed skin in the clothed Annual 17 wardrobe is retained in the new texture. No full original skin atlas, uncensored source body image, CBZ or proprietary GTA asset is delivered.

- Official body mesh and female target: https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj and https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/targets/macrodetails/caucasian-female-young.target
- Official CC0 weight atlas: https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/rigs/default_weights.mhw
- Official CC0 system asset texture (young_lightskinned_female_diffuse.png): https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip
- Asset license: https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.ASSETS.md — also included with the earlier Sharon art in SHARON-MAKEHUMAN-CC0.md.

The reproducible qa/generate-sharon-surface232.py reads user-supplied official CC0 source inputs (base.obj, female target, skin diffuse, default_weights.mhw) and the already-fitted game mesh. It reproduces only the UV seam/skin weight data and safe masked skin albedo/bump used by the clothed game character. Source texture outside this strictly selected visible skin mask is replaced with an authored neutral solid; no raw source is copied to the game. Texture edges fade inward exclusively within the selected visible skin atlas regions.

The actual mesh has 10,148 active vertices (9,201 unique source positions), 18,352 triangles, 55 actual hierarchical visual bones including 30 individually weighted finger joints, two weighted toe bones, neck/head, pelvis/spine/abdomen/clavicles, ankles and wrists. All 14 old pose driver endpoints, original physics, controls, four wardrobe states and story saves are preserved. The head and hair are attached to the real head bone; contour-derived skinned rolled fabric edge strips are separate meshes. All UV seam duplicate vertices retain identical skin weights and smooth original normals.
