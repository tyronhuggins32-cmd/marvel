# Human Torch • Freeflow flight, phase 2

This is the player-only, noncombat traversal controller. The existing 60 Hz
world step continues to own movement and swept collisions. The new flight
controller independently blends horizontal momentum, heading, body orientation
and analog input. City limits, story actions, all 80 flight clips, aim/beam and
other heroes stay intact.

- L3/B (mobile RUN): short afterburner; D-pad continues to choose speed tiers.
- Left stick backwards from an aligned facing: reverse glide while facing
  forward; sharp lateral gestures produce drift rather than instant redirection.
- Hold X next to a physical facade: wall ascent, allowing inward input to be
  removed while horizontal and vertical collision tests still execute.
- Boost from nearby facade while moving away: short outward rebound.
- Hold Circle close to supported terrain/roof while moving: surface skim. A
  second low-height tap/hold requests a running landing; otherwise brake and
  descend normally. Dive/slingshot and seven stunts remain from 2.63.
- Moderate moving touchdowns transition into the existing running touchdown
  clip without abrupt full velocity loss. Hard impacts still use old landing
  recovery; grounded parkour/vaulting remains unchanged.
- Camera roll, chase distance and lens respond continuously; reduced motion
  excludes banking/diving camera tilt. Existing geometry camera clearance and
  camera aim behavior remain.
- Flame art uses the existing pooled ribbons, with less output during dive,
  directed burst on acceleration and outward width during brake. No new
  music/voice/audio added.

The plane-speed numbers are fictional game tuning; speed tiers still cap target
speeds for the compressed world (the brief afterburner adds a finite bonus).
Tested by module assertions and mobile-sized WebGL gameplay where available.
Physical PS5 controller/iPhone and guaranteed frame-rate claims are not tested.
