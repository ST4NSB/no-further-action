# Astra 6.3 implementation and verification

## Playing the changes

Collect the [UV torch on Michael’s desk 04](torch.png) and press **F**. The stall clue uses custom strokes with varying pressure and proportions. The bathroom circuit, beam angle, distance, solid obstacles and depth buffer control its visibility. Neither pickup nor the clue awards a secret.

Click the [archive cabinet](cabinet.png) and [enter the four-digit case number](drawer.png). All four folders are available at shift start. Closing the folder returns it to the cabinet. Only the folded letter can be carried away. Use the arrow keys or buttons to change pages, **Space** to flip the drawing, and **Esc** to return to walking. Scroll the transcript with the mouse wheel or page keys.

[Interview and transcription](interview.png) · [Drawing](drawing.png) · [Pencil arrow](reverse-lit.png) · [Lit with UV](reverse-lit-uv.png) · [Dark without UV](reverse-dark.png) · [Dark with UV](reverse-uv.png)

The inspection view layers a textured A4 canvas, page edges, folder and reference tab over the blurred office. The paper samples the existing light volume at the held position. The drawing’s reverse uses one darkness condition for physical ink, transcription and discovery. Ordinary transcripts remain readable. Document text comes from the existing NAR-03 through NAR-07 Markdown files. The supporting case-page dates are presentation details chosen for this implementation.

Click the [conference palm](plant.png) to recover the folded paper, then press **L** or click again to [inspect the letter](letter.png). Only inspection awards its secret. After retrieval, **L** works in every room. The plant reuses the office palm geometry and soil with a small folded corner showing. The glass-side conference chairs use tighter collision bounds so the walking route remains open. No furniture was moved.

## Bathroom visibility

| Bathroom circuit | UV off | UV aimed at writing |
| --- | --- | --- |
| On | [Hidden](lit.png) | [Hidden](lit-uv.png) |
| Off | [Hidden](unlit.png) | [Visible](unlit-uv.png) |

[Peripheral sweep](sweep.png) · [Pointed away](away.png) · [Behind divider](blocked.png)

## Desktop update

[Records](../pc/records.png) and [Email](../pc/email.png) now fill the work area. Each running app has its own icon and taskbar button. Open the other app from Start or minimize to the desktop. Switching preserves the selected case, message and review state. Helen’s briefing is marked Important and dated Today on 22 October in the game. The original delivery date remains after midnight.

## CRT comparisons from the initial rendering pass

Each pair uses the same camera pose and light circuits at 1440 × 900. The former shader boosted whites before the scene film curve and squeezed vertex positions near each edge. The new shader compensates for that curve in linear light, sets a lower white level in darkness and reduces reflections and scanline modulation. The screen retains a small glass bow with a revised rim and power-button surround. The local light spill is lower. The same 1600 × 1200 canvas, 800 × 600 interface coordinates and mesh UV raycast drive display and input.

| View | Original | Revised |
| --- | --- | --- |
| Focused, lights on | [Before](before/focus-lit.png) | [After](after/focus-lit.png) |
| Focused, lights off | [Before](before/focus-dark.png) | [After](after/focus-dark.png) |
| Walking, lights on | [Before](before/walk-lit.png) | [After](after/walk-lit.png) |
| Walking, lights off | [Before](before/walk-dark.png) | [After](after/walk-dark.png) |
| PC off, lights on | [Before](before/off-lit.png) | [After](after/off-lit.png) |
| PC off, lights off | [Before](before/off-dark.png) | [After](after/off-dark.png) |

At pixel (610, 280) in the search field, RGB changed from (238, 239, 240) to (216, 217, 218) in the lit office and (186, 187, 188) in darkness. The minimum green channel in the main heading region fell from 94 to 52 and 46 respectively. These are screenshot samples, not calibrated luminance measurements.

## Verification

- Production build passed. The project regression script ran in a separate output directory to preserve earlier QA images. GPU lighting, HDR checks, routes, switches, PC use and return to walking passed. Its short 1080p sample reported 38 fps. No matched pre-change performance benchmark was available.
- The original regression script stopped at the former workstation approach, now inside a chair collider. Updated it to exercise Johan’s current desk, the active Records and Email apps and additional route targets. The old prototype desktop checks remain in the legacy branch.
- Chrome physical tests passed for all four folders, literal interview content, page and side changes, Escape, both discovery orders, no awards for retrieval alone, repeats, lit and dark UV combinations, post-review discovery and New game reset. Tests use controlled camera poses with real input and a separate collision-grid traversal from the entrance.
- Chrome CRT tests passed at [1100 × 650](search-1100.png) and [960 × 900](search-960.png), including power-on, Records input, electronic MED-0187 without a secret, close, minimize, taskbar restore and Escape.
- Shift, independent secrets, workstation numbering, workstation interaction, movement and UV, Records and Email UI, review reset and settings persistence tests passed.

## Files and handoff

- Added `ink.js`, `paper.js` and `inspection.js` for artwork, document rendering, retrieval and inspection. Updated `build.mjs`, `index.html`, `main.js`, `uv.js`, `office.js`, `rooms.js` and `props.js` for assets, input, lighting and placement.
- Updated `computer.js`, `hardware.js` and `render.js` for the CRT, and `shift.js` and `records.js` for secret state, fresh shifts and Michael’s full name.
- Added `tools/crt-test.mjs`, `tools/crt-views.mjs`, `tools/physical-test.mjs` and this screenshot set. Updated `check.mjs`, `tools/shift-test.mjs`, `tools/records-smoke.mjs` and `tools/records-ui-test.mjs`.
- **Terra Medium** can read `shift.secretCount` from the shared Records shift. The review subscription still receives review events only. Secrets do not affect `shift.canLeave`. Review checkpoint reads and writes were removed to meet the fresh-game requirement. Existing settings remain persistent. No changes were made to application navigation, search matching or decision rules.
- **Integration limit** — this checkout has no separate ending screen or exit handler consuming the shift. The count is available on the shift and eligibility was tested. Displaying it in a future ending remains unverified. The deferred scene-wide graphics and performance pass was left untouched.
