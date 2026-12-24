# Julie Angel — model quality checkpoint

References studied: the provided Fantastic Four Annual 17 (1984), pages 19 and 20. The dark, curled bob, white sports top, bright red shorts, blue ankle warmers and two-tone tennis shoes are preserved. The new model is an original reinterpretation rather than a ripped GTA V model or exact reproduction of the comic drawings.

The connected body/face are re-fitted from the game's existing MakeHuman CC0-derived topology and skin materials (see SHARON-ART229.md and SHARON-MAKEHUMAN-CC0.md). The two wrists extend the existing 12-bone hierarchy to 14 bones. Existing walk, talking, idle and carry gestures and story-state callbacks remain authoritative. The four independently skinned garment shells (cotton top, athletic shorts, ankle warmers, tennis shoes) are compacted to their referenced vertices.

Verification:
- `THREE_MODULE_PATH=... node tests/julie249.test.mjs`: 34,320 finite sampled deformed vertices in 240 pose frames; weights normalized and all bone indices valid.
- `qa/julie-model249-preview.cjs`: real WebGL close-up, front, rear, profile, three-quarter, walk, talk and carry; no page or shader errors.
- Physical iPhone/PS5 performance and every dialogue pose remain unverified.
