# Build 2.35 – Relaxed Hero

Johnny's legacy shoulder bind is already abducted: the elbow is 109 mm outward and 304 mm below the shoulder. Treating a near-zero shoulder rotation as neutral kept both arms visibly away from his sides. Compensate for this rest-pose angle in the ordinary grounded animation layer, relax the clavicles and elbows, and coordinate the wrist with the walk swing. The existing imported gait channels and animation spring remain, as do his geometry, skinning, face, clothing, flight, abilities, collision, controller mappings and movement speeds.

The rig test exercises rest, 2.35 m/s walking, 12 m/s sprint and settling. It checks the relaxed palm centers, finite mirrored arm transforms, and sampled garment contour separation below the deltoid. In the static settled test, the palm centers are about 235.5 mm either side of the character centerline. Existing tests verify the 66-bone joint weights, bind centers and 30/60 Hz spring behavior; the dedicated aerial/action pose paths remain separate.

The browser smoke test uses actual hero switching and keyboard movement in the rendered game, capturing idle, walk, sprint and settling poses. Physical iPhone / DualSense testing remains unverified.
