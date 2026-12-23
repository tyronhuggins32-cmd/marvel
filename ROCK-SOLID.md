# Build 1.91 · Rock Solid
Ben Grimm takes inspiration from the heroic weight and graphic stylization of Marvel Rivals, while the classic orange stone anatomy, white belt and navy trunks are reference-led from Annual 17.

- Original fused anatomical sculpt and weighted skeleton, independent companion rig, sculpted face and irregular stone plating. The existing skeleton coordinates and virtual scene colliders are preserved.
- Five walk/run cycles have steadier heel-to-toe contact, lower upper-body sway and heavier characterful posture. Ordinary sprint tops out below the prior runaway speed and uses the existing physics movement.
- Eight distinct comic-style action presentations layer expressive silhouettes, phased locomotion-to-action-to-recovery blends, animated facial focus, and drawn comic sweep accents on the existing fictional action system. The dedicated bulldoze pose retains a running leg cycle instead of sliding. These change rendering, not attack damage, collision, targeting, or real fighting techniques.
- Ben's dedicated virtual breakaway scenery ability uses **R1 + L3**, **B** (keyboard), or **BULLDOZE** (touch). The two cooldowns are separate. Ordinary running contacts leave only an ink scuff on the virtual obstacle; no object or collider is removed.
- Prior owned virtual residence cleanup remains unchanged for the dedicated ability, with decorative rubble and no orphan visuals. Normal Clobber no longer automatically converts into a charge while running.
- Tests: `tests/ben-arcade.test.mjs`, `tests/thing-sculpt.test.mjs`, `tests/motion-quality.test.mjs`, `tests/residence-breakaway.test.mjs`, `qa/ben-arcade191-smoke.cjs`. No physical gamepad device verification.
