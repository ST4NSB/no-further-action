# Office

The seventh floor of Meridian, Chicago. Friday, October 22, 2004 at 9:00 PM.

The 336 square metre floor has sixteen open workstations and a private director's office. Follow the central aisle east past the additional desks. The kitchen and restroom are on the right, with the archive on the left. One restroom stall is open. The other stalls and the appliances are scenery.

## Play

Use desktop Google Chrome with hardware acceleration, WebGL 2 and a mouse. Install Node.js 18.17+ and run these commands from this folder.

```sh
npm ci
npm run dev
```

Open [the office](http://127.0.0.1:5173). If the local server is already running, just open the link. On Windows, use npm.cmd if PowerShell blocks npm.ps1.

Choose **Enter office**. Walk with WASD, hold Shift to run, turn with the mouse and press Escape to release the pointer. Find the UV flashlight on Michael Bennett’s desk 04, click it to collect it, then press F to toggle it. The office starts dark. The switch beside the exit powers the open office, director’s office, corridor and warm desk lamp. Find the conference switch just inside its doorway on the right. Kitchen, archive and bathroom switches are beside their doors in the corridor. Aim at a switch and click when prompted. Johan’s working CRT is at desk 05 and starts off. Click its screen to power it and enter the desktop. It stays powered when you leave the desk.

Open **Records** to review assigned cases in order, or **Email** to read the inbox. Both apps fill the desktop above the taskbar. Open the second app from **Start** and use the taskbar icons to switch between them. The clock advances only when an assigned review is submitted. Escape or **Leave computer** returns to the office. Click Resume if Chrome requires a fresh gesture for pointer lock.

At the archive cabinet, enter the four-digit case number and press **Enter**. Use **←** and **→** to change pages, **Space** to flip a supported page and **Esc** to return the folder to the cabinet. Archive files stay there. If you recover the folded letter, press **L** to inspect it anywhere.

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
- **render.js** uses Three.js with cached directional and spot shadows, an indoor reflection probe, baked directional irradiance, depth-based ambient occlusion, screen-space colour bounce, shadowed volumetric scattering, multi-scale bloom, tone mapping, lens distortion and FXAA. It caps the drawing buffer at 1920 x 1200. The switches in **switch.js** independently change lighting, indirect fill and reflections. **occlusion.js** bakes a static density volume for soft contact shadows. **street.js** builds the intersection, street lamps, trees, surrounding buildings and skyline in world space with instanced geometry. **windows.js** renders planar reflections on the glass and **profiles.js** provides extruded frames and curved blinds. **rain.js** places a static water film on the facade by intersecting the camera ray with the glass. Small highlights and refraction follow the pane as you walk past. The street is deliberately empty of vehicles. Windows on neighboring buildings use parallax shading. At rest the camera uses four additional subpixel samples, resetting accumulation after each movement. If adding moving lights or furniture, update the shadow maps and refresh the probe as needed.
- **player.js** handles movement and circle-to-box collision. **main.js** manages pointer lock, raycasting, eased camera transitions, input routing and redraws. Set the dirty flag after a visible change. **sound.js** synthesizes ventilation, electrical hum after a user gesture and plays filtered shoe recordings from **steps/**.
- **computer.js** paints an 800 × 600 logical desktop at double resolution onto a Three.js texture. Add an app to the launcher, draw its contents and use `hit` for clickable rectangles. Monitor UV coordinates map to this logical canvas. Use `computer.key` for keyboard input.
- **sites.js** contains the browser's page registry. Add a hostname key with title, short directory label, brand, tag, color, accent and an items array. Each entry is `[heading, body, optionalDestinationHostname]`. The directory discovers registered sites. For custom layouts extend the page renderer in computer.js. Link targets use registry names without protocols.

- **materials.js** loads the local material maps. **wear.js** blends wall damage and scuffs in world space and adds cracks and chipped paint. The document layouts, labels, ambient sounds and UI are created in code.

## Materials and licenses

All material images are local. No external service is needed during play.

- [Poly Haven](https://polyhaven.com/license) supplies the CC0 maps for [oak veneer](https://polyhaven.com/a/oak_veneer_01), [carpet](https://polyhaven.com/a/dirty_carpet), [fabric](https://polyhaven.com/a/denim_fabric_04), [painted plaster](https://polyhaven.com/a/painted_plaster_wall), [grey plaster](https://polyhaven.com/a/grey_plaster_02), [cracked plaster](https://polyhaven.com/a/worn_cracked_plaster), [asphalt](https://polyhaven.com/a/asphalt_02) and [brick](https://polyhaven.com/a/red_brick).
- [ambientCG](https://docs.ambientcg.com/license/) supplies the CC0 maps for [cork](https://ambientcg.com/a/Cork003) and [packaging paper](https://ambientcg.com/a/Paper005).
- Three.js and its addons are distributed under the MIT license. The simulated desktop and applications are fictional recreations of period conventions.

- [Footsteps on different surfaces](https://opengameart.org/content/footsteps-on-different-surfaces) by congusbongus, derived from [swuing](https://freesound.org/people/swuing/sounds/38873/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The boots are filtered and pitch shifted in real time. See steps/credits.txt.
