# Narrative change report — NAR-12 Stage B

## Approved changes

- Retained **No Further Action**, added the **DEMO** menu subtitle, set the requested browser title and updated the README and package description. The public deployment title is **No Further Action (Demo)**; no public site was deployed.
- Established **Meridian Care Group** in the case documents and changed the director's plaque and award from Daniel Whitmore / Meridian Partners to **Daniel Mercer / Meridian Care Group**. Dr. A. Whitmore and the medical letter remain unchanged. Chicago references remain.
- Added the approved administrative-responsibility and B / Ledgers guidance to the pinned thread and the Records inspection instruction.
- Preserved the existing case summaries, medical letter and clinical conclusions. Added consistent facility, resident, age, date and author metadata to the physical-page transcription and paper. Assigned electronic records show facility, ID and age.
- Added two pages each to 0246, 0247, 0248 and 0261, bringing the archive to 22 pages. Added only the specified final drawing exchange and scar conversation to the existing interviews. The drawing remains the same image, with the same reverse and secret trigger.
- Added **Office printer**, **Coffee**, **Returning case folders**, **Friday**, and **Older records**. The pinned thread and the existing Sarah/Johan and Helen threads remain. The inbox has 11 threads / 14 messages, with independent inbox and body scrollbars and chronological order below the pinned thread. The removed private management message was not restored.
- Added the three-line reminder to Michael's desk. Changed only Secret 01's two ending hints; Secret 02 hints, UV writing, discovery mechanisms and optional completion remain unchanged.
- Applied the owner's explicit **UV torch** terminology to player-facing controls and README; internal code identifiers were not renamed.

## New physical pages

| Case | Page | Date | Author / relevant detail |
|---|---|---|---|
| 0246 | Original incident report | March 8, 2004 | Ruth Calder, Care Worker; observation 9:20 p.m. |
| 0246 | Maintenance work order | March 9, 2004 | Evan Hart, Facilities Technician; CGR-WO-0309; resident bedroom |
| 0247 | Initial clinical assessment | April 1, 2004 | Dr. Elena Ward, Attending Physician |
| 0247 | Medication change record | April 2, 2004 | Dr. Elena Ward, Attending Physician |
| 0248 | Resident information sheet | May 3, 2004 | Tessa Morrell, Care Worker |
| 0248 | Supervised family contact report | May 12, 2004 | Tessa Morrell, Care Worker |
| 0261 | Original referral form | November 3, 2003 | Mara Quinn, Care Worker; referred to Dr. Clara Bell, Psychologist |
| 0261 | Administrative review sheet | December 12, 2003 | Michael Bennett, Records Review Officer |

## Fictional identity reference for owner review

| Case | Facility | Resident | ID | Date of birth | Age at reports |
|---|---|---|---|---|---|
| 0246 | Cedar Glen Residence | Margaret Ellis | CGR-1142 | July 1, 1931 | 72 |
| 0247 | Westbrook Nursing Home | Arthur Pike | WNH-2076 | August 12, 1927 | 76 |
| 0248 | Meadowridge Residential Childcare | Owen Voss | MRC-0391 | September 11, 1994 | 9 |
| 0261 | Northfield Residential Childcare | Leah Rowan | NRC-0318 | May 15, 1992 | 11 |

Other new fictional professionals: Nora Reed, Night Care Nurse; Dr. Lena Shaw, Psychologist. The remaining new staff are named in the page table. Structured values and per-page authors/dates are in `narrative/case-identities.json`. No relationship between unrelated residents, facilities or Dr. A. Whitmore is intended.

## Implementation decisions and review notes

- Existing page dates are preserved as the same calendar days but displayed in American long-form. New preliminary pages use the supplied suggested dates. The drawing remains undated and displays no resident metadata on its artwork.
- Longer interviews use two physical text columns when required. Their complete source text and metadata are available in the scrollable transcription. The original paper artwork and inspection controls are preserved.
- The desktop reminder is a small non-interactive note on the desk surface; its visual treatment remains for Astra. The director's existing plaque and service awards were updated without changing their placement.
- The brief's generic Torch wording conflicts with the owner's explicit universal **UV torch** instruction. The owner's explicit instruction takes precedence.
- The older child's “Mum” dialogue and the term “UV torch” are retained as explicitly approved; these differ from ordinary American usage. The old daily email still says three assigned cases are available although cases unlock sequentially, because its substantive wording was to be preserved apart from the approved insertions.
- The source contains no public-deployment configuration to update. No change was made to drawing facial expressions, office layout, weather, security or other Astra/final-QA work.
- The final audit is source-derived and includes all case pages and messages; the prior `GAME_TEXT_AUDIT.md` remains unchanged. Existing environmental textures remain subject to the pre-edit audit's object-by-object visibility limitations.

## Verification and evidence

- Production build, Records/search unit checks, shift and decision tests, and narrative content/chronology checks passed.
- Browser checks opened all 22 archive pages and compared their transcriptions with source bodies. They exercised both secret discovery orders, the drawing under normal and qualifying dark conditions, the bathroom UV message with lights on and off, first-time medical-letter inspection, reopening and reset behavior.
- A browser check selected all 11 inbox threads, exercised both scrollbar regions and existing threaded replies, checked the expanded interview text, and reached the ending with both hint sets. Separate menu, settings and fresh-shift checks and the existing gameplay smoke test passed. The Records refresh test exercised submission through the computer interface after inspection.
- The shift-completion and ending screenshot checks used development-assisted positioning and state submission; they are not a full uninterrupted walk-through. Existing page text was programmatically compared with the pre-edit audit, and the 13 old document bodies and nine old email bodies were preserved apart from the approved insertions.
- The physical layout was visually sampled on long interviews; the scrollable transcription and rendered page structure were checked, but every individual glyph at every supported resolution was not manually inspected. Final handwriting, document materials, drawing expression and other visual refinement remain for Astra. No comprehensive final QA, security audit or public deployment was performed.

Screenshots: [menu](audit/nar12-final/menu.png), [director plaque and awards](audit/nar12-final/director-plaque.png), [new document and branding](audit/nar12-final/new-document.png), [pinned guidance](audit/nar12-final/pinned.png), [inbox](audit/nar12-final/inbox-last.png), [child interview](audit/nar12-final/child-interview.png), [historical interview](audit/nar12-final/historical-interview.png), [desk reminder](audit/nar12-final/desk-reminder.png), [ending hints](audit/nar12-final/ending-hints.png), and [drawing in darkness](audit/astra63/reverse-dark.png).
