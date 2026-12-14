# Graphics update and verification

## Released baseline

GitHub main 305924c97162291d354c3b15150b866e8beefb62, public Sites v2, static source 8e9aaebccd9dd260d67d9b05210f957fe5534fc3. The dist comparison matched apart from line endings. These revisions retain all original per-material, light and shader constants.

- Three r170 high-performance WebGL, 64 degree camera, 0.045–235 m, CSS viewport times min(max(1.4, DPR), 1920/width, 1200/height). Half-float mipmapped HDR with depth, no MSAA. FXAA, sharpening and vignette, four stationary accumulation samples after the first frame. PC skips final AA and accumulation.
- Static PCFSoft maps on first render, 12-tap custom filter, 4096×2048 sun covering ±10 by ±5 m (0.1–35 m), five 1024² spots. Baked density, panel shadows and irradiance, PBR roughness, wear, edge normals and local reflections. Original scan dimensions, anisotropy 4, document and CRT maps 8.
- 384² half-float cube faces (0.08–60 m, intensity 0.56) on lighting changes. Live 768×480 mirror, cached 768×448 window and two 576×320 partitions, zero multisampling. Pose thresholds 0.084 radians and up to 0.057 m. Static batch, doorway and exterior frustum culling.
- Exponential fog 0x244061 density 0.02, 12 volume steps, 12 screen-space occlusion/bounce/halo taps, six veil levels, original tone curve and grain. 12,500 GPU rain points, animated beads and trails, six glass blur offsets, original street wetness and ripple shader. Uncapped requestAnimationFrame with dirty rendering, weather-only requests at 30 Hz when the exterior layer is enabled.

## Changes

Settings is shared by the title screen and pause menu. Changes apply immediately. The versioned browser preference stores validated values, independent of sound, mouse sensitivity and shift state. An unmatched combination displays Custom. The FPS choices are Unlimited, 30, 60 and 120. Restore Defaults affects graphics alone.

| Setting | Default | Medium | Low | Very Low |
|---|---:|---:|---:|---:|
| 3D scale | 100% | 80% | 60% | 40% |
| Shadow side divisor / taps | 1 / 12 | 2 / 8 | 4 / 4 | 8 / 2 |
| Planar target scale | 100% | 75% | 50% | 37.5% |
| Rain points / glass offsets | 12500 / 6 | 8500 / 4 | 5000 / 3 | 2500 / 2 |
| AO, bounce and halo samples | 12 | 8 | 4 | 0 |
| Atmospheric steps / veil levels | 12 / 6 | 8 / 4 | 5 / 2 | 3 / 0 |
| Scan side length | Full | Full | Half | Quarter |
| AA | FXAA + refinement | FXAA | FXAA | Off |

All presets are uncapped. The 3D scale moves in 10% steps. The PC returns to the released resolution and HTML interfaces remain independent. Shadow targets are rebuilt only when dimensions change. The new options share shader programs. Reduced scans reuse a single source per image across material clones, retaining decoded originals for immediate restoration. Download sizes are unchanged. Lower modes soften signs and shadows, reduce reflected detail and can show shimmer, particularly without AA. Reflections on window glass tolerate more movement before recapture. The mirror stays synchronized.

The v2 game rendered the room but omitted Johan from the mirror. To satisfy the player-reflection requirement, this update restores the existing procedural model recovered from the project’s local bake export, consistent with the earlier project audit. This is a deliberate visual correction even on Default. Layer 3 is visible only to the mirror. It adds 14 calls and 37,116 triangles in the measured mirror view. The mirror now submits 610 calls and 2,900,290 triangles on Default, compared with 285 calls and 1,588,580 triangles in the lit office. Tight pane bounds skip offscreen captures. Existing batching, baked lighting, camera distances, shadow coverage, cube probe, audio, ripple and trail animation remain. There is no shadow-off switch or separate fog, puddle, lighting or geometry switch. The static depth maps also drive atmospheric visibility, and further splits lacked independent profiling evidence.

The simulation runs at browser cadence while the limiter schedules draws. Movement uses bounded collision substeps for slow frames, with a 250 ms maximum catch-up. Extended stalls can still lose simulation time. Interaction queries share the centre ray, reuse scratch vectors, skip idle UV checks and avoid rewriting unchanged prompts.

## Measurements

Windows, AMD Radeon RX 7700 XT, Chrome 158.0.8127.108 headless with ANGLE D3D11, local development bundle, 1100×650 CSS pixels, original buffer 1540×910. The existing tools/perf01.mjs harness synchronizes each render with a one-pixel readback. Each row aggregates 12 timed frames after two warm-ups in each of nine equally weighted views. The FPS column is 1000 divided by mean render time, a throughput estimate. Actual displayed FPS depends on refresh, input and idle redraws. Load is navigation to the development hook. Submission includes driver waits. CPU utilization, isolated GPU timings per effect, physical VRAM and long-session leaks were not measured.

| Build | Mean ms | FPS | p95 ms | Max ms | Submission ms | Load s |
|---|---:|---:|---:|---:|---:|---:|
| Released | 8.48 | 117.90 | 15.70 | 18.60 | 4.58 | 16.59 |
| Default | 8.39 | 119.18 | 12.40 | 26.70 | 4.24 | 18.07 |
| Medium | 9.19 | 108.81 | 19.60 | 21.40 | 5.95 | 14.77 |
| Low | 7.61 | 131.35 | 15.00 | 28.60 | 4.91 | 14.65 |
| Very Low | 7.00 | 142.89 | 14.20 | 24.20 | 4.82 | 14.49 |

| Mean ms | Office off | On | Conference | Kitchen | Mirror | Archive | Window | Document | PC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Released |11.57|10.04|8.24|6.34|15.77|6.82|4.03|5.62|7.91|
| Default |10.23|10.13|9.55|7.57|12.16|6.11|4.07|6.10|9.60|
| Medium |10.18|10.23|9.49|6.76|18.89|7.21|4.08|4.93|10.97|
| Low |11.07|8.42|7.52|5.93|14.14|6.06|3.44|4.01|7.92|
| Very Low |8.50|7.52|7.43|5.12|15.02|5.13|2.24|3.75|8.27|

The released run used the full screenshot sweep. Updated runs used QUICK=1 and PRESET with identical timed views and fewer intervening screenshots. Runs overlapping other browser suites were excluded. Short runs vary substantially, especially the mirror. Medium was slower overall at this viewport. Default's small mean difference is inconclusive.

A second test in one 1920×1080 session used tools/graphics-benchmark.mjs with forward and reverse preset order. Each view averaged two sets of 30 synchronized frames after five warm-ups each.

| Mean ms | Office | Mirror | Rainy window |
|---|---:|---:|---:|
| Default |11.04|14.94|4.37|
| Medium |8.17|13.37|3.43|
| Low |6.54|10.75|2.32|
| Very Low |6.27|12.03|1.80|

Lower pixel workload helps most in the office and window views. The extra geometry pass limits mirror gains. No weaker physical computer or mobile device was available. No guaranteed 30 or 60 FPS claim is made.

## Verification and release

- Chrome passed tools/graphics-test.mjs locally and against the public URL. Presets changed buffer dimensions, Custom survived reload, pointer lock and Web Audio initialized, pause settings worked, Restore preserved volume and sensitivity, and Low survived New Game. Three local cycles ended with identical renderer counts of 525 geometries, 197 textures and 28 programs. Invalid and partial graphics records fell back to Default.
- tools/graphics-secrets-test.mjs passed all presets plus a capped Custom configuration. The drawing remained concealed under light and revealed in darkness. UV visibility followed the torch with bathroom power both on and off. Reviewed representative room, rain, mirror and UV screenshots. Tests used camera positioning and development hooks. Full manual narrative QA, every computer application and long play sessions remain unverified.
- Shift, phase 2 gameplay, torch pickup and circuit checks passed, covering switches, HDR, archive inspection, review submission, clock progression, exit and reset. The benchmark entered the working PC. No progress persistence was added.
- npm run build succeeded with unchanged dependencies. Updated README and preserved the public title and audience. Published [No Further Action](https://no-further-action-demo.safealbatross4.chatgpt.site/) on ChatGPT Sites via Cloudflare, version 3, static source 49d85a4e3fe2b113a4a193c69461ad4c87ab63a5. The production module uses a content-hash query. Live checks matched 34 files byte for byte including the bundle, lighting, textures and sound. Two license/credit files differed only in line endings. HTML matched after excluding Cloudflare’s injected script and normalizing line endings. The previous Sites version and local recovery/pre-graphics-305924c branch remain available.
- At 540×430 the settings panel scrolls with persistent action buttons. A forced-redraw test at that size counted 55, 109 and 217 draws in approximately 1.8 seconds at the 30, 60 and 120 caps, versus 302 uncapped. Movement across all frame rates was not quantitatively benchmarked.
