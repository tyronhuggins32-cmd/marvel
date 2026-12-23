# Build 1.86 — Motion & Mystery

## Ground performances
Ben, Johnny, Reed and Sue each have five original walking and five original running loops. Sharon also receives five ordinary-human walks and five context-appropriate running loops. Distinct contact timing, swing apex, heel and toe roll, arm phase, stance width, counter-rotation, torso lean and cadence are authored separately in `hero-gait-performances.js`. Playback follows actual displacement and the run input rather than letting a slow hero float through a fast loop. Foot plants track the ground in world-space, with bounded anatomical reach, smooth crossfades, and no phase advance when an actor is stopped against a collider.

Sue uses her existing sculpted rig and is now selectable for exploration in King's Crossing free roam and the Annual 18 royal city; keyboard 4, touch roster/name, or controller OPTIONS cycling. Her selection is exploration-only at this checkpoint. Existing story-assigned heroes, flight controls, and story progression are preserved.

## Sharon's interactive scenes
The original Annual 17 opening remains accessible under Chapter / Part Select. New short in-world camera moves lead into an investigation lens, using the live 3D scene; drag or use the right stick/arrow keys to look around, tap visible details or examine with Triangle/E, then continue. No observation is credited merely by reaching a marker. A hint is available, and evidence goes into the field notes.
- **Roadster**: hood opens in a closeup; inspect three visual details, then solve the paper map.
- **Truck and packing**: timed wave opportunity; collect actual bag and folded jacket from the cabin.
- **Field**: observe three independent crop/soil/row details and inspect the visible pale liquid and irrigation outlet.
- **Farmer**: a short face-to-face encounter before town entry.
- **Town**: evidence in the register, café menu, repair slip, closed notice, and repeated café visit. These scenes preserve the original conversation outcomes.
- **Nightmare and escape**: inspect the actual hotel room before the existing dream, look through the window before leaving, and connect the two telephone calls with fictional exchange codes. The actual pursuit and public-phone handoff remain the same world.
- Progression remains input-dependent. World movement still uses the existing collision-aware velocity integration. Inspecting pauses health depletion so the player can read and look without a surprise blackout.

## Verification
The locomotion unit tests assert forty distinct hero traces, explicit walk/run intent, stance continuity, stopped phase and finite articulated rig matrices. The browser gait script uses actual held walk/run input for all four heroes and verifies displacement, selected visible rig, and changing joints. Opening browser tests use real UI choices and observations while test fixtures position Sharon only at approach zones. Town tests exercise the Part 2 and Part 3 interactive route in the same world. Physical iPhone and DualSense tests are not performed by automated browser verification.
