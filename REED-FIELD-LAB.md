# Reed's Field Lab

An original non-combat science side activity inspired by Annual 17's investigation and restoration sequences (pp. 21–22, 35–38). It is optional; it never awards story checkpoints or modifies the Fantastic Four's attack tuning.

- Select Mr. Fantastic. Choose **REED · FIELD LAB** on his HUD, or choose **REED: FIELD LAB** in pause.
- Available in King's Crossing sandbox or peaceful story moments, the Baxter Building, and the Attilan celebration (not during its crisis). The lab selects an open location using the actual static collider records.
- Three distinct fictional experiments: signal trace, vegetation resonance and restoration synthesis. Move into the current observation ring. **Hold G / Circle / PROBE** to extend the character's actual right arm to the remote instrument and scan its signal. A bounded damped spring animates extension and retraction.
- After the scan, use bracket keys [ and ], D-pad left/right or the on-screen arrows to match the recorded symbolic wavelength sequence. Hold PROBE for each match, then release before the next. Wrong channels give feedback instead of resetting the entire experiment. Four symbolic/color-coded channels work without relying exclusively on color.
- Move to the next observation ring when a station finishes. The lab recognizes physical positions, grounded state, motion and world obstruction clearance. It cannot select other characters or combat targets.
- The game tracks experiment count, mismatches and a best completion time in local storage. It pauses only the current story objective while active; finishing/cancelling, leaving the zone, switching away from Reed or entering an unsafe encounter restores ordinary progression. It is replayable.
- The probe uses the actual continuous Reed mesh's shoulder/elbow callback. This is a fictional pose/reach system, not a general-purpose extension combat mechanic; ordinary locomotion/collision/controls remain unchanged. An independent, curved sleeve art is retained only as fallback for old model assets.

Verification: pure unit tests for three complete patterns, wrong/matching decisions, release gating, no out-of-range progress, fictional reach obstruction, bounded springs and site layout. Browser smoke uses actual movement/keyboard/matching controls; the QA fixture only positions the player at each approach lane. Controller input mappings are implemented; physical DualSense/iPhone testing remains separate.
