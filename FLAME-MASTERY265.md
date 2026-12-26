# Build 2.65 • Flame Mastery

Continues 2.64's Freeflow flight and rebuilt Manhattan. Keeps the original 80
flight clips, collision and gamepad remapping, all campaign/other heroes and
existing combat. New systems are noncombat traversal and presentation.

## Flight options
Pause menu -> Torch Flight / Mastery (or Human Torch dossier -> Flight Mastery /
Camera). Separate controls for camera banking, speed vibration, chase distance,
optional radial speed blur and flight audio. Settings persist locally. Reduced
motion overrides banking, vibration and blur; camera obstacle clearance and
aim/photo framing are unchanged. The default blur OFF path adds no sampling;
clean style uses the optional screen-space speed-edge effect without ink.
This is optional speed blur, not temporal motion-vector reprojection.

## Traversal mastery
Four persistent ranks: Rookie, Skywalker (350 XP), Flame Pilot (1000), Living
Comet (2200). Earn XP from completed aerial tricks, distance, controlled landings,
sustained flight, precision skims/ascent, unique rooftops and city landmarks,
and the actual River Run completion. Event serials, eligibility and per-roof
deduplication prevent pause/preview/hero switches from earning repeat rewards.
All baseline abilities remain unlocked; higher ranks offer three optional
full-body additive stunt flourishes and three alternate warm comic flame trail
palettes. Each is explicitly selectable, cosmetic only, and saved locally.

## Audio
Original game sound design: two pooled continuous filtered wind/flame noise
layers follow game velocity and move state. Short shaped launch, boost, brake
and landing accents play on event edges. They are non-musical procedural
sound effects, not generated speech or stock music; existing character
recordings are left unchanged. Pausing and tab visibility mute the loops.
Browser gesture unlock and volume OFF/LOW/FULL are supported.

## Verification
Module tests cover persistent options, rank validation and event deduplication,
cosmetic poses, WebAudio pooling and all 80 existing flight clips. Actual
mobile-sized rendered browser gameplay tested settings, PS5-standard controller
menu navigation, a selected unlocked flourish, actual trick XP and persistence,
runtime sound graph and illustrated/clean speed blur. Physical iPhone FPS
and listening quality remain manual device checks.
