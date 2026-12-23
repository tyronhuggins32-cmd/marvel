# Build 1.96 — Solar Aura

- Johnny now has two fitted, animation-following outline meshes (body and head), plus a feathered golden-orange aura around the model. The existing burning sculpt, face and eyes remain visible. Reduced protruding contour flames from 19 desktop / 15 mobile to 5 small wisps.
- Holding the existing jump/ascend control (Cross/X by default, Space on keyboard, Jump on touch) on the ground with Flame On starts a .42-second grounded energy-gather pose. Johnny then unfolds into lift-off and transitions through ascent into normal flight. A short tap still starts the quick flight transition; once airborne, holding the control ascends without replaying the takeoff.
- Movement remains driven by the existing fixed-step physics and actual user input. No changes to the fictional power rules, other heroes, story progression or custom control profiles.
- Verification: finite aura geometry and visibility during Flame On/Off; hold, launch, settle and tap unit tests; actual WebGL controller-emulation hold and ground/air transition, keyboard tap, and face/contour render review. Physical devices were not directly tested.
