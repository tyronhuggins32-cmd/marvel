# Fantastic Four: Legacy — engineering workflow

The owner selected the Agent Skills pack for **this repository only**. Select the relevant installed workflow in `.agents/skills/<skill>/SKILL.md`; the pack is pinned and documented in `.agents/AGENT-SKILLS-SOURCE.md`. Do not load all skills at once or install global hooks. Optional third-party scripts are tools, not automatic steps.

## Workflow
- Investigate bugs with debugging-and-error-recovery and browser-testing-with-devtools; reproduce the reported behavior first.
- For substantial features, establish concrete acceptance criteria, then use incremental-implementation and test-driven-development. Keep unrelated features intact.
- For lag, use performance-optimization and observability-and-instrumentation. Compare matched quality settings and camera paths, recording cold first-control and warm frame intervals, dropped/submitted frames, render preparation and draw time. Do not interpret fewer draw calls as a measured device FPS speedup.
- Before publishing any gameplay change, use code-review-and-quality and shipping-and-launch. Run targeted regressions, inspect actual rendered gameplay, and verify the deployed files. Never claim a physical iPhone or DualSense test from simulated input.

## Game quality gates
- Physics-based movement (momentum, collisions, contact). No path-driven teleporting.
- Preserve existing story, controller mappings and accepted character models unless the owner requests changes.
- Test animation transitions and actual hand/foot/object contact in the shipped game, not just isolated static poses. Use the owner's supplied references where relevant.
- Preserve close-up detail and image quality when optimizing; do not silently solve lag by making the scene blurry.
- Keep version and release notes truthful. Report limitations and actual verification results.
