# Superhero Flow — build 1.81

An original superhero-game presentation pass inspired by the readability and
responsiveness of cinematic arcade action games. This is not a recreation of a
commercial AAA combat engine or any real-world fighting technique.

- Heroic Flow counts existing virtual power connections, shields, mobility,
  team-support and rescue/objective events for a persistent high score, a
  varied-action streak and four escalating style ranks. It does not increase
  damage, home in on opponents, or alter enemy health.
- Full resonance makes one fictional Team Shield resource refill available
  through the game's already-existing guard action when its meter is low. The
  sole gameplay effect is a refill of that abstract guard meter.
- Existing guard eligibility and collision rules are retained; a short input
  buffer delivers the player's guard input when an authored animation permits
  it. Existing controller presses are also retained during the game's brief
  visual hit pause.
- Existing authored render poses blend across transitions, without changing
  their interaction windows, collision or game damage. The independent orbit
  camera gently widens during active encounters and retains its swept clearance.
- Cosmic geometric cues appear on visible fictional opponent animations,
  protective shells and comic pulses accompany existing events; a compact
  score ribbon shows chain, rank and resonance. Hero palettes distinguish the
  active character. A pause-menu option cycles Full, Low and Off presentation.
- Annual 17 story, movement physics, health rules, hero abilities, enemy
  archetypes, residential destruction ownership, and existing controls remain
  intact.

QA: pure state tests for score/reset, input delivery, the fictional shield
resource and pose blending. Actual WebGL verified a visible guard shell and the
existing enemy cue, read-only score fixture, actual guard-input resource refill,
and the Full/Low/Off control. The fixture supplies virtual style energy for
testing; it does not claim a full end-to-end encounter playthrough or physical
DualSense/iPhone verification.
