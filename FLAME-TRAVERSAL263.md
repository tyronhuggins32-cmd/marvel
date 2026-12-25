# Build 2.63 — Flame Traversal

Human Torch's non-combat traversal layer uses the existing player controller,
fixed-step collision integration, 66-bone character rig and adaptive renderer.
New animation director and fictional momentum/camera tuning replace the previous
timed-pose-only behavior. All other hero controls and mission rules are retained.

## Animation catalog
80 named motion clips: 36 existing full-body silhouette loops retained, 44
new authored two-key motion phrases with smooth interpolated breakdowns.
The new phrases have distinct joint silhouettes, not just different durations.
They are procedural game clips rather than captured or hand-keyed mocap files.

| Context | Count |
| --- | ---: |
| Hover | 10 |
| Forward flight | 12 |
| Fast / Nova | 7 |
| Acceleration | 6 |
| Left/right banks | 10 |
| Ascend | 6 |
| Descent | 4 |
| Dive | 5 |
| Air brake | 5 |
| Aerial tricks | 7 |
| Launch | 4 |
| Landing | 4 |
| Total | 80 |

The director cycles authored choices on re-entering a motion context, crossfades
joint targets and retains the existing 60–120-second hold rotation for long
unchanged contexts. Seven air tricks have individual joint phrases; barrel rolls,
corkscrews and somersaults animate a full visual rotation, with reduced-motion
settings suppressing the spin and camera roll. Launch and touchdown choose
their own four-phrase sets; actual collision and contact remain authoritative.

## Controls
- Left stick: desired flight direction; right stick: camera.
- Hold X: existing ascent / takeoff; double X: existing flight-off skydiving.
- Circle: descend. Double-tap and hold the second tap: dive; release to carry
  stored fictional momentum into forward travel. X or brake also cancels.
- L3: existing boost / Nova tier toggle. D-pad left/right: speed tiers.
- Hold R3: air brake (grounded R3 still recenters).
- L1 + left/right: alternating barrel roll and corkscrew; L1 + forward/back:
  forward/reverse somersault; L1 alone: starburst flair.
- Existing L2/R2 and other character/mission controls are unchanged.
- Keyboard C, R, V mirror descent, brake, trick. Mobile flight HUD adds Brake
  and Trick buttons; the existing touch Descend button supports double tap.
- Optional Sky Flow score rewards completed aerial maneuvers and travel.
  It does not grant damage, ability unlocks or change story objectives.

## Presentation and performance
- Collision-aware existing camera now banks (bounded to 35 degrees), widens at
  speed and pulls in at hover, and bounds its follow lag to retain the hero in
  view. Aim and photo mode remain stable.
- Analog noncombat movement retains momentum during turns and after dive,
  rolls and tricks never move the physics capsule or bypass obstacles.
- Nova ribbon retains history and all disconnect boundaries, but samples
  long old stretches and updates at a bounded rate. At a representative
  4,096-point mobile trail, 967 samples produce 69,408 triangles instead of
  294,840; this is geometric work reduction, not a phone FPS benchmark.
- Removed unnecessary updates to retired invisible flame strips/sparks.
- Existing adaptive rendering, frame-rate-independent world stepping,
  collision safety, and PS5-standard input mapping remain.
- The existing city geometry, altitude/world limits and five speed tiers
  remain. This is not a full new Manhattan map or 450 mph guarantee.
