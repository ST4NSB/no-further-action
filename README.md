# No Further Action — Demo Game

**[Play No Further Action (Demo)](https://no-further-action-demo.safealbatross4.chatgpt.site/)**

No Further Action is a first-person psychological horror demo set in Chicago, Illinois, on the night of October 22–23, 2004. You play Johan Lenonian, a Records Review Officer in Meridian Care Group’s Records Audit and Review Department. Compare electronic records with their physical documentation and complete three assigned case reviews during an overnight shift. Exploration and discoveries are optional; once the reviews are complete, you may leave the office.

## Graphics settings

Open **Settings** from the main menu or press Escape while exploring. **Default** keeps the original released rendering settings and unlimited frame rate. Try **Medium** (80% resolution) on a modest laptop, **Low** (60%) on integrated graphics, or **Very Low** (40%) for the largest reduction. Lower settings can soften small signs and introduce jagged edges. Raise 3D resolution if needed. The computer and document interface stay sharp.

Adjust 3D resolution, shadows, reflections, rain and glass, ambient occlusion, post-processing, surface textures, anti-aliasing and the frame limit (30, 60, 120 or Unlimited). Changing a preset creates **Custom** when the values no longer match a preset. Changes apply immediately. Changing textures or shadows can briefly pause rendering. **Restore Defaults** resets graphics only.

Preferences are local to this browser when storage is available. The game never lowers quality automatically. A 30 FPS limit can help with battery use. Actual speed depends on hardware and browser support for accelerated WebGL 2. A floating-point colour buffer is required. If the selected configuration exceeds the GPU limit, use the Very Low retry option.

## Touch controls

On Android Chrome or iOS Safari, turn the device sideways in either direction. Fullscreen is optional. Returning to portrait suspends play until you rotate back and tap Resume. Try **Very Low** if movement stutters. Mobile support depends on browser and GPU capabilities.

Move with the left stick, toggle Run and swipe to look. Aim the centre dot and tap Interact. Pause opens the menu. UV and Note appear as you collect items. Tap a paper to enlarge it, drag to read, or scroll its transcription. On the computer, tap to select, swipe the inbox or message to scroll and tap a text field for the keyboard. Zoom lets you pan the desktop. Tap Fit to return to scrolling messages. Back leaves the computer.

## Play locally

Use Node.js 18.17 or newer to build and serve the game. For desktop play use Google Chrome with hardware acceleration, WebGL 2 and a mouse. From this folder, run:

```sh
npm ci
npm run dev
```

Open [the game](http://127.0.0.1:5173) and choose **Start Game**. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`. Press F11 for fullscreen.

Move with WASD, hold Shift to run, look with the mouse, and click to interact. Escape pauses exploration or leaves the computer. After acquiring the UV torch, F toggles it. L reopens a recovered document. The computer and office lights begin off.

At Desk 05, turn on the computer to read Helen's instructions in Email; use Records to review cases. Assigned cases unlock in order. Retrieve each corresponding folder from the archive cabinet using its four-digit reference and view its first page before submitting a review. Use the document controls or arrow keys to navigate; Space flips a supported page, and Escape closes inspection. Both review decisions count toward the shift. There is no real-time deadline or persistent shift progress.

The computer desktop also has two optional games: **Pairs**, a matching-card game, and **Minefield**. In Minefield, click squares to reveal them and use the mode button to place or remove flags. Both games open only when selected.

## Build and check

- `npm run build` writes a minified static site in `dist/`. Serve this folder over HTTP. Opening the HTML directly via file URLs can block module loading.
- `npm test` with the development server running uses installed Chrome through Playwright. It checks room connectivity, collisions, movement, pointer lock, screen entry, Records search, inbox interaction and exit. It writes ignored `qa-*.jpg` screenshots and runs a short 1080p camera sweep. The headless frame count is diagnostic and will vary with the hardware and browser.
- Development serves `.dev/` on loopback. Reload the tab after edits. Developer camera controls used by tests are excluded from production.

## Lighting pipeline

**circuits.js** maps fixtures to five room circuits. The bake stores seven contributions in order, exterior, office, conference, kitchen, storage, bathroom and CRT. The runtime sums squared probe values on a switch change and refreshes the reflection probe and planar glass. Only one 224 × 144 × 96 RGB volume is sampled on the GPU. Use `lightAt({x,y,z})` from **transport.js** at the held page position for its room, local power state, probe luminance and darkness flag. The default 0.008 threshold uses light spill as well as local power.

Run `node tools/circuits.mjs` with the dev server running for the physical controls, room combinations, doorways and HDR checks. See [the lighting review](audit/README.md) and [matched captures](audit/index.html).

The repository includes **irradiance.bin** and **shadows.bin**. Normal development and production builds use these files without requiring C++ or WebAssembly. Rebuild the lighting with `npm run bake` when you move large furniture, partitions or lights. Reload the development page and run `npm run build` to update production. The bake requires installed Chrome and either MSVC Build Tools on Windows or a C++17 compiler with OpenMP support. Set CXX for a GCC-compatible compiler.

**tools/export.js** builds the scene in an isolated browser and exports opaque indoor triangles with averaged linear material colours. **tools/baker.cpp** samples the fluorescent panels, task light, CRT and windows on a 6.25 cm voxel grid. It estimates two diffuse reflections and a broad direct lighting term. Each 12.5 cm probe stores six directions per lighting circuit. The volume covers x from -8 to 20, y from 0 to 3 and z from -6 to 6 metres. Keep the lamp list and bounds in sync with **office.js** and **transport.js** when expanding the floor plan. Moving objects cannot change the baked bounce during play.

**tools/depth.h** clips and rasterizes the exported triangles into 22 perspective depth layers at 896 pixels per side. **fixtures.js** supplies lamp positions and projection constants to both **tools/bake.mjs** and **panelLight.js**. The browser uploads these layers as one WebGL 2 integer texture array. For each visible surface, GLSL estimates the distance to the blocker and widens the shadow as the gap grows. The desktop lamp, window light and key spotlights use separate shadow maps. Static changes to the light positions or occluders require a fresh bake. The development check clears and restores each GPU texture independently and compares pixels in the kitchen.

**transport.js** samples the compressed volume, rounds sharp edges in shading and projects reflections onto the room bounds. **penumbra.js** varies shadow softness with blocker distance. Both extend shader chunks from the pinned Three.js release. Test them after upgrading Three.js.

With the dev server running, `npm run compare -- after` captures twenty repeatable camera views and measures turning and walking at a 1080p viewport. The timing includes a GPU readback per frame and is a diagnostic for comparisons on the same machine.

## Extend

- **office.js** assembles the floor in metres. **geometry.js** groups, transforms and merges static meshes by material. Place props before `batch()` and add a `block(x,z,width,depth)` for each walk obstruction. **models.js**, **peripherals.js**, **props.js**, **details.js**, **dressing.js**, **cartons.js**, **paperwork.js** and **finishes.js** contain furniture, signage and surface detail. Keep interactive meshes separate from batches.
- **render.js** uses Three.js with cached directional and spot shadows, an indoor reflection probe, baked directional irradiance, depth-based ambient occlusion, screen-space colour bounce, shadowed volumetric scattering, multi-scale bloom, tone mapping and FXAA. It caps the drawing buffer at 1920 x 1200. The switches in **switch.js** independently change lighting, indirect fill and reflections. **occlusion.js** bakes a static density volume for soft contact shadows. **street.js** builds exterior terrain, lamps, trees, surrounding buildings and skyline in world space with instanced geometry. **windows.js** renders planar reflections on the glass and **profiles.js** provides extruded frames and curved blinds. **rain.js** animates a water film on exterior glass, and **weather.js** adds falling rain outside. Windows on neighboring buildings use parallax shading. At rest the camera uses four additional subpixel samples, resetting accumulation after each movement. If adding moving lights or furniture, update the shadow maps and refresh the probe as needed.
- **player.js** handles movement and circle-to-box collision. **main.js** manages pointer lock, raycasting, eased camera transitions, input routing and redraws. Set the dirty flag after a visible change. **sound.js** starts its Web Audio graph after a user gesture, synthesizes the building systems and rainfall, and plays filtered shoe recordings from **steps/**.
- **computer.js** paints an 800 × 600 logical desktop at double resolution onto a Three.js texture. Add an app to the launcher, draw its contents and use `hit` for clickable rectangles. Monitor UV coordinates map to this logical canvas. Use `computer.key` for keyboard input.
- **sites.js** contains a dormant prototype browser page registry; it is not exposed in the demo. Add a hostname key with title, short directory label, brand, tag, color, accent and an items array. Each entry is `[heading, body, optionalDestinationHostname]`. The directory discovers registered sites. For custom layouts extend the page renderer in computer.js. Link targets use registry names without protocols.

- **materials.js** loads the local material maps. **wear.js** blends wall damage and scuffs in world space and adds cracks and chipped paint. The document layouts, labels, ambient sounds and UI are created in code.

## Phase 7 rendering and sound

The office uses metre-scaled plaster UVs, an exposed ceiling grid, revised fluorescent bounce and updated baked light and depth data. The washroom mirror reflects the room without a player model. The mirror still costs an extra scene pass when visible.

The exterior uses a paved courtyard with sparse planting along its edges, distance-dependent extinction outside the window wall, instanced shrubs and animated wet patches. Falling rain uses world-space point sprites. A separate pane-space shader combines fixed beads, sliding drops and refracted trails. Real time drives weather independently of shift time. Stationary cameras schedule additional frames only when the window bounds enter the frustum. The 30 Hz weather redraw schedule is independent of normal movement rendering.

Volume applies to ambient beds, footfalls and interaction feedback. The window and refrigerator mix follows camera position and orientation. Browser audio requires a user gesture and suspends in a hidden tab. The clips are synthesized locally except for the credited shoes.

For local diagnostics, run `node tools/perf01.mjs review` with the development server running on port 5173. Chrome writes screenshots and synchronized render samples to `audit/perf01/review/`. The diagnostic uses the unminified development bundle and a GPU readback per sample. Its results are hardware-specific. `node tools/perf01-media.mjs` replaces the three local verification recordings. Neither tool is bundled with the game.

## Materials and licenses

All material images are local. No external service is needed during play.

- [Poly Haven](https://polyhaven.com/license) supplies the CC0 maps for [oak veneer](https://polyhaven.com/a/oak_veneer_01), [carpet](https://polyhaven.com/a/dirty_carpet), [fabric](https://polyhaven.com/a/denim_fabric_04), [painted plaster](https://polyhaven.com/a/painted_plaster_wall), [grey plaster](https://polyhaven.com/a/grey_plaster_02), [cracked plaster](https://polyhaven.com/a/worn_cracked_plaster) and [brick](https://polyhaven.com/a/red_brick).
- [ambientCG](https://docs.ambientcg.com/license/) supplies the CC0 maps for [cork](https://ambientcg.com/a/Cork003) and [packaging paper](https://ambientcg.com/a/Paper005).
- Three.js and its addons are distributed under the MIT license. The simulated desktop and applications are fictional recreations of period conventions.

- [Footsteps on different surfaces](https://opengameart.org/content/footsteps-on-different-surfaces) by congusbongus, derived from [swuing](https://freesound.org/people/swuing/sounds/38873/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The boots are filtered and pitch shifted in real time. See steps/credits.txt.
