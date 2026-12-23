# Build 2.16 – Free Shoulders
The 2.15 sprint gait revealed a geometry issue: both characters' close-arm
rest sculpts had been voxel-welded to their ribcages below the deltoid.
A new arm-space sculpt and heat bind preserve the connected shoulder cap,
but give the upper arm, elbow, forearm and hand independent surface contours.
Johnny retains the 60-bone rig and separate fitted uniform. Sharon retains
her 14-bone mesh, face, hair, outfits, bag, and story pose drivers. Existing
animation logic, movement physics, controls, and game rules remain unchanged.
Sharon's rescue actor uses the same updated rig.

Geometry slice checks show Johnny's new arm-to-torso contour gap is 33–101 mm
at the three sampled heights, and Sharon's 14–81 mm. Both previous meshes
were welded at the upper sampled heights. These are mesh-rest-space
measurements, not physical character contact simulation.

The three submitted files (Walking.fbx, Left Strafe Walking.fbx, Right Strafe
Walking.fbx) were checked with Blender 4.3.2. All terminate within the FBX
Objects node before its declared end; all three lack the later connection
records and Blender rejects them. No motion data was imported from the
incomplete files. The preceding valid Two Cycle Sprint motion reference and
individual gait library remain active.

Validation: connected-manifold body rig tests, garment fit, motion-quality
and sprint retarget tests passed. Browser gameplay on a mobile-sized Chromium
viewport using simulated standard-gamepad inputs exercised Johnny walking,
sprinting, several joint frames and stopping plus Sharon running and stopping.
Rendered front, rear, side and three-quarter views inspected for both.
Physical iPhone and DualSense testing is not verified.
