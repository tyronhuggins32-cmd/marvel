# County body pilot (roles 0 and 2)

A reference-led, local mesh/art iteration on Annual 17 pages 7–11: Emmett has a broader foreman's silhouette, olive shirt and lavender work overalls; Chief Rollins has a blue official's shirt and dark trousers. Faces and the existing 12-bone pose contract remain unchanged. Independent shirt, trousers, footwear and visible skin are skinned to those bones, including anatomical hand topology in a relaxed pose. Seams, clothing ease and cuff/waist transitions are part of the garment geometry. Existing badges, lapels and bib/strap details are retained. This is a two-role pilot, not a claim of GTA V asset parity or independently driven finger joints. Remaining four role body meshes unchanged. No gameplay physics, controller, AI, or collision changes.

## Derived source and reproducibility

MakeHuman CC0 core mesh and proxy (helper-tights), male morphology targets and default weight data from the official MakeHuman repository: https://github.com/makehumancommunity/makehuman . See https://www.makehumancommunity.org/content/license.html and existing `JOHNNY-ANATOMY229.md` / `JOHNNY-BODY230.md` source documentation. The generator accepts a directory containing `base.obj`, `caucasian-male-young.target`, `universal-male-young-maxmuscle-averageweight.target`, and `default_weights.mhw`. Run `python qa/generate-county-body251.py /path/to/official-mh-data` with NumPy and SciPy. The emitted data contains only garment shells, exposed arm/hand skin and cropped existing neck attachment; no unclothed source torso or pelvic geometry is included.

## Render checks

`qa/county-body251-render.cjs` renders both roles from front/profile/rear and closer head angles, including walking poses and finite-skeleton checks. Use the standard Chromium/vendor environment variables and optional `MOBILE=1` for 390×844. Physical mobile device testing has not been performed.
