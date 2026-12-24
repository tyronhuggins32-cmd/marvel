# Build 2.20 — Living Heroes
The existing Ben model and controls are preserved. The issue in ordinary sprint
was cadence and a visual sole correction which kept feet pinned even during
a drawn suspension pose. A continuous, asymmetric visual movement blend now
starts at the jog, reaches a longer high-speed cycle, and allows a true rendered
suspension silhouette at the established physical speed. Grounded contact still
uses the original anchor and solver. Walk, speed, jump physics and game rules
remain unchanged.

Ben's hands were visually too open and facing outward while walking. Neutral
wrist/forearm rotation, articulated resting digits and a relaxed curl are
adjusted without changing the recognizable rocky body. The guard presentation
uses two stylized comic poses with a gather, held and release envelope;
the hands close cosmetically as the old guard blend increases. Existing guard
logic, timing, damage values and controls remain unchanged.

Johnny's reshaped glove digits had a mismatch with their skeletal joints after
the 2.16 shoulder sculpt. Rebuilt finger bind positions and individual skin
weights retain his original 60-bone rig, clothing and separate modeled gloves.
The ordinary walk/run uses a neutral, articulated wrist and digit curl.

Verification in the isolated and combined game uses actual WebGL, simulated
standard-controller input, real ordinary movement, rendered camera angles and
mathematical rig tests. The original user-supplied game footage was examined;
the official Marvel Rivals character page was identified but its complete
running footage was not directly reviewed. This is an original visual
interpretation, not an exact recreation of Marvel Rivals animation assets.

Combined service regression also completed an actual clinic load pickup, carried
movement, installation settle and placement (147 points); QA repositioned
between world locations. All three routes passed the unit/geometry suite.
