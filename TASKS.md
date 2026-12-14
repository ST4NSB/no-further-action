# 2004 Records Audit and Review demo backlog

## Confirmed scope

- The player is Johan Lenonian, a Records Review Officer who prefers night shifts permitted by his employer. He audits records submitted by residential childcare, elderly care, supported living and other residential care facilities. The department is the Records Audit and Review Department. The setting is an ordinary residential care organisation's administrative office in 2004. The demo has no music.
- The demo is grounded psychological and institutional horror. Unease arises from documents, inconsistencies and administrative decisions. The office stays physically stable apart from normal player interactions. Exclude monsters, enemies, chases, jumpscares, independently moving objects, supernatural environmental changes, unexplained footsteps, electrical failures, paranormal computer glitches, voices addressing Johan and scripted horror events after reviews. The full-game concept of patients apparently addressing Johan is outside the demo.
- Start by the existing entrance with office lighting and Johan's computer off. Locate the workstation, switch on the computer, read intranet summaries, find matching four-digit folders and submit the three reviews in order: 0246, 0247, then 0248. Later assigned cases stay locked until the preceding case is submitted. Approve records an approved outcome; Return for Review requires a shared reason and records a returned outcome. Both count equally, advance time and trigger a checkpoint. Physical folder inspection is encouraged but is not required. Keep all four folders accessible from the start. Intranet search can find two optional read-only records, 0261 and MED-0187, including normalized numeric references without the MED prefix.
- There are exactly two optional secrets. The reverse of the 0248 drawing is readable in darkness without UV. The conference plant conceals the separate MED-0187 copy. The UV stall note is a clue, visible only with the bathroom lights off and UV illumination reaching the note, with forgiving beam coverage. Both secrets can be discovered independently throughout the shift without affecting reviews or exit eligibility.
- Night, rain and heavier fog persist throughout the shift. Time advances from 21:00 to 02:00 across three successful assigned reviews. Each submission creates an automatic checkpoint. All existing intranet records are searchable from the start. Only assigned reviews are editable. The analog clocks and computer display the hour. Three submissions unlock the option to leave through the existing door. Ending content depends only on the secret count. There is no deadline, decision grading, punishment or story branching.

## Existing office is fixed

Preserve room dimensions and positions, walls, doors, windows, desk positions, furniture arrangements, conference room, bathroom, kitchen, archive and all existing navigation routes. Adapt mechanics to the current geometry. Permitted small additions support the demo, including workstation numbers, paperwork at Michael's desk, the UV pickup, a window-side conference plant and hidden document, writing inside the existing stall, the framed quote, local lighting controls and restrained atmosphere. Use the existing filing cabinet and exit. Before any significant change, report the exact conflict and request owner approval. Do not assign general office redesign or layout improvements.

## Implementation baseline

- `player.js` and `main.js` provide walking, looking, collision, pointer lock and a spawn near the entrance. The player movement inspected is ground-bound. Mouse aiming, wall-switch interaction, CRT focus, hit mapping and return-to-walk handling already exist. Reuse these entry points.
- `props.js` places the only interactive screen at the desk centered at x = 7.03, z = -2.35. Johan uses desk 05; Michael’s UV flashlight and paperwork are at desk 04. The director’s desk is unnumbered.
- Independent room lighting, baked bounce, darkness sampling and the asset realism pass are complete. Reuse the saved audit and current circuit implementation. Existing rain on glass remains a visual foundation.
- The existing CRT has focus, click mapping and a physical display. The records and email UI and standalone shift state exist. Integration, physical power-on, authoritative clock updates, Continue and checkpoint persistence remain separate work. Extraneous time readouts were already removed.
- The existing room geometry includes the conference table, filing furniture, a bathroom stall that is already open and an existing bathroom mirror. The current cabinet and paper art are scene props. The retrieval, document navigation, conditional transcription and secret logic are new. Existing sound code supplies ambience, footsteps and switches.
- These statuses come from source inspection. The previous production build was verified to enter play. See the work items for current verified completions and partial features. Reuse earlier rendering and navigation checks, replacing only assertions tied to superseded prototype behavior.

## Work items

Dependencies are prerequisites for integration. Independent drafting and asset work can proceed earlier. **Partial** means a usable foundation exists. **New** means the requested behavior or content was not present in the inspected implementation. Routes are proposals, not issued assignments. Sol records the complete execution assignment before dispatch and chooses the least expensive suitable route. Before implementation, verify active model and effort through authoritative session metadata. Stop for a confirmed mismatch and ask the user to confirm if session metadata cannot verify the settings. Routes use project aliases. Use exactly one standard reasoning effort per lower model: Luna Low, Terra Medium and Sol Medium. Astra 6.3 Medium is the preferred Astra route. Astra High or Extra High requires a justified single task and explicit owner approval. Do not alternate Low and Medium for a lower model. Sol alone assigns or reassigns work.

### Feature-bundle execution policy

Group closely related dependent implementation tasks into one assignment and one session under the same model, rather than dispatching separate models that wait on one another. Keep individual IDs and acceptance criteria for traceability. Choose the least expensive model capable of the entire bundle; if a specialized rendering task is inseparable from UI work, use Astra Medium for both. Execute internal prerequisites in order within the session. Independent content or foundational work may remain separate, but finish required external prerequisites before dispatching a dependent bundle. Do not dispatch blocked sessions. Avoid merging unrelated features merely because they share a common dependency. Completed work is not reopened unless a new regression or explicit correction requires it. High/Extra High remains a single-task exception, not a bundle.

| ID | Task | Dependencies | Current status | Suggested route | Acceptance criteria |
| --- | --- | --- | --- | --- | --- |
| **ENV-01** | Verify and label workstations | — | Partial (labels implemented; objective HUD pending) | Terra / medium | Use stable, consistent number-only plates in the same position and orientation, above any books. Johan uses desk 05 and Michael desk 04; the director’s desk is unnumbered. Keep the existing working CRT desk and share Johan’s number with the objective HUD. |
| **ENV-02** | Place conference plant | ENV-01 | New | Terra / medium | Place one plant by the conference windows at a reachable point without moving the table, chairs or other furniture. The player must reach it using existing walk routes; jumping is removed. |
| **ENV-03** | Dress Michael's desk | ENV-01 | Partial (paperwork added; visual review pending) | Astra / medium | Add noticeably more plausible case paperwork to the assigned desk. Existing desk position and aisles stay clear. Leave space for the UV pickup. |
| **ENV-04** | Plan independent room lighting | — | [Complete](audit/README.md) | Astra / medium | Map fixtures to main office plus conference, kitchen, storage and bathroom. Define switch attachment, circuit state and how the existing baker and renderer isolate direct light, bounce, reflections and emissive fixtures. Preserve roof and wall geometry. |
| **ENV-05** | Implement circuits and darkness | ENV-04 | [Complete](audit/README.md) | Astra / medium | Map independent circuits for the office, conference, kitchen, storage and bathroom. Preserve the completed direct, indirect, emissive and reflection controls and the all-off initial state. Reuse the surrounding-light state for document inspection. |
| **ENV-06** | Tune grounded office atmosphere | ENV-05 | Partial | Terra / medium | Use existing furniture, CRTs, carpet, ventilation and ceiling grid. Tune cold fluorescents, slight wear and discolouration, dark windows, reflections and modest administrative dressing at existing surfaces. No changes driven by case completion except documentary and clock state. |
| **EXT-08** | Tune rainy night exterior | — | Partial | Terra / medium | Add visible rain and stronger fog to the existing exterior. Retain existing architecture and office window dimensions, keep the wet glass attached to each pane, and validate reflections and motion. Existing exterior geometry stays in place and the night remains fixed. |
| **REAL-01** | Audit scene realism and rendering | — | [Complete](audit/README.md) | Astra / medium | Review representative views in normal office lighting and darker conditions. Assess proportions, geometry, UVs and textures, material response, asset consistency, indirect light, reflections, contact shadows, shaders and post-processing. Produce a ranked list by visible benefit and measured or estimated cost. Separate geometry, material and rendering fixes. Capture repeatable camera and performance baselines and propose the asset standard before broad edits. Routing reason. Cross-checking the existing baked and real-time passes against asset defects requires rendering diagnosis across subsystems. |
| **PROPS-05** | Make the water cooler the reference asset | REAL-01 | [Complete](audit/README.md) | Astra / medium | Refine the existing cooler in place. Model the translucent blue plastic shell with believable thickness, a distinct water volume and waterline, and plausible transmission, refraction, roughness and highlights. Improve the jug connection, beige casing, seams, taps, drip tray, ventilation grille and subtle wear. Show matched before-and-after views in normal and low light and record the cost. Routing reason. The layered water and plastic must read correctly through the current WebGL renderer and its reflection and lighting passes. |
| **REAL-02** | Establish and apply the office material standard | REAL-01, PROPS-05 | [Complete](audit/README.md) | Astra / medium | Apply the cooler benchmark to representative wood or laminate, fabric, plastics, glass, metal, paint, carpet, tiles and paper. Improve base colour, roughness, metallic and specular response, normal maps, ambient occlusion, UV scale and seams, and transmission or refraction where appropriate. Limit wear to plausible handling and age. Show comparisons under matched conditions. Keep related material substitutions within the same feature assignment. Routing reason. Shared materials and shader responses need consistent calibration across scenes and lighting states. |
| **REAL-03** | Refine high-impact existing component geometry | REAL-01, PROPS-05 | [Complete](audit/README.md) | Astra / medium | Select a bounded batch of components from the audit. Review desks, chairs, CRTs, keyboards, cabinets, door and window details, kitchen appliances, bathroom fixtures, documents and supplies. Correct visible proportions, silhouettes, bevels, panel separation, thickness, seams, fasteners and functional details as justified. Use normal maps for detail that does not change the silhouette and keep related fixes within the same feature assignment. Keep object locations, architecture and walk routes fixed. Routing reason. Reserve this route for forms whose proportions or construction need substantial close-up work. |
| **REAL-04** | Improve lighting and image quality within the existing renderer | REAL-01, ENV-05 | [Complete](audit/README.md) | Astra / medium | Implement the highest-impact findings for bounced light, contact shadows, ambient occlusion, soft shadows, reflections, highlights, exposure, tone mapping and colour. Tune bloom, grain, vignette and chromatic aberration for restraint. Compare equivalent camera views in normal and darker conditions, capture frame times on the same setup, and investigate regressions. Use the existing renderer and architecture unless the owner approves a change. Routing reason. The work spans the C++ bake, runtime shaders, room circuits and post-processing. |
| **MOVE-01** | Grounded movement and running | — | Partial (jump removed; route verification pending) | Terra / medium | Keep movement ground-bound, with Shift to run. Preserve wall, furniture and doorway collisions and verify existing navigation routes. Do not add jumping. |
| **INT-01** | Extend object interaction | — | Partial | Terra / medium | Reuse existing ray and prompt handling for switches, computer power, cabinet, plant, pickup and exit. Prompts resolve by aim, distance and current interaction state. Escape returns the player from an interaction to walking when pointer lock is available. |
| **PC-02** | Power on Johan's computer | INT-01, ENV-01 | Partial | Astra / medium | Computer starts off with no desktop or emitted screen light. Physical power interaction boots it. Reuse CRT camera and click mapping. Keep other PCs off. No power-off interaction is required. |
| **PC-01** | Correct CRT rendering and application presentation | PC-02 | Partial (existing CRT; readability and edge defects reported) | Astra / medium | Diagnose emissive intensity, exposure, tonemapping, bloom, filtering, render resolution, colour management, screen mesh and UVs. Reduce washed-out brightness and fatigue, preserve subtle CRT curvature, fix warped edges, bezel gaps and texture spill, keep text sharp and mouse hit mapping aligned. Maximize all apps to the desktop workspace excluding the taskbar; eliminate wallpaper strips, clipping and inconsistent title bars. Use dark body text, comfortable off-white/light grey backgrounds, readable typography, spacing, headings, visible buttons and inputs, selected email/record highlights and distinct disabled/read-only states. Preserve the existing 2004 desktop, monitor and interaction flow. Check power-off glass, boot and focus transitions. Compare matched screenshots with lights on/off and check performance. Execute together with PC-05 and related computer integration in the PC bundle. |
| **PC-03** | Read-only internal email | PC-02, NAR-01 | Partial (computer UI; integration pending) | Astra / medium | Provide a read-only 2004-style inbox with sender-only message list on the left and selected message details on the right, the pinned archive instructions, ordinary correspondence and Michael's absence. Expose Helen's return request through a thread naturally accessible to Johan without entering Michael's account. No compose, send or branching actions. |
| **PC-04** | Assigned records interface | PC-02, GAME-01, NAR-04, NAR-05, NAR-06 | Partial (computer UI; integration pending) | Astra / medium | Show Johan Lenonian, Records Review Officer, and assigned references, statuses and completed count. Unlock the assigned cases sequentially, starting with 0246, and keep later cases locked through search until their predecessors are submitted. Present records and email as the two main apps. Keep prototype browser and productivity features outside the demo flow. |
| **PC-05** | Make record search discoverable and flexible | PC-04, PC-07, PC-01 | Partial (search exists; discoverability and normalization improvements pending) | Astra / medium | Add a clearly labelled Search Records section near the top, bordered input, visible Search button and guidance “Search assigned and archived records by reference number.” Support Enter, no-match feedback, distinct results and easy return to assigned reviews. Accept MED-0187, MED0187, MED 0187, med-0187, 0187 and 187; accept 0261 and 261. Normalize case, whitespace, hyphens and leading zeros; allow omitted medical prefix. Match normalized references exactly; show all matching records on numeric collisions. No broad fuzzy matching, hidden reference examples, autocomplete or unsolicited suggestions. Search from shift start, no permissions gates, preserve sequential assigned locks and read-only historical records. Searching never awards a secret. Execute in the same Astra Medium session as PC-01. |
| **PC-06** | Approve or return reviews | PC-04, GAME-01 | Partial (review checkpoint stores decisions; full checkpoint integration pending) | Astra / medium | Display “Consult the corresponding physical records in the archive before submitting your decision.” above the decision buttons. Approve without a reason; Return for Review only after selecting one of the six shared reasons. Display Approved or Returned for Review. Unlock 0246, 0247 and 0248 sequentially, including 0248 in any secret state. Folder inspection is not required. Each submission counts once, advances time and triggers a checkpoint; no grading. |
| **PC-07** | Read-only historical records | NAR-03, NAR-07 | Partial (computer UI; integration pending) | Astra / medium | Register approved 0261, reviewed by Michael Bennett with no further action, and closed MED-0187 with the specified dates and resolution. Neither record can be submitted or counted toward the shift. |
| **DOC-01** | Physical document inspector | INT-01 | New | Terra / medium | Show the held document on the left over a lightly blurred scene and the transcription area on the right. Reuse world interaction and return-to-walk handling. Keep readable prompts and clean exit. |
| **DOC-02** | Page and side navigation | DOC-01 | New | Terra / medium | Navigate a multipage folder and flip supported pages front to back. Each interview has its own page. Handle page bounds, orientation and prompts predictably. |
| **DOC-03** | Readable transcription | DOC-02, DOC-06 | New | Terra / medium | Show white text on black for the active page and side. Preserve authored omissions. Drive hidden text access from the same visibility rule as the render, including after paging or changing light. |
| **DOC-04** | Retrieve the hidden correspondence | INT-01, DOC-01, ENV-02, NAR-03, SEC-02 | New | Terra / medium | Inspect the conference plant and retrieve the copy under its soil from shift start. Reading the UV hint is optional. Open the copy through the shared inspector. Retrieval alone does not award Secret 2. |
| **DOC-05** | Retrieve numbered folders from the existing cabinet | INT-01, DOC-02, ART-03, NAR-04, NAR-05, NAR-06, NAR-07 | Partial | Terra / medium | Use an existing filing cabinet without relocating furniture. Retrieve 0246, 0247, 0248 and 0261 from the start by exact four-digit reference, matching their intranet records. Keep retrieval clear without a general inventory system; inspection is never a prerequisite for a review. |
| **DOC-06** | Respect lighting during inspection | DOC-01, ENV-05 | New | Terra / medium | Physical pages respond to the current room and relevant local lighting even with background blur. Expose a shared darkness check for the drawing and transcription. UV alone cannot reveal its hidden text. |
| **MOVE-02** | Collect and toggle the UV flashlight | INT-01, ENV-03 | Partial (pickup and UV beam; checkpoint integration pending) | Astra / medium | Place the collectible at Michael's desk. F toggles UV only after collection. Do not provide an ordinary flashlight. The beam reads plausibly and enables only authored UV-reactive content. |
| **UV-02** | Correct Mich’s handwritten UV stall note and discovery | MOVE-02, ENV-05 | Partial (existing note; visibility, handwriting and beam coverage defects reported) | Astra / medium | Keep the exact approved note on the right interior side of the open stall. Hide it completely whenever bathroom lights are on, even with UV aimed directly at it. With bathroom lights off, reveal it only when UV reaches its vicinity; use forgiving cone falloff or a bounded local reveal region so a casual sweep exposes enough writing to locate it without pixel-perfect aiming. No visibility through walls or from unrelated areas; no glow with UV off. Use genuinely human-looking handwritten strokes, irregular spacing, baseline, letter shapes and pressure, with the three final question marks progressively rising. Keep it legible and plausibly personal, not typeset. Test normal walking distances, peripheral beam coverage, light toggles, settings and occlusion. No secret award. Execute with MOVE-02 in one session. |
| **ART-03** | Style physical and electronic case documents | — | Partial | Terra / medium | Reuse paper and text assets for legible 2004 forms, folder tabs and transcription. Choose mundane branding, consistent document dates, signatures and resident identifiers under the delegated rules below. |
| **ART-04** | Draw the child's picture | NAR-06 | New | Terra / medium | Make a believable child-drawn garden or yard. Show a child with a neutral, expressionless face, house behind and mother watching through a window. The back has a pencil arrow toward a blank area in normal light. Provide a separate mask for hidden writing. |
| **SEC-01** | Reveal the drawing message in darkness | ART-04, DOC-02, DOC-03, DOC-06, SEC-02 | New | Terra / medium | Render the exact approved hidden text only on the reverse in sufficient darkness. It is never revealed by UV and never leaks through the transcription. Viewing the revealed writing awards Secret 1 independently of 0248's decision. |
| **SEC-02** | Track exactly two secrets | GAME-01 | New | Terra / medium | Deduplicate by secret ID. Award Secret 1 when the revealed reverse is seen and Secret 2 after the retrieved copy is inspected. Discovery order and review progress do not matter. UV pickup, stall note, 0261 and MED-0187 search award nothing. |
| **SEC-03** | Show a subtle discovery notification | SEC-02 | New | Terra / medium | Briefly show Secret discovered and the actual X/2 secrets found. Repeat inspection gives no second notification, and there is no dramatic sound or animation. |
| **NAR-01** | Author internal email threads | NAR-08 | New | Sol / medium | Use the supplied pinned daily assignment email verbatim, including the archive instructions. Finalize the return request, absence notice, Sarah and Johan thread, and a few mundane messages. Choose consistent dates, recipients and minor wording. Give Johan authorized access to the management email. Michael signs informal mail Mich. |
| **NAR-03** | Transcribe approved MED-0187 records | — | [Draft](narrative/NAR-03.md) | Sol / medium | Use the supplied doctor's letter verbatim and the supplied intranet closure. Preserve one patient, August dates, a clinically reconfirmed discrepancy and the mismatch between urgent physical copy and ordinary closure. |
| **NAR-04** | Author case 0246 | — | [Draft](narrative/NAR-04.md) | Sol / medium | Create the summary, maintenance report and resident follow-up. All agree on the repaired heating pipes and resolved knocking. No secret or twist. |
| **NAR-05** | Author case 0247 | — | [Draft](narrative/NAR-05.md) | Sol / medium | Create the summary and two physical reports for the 76-year-old nursing home resident. Electronically symptoms resolved; physically symptoms persist and further assessment is recommended. Leave the reported figure ambiguous and unrelated to replacement. No secret. |
| **NAR-06** | Draft case 0248 documents | — | Approved interviews; supporting pages drafted | Sol / medium | Use the exact supplied 0248 interviews with literal ... on separate pages. Finish the overview and assessment and keep the summary aligned with the documented withdrawal, identity checks, reduced apparent distress and reunification. Keep the drawing and hidden text separate. The assessment does not establish that the original claim was false. |
| **NAR-07** | Draft case 0261 documents | — | Approved interviews; supporting pages drafted | Sol / medium | Use the exact supplied 0261 interviews with literal ... on separate pages. Finish the overview, treatment progress and final assessment. Document improved sleep, distress and everyday participation with legitimate treatment. Retain the missing scar, uncertainty and Michael's historical approval. |
| **NAR-08** | Resolve Michael's timeline and provenance | — | [Chronology updated](narrative/NAR-08.md) | Sol / medium | Use ordinary staff access to the independent MED-0187 record. Keep the documented chronology, copy under the plant, UV reminder and at least one week of absence before the shift. Preserve colleagues' uncertainty and leave management intent and the disappearance unexplained. |
| **GAME-01** | Track the three assigned reviews | — | Partial (computer and time integrated; HUD and exit pending) | Astra / medium | One authoritative shift state submits each assigned record once in order: 0246, 0247, then 0248. Both Approve and Return for Review count. Historical records and secrets never affect the review count. Timing, HUD and exit use this state, with no deadline or grade. |
| **GAME-02** | Show unobtrusive objectives | GAME-01, PC-02, ENV-01, ENV-05 | New | Terra / medium | Track main-office lights, finding Johan's actual numbered desk, power-on and 0/3 through 3/3 reviews. Share the desk number with the physical label and restore or derive objectives on Continue. Reconcile out-of-order actions. Never point to secrets. |
| **CASE-01** | Advance the clock on submitted reviews | GAME-01 | Partial (review timestamps and clock hands; Continue pending) | Astra / medium | Advance five in-game hours in three 100-minute steps on unique successful reviews only. Use arrival 21:00, then 22:40, 00:20 and 02:00. Handle the calendar boundary, store consistent intranet timestamps and restore the same time from Continue without a second advance. Update analog clocks outside the player's immediate view or with a visually natural transition. No countdown. |
| **CASE-02** | Remove extraneous time displays | — | Complete | Luna / low | Only analog clocks and the computer show the hour. Replace microwave, phones, coffee maker and game menu time with device-specific or blank content as appropriate. |
| **GAME-04** | Leave through the existing exit | GAME-01, INT-01 | New | Terra / medium | Before 3/3, using the existing exit explains there's work left. After 3/3, the player may explore indefinitely or leave explicitly. No automatic ending or physical layout change. |
| **GAME-05** | Show the shift ending | GAME-04, SEC-02 | New | Terra / medium | Show a minimal black screen with light text, Shift complete, Cases reviewed: 3/3 and Secrets discovered: X/2. Keep the three provisional secret-count hints in replaceable copy. Review choices never change the ending and no correctness or performance scores appear. |
| **THEME-01** | Resolve organization identity | — | New | Terra / medium | Choose a mundane 2004 identity and logo for an ordinary residential care organisation with a Records Audit and Review Department. Apply it consistently to department and document branding. Employer identity is delegated; route the separate game title through MENU-01. |
| **THEME-02** | Update signage and display the framed quote | THEME-01 | Partial | Terra / medium | Update institutional labels and paperwork on existing surfaces. Add the supplied framed Jung quote near the light switch. Keep all existing room geometry and routes. Resolve the legacy exit sign request separately from exit functionality. |
| **THEME-04** | Apply approved naming | THEME-01 | Partial | Terra / medium | Apply the selected employer identity to relevant menu, browser metadata, docs and app copy. Keep the configurable game title separate under MENU-01. |
| **AUD-01** | Keep ambience grounded | ENV-05, PC-02 | Partial | Terra / medium | Reuse ventilation, hum and ordinary office ambience. Tie any added fans, CRT, clock or plumbing sounds to plausible sources and actual state. The demo has no music, whispers, stingers or case-triggered disturbances. |
| **AUD-02** | Add grounded interaction audio | INT-01, DOC-02, DOC-05 | Partial | Terra / medium | Keep grounded footsteps, switches and computer sounds. Check levels and add ordinary paper, filing cabinet and door cues where useful. No jumpscare or secret-discovery audio effects. |
| **QA-01** | Verify the complete shift | GAME-02, GAME-05, PC-03, PC-05, PC-06, DOC-05 | New | Terra / medium | Verify an entrance-to-exit shift with zero secrets, all eight valid Approve/Return for Review patterns in assigned order, and attempts to bypass locked cases through search. Verify normalized search variants, numeric collisions, no-match feedback, and shared reasons, input validation, read-only records, no duplicate submissions, exactly three reviews and no grading. |
| **QA-02** | Verify independent secrets and spoiler controls | SEC-01, SEC-02, SEC-03, UV-02, DOC-04, PC-05, GAME-05, SET-01 | New | Terra / medium | Test neither, each alone and both secrets, either order, before and after 3/3. Test darkness with UV off, stall note hidden with bathroom lights on even under UV, hidden with UV off, visible with lights off and forgiving UV sweep, no through-wall reveal, retrieval without the clue, no duplicate awards, and no leaks through search, transcription, brightness, graphics or incorrect lighting. |
| **QA-03** | Verify timing, objectives and ending | CASE-01, CASE-02, GAME-02, GAME-05, SAVE-01 | New | Terra / medium | Verify 21:00, 22:40, 00:20 and 02:00, midnight calendar and timestamp rollover, correct HUD and ending counts, and that only successful assigned reviews advance time. Repeat through Continue. Ensure exploration after 3/3 and explicit exit still work. |
| **QA-04** | Review layout, tone and period consistency | ENV-06, EXT-08, THEME-02, AUD-01, AUD-02, QA-01, QA-02, QA-03, QA-05 | New | Terra / medium | Compare current and resulting room dimensions, walls, doors, windows, desks, furniture and walk routes. Review stable physical environment, restrained content, period details, lighting and audio. Report any layout conflict for owner approval before changing it. |
| **SAVE-01** | Automatic review checkpoints | GAME-01, PC-06, CASE-01, SEC-02, MOVE-02, DOC-04, GAME-02, ENV-05 | New | Terra / medium | Checkpoint after each successful approval or return for review. Preserve decisions, return reasons, review count, clock and objective state, discovered secrets, inventory and UV ownership, document retrieval, room light state and relevant interaction state. Restore or derive consistently, including after 3/3 before exit. Handle invalid checkpoints gracefully. No manual saves or extra slots. Allow optional secret autosave according to the final owner decision. |
| **MENU-01** | Integrate the existing main menu with checkpoints | SAVE-01, SET-01 | New | Terra / medium | Preserve the current visual direction. Show Continue only for a valid checkpoint plus New Game, Settings and Exit. Require confirmation before replacing an existing valid checkpoint. Make the game title replaceable; No Further Action is the proposed title. |
| **SET-01** | Add minimal settings | — | Complete | Terra / medium | Offer only useful options supported by the current engine, such as master volume, mouse sensitivity, and fullscreen or display controls. Add quality, resolution or brightness only if needed. Settings must never alter the gameplay darkness condition or reveal hidden information. |
| **PERF-01** | Profile and optimize rendering within the existing engine | REAL-04, PC-01, PC-05, UV-02, SAVE-01, MENU-01, ENV-06, EXT-08, AUD-01, AUD-02 | New | Astra / medium | Reuse the matched camera and lighting baseline or refresh it after integration. Profile geometry, draw calls, textures, shaders, lights, shadows, reflections, post-processing and memory. Address measured bottlenecks, propose hardware-specific budget targets and provide matched before-and-after evidence. Preserve scene, layout and architecture. Routing reason. Cross-pass GPU and CPU profiling is specialized and prior fidelity work added measurable costs. |
| **QA-05** | Verify checkpoints and menu integration | SAVE-01, MENU-01, QA-01, QA-02, QA-03 | New | Terra / medium | Save and reload after each review, including 3/3 before exit, for valid approval and return-for-review paths. Check every saved field, invalid checkpoint handling, New Game confirmation, continuation, preserved discoveries and no repeated awards, reviews, clock advances or premature ending. Test the selected secret-autosave policy before and after case checkpoints. |

## Confirmed decisions and delegated details

- Assign stable number-only workstation plates in matching locations and orientations. Johan is desk 05 and Michael is desk 04; the director’s desk is unnumbered. The objective HUD uses Johan’s number. Preserve desk locations and furniture.
- Use 22 October 2004 at 21:00 for arrival and 22:40 for the first review, then 23 October at 00:20 and 02:00 for the remaining reviews. Keep five hours across midnight, with minor implementation adjustments only when needed. Original case documentation is generally at least about five months older than the 2004 shift. Allow believable administrative and medical exceptions. Keep assignment dates separate and all references, dates and signatures consistent. MED-0187 retains the 1996 surgery, 19/08/2004 letter and 20/08/2004 closure.
- Use the supplied interview wording for 0248 and 0261, one interview per physical page with literal ... where supplied. Supporting pages, ordinary administrative terminology, resident identifiers, formatting, dates, additional staff names, email details and Michael's ordinary access and precise chronology are delegated. He must have been absent for at least one week. Preserve the supplied MED-0187 and UV wording.
- The six shared return reasons are Documentation discrepancy, Missing or incomplete documentation, Insufficient supporting evidence, Unresolved safeguarding concerns, Further assessment required and Other. These options apply to each assigned case. Approve needs no reason. The intended decisions in 0246 and 0247 are examples rather than grading keys.
- Use the supplied framed quote near the office switch. “One does not become enlightened by imagining figures of light, but by making the darkness conscious.”
- Opening HUD text tracks the office lights, Johan's actual labelled workstation and powering on his computer. The main objective shows “Complete your assigned case reviews. (0/3)” with the live count. The final objective says “Your assigned reviews are complete. You may leave.”
- The assigned model may choose mundane employer name, logo, department and document branding, natural ambient sounds, minor UI details, essential settings, checkpoint implementation and optimizations within the existing engine. Preserve the existing main menu's visual direction and the pure psychological horror scope.
- Autosave after every submitted assigned review. Continue restores valid checkpoints, including a shift at 3/3 before exit. Provide New Game, Settings and Exit, with confirmation before replacing an existing valid checkpoint.

## Decisions for owner review

1. **Game title.** Recommended **No Further Action**. Other suggestions are Pending Review, As Documented, Discrepancy, The Official Record and On Record.
2. **Ending hints.** Recommended text for 0/2 is “Some details may have been overlooked.” For 1/2 use “There is still more to uncover.” For 2/2 use “Not all questions have been answered.”
3. **Secret autosaves.** Recommended default is to save secret discoveries immediately. The alternative is to persist them only at the next case checkpoint. Review submissions always save.

Use recommended values as provisional, replaceable defaults. These decisions do not gate unrelated implementation. Request owner approval before any significant change to the office layout, established narrative, case or secret count, horror direction, rendering engine or fundamental architecture, or the updated model-routing policy.

## Superseded, consolidated and deferred items

- Replaced the paranormal bureau theme with the residential care audit workplace. Carry ordinary identity work through THEME-01, THEME-02 and THEME-04. ENV-06 and QA-04 cover the whole office review.
- Removed the courtyard substitution, closer buildings, smaller windows and new open-room doors from the demo. EXT-08 keeps rain and fog within the established environment. Broad layout and furniture rearrangement have no work items.
- Replaced the monitor-only toggle with computer power-on. Replaced general flashlight behavior with collectible UV under MOVE-02. PC-03 now covers email. INT-01 retains the relevant return-to-walk behavior. Removed real browsing from the demo. CASE-01 replaces any continuously advancing clock and room or exterior changes based on time.
- The realism pass restores the water cooler as a dedicated task. The audit can prioritize existing equipment and fixtures for in-place improvement, including those named in the earlier prop backlog. The standalone mirror character, public deployment and distribution audits remain deferred and outside the task counts.

## Recommended execution bundles and sequence

The following are proposed single-session feature assignments, not separate dispatches for each ID. Sol verifies prerequisites and current status before dispatch. Retain all existing completed work. Within each bundle execute tasks in dependency order, not necessarily the order printed. Where a prerequisite is already complete, verify it rather than redo it.

1. **Core interaction and workstation foundations — Terra / medium.** ENV-01, MOVE-01, INT-01.
2. **Narrative authoring — Sol / medium.** NAR-08, NAR-01, NAR-03, NAR-04, NAR-05, NAR-06, NAR-07.
3. **Branding and signage — Terra / medium.** THEME-01, THEME-02, THEME-04.
4. **PC — computer rendering, UI and review integration — Astra / medium.** PC-02, PC-01, PC-03, PC-04, PC-07, PC-05, PC-06, GAME-01, CASE-01.
5. **UV — pickup and stall clue — Astra / medium.** ENV-03, MOVE-02, UV-02.
6. **Physical documents and independent secrets — Terra / medium.** ENV-02, ART-03, ART-04, DOC-01, DOC-02, DOC-06, DOC-03, DOC-05, SEC-02, DOC-04, SEC-01, SEC-03.
7. **Shift completion, checkpoints and menu — Terra / medium.** GAME-02, GAME-04, GAME-05, SAVE-01, MENU-01.
8. **Atmosphere and audio — Terra / medium.** ENV-06, EXT-08, AUD-01, AUD-02.
9. **Performance — Astra / medium.** PERF-01.
10. **Integrated regression QA — Terra / medium.** QA-01, QA-02, QA-03, QA-05, QA-04.

The first two bundles can proceed independently. Branding can follow narrative or run independently if it does not conflict with document assets. The PC bundle combines the previously proposed Astra rendering task and Terra UI/search task under Astra Medium, avoiding a cross-model handoff. The UV bundle also stays with one model because beam rendering, light gating and note appearance must be tuned together. The document/secret bundle follows the necessary PC shift-state and UV foundations. The final QA bundle follows performance optimization and all integration. Sol coordinates and reviews results without creating blocked implementation sessions.

## Suggested task counts

Counts below are individual backlog IDs, including completed and drafted work, not the number of sessions.

- Luna — 1
- Terra — 33
- Sol — 7
- Astra — 20
- Total — 61

## Narrative and content reference

The following sections preserve the supplied design material for authoring. The 0248 and 0261 interview text is approved. Email dates, subjects and minor wording are delegated. The hidden messages and MED-0187 wording are specified in the brief.

## 5. Assigned cases

There are three assigned cases and one optional historical case.

Provisional references:

- 0246 — Nighttime disturbances.
- 0247 — Medication review.
- 0248 — Family reunification.
- 0261 — Historical psychological assessment.

An additional medical correspondence record is accessible through the intranet using reference MED-0187.

MED-0187 is not an assigned case.

### CASE 0246 — Nighttime disturbances

Purpose:

- Introduce the review mechanic.
- Provide a simple, easily verifiable case.
- Introduce mild unease with a reasonable explanation.
- Establish that the organisation handles ordinary, legitimately resolved incidents.

Example decision: Approve.

#### Electronic summary

A resident reported repeated knocking from inside their bedroom wall during the night.

A maintenance inspection identified loose pipework within the wall cavity.

Repairs were completed and no further disturbances have been reported.

The incident is considered resolved.

#### Physical document 1 — Maintenance report

Loose heating pipework was identified within the wall cavity adjacent to the resident's bed.

Movement of the pipework during heating cycles was found to produce an intermittent knocking sound.

Pipework secured and tested.

No further noise detected.

#### Physical document 2 — Resident follow-up

The resident confirmed that the knocking had stopped following maintenance work.

No further complaints have been received.

No additional action required.

#### Design requirements

The electronic summary and physical documentation match.

Do not add a hidden supernatural twist.

This case is genuinely resolved.

### CASE 0247 — Medication review

Resident: Male, 76 years old.

Facility: Residential nursing home.

Purpose:

- Introduce an obvious discrepancy requiring return for review.
- Introduce unsettling subject matter unrelated to the replacement storyline.
- Demonstrate that the player is auditing documentation rather than diagnosing patients.

Example decision: Return for Review — Documentation discrepancy.

#### Electronic summary

The resident reported recurrent visual hallucinations following a change in medication.

The prescribing physician attributed these experiences to an adverse reaction.

The medication was discontinued and the symptoms resolved.

No further assessment required.

#### Physical document 1 — Medical follow-up

The prescribed medication was discontinued following reports of visual disturbances.

At follow-up, the resident continued to report seeing a man standing in the corner of his room at night.

There has been no improvement since discontinuation of the medication.

Further clinical assessment is recommended.

#### Physical document 2 — Night care observations

The resident requested that his bed be repositioned so that he could see the corner of the room.

When asked why, he explained that he preferred to know when the man was there.

The resident stated that the man had recently begun standing closer to his bed.

No other person was observed in the room during routine checks.

#### Design requirements

The discrepancy must be immediately understandable:

- Electronic summary: Symptoms resolved.
- Physical report: Symptoms persist.
- Electronic summary: No further assessment required.
- Physical report: Further assessment recommended.

The player does not need medical expertise to identify the discrepancy.

Do not confirm whether the man is supernatural or a hallucination.

Do not connect this case to adults being replaced.

This case contains no collectible secret.

### CASE 0248 — Family reunification

Folder order is case overview, initial interview, follow-up interview, child's drawing and final assessment.

Case 0248 concerns a young boy who believes his mother has been replaced.

His mother looks, sounds and behaves like his real mother.

The psychologist takes the child's concerns seriously.

The mother's identity is checked through ordinary procedures.

The child later retracts his claims after speaking with her.

The official outcome is successful family reunification.

Use the following interview content.

Each interview session must occupy its own physical page.

Use literal "..." to indicate omitted sections.

### Page — Psychological Assessment: Initial Interview

Psychologist: You said something about your mother that concerned your care worker. Can you tell me what you meant?

Child: That's not Mum.

Psychologist: Does she look different?

Child: No.

Psychologist: Does she sound different?

Child: No.

Psychologist: What is it that makes you feel she's someone else?

Child: She can't be Mum.

Psychologist: Why can't she?

...

Psychologist: Are you frightened of her?

Child: I don't want to go home.

### Separate page — Psychological Assessment: Follow-up Interview

Psychologist: How do you feel about going home now?

Child: It's fine.

Psychologist: Do you still feel that the woman we've been talking about isn't your mother?

Child: No.

Psychologist: What changed?

Child: We talked.

Psychologist: What did you talk about?

Child: I was being silly.

Psychologist: Is that how you feel, or is that something she told you?

Child: It's how I feel.

...

Psychologist: What's this arrow on the back of your drawing for?

Child: Nothing.

Psychologist: Did you mean to put something here?

Child: I already did.

### Final assessment requirements

The final assessment should document:

- The child's withdrawal of his previous claims.
- The identity checks performed.
- Reduced apparent distress.
- The decision to proceed with family reunification.
- The official conclusion that no additional intervention is required.

The implementation model may write the complete assessment using these requirements.

Do not explicitly state that the child's original claims were proven false.

The electronic summary should accurately reflect the official physical documentation.

### Child's drawing

The drawing remains as previously specified:

- Deliberately poor, believable child's artwork.
- A child standing alone in a garden or yard.
- Neutral facial expression resembling :|.
- A house behind the child.
- Mother watching through a window.

The reverse contains a visible pencil arrow pointing towards a seemingly blank area.

The hidden message reads:

THAT IS NOT MUM

SHE SAID IF I DIDNT LIE

SHE WOULD GET ANOTHER ME

The message is revealed through darkness, NOT UV light.

Do not explicitly explain the hidden message or its discovery method in the interviews.

The transcription panel must not reveal hidden content prematurely.

Discovering and viewing the message registers Secret 1.

The player may complete case 0248 without discovering the message.

The player may approve or return the case for review regardless of secret discovery once its preceding assigned cases are complete.

## 6. Optional historical case 0261

Folder order is case overview, initial interview, follow-up interview, treatment progress and final assessment.

Case 0261 concerns a young girl in residential childcare.

She believes that multiple adults are being replaced.

She does not understand what is happening, how it happens or why.

She also experiences psychological distress, difficulty sleeping and other disturbing experiences that may or may not be related.

The psychologist should behave professionally and reasonably.

Do not portray psychological treatment or medication itself as sinister.

Each interview session must occupy its own physical page.

### Page — Psychological Assessment: Initial Interview

Psychologist: Have you been sleeping any better?

Child: No.

Psychologist: Is it still the noise that's keeping you awake?

Child: Sometimes.

Psychologist: Can you describe the noise again?

Child: Like scratching. Inside the wall.

...

Psychologist: You mentioned that some of the adults here have changed. What did you mean by that?

Child: They're being replaced.

Psychologist: Replaced by whom?

Child: I don't know.

Psychologist: How can you tell?

Child: Sometimes things are missing.

Psychologist: What sort of things?

Child: Mrs Collins had a scar on her hand. She doesn't anymore.

Psychologist: Have you spoken to her about it?

Child: She says it was never there.

...

Psychologist: How many people do you think have been replaced?

Child: I don't know. I'm not good at telling anymore.

### Separate page — Psychological Assessment: Follow-up Interview

Psychologist: How have you been feeling since our last meeting?

Child: Better.

Psychologist: Are you sleeping more?

Child: Yes.

Psychologist: Have you heard anything coming from the walls?

Child: Not lately.

...

Psychologist: Do you still have concerns about the adults here?

Child: Sometimes.

Psychologist: Have you noticed anything else that concerns you?

Child: I stopped looking.

Psychologist: Why?

Child: I feel better when I don't.

### Treatment and final assessment requirements

The girl receives psychological support and medication.

Subsequent assessments document:

- Improved sleep.
- Reduced distress.
- Fewer reports of unusual experiences.
- Improved ability to participate in ordinary activities.

The treatment genuinely helps reduce her distress.

It does not establish whether her original observations were false.

The implementation model may write the remaining treatment progress and final assessment pages.

The electronic record states:

Status: Approved.

Reviewed by: Michael Bennett.

Further action: None required.

The case remains read-only for Johan.

The missing scar is the key detail connecting this case to MED-0187.

Do not explicitly explain this connection to the player.

## 7. Michael's storyline

Michael Bennett, known as Mich, previously worked in the same office.

He initially approved case 0261.

Later, he discovered independent medical correspondence concerning an impossible physical discrepancy in an adult patient.

He remembered the girl's claims about adults being replaced and the missing scar on Mrs Collins's hand.

He recognised a possible connection.

The medical correspondence does not mention case 0261.

The medical patient and the girl have no documented relationship.

Michael independently connects the two records.

Michael attempts to revisit case 0261.

Management instructs him to return the medical correspondence and retain no copies.

Michael secretly keeps a copy and hides it in the conference room plant.

He writes himself a reminder using UV-reactive ink.

Michael subsequently stops coming to work. At least one week passes before Johan's shift.

His colleagues do not know where he is.

Do not explicitly confirm what happened to him.

Do not explicitly confirm that management is part of a supernatural conspiracy.

Michael had ordinary access through his employment. See the working chronology in narrative/NAR-08.md.

---

## 8. UV flashlight and bathroom secret

The player can find and collect a UV flashlight at Michael's workstation.

Michael's workstation should contain noticeably more paperwork and clutter than the other desks.

There is no ordinary flashlight.

Press F to toggle the UV flashlight after collecting it.

The UV flashlight reveals UV-reactive writing on the right interior side of the opened bathroom stall.

The writing must be completely invisible whenever the bathroom lights are on, even with UV aimed at it. With bathroom lights off, it is visible only when the UV beam reaches the note or its immediate vicinity. A broad casual sweep must reveal enough of the writing to locate it; exact aiming is not required. Use a forgiving bounded reveal region or soft beam falloff, respect occlusion and distance, and hide it when UV is off. Display brightness and graphics settings must not bypass these conditions.

It should appear genuinely handwritten and personal, with irregular letter shapes, spacing, baseline and stroke pressure rather than a uniform typed font. Preserve readability and the rising final question marks.

It is a reminder Michael wrote for himself, not a message intentionally addressed to Johan.

#### UV message

Conference room. Plant by the window.

Copy under the soil.

Was the kid in case 0261 right???

— Mich

The final three question marks should progressively rise upwards above the baseline.

The handwriting should suggest increasing uncertainty or concern.

Do not make the message overly dramatic or cryptic.

Reading the UV message does not itself award a secret.

---

## 9. Conference room plant

Place a plant in the conference room near the windows.

The player must be able to reach it using the existing walking route. Jumping is not part of the game.

The plant contains a hidden copy of the doctor's correspondence beneath the soil.

The player must be able to interact with the plant and retrieve the document.

The document must be inspectable using the normal document inspection system.

The document is accessible even if the player has not discovered Michael's UV reminder.

The UV reminder is a clue, not a mechanical prerequisite.

Retrieving and inspecting the doctor's correspondence registers Secret 2.

Display the same small secret discovery notification used for Secret 1.

Do not award the secret twice.

---

## 10. Hidden medical correspondence

Use the following approved wording.

STRICTLY CONFIDENTIAL — IMMEDIATE ACTION REQUIRED

Reference: MED-0187

To: Clinical Audit Department

From: Dr. A. Whitmore

Date: 19/08/2004

A recent ultrasound report confirms the presence of two healthy kidneys in a patient whose left kidney I personally removed in 1996.

The examining clinician has reconfirmed these findings. This is not a reporting error.

I cannot stress this enough: a surgically removed kidney cannot regenerate. These findings are medically impossible.

All attempts to contact the patient have failed.

This matter requires immediate investigation and escalation to the Medical Director. The patient must be located without delay.

Dr. A. Whitmore

### Narrative requirements

The doctor discovered the discrepancy retrospectively through a recent ultrasound report.

He did not personally examine the patient during the recent examination.

He contacted the examining clinician and confirmed the findings.

He cannot contact the patient.

There is only one medical patient.

Do not introduce additional medical cases.

Do not add an explicit supernatural explanation.

Do not add a sentence instructing the audit department not to close the enquiry.

### Intranet counterpart

Searching MED-0187 (also MED0187, MED 0187, med-0187, 0187 or 187) reveals an ordinary closed correspondence record. Numeric case references also accept omitted leading zeros. Do not expose optional references through search suggestions.

Reference: MED-0187

Category: Medical records enquiry

Received: 19/08/2004

Closed: 20/08/2004

Status: Closed

Resolution:

All relevant documentation has been reviewed. No discrepancies identified.

Further action: None required.

The administrative closure contradicts the urgency of the physical correspondence.

Do not add corrupted text, suspicious usernames or paranormal computer effects.

Searching this reference does not award an additional secret.

## 12. Internal emails

The implementation model may finalise email dates, subjects, formatting and minor wording.

The emails should remain short, natural and believable.

Include ordinary workplace correspondence alongside the narrative-related emails.

The email application is read-only. Show a sender-only message list on the left and the selected message, including sender, recipient, subject, date and body, on the right.

Assigned cases are submitted sequentially: 0246, 0247, then 0248. Do not require physical inspection to enable an available case. Show “Consult the corresponding physical records in the archive before submitting your decision.” directly above the review decision buttons. Folder and electronic references must match.

### Pinned daily assignment email

From: Helen Carter

To: Johan Lenonian

Subject: Daily case reviews

Johan,

Your three assigned cases are available in the Records application.

The corresponding physical records can be found in the archive. Please check the original documentation against the electronic summaries before submitting your reviews.

If any discrepancies or outstanding concerns are identified, return the case for further review.

Please ensure all assigned reviews are completed before leaving.

Helen Carter

Records Audit and Review Department

### Management correspondence concerning Michael

From: Helen Carter

To: Michael Bennett

Subject: Case 0261

Michael,

As discussed, the medical correspondence you forwarded is not relevant to the review of case 0261.

Please return the document and ensure that no additional copies are retained.

The case has already been reviewed and approved.

There is no reason to reopen it at this stage.

Helen

Ensure Johan has a plausible way of accessing this email through the existing internal correspondence system.

Do not require him to access Michael's personal account.

### Michael's absence

From: Helen Carter

Subject: Staff availability

Michael is currently away from the office. We don't have a confirmed date for his return.

Please direct any outstanding work requiring his attention to me in the meantime.

Helen

### Colleague conversation

From: Sarah Mitchell

To: Johan Lenonian

Subject: Have you heard from Mich?

Date: 18 October 2004

Hi Johan,

Have you heard anything from Mich?

His sister rang again this morning. Apparently she hasn't been able to get hold of him either.

It's getting a bit worrying now.

Sarah

### Outstanding assignments

From: Helen Carter

To: Records Audit and Review

Subject: Outstanding assignments

Date: 11 October 2004

Hi all,

I've redistributed Michael's outstanding assignments for the time being.

Please forward any queries regarding his previous reviews directly to me until further notice.

Thanks,
Helen

### UV torch

From: Daniel Foster

To: Johan Lenonian

Subject: UV torch

Date: 19 October 2004

Hi Johan,

If you're in this evening, could you check whether my UV torch is still on Michael's desk, number 04? He borrowed it a couple of weeks ago.

Never did find out what he needed it for.

Thanks,
Daniel

### Additional correspondence

Include a small number of ordinary workplace emails.

These may concern:

- Office supplies.
- Printer issues.
- Shared kitchen responsibilities.
- Working outside normal office hours.
- Routine administrative matters.
- Michael's habit of switching off unused lights.

Michael should sign informal emails as Mich.

Do not make every email relevant to the horror storyline.

The office should feel like a genuine workplace with employees who had ordinary relationships and responsibilities.
