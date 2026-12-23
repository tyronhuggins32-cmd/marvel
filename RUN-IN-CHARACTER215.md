# Build 2.15 — Run in Character

Tyron supplied **Two Cycle Sprint.fbx**, a 60 FPS skeletal motion file. Blender imported the 97-frame action and sampled four complete left/right strides from contact to contact. The measured median stride was 0.533 seconds with a 27.36% stance portion. The committed reference data contains 33 normalized samples of swing-foot travel/recovery, ankle rotation, arm/forearm timing, hip travel and torso counter-rotation. It does not include the uploaded FBX, source character mesh or textures.

- **Johnny:** athletic, more extended swing, springy heel recovery, stronger arm drive and forward chest lean.
- **Reed:** longer controlled stride, restrained counterrotation and efficient arm carriage.
- **Sue:** lighter, quicker contact and compact, balanced arm trajectory.
- **Ben:** shorter grounded jog and heavier driving sprint; preserves his distinct size, torso weight, directional steps and existing planted-foot solver. Relaxed running hands are gently curled, not permanent fists.
- **Sharon:** human cautious run and more forward urgent sprint, adapted to her existing sculpt and survival movement.
- **Civilian rigs:** compact hurried motion and reference-influenced running when their existing movement actually calls for it. No AI speed or behavior changes.

Each character retains five authored run variations and transitions between the existing walk, run and reference-led sprint shapes based on actual velocity. The motion file is a base reference, not a replacement character. Stance remains distance-driven and grounded, with the existing reach constraints and world-space foot locks. Movement speeds, collisions, buttons, jumps, flight and all combat rules are unchanged.

Reproduce extraction with Blender 4.x using art/extract-sprint-reference215.py and the original supplied file. Unit verification covers six distinct style signatures, stable contact, period, toe-off continuity, finite joint solves, and preservation of lateral/airborne Ben behavior. Browser QA uses actual standard-controller movement and existing playable rigs, then stops and switches between heroes. Physical iPhone/DualSense performance remains unverified.
