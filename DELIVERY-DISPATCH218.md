# Town Dispatch (Build 2.18)

The old optional three-identical-crate exercise is replaced by a four-load
dispatch yard. Ben moves actual liftable prop objects (medical case, water
drum, supply crate, and field equipment case) in any order. Every load and
destination has its own letter, color and bay label; pickup order differs
from bay order. The striped cross-dock aisle has open approaches on both sides.

* Use existing Circle / **LIFT** (G on keyboard) to pick up, carry and set down.
* The position of the actual carried prop, not a remote marker/character
  location, determines whether it is inside the matching bay.
* A mismatched bay awards no credit; the player can reclaim and move the
  load. An occupied space returns the prop to its pickup rack rather than
  merging two props. No destruction or combat effect is added.
* The HUD points toward the nearest available load or matching destination;
  placed loads remain visibly stored and get a check mark.
* Every correct load earns 100 points; centered placement up to 25 bonus
  points and a steady release 15 bonus points. Gold is 535/560, Silver 475,
  otherwise Bronze. Best score persists locally. There is no deadline,
  loss countdown, or mandatory speed incentive.
* Existing hero physics, lift and placement animations and other optional
  character activities are preserved. Yard decor is removed on cleanup.

Validation: `node tests/hero-challenges.test.mjs` verifies eight existing
flight gates, safe site selection, four distinct load forms, arbitrary
pickup ordering, rejected wrong bays, matching placement, optional accuracy
and steady-drop points, and that the timer does not expire the challenge.
The rendered browser QA uses the existing player fixture between stations
and actual LIFT input to acquire/release the props.

Rendered mobile-size WebGL check: the yard and all four marked loads render
successfully; actual pickup shows the carried load at Ben's torso; the
wrong-bay placement gave no credit, the load could be picked up again,
and the matching bay then awarded a perfect 140 points. The browser check
uses software rendering and a QA position fixture, not a real iPhone.
