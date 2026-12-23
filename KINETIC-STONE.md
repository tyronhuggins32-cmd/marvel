# Build 2.08 · Kinetic Stone

Locomotion, skeleton and character-performance checkpoint. Ben's existing face and rocky silhouette are retained. Movement physics, controller mappings and existing combat balance are unchanged.

- Expanded body rig to 18 bones; existing articulated finger rigs retained. Continuous skin weights redistribute through the abdomen, chest, clavicles and wrists.
- 65 contextual procedural locomotion/transition profiles across idle, walk, run, sprint, reverse, strafe, turn, acceleration, deceleration and recovery. These are authored parameter profiles, not 65 independently mocapped animation assets.
- Distance-based gait phase, planted foot contacts, terrain-aware two-bone leg IK, asymmetric posture and blended directional changes.
- Seven ordinary jump trajectories and five landing styles driven by existing movement physics.
- Ten separately keyed personality gestures, contextual gaze and restrained facial morphs.
- Visual grip presets for existing carrying interactions; camera comfort option and pooled ordinary footfall feedback.

Verification: module tests; rendered desktop and emulated-mobile WebGL locomotion, analog input, switching, charged jumps and landing; front, rear, side and three-quarter captures; barrel, crate and car pickup/carry/release without disappearance. Actual physical iPhone, DualSense and 60 FPS certification are outstanding.

Scope remaining: full independently authored combat animation library, ground-pound presentation, full hand IK and dialogue lip synchronization are not part of this checkpoint. Existing combat and ability functions remain in place. No new synthetic speech was added; approved recorded Ben dialogue assets are needed for lip sync.
