# Character Mastery & Controls · Build 1.95

Open **Character Mastery / Controls** from the main or pause menu. Each hero has three story-earned ranks, with locked previews:

| Hero | Dossier | Cosmetic HUD cover | Optional practice shortcut |
|---|---|---|---|
| Human Torch | Manhattan | King’s Crossing investigation | Lunar conspiracy |
| Mr. Fantastic | King’s Crossing investigation | Lunar conspiracy | Baxter Building |
| The Thing | Lunar conspiracy | Baxter Building | Attilan |
| Invisible Woman | Baxter Building | Attilan | Annuals 17/18 complete |

The cover is a collectible nameplate accent, not a model change. Practice shortcuts enter the existing fictional character exploration/science activities while that hero is active in an eligible safe area. They never disable normal abilities or block existing practice access. No rank changes physics, character stats, or power/damage parameters.

**Control Bindings** lets you choose any hero independently, select a key row and press a new keyboard key, or select a controller row to cycle through a conflict-free button swap. The swap gives the other action the old button, so every action remains accessible. Default button positions for navigation in this menu remain D-pad up/down, Cross and Circle. Arrow key movement aliases, menu navigation, selection digits 1–4, and browser-reserved keys remain fixed. Analog stick functions are unchanged. The embedded Sharon story uses its separate existing controls. Choose **Reset This Hero’s Controls** to restore only the selected hero's original bindings.

The game stores mastery progress and individual hero bindings in their own versioned local-storage keys. Restarting the campaign does not erase earned dossiers or custom bindings.

## Verification
- `node tests/character-mastery.test.mjs`: staggered unlocks, persisted cover, profile migration, profile independence, key uniqueness and controller input remapping.
- `qa/character-mastery-smoke.cjs`: WebGL, actual Reed movement, remapped science interaction, optional practice launch, conflict handling and profile reset.
