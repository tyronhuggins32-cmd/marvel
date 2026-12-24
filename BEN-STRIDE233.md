# Build 2.33 · Ben grounded stride

This changes the appearance of ordinary walking, running and sprinting only.
The existing simulation still controls speed, acceleration, collision, jumping,
controls and all other gameplay. The top sprint speed is unchanged at 13.36875
m/s.

The user-uploaded **Walking 2.fbx** (61-frame cycle at 60fps) and **Two Cycle
Sprint.fbx** (97 frames at 60fps, extracted reference cycle about 0.5333s) were
opened in Blender and compared with the existing source-derived normalized
gait samples, whose source hashes match. **Walking(1).fbx** could not be loaded
because its FBX nested block is incomplete. The updated controller uses the
validated source descriptors, not source meshes or new commercial assets.

- A continuous bounded interpolation of the measured motion reference shapes
  separate foot swing arcs, independently varying arm/elbow bends and heel-toe
  rolls. Exact support phases remain derived from distance traveled.
- At ordinary 2.7 m/s walking: approximately 1.56 cycles/s, .527 stance ratio,
  and uninterrupted ground contact.
- At unchanged 13.36875 m/s sprint: approximately 1.96 cycles/s, .140 stance
  ratio, versus the previous roughly 3 cycles/s. This creates a discernible
  alternating contact and aerial recovery silhouette. Fast superhuman speed
  necessarily requires shorter support times than the human reference; limb
  reach remains bounded rather than forcing unnatural sliding or stretching.
- The pelvis follows existing physical support, the rib cage counter-rotates,
  clavicles/arms and wrists move independently, and the body settles from
  startup, stop and turning. Foot angle is accounted for in the existing
  visual-only terrain IK; no world geometry or physical feet are changed.
- Actual QA records phase bins within each screenshot callback, instead of
  sampling phases after render (which formerly aliased several run frames).
