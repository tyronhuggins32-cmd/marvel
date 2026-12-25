# 2.55 – Stone in Motion

## Character presentation

Ben's existing continuous 44-joint skeleton is retained: 18 body joints and
26 hand/digit joints. The charged leap, ascent, apex, descent and landing
now use distinct read-only graphic pose layers, with secondary chest,
clavicle and wrist articulation. See BEN-AIR255.md.

The Triangle event now presents twelve individually authored fantasy comic
panels in two alternating rising/cross families. The original gameplay event,
cooldown, collision rules and damage are unchanged. Main body, chest and wrist
joints participate in the pose; the existing hand rig animates the active
stone fist. The HUD says POWER PANEL rather than CLOBBER.

Car pickup uses an explicit reach, contact, raise, move-under, overhead
extension and carry progression. Both visual wrists target the existing
car art's paired local chassis anchors. Broad palm articulation is preserved
instead of a closed-fist hold. The existing pickup ownership, release,
control and collision authority is not replaced. Pickup animation time is
slightly longer to make the individual stages readable. Non-car pickup
profiles remain unchanged.

## Virtual scenery

Core and streamed County house props have discrete authored visual sections.
An existing game contact removes only the corresponding section and its
collision registry entry. The remainder persists during the scene, including
stream unload/reload. Detached comic fragments are nonphysical decorative
instances. An existing superhero roof contact can switch a selected house
prop to its authored whole-house breakaway state: a short illustrated
collapse presentation and settled pieces. Neighboring props are not changed.
This is intentionally a comic scene state, not simulation of real building
structure, materials or failure.

## QA

Pure regressions cover normalized skeleton poses, carry contact, retained
virtual section ownership, streamed visibility, shader-ready art, unchanged
roof contacts, role HUD and the Part Three pursuit presentation. The
software-WebGL QA sampleRender parameter skips the regular camera draw
only in explicit QA mode; explicit snapshot cameras still render the
production scene and real inputs drive the physics/movement loop.
See SHARON-PURSUIT255.md for the Part Three visual and clarity pass.
