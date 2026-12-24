# Build 2.39 — Comic Fire VFX

The old crossed, opaque flame ribbons have been replaced with a bounded layered GPU particle renderer. Six original art profiles distinguish compact props, vehicles, vertical vegetation, broad wood/structure props, large roof surfaces and fictional energy relays. The profile library controls only presentation: sprite silhouette, graphic palette, animated coverage, smoke density and glow.

- Animated shader flame cards use turbulent internal color folds, uneven curling tongues, layered warm cores and interleaved fading wisps; lower cards stay visually attached.
- Reused mesh-surface art sockets keep effects aligned with the already-lit model, including when it moves. Smoke billows expand and fade, embers are small moving luminous motes, and separate soft glow cards and contact decals give the scene local color.
- Desktop and mobile share the same art styles but use bounded particle counts (76 and 46 per active effect respectively), with GPU instancing, reusable effect groups, one local highlight light and immediate cleanup on hide or removal.
- Existing supported game object IDs, activation conditions, contact helper, game timing, damage, controls and flame appearance on Johnny himself are unchanged. This is visual art, not a real-world combustion model.

Validation: the original public gameplay constants and contact function are byte-identical. Node tests verify visual profiles, bounded instancing, animation, transformed attachment, cleanup and pool reuse. Six original effect profiles rendered in a WebGL art fixture using the game renderer module and vehicle asset; actual game fixture checks use qa/environment-fire239-game.cjs. The physical iPhone/PS5 controller remains unverified.
