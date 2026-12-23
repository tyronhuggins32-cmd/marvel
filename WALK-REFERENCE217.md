# Build 2.17 — Natural Strides
The newly supplied Walking 2.fbx (60 fps, 62 frames) and Left Strafe Walking
2.fbx (30 fps, 32 frames) imported successfully in Blender 4.3.2. Both are complete
cycles. Right Strafe Walking 2.fbx still ends before its FBX Objects node finishes,
so the visual right-side treatment mirrors the valid left-side reference; no
raw FBX, source character geometry, or textures are published.

Normalized per-leg shoulder, elbow, foot-swing, ankle and lateral travel
descriptors drive the walking presentation of Johnny and Sharon. Separate
scaling and blending preserve each character's different performance style.
The existing five walk intentions, velocity-driven foot planting, 2.16
shoulder gap, and 2.15 sprint reference are retained. Lateral weight follows
actual physical sideways travel during turns, without changing facing,
movement rules, speed, aiming, or controller mappings. Full running tapers
out the reference walk and keeps the established sprint performance.
