# Build 1.94 — Comic Form

* Fixed the carry state regression: disabling Ben's visual brace layer previously returned an incomplete pose. The pelvis, spine, head and foot rig then consumed undefined values, producing NaN rotations and an invisible model. The disabled state now supplies a complete neutral pose. Lift classification also tolerates grouped visual props.
* The two existing bumper gestures use separate stylized left/right arm-sweep visual panels and return to the current locomotion layer. The existing game rules and cartoon displacement have not changed.
* Car carry framing uses a wider lens and slightly higher camera focus. The existing scenery clearance remains unchanged.
* Johnny retains the continuous sculpt and burning face. The render pass now uses deeper comic-painted reds, restrained ink contours, warmer graded gold/orange flames, and tapering stylized shapes. The existing cinematic ignition and flight controls remain intact.

Regression: finite neutral brace pose, five render reels, animated Flame On geometry, free-roam barrel/crate/car carry and release, both visual bumper gestures, actual Flame On/Off and flight.
