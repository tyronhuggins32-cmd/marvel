# Build 2.12 · Stone in Motion

Ben-first visual performance update. Arkham-style fluid presentation was a reference, not a replication of its gameplay or proprietary animations.

- Replaces the Ben-only arm Euler crossfade with a quaternion display compositor operating over 11 existing upper-body bones (spine, neck, clavicles, shoulders, elbows and wrists). Restores the base pose before the next frame; separately layers artist accents, smooth transitions and bounded display-only coarse-frame discontinuities.
- Continuous monotone interpolation between the existing authored cartoon pose panels, avoiding artificial stops at every frame. Display release blends to the live locomotion posture; input availability and game action clocks are unchanged.
- Camera composition is subtle, optional and disabled while aiming. Cleaner Ben-specific action ribbon, with no underlying control/target selection/damage changes.
- A separate fitted blue fabric garment shell follows the original body bone palette, reducing the rigid panel clipping observed in the rendered action poses. Existing face, stone body, hand size/orientation, waistband, and other heroes' systems retained.

Verification: quaternion restoration and bounded coarse-frame transitions; normalized garment weights and finite skinned garment samples; existing visual reel/controller tests. Actual rendered desktop and emulated-mobile gameplay covers movement, the existing pose panels, settling back to locomotion, simulated controller input, and switching heroes. Physical DualSense/iPhone and hardware FPS certification are unverified. This checkpoint does not implement a new melee combat resolution or targeting system.
