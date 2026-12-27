# Build 2.69 — County Dispatch

King County free roam now runs an interleaved deck of 60 authored incident entries: **30 criminal reports and 30 transformed-resident encounters**. No repeat within a complete deck. Completed incidents and assistance are saved in the County Journal casebook; it resumes at the next unresolved deck entry after reload. The original random mutation field-note sightings remain separate.

## Scene structure
- Each scenario has a unique ID, title, witness report, resolution, preferred site(s), activity, and duration. Criminal scenes use the three existing criminal designs and varied evidence props (parcel, sign, bicycle, crate, camera/tool cases, radio, planter, books, baskets, milk, notices and bags).
- Six Annual 17-inspired creature morphs each receive five contexts (observe, reassure, scan, guide, clear). They retain their weighted joints, bounded local velocity steering, grounded motion and characteristic poses; report-only actors have individual game health records. They are relocated to assistance, not put in the human holding cell. Existing combat enemy systems are unchanged.
- A real visible citizen must witness the scene before a report is sent. Police respond; Reed relays the location to **all four** heroes. The world badge tracks the subject and the team alert persists on character switching until the incident resolves.
- Seven optional interactive support activities: recover evidence and return to the officer, face two clues, reassure a witness without rushing, accompany an escort, check two route points, observe a creature at a safe distance, and scan its illustrated mutation signature (Reed performs the scan faster). The activities affect recorded assistance and can accelerate the response; the police/team resolve unattended events independently.
- One dispatch event is live at a time. Ordinary criminal resolutions retain the original peaceful precinct tableau. No new physical injury or combat-damage mechanic was added.
- Report details and activities are scenario-specific, using seven shared game mechanics. This is not 60 completely separate combat missions.

## Tests
- tests/incident-catalog269.test.mjs: unique titles, reports and outcomes, 30 entries per category, 7 activity families, all 60 timed states and full Three.js scene director cycles, exact witness/relay, casebook reload, cleanup, all six creature forms in the early deck.
- tests/mutant-incidents269.test.mjs: all 30 creature scenes, six skeletons, five activities, finite pose and bounded movement.
- Existing 2.68 dispatch and 2.66 legacy incident and aura tests remain compatible.
- qa/incident269-game.cjs: rendered real free roam with a criminal and a mutant witness, police response, Reed's alert across switching, player recovery assistance, custody or creature recovery, and saved casebook. Browser emulation is not physical iPhone or DualSense testing.
