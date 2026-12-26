# Johnny grounded traversal • Phase 3

The human-form controller now has context-aware parkour plus a deliberate
transition into the existing Human Torch flight system. It does not directly
animate world position, alter combat, or disable collisions. The normal
horizontal sweep, floor resolution, and roof contact logic remain authoritative.

## Controls

- Sprint with L3 / Shift / touch RUN, then Circle / C / mobile SLIDE:
  a short friction-driven slide. Direction can change gently and contact
  ends its momentum. The game keeps an interaction on Circle while stationary.
- While facing nearby actual low props, X is a vault or a higher ledge hop.
  Sprinting into a low, valid barrier can trigger a vault. Attached decorative
  ledges that have no viable top or exit are rejected. Tall buildings remain
  solid. No scripted mantle or teleport.
- X while running from a rooftop edge creates a stronger edge leap.
- Tap X in the air again for the existing short human-form fire-assisted jump.
- Deliberately hold X after jumping for approximately .57 seconds to
  flame on into flight. Current horizontal momentum carries through. An
  overhead county roof or scripted interior prevents automatic ignition.
- Existing D-pad Flame On, 80 flight animations, PS5 controls and combat
  remain unchanged.

Seven contextual full-body pose phrases blend on top of existing gait and jump
animations, including slide, crouch, vault, ledge hop, edge leap, fire-assisted
jump and rocket bridge. The slide uses clearance bounded by the actually posed head height, only against
actual elevated roof geometry; walls, props, and solid facade colliders still
block travel. Standing is delayed under an overhead obstruction until measured
clearance permits it.

The powered touchdown now resolves against physical floor/roof support rather
than an obsolete altitude threshold: moving moderate landings retain capped
momentum and select the existing offset running landing; hard landings retain
their existing recovery. This is a running touchdown, not an acrobatic roll.
The full 80 flight catalogue remains untouched.
