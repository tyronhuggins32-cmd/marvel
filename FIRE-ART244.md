# Build 2.44 — Inked environmental fire presentation

An art-only replacement for the existing activated fire renderer. The prior object state, contact helper, ignition, gameplay timing and any other simulation rules are untouched.

- Folded world-space ribbon meshes are animated along a deliberately exaggerated comic silhouette. The warm outer ink, orange folds, golden interior and narrow highlights create distinguishable visual layers from multiple camera angles.
- Surface-attached world-space fold bases follow visible mesh sockets. Thin flat visible objects favor side-facing folds, while trees, roofs, small props and fictional relays retain distinct art-composition profiles.
- Smoke is modeled by soft shaded, lobed, cel-painted mesh puffs, with smaller density near the effect and gentle fade higher in the decorative plume. The existing decorative spark, light and contact artwork remain pooled.
- Desktop and mobile retain the existing bounded effect and particle budgets. The renderer removes visual effects for inactive or hidden objects and reuses previously allocated art groups. No physics bodies or gameplay effects are created.
