# Office realism review

## ENV-04, ENV-05 and REAL-04 · integrated build

[Compare the room switches](circuits/index.html) or [compare the renderer before and after integration](index.html). The original preview below is retained as a historical comparison.

|Circuit|Mount|Coverage|
|---|---|---|
|Office|Beside exit|Open desks, director, corridor, key spot and desk lamp|
|Conference|Right wall inside doorway|Two bays and meeting spot|
|Kitchen|Corridor beside entry|Four bays and kitchen spot|
|Storage|Corridor beside entry|Four bays and archive spot|
|Bathroom|Corridor beside entry|Two bays and mirror response|

The room bounds in `circuits.js` assign the 22 panel lights, four shadowed spots, ceiling strips, fluorescent glow and reflected rectangles. The exterior remains unswitched. The CRT and its spill turn on with the first screen interaction. This leaves the separate physical power button and boot sequence to PC-02. The C++ baker traces seven source groups through two diffuse bounces. At runtime a switch changes the exact integer sum of squared probe samples, updates the GPU volume and refreshes the room cube and planar glass. The cube still uses a single viewpoint. Door spill comes from the existing geometry and shadow maps.

**Validation.** `node tools/circuits.mjs` clicked each switch twice from a walkable position. Five interior probes and four doorway probes were recorded for all [32 states](circuits/probes.json). All interior samples passed the 0.008 darkness test with their local circuit off and cleared it when lit. With only the main switch on, kitchen doorway luminance was 0.00780 and interior luminance was 0.00057. The 20 HDR comparison frames cover all off, only local on, only local off and all on. The viewer loaded 120 comparisons and all 20 room images.

**Performance.** The first implementation sampled seven volumes on the GPU. Combining them at switch time reduced the RGB texture from 65.0 MB to 9.3 MB, with about 112 MB retained in CPU arrays. Switching incurs a one-time volume upload and probe capture. Median frame times in ms below use the original camera protocol. The older shared switch left the task lamp and CRT on. Only the fully lit column is directly comparable to that baseline.

|View|Previous assets lit|Seven slabs lit|Integrated lit|Integrated all off|CRT alone|
|---|---:|---:|---:|---:|---:|
|Cooler|10.0|11.6|10.5|9.7|10.1|
|Office|10.6|11.8|12.4|10.6|9.4|
|Desk|10.7|13.1|12.1|12.7|10.6|

The single volume improved five of six all-on and all-off medians versus [the seven-slab run](multi/timings.json). The office lit median rose by 0.6 ms. See [final samples](integrated/timings.json) for p90 and raw values. The previous asset-only build remains faster in the lit views. The 1080p turn check measured 98 fps before circuits, 80 fps with seven GPU slabs and 96 fps after combining them. These are individual runs.

## REAL-01 · baseline and asset standard

Use metres, preserve object origins and blockers. Inspect from the aisle and at arm's length under both switch states. Use profile geometry for silhouette, real clearances for handles, and small radii on exposed edges (1–4 mm on stamped parts). Use maps for grain or shallow relief. Keep colour in sRGB and normal, height and roughness in linear data. Match repeats across channels and check cropped strips. Aim for matte paper and cloth, satin laminate, dielectric paint and ABS, conductive exposed hardware only. Keep wear near handled surfaces. Transparent vessels need separate shell and fill, a visible liquid boundary and grazing highlights that dim with the room. Keep the existing probe, AO volume and shadow passes. Check HDR, frame cost and navigation after changes.

|Priority|Area|Observation and action|Estimated marginal cost|
|---|---|---|---|
|1|Geometry|Opaque jug has interpenetrating rings, no socket and a black slab under the taps. Rebuild as continuous moulded surfaces with a recessed bay.|~10k triangles and several local batches|
|2|Rendering|The desk lamp dominates dark mode. Two vignettes bury peripheral details. Bright keyboard edges bloom, and the carpet shows noisy contact shading. Reduce stacked darkening, near-field AO noise, colour fringe and veiling light. Keep broad baked bounce and existing soft shadows.|Same pass count, negligible expected change|
|3|Materials|Hot desk reflections obscure grain. Carpet tile brightness competes with the chair. Match nap, roughness and normal strength. Preserve woven seat silhouette and stitched piping.|Uniform changes and existing maps|
|4|Materials|Washroom strips change colour UV repeat without adjusting relief. Grout shines like glaze. Separate relief from albedo and align repeats.|One more texture lookup for tile roughness|
|5|Geometry|Archive pull mounts look like solid blocks, label sits on a thick pad. Coffee pot has a circular rim with no pouring lip and a featureless lid on the brewer.|Local profiles, reuse materials, under 15k added triangles|
|6|Rendering|One static lit reflection probe serves the whole building. Night scales it down but retains light shapes. Attenuate occluded highlights. Room-specific probe state depends on ENV-05.|Avoid an additional scene capture|

The CRT already has a profiled cradle, curved glass and perforations. Keyboard caps have sculpted dishes and mapped legends. Keep these, desk edges, door trim, window blinds, plumbing, paper stacks and stationery in place. The lit desk and screen persist with the current shared switch off. Treat these frames as low light, not final all-off gameplay. Simple prop-by-prop substitutions outside this batch remain with Terra.

## Earlier asset and preview results

Open [the comparison viewer](index.html) locally to compare 12 matched cameras with the overhead lights on and off. The left side shows the earlier version. Drag the divider or use the arrow keys on the slider.

- **PROPS-05** uses a 2.5 mm blue shell, separate liquid with a raised meniscus, a socket, levers, drip grate, vent slats and satin ABS panels. The room remains visible through alpha blending. Refraction samples the existing room probe, so close objects behind the jug do not bend accurately. The reference capture isolates the first cooler pass before the liquid gained a second visible side and before the rebake.
- **REAL-02** reduces laminate glare, cloth and plaster relief, and carpet nap contrast. The two floor spans now use the same two metres per repeat. Printed sheets use a subdued fibre normal. CRT glass and painted frames have lower metallic response. Carafe glass shares the refraction shader. Tile height and roughness share an aligned data texture, including cropped strips.
- **REAL-03** replaces archive drawer studs with four mounting points per pull, stamped feet, folded label channels and a top lock. The coffee maker gains a pouring lip, hinged fill lid, vents and lift tab. The cooler blocker and all furniture origins are unchanged. Rebuilt the shared lighting data from 1,025,491 opaque triangles and 22 panel depth layers.
- The earlier **REAL-04** [preview patch](REAL-04.patch) records the first pass against the shared switch. Its bounce, AO, reflection, shadow, exposure, colour and lens changes have since been integrated with the room controls. Do not reapply it to the current renderer.

### Frame cost

Each cell gives median / p90 milliseconds. Headless Chrome, ANGLE D3D11, Radeon RX 7700 XT, 1100 × 650. Each pose has five warm-up frames and 20 measured small yaw steps with a synchronous one-pixel readback. Still captures include four refinement frames outside timing. Durations include synchronization and are not a display refresh measurement.

|View|Original|Cooler only|Updated|Updated repeat|REAL-04 preview|
|---|---:|---:|---:|---:|---:|
| cooler-on | 8.7 / 9.6 | 8.5 / 9.3 | 10.0 / 10.6 | 11.1 / 11.6 | 11.1 / 11.7 |
| office-on | 9.5 / 10.2 | — | 10.6 / 12.7 | 10.5 / 11.4 | 10.5 / 11.4 |
| desk-on | 9.9 / 10.8 | — | 10.7 / 11.6 | 11.3 / 12.0 | 10.2 / 11.4 |
| cooler-off | 8.0 / 9.4 | 9.9 / 10.6 | 10.2 / 11.5 | 10.8 / 11.5 | 8.4 / 9.3 |
| office-off | 8.8 / 10.0 | — | 11.2 / 12.6 | 9.8 / 10.6 | 9.5 / 10.5 |
| desk-off | 10.3 / 12.5 | — | 10.8 / 12.4 | 11.2 / 11.8 | 10.1 / 11.8 |

The updated build was slower across the sampled views. The close cooler adds three transparent batches with four surface draws and filtered probe lookups. Paper and grout add texture samples. The cooler-only change varied from −0.2 ms lit to +1.9 ms dark. A run during the C++ bake reached 13.4 ms at the dark desk and was discarded. Two idle runs still differed by up to 1.4 ms for a given pose, including views away from the cooler. These measurements do not isolate a single cause. The preview adds no render passes and its timings overlap that variation. The separate 42-frame 1080p turn in the project check measured 98 fps.

### Reproduce

Run `npm run dev` and then `node tools/astra.mjs current` in another terminal. Both accept the same optional PORT environment variable. Append camera names to restrict the run. Raw timings accompany each capture set. The original cooler, cabinet and brewer views were recaptured before edits to include the full cooler and details at arm's length. The preview used the same dev bundle settings with only the three patched modules replaced. Set ASTRA_BUNDLE to an alternative dev bundle path to replay that comparison without changing the running server.

Validation passed for the production build, GPU lighting texture removal and restoration, HDR samples, collisions, reachability, wall switch, computer navigation and return to walking. The viewer loaded all 72 combinations of camera, lighting and comparison mode.
