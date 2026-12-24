# 2.21 Johnny ordinary locomotion visual pass

- Expanded the existing 60-joint continuous rig to 66, adding a weighted deltoid cap, upper-arm roll and forearm roll on each side. Original wrist/digit neutral binds and major pose handles remain.
- Exact critically-damped second-order travel shoulder, elbow and spread response uses the real locomotion state and acceleration. Idle gestures are retained. The normal arm pose eases toward the torso; running leaves more clearance.
- Local corrective articulation shapes sleeve deformation without detaching the arm. New roll joints release when an existing authored non-travel pose takes over; no change to ability behavior or controller mappings.
- Garment shares revised skeletal weighting. Existing five-digit correction and hand mesh are retained.

Validation: 615–1,217 weighted vertices per added joint; rest wrist error < 1 micron; 30/60Hz response check; existing manifold, 240-pose, Flame On visibility, explicit hand/finger weight and deformation tests passed. Maximum animated hand-edge growth was 8.61 mm. Embedded WebGL mobile-sized emulation rendered normal walking and running using standard simulated controller inputs, with zero page errors. Actual side running render showed opposite shoulder motion, both elbows flexed and hands clear of torso; front/side/rear walking and side/rear running captured. Physical phone, console/controller, and subjective animation fidelity remain unverified.
