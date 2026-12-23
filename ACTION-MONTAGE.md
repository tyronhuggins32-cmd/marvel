# Build 1.99 — Action Montage

References requested by Tyron:
- [Unreal Melee Combat System](https://github.com/georgehuan1994/Unreal-Melee-Combat-System) (Unreal 5.1 Blueprints): independent animation-state interface and state begin/end signal concepts.
- [SightlessDog/Fighting](https://github.com/SightlessDog/Fighting) (Unity): controller/keyboard-aware input presentation and readable HUD meter concepts.

These are inspirations for original browser-native code, not direct imports of Blueprint/Unity assets.

Changes:
* Read-only modular action-stage observer with enter/leave visual events based on the game's existing state. Per-hero palette and concise animation-panel labels for the already-running comic gesture, block, character change, cast and movement.
* Short angular crossfade between the current rendered rig's upper-body action layers and locomotion, avoiding jumps between already-authored comic panels. Existing takeoff, sustained flame effects, science/force challenges and held-object poses retain their existing dedicated presentation.
* Portrait-safe action card, acknowledgement of input already queued by the engine, and smoothly trailing display of the existing health and guard values. Subtle comic edge accent and reduced-motion support.
* Existing physics, gameplay logic, action timing, attacks, hit/collision logic, targeting, resources, story saves and per-hero controller profiles remain unchanged.

QA: pure transition, finite pose and queue-observation tests; actual WebGL free-roam character transitions, observed controller guard, empty-space fictional gestures, human Ember Fist visual and pause menu cleanup. No physical DualSense verification.
