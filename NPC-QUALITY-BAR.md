# NPC model quality bar

The visual reference is a contemporary third-person action game's human-character fidelity, while costumes and character identities come from Fantastic Four Annuals 17–18. The objective is not to copy another game's assets or claim AAA parity.

## Model acceptance checks
- Each identity must have a distinctive silhouette, face proportions, hair and wardrobe recognizable from the comic or narrative role.
- Prefer a continuous anatomical source mesh with clean mouth, nose, ear and eyelid topology. Avoid detached primitive joints, floating eyes and uniformly smooth plastic-looking surfaces.
- Clothing must read as garments: collars, seams, drape, cuffs, waist and hems. Preserve the reference palette in the readable camera view.
- Inspect neutral and walking poses from front, rear, profile and three-quarter. Check the head/neck seam, wrists, hands, shoulders, hips, knees and feet.
- Test skin deformation, finite transforms, input-independent NPC movement and scene interactions.
- Use near/far visual detail where appropriate. Do not change collision, navigation, story behavior or gameplay to improve art.
- Verify desktop and phone-sized browser rendering. Device emulation does not certify physical iPhone frame rates or DualSense operation.

## Checkpoint 2.49
- County roles: material, eye/eyelid and bounded surface refinement of six connected models. Still stylized; full anatomy pass is needed.
- Julie Angel: existing licensed human anatomy refitted to her reference outfit and distinctive coiffure; actual apartment and rooftop sequence tested.
- Generic later civilians: five connected skinned designs with fitted clothing; six guests and ten district actors tested in Attilan. Three rescued guest visuals tested lying, rising, and standing.
- Named Inhumans: Crystal, Karnak, Gorgon, Triton, Medusa, Black Bolt, and officiant received individualized sculpted surfaces and costumes. Still a stylized checkpoint.
- Further work: higher-fidelity human face morphology, proper eyelid integration, richer reference-led skin/hair/garments, and budgeted detail across all visible cast.

Do not mark this goal complete just because files were changed or a static render loaded. Compare actual rendered silhouettes and retain only demonstrable improvements.

## Checkpoint 2.50 (verified art iteration)
- All six County role faces have distinct deformations of anatomical CC0 head topology, real orbital geometry, revised hair fit and skin atlas blending. Multi-angle desktop and portrait-sized rendering passed. Existing body and garment topology remains the next visual-quality target.
- Generic later civilians receive an independent anatomical face pass, keeping their distinct palettes and fitted garments.
- Crystal and Gorgon receive the anatomical face pass first; additional royal face and full-body refinements are still required.
- Ordinary connected NPC gait uses the physics-authoritative velocity and distance, bounded stance anchors, tuned rate-independent start/stop blending, and secondary head/upper-body motion. Hero and hostile locomotion and gameplay are unchanged.
