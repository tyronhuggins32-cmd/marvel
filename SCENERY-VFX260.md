# Scenic VFX 260
Original visual-only weather and atmosphere for the Fantastic Four campaign. It is separate from collision, health, destruction, weather logic and character movement. No audio, texture downloads, movie assets, attack systems, or structural changes.

## Integration
```js
import {createSceneryVFX260,sceneryAnchors260} from './scenery-vfx260.js?v=260';
const effects = createSceneryVFX260(T,scene,{mobile:mobileRender});
const countyRoads = sharedTownWorld.streetSurfaces; // actual asphalt coordinates
const countyLamps = [-1,1].flatMap(side=>[-51,-34,-17,0,17,34,51].map(z=>({x:side*6.3,y:4.15,z})));
const cityVents = sceneryAnchors260(part4Manhattan.colliders); // actual ventilation obstacles
// Before the active world render (do not attach to a hidden zone root):
effects.update(dt,{zone:campaignZone,position:player.position,camera,
 quality:graphicsMode,indoors:isInRoom,night:nightMood,
 anchors:{roads:countyRoads,vents:cityVents,lamps:countyLamps,obstacles},
 wetness:0,active:true});
```
Use appropriate zone anchor arrays (not all at once). For separate Lunar scene create an effect group inside that scene with zone:'lunar', its actual fixtures as lamps if available, dispose when leaving. For interiors use `indoors:true` or zone Baxter; density and particle travel are short. `wetness` is a visual input only, 0 for dry and 1 if a genuine damp mood/weather is active. All anchors optional; no steam or glowing insects without real fixtures.

- County: irregular suspended pollen, tiny straw/wind flecks, eroded low drifting dust, subtly broken asphalt highlight, night insects only around street lamps.
- Manhattan: rooftop steam plumes erupting softly from actual ventilation points, drifting flecks, close air haze, subtle street sparkle only on actual road anchors.
- Lunar: tiny silvery microdust and lower dust drifts; controlled luminous flakes only near supplied observatory fixtures.
- Indoor: localized warm micro-motes; no outdoor sparkle, steam or bright puffs.

Two GPU-instanced triangle-quad draw groups, no per-particle meshes. Procedural fragment coverage with erosion and explicit depth testing; no alpha-square textures, additive white blobs, image assets, or permanent terrain modification. The scenery mode adapts particle count to performance / balanced / cinematic / ultra4k, lower budgets on mobile. World-space dimensions remain stable across render resolution. Distance decay and bounded visible pools prevent a global particle flood.

QA uses `tests/scenery-vfx260.test.mjs` and `qa/scenery-vfx260-art.cjs` with independent actual Three.js WebGL scene fixtures (town day/night, rooftop vents, lunar, and inside). These test shader compilation, visible anchoring, count bounds and lifecycle—not a complete campaign integration test.

## Integrated release / 4K

Build 2.60 adds a fourth graphics menu setting, 4K ULTRA. It requests up to 3840 × 2160 (or 2160 × 3840 in portrait) while preserving screen aspect ratio. On mobile it begins at a conservative device ratio and raises resolution only when frame timing allows. The dynamic policy lowers resolution on slower devices or scenes; the menu shows the actual drawing-buffer dimensions. The illustrated comic renderer now allows the full 8.29-megapixel scene target in 4K mode, not merely a high-resolution canvas containing an upscaled 2.45-megapixel scene. Other graphics quality settings keep their existing limits.

Effects are integrated in free-roam and story King County, Manhattan, indoor Baxter/Julie floors, and the lunar prologue. New grounded movement wisps use actual gameplay velocity, adapt color and density to surfaces, expire quickly and never create gameplay effects. The existing combat powers, fire systems, collision, missions and controls are unchanged.

QA: original graphics tests, full 4K screen/target and adaptive resolution tests, scene anchoring/pool/movement tests passed. Actual WebGL verified a 3840 × 2160 drawing buffer AND 3840 × 2160 illustrated source render target in desktop-sized browser. Agent WebGL previews rendered town day/night, Manhattan steam, lunar and indoors without shader errors. Added effect pool uses one or two instanced draw calls and is capped at 404 quads. Mobile physical 4K/FPS testing is not claimed; this is a scalable target.
