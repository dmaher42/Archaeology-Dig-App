Current source-of-truth note:
- Lost Site Expedition is no longer treated as only a small MVP mode.
- It is now the main standalone archaeology adventure/platformer direction inside Archaeology-Dig-App.
- Future implementation should follow `docs/lost-site-expedition-production-bible.md`.
- The production bible now defines implementation hierarchy, room pipelines, asset roles, and quality expectations.

2026-12-31 Small-window status layout (branch small-window-hud, not merged):
- In small windows the grid shared its spare height between rows, so the Endurance and Time plates sat mid-screen. Rows now pack to the top and the two plates stack under the shard plaque.
- The small-window layout now starts at 980px instead of 760px. Between those widths the Endurance plate covered the end of the boss health bar.
- Known and left alone: windows that are not 16:9 squeeze the whole game picture (`.expedition-canvas` uses `object-fit: fill`). Owner decision.

2026-12-30 Goal box moved off the enemies (PR 22):
- The next-seal box sat bottom right on the ground line, where 46 of the 47 Egypt enemies pass. It now hangs under the Endurance and Time plates, where none do. Same look and size; the Mural Chamber version and the China and Rome levels move with it.
- Narrow windows put it top right, beside the shard plaque.
- Checked from the real enemy positions and as an offline composite, then seen on the live page in the Arrival Threshold and the desert entry.

2026-12-31 Egypt start-to-ending pass (branch egypt-first, not merged):
- Boss fights: the arena camera rested on the middle of arenas up to 3,500px wide, so Anubis, the Uraeus, Bes and the Sphinx were fought off screen. `getBossArenaCameraX` keeps Asha and the boss in view. China and Rome use the same camera.
- Scribe door: it set Asha down beside its own entrance on the main route and pulled her straight back in. It now stays quiet until she has walked past.
- Rooms: the threshold hall, Mummification and Scribe rooms let Asha walk off the painted screen, and the Scribe exit was out of sight. Edges, exits and three fragments now sit on the visible room.
- Rubble scarabs and the far scorpion after the ravine now go through `makeEnemy`; before, their timers were NaN and they could not be beaten.
- Retrying after Time ran out failed again one second later, for ever. The retry now hands back `RESCUE_TIME_SECONDS`.
- The goal box names the seal Asha meets first, and tells the player how to leave the threshold hall.
- Checked by driving the real journey component with key presses, not in a browser: a careful run finishes in 7:13 with no rescues, a clumsy one in 8:42 with two.
- Owner decisions, not changed: the seals are almost invisible, and each area after the desert repeats one still background.

2026-12-30 Opening cut scene repair (PR 20):
- Asha's cut scene picture lost its darkest pixels when its black background was removed, leaving holes in her hair and staff. The missing areas are filled in behind the existing picture; no fully solid pixel was changed. The original is in git before this change.
- The vertical seam was the right edge of `.opening-cinematic-depth-left`. It now fades out, for the Egypt, Rome and China openings.
- The box around the Egypt judgement seal came from drop shadows on an opaque square picture. The seal is now trimmed to its circle.
- Checked as an offline composite built from the real files and style values, matched against a live screenshot. Then watched on the live page: the Egypt, Rome and China openings all load, with no line on the left.
- China had a second, fainter line from its right-hand panel. That panel now fades in too (PR 21).

2026-12-29 Forgotten Mural climb and chamber exits (PR 19):
- The Mural ledges were laid on the climb building by hand on 2026-06-03, then spread apart by two world-stretch passes (5.65 to 6.78, 7.35 to 8.82), which left a 223px gap. Five of the nine exterior ledges are moved back onto the building's painted stones in the generated overrides; the doorway floor, entry trigger and other four ledges are unchanged.
- Climb order: broken-warning-step, priest-passage-shelf, lower-return, column-shelf, forward-passage-step, upper-doorway-floor. The Temple Approach Seal (4 shards) still has to open first.
- Leaving the Mummification or Mural chamber put Asha inside the same door's entry trigger, so she was pulled straight back in forever. The door now stays quiet until she steps off its doorway ledge.
- `forgotten-mural-climb-structure` is visible again on the owner's decision of 2026-12-30. It was retired in 5a778a3 (2026-06-18) and deleted in 119b146 (2026-06-20) during the background clean-up. The existing picture is reused, placed so every ledge sits on painted stone, and colour-graded once through the desert layer cache.
- Verified by running the real ExpeditionJourney component headlessly: climb, entry, exit and walking on, for both chambers.

2026-12-29 live play-test fixes (branch fix-desert-route, merged in PR 18):
- Live play-test found the published game could not be finished: the collapsed ravine had no walkable surface. The bridge deck (`desert-entry-platform-9`) only ever existed as a browser editor draft, so it never reached GitHub. The Ravine Bridge checkpoint also sat inside the drop.
- Added one invisible crossing floor to the existing collapse data; it takes over when the safe road breaks. Bridge slabs now share its height. A local editor-authored deck still works alongside it.
- Ravine art was drawn about 370px too high (its lift was counted twice and image props anchor by their bottom edge). It now meets the height Asha is drawn at.
- Checkpoint retry restores 75 Endurance like the Mural Chamber retry (was 25, and resting never refills it). Retry button and damage text are readable. Opening trial lines name J and L.
- Forgotten Mural door and building: fixed in the entry above.
- Collision verified with the game's own landing rules in tests; the ravine picture was checked as an offline composite, not yet in a browser. Next owner playtest: run right through the desert and cross the ravine.

2026-09-11 Asha movement release:
- Release scope: owner-approved walk and distinct run, existing-atlas fallback, continuous stride phase, desert-opening ground contact/landing corrections, elapsed-time camera follow and reusable player-lighting buffer. Existing Mural gameplay is retained from main; no new room or combat design is included.
- Both approved source/approval/prompt sets and both runtime atlas pairs are included. Unapproved generated studies and scratch captures remain local. The earlier "local only" entries below describe the work before this release request.
- Release verification uses the focused252-test suite, lint, production build, exact source/asset hashes and the completed in-game movement/fallback checks. Deployment evidence is retained locally under output/asha-release-evidence-20260911/.

2026-09-11 approved Asha run imported locally:
- Owner approved the exact run with "yes it looks natural". Copied the approved source PNG, combined generation prompts and dated approval/hash record into the existing Asha source folder. SourceSHA256:1efc1410d03f5359c1889815587294bcfa90098cfff13681baa66b731af50a66.
- Extended the existing reference-warrior builder with --approved-run-only, sharing the existing fixed-cell import logic. New grounded-run pair replaces only run row2; all14 other rows/107 regions remain unchanged. Prior walk-builder output reproduced byte-for-byte in memory and the written walk fallback is unchanged. Fixed half-scale and(67,-12) offset preserve flight clearance; speed/cadence/physics/controls unchanged.
- Egypt auto and Asha Reference Warrior now load the grounded-run pair; the approved grounded-walk pair is the immediate fallback through the existing loader. Updated the existing animation/version tests to match this intentional selection.
-252 focused tests, lint and build pass. Browser observed survey/walk/run acceleration, all8 runframes, both directions, stopping, jump/land, J/K attacks and L dodge. Flight/compression/left-facing screenshots inspected. Forced new-PNG failure correctly loads approved walk fallback. Normal-game console has no errors; existing optional-mask/audio warnings remain. Exact built/public hashes and evidence: output/playwright/asha-approved-run/verification.md.
- Optional bundled-client smoke stalled after a permitted direct launch and produced no capture; it is not counted as passing. Direct CLI verification above completed. Closed the owned test browser/client and temporary port5173 server after checks; no game server was running at this turn's start. Restart local development with the existing npm run dev command to play again.
- Local and uncommitted only; no push/deployment. Other pre-existing WIP is preserved. Next owner playtest: load the local game, choose Dev: Skip to Desert Entry, hold left/right then stop, reverse and jump to judge the installed run in context.

2026-09-11 Asha distinct run candidate (preview only):
- Owner requested a run animation. Confirmed ordinary movement selects run above190px/s, and the current run row shares the approved walk. No new sprint control is needed. Kept the approved walk and all runtime files unchanged.
- Built-in image generation made an8-frame run from the approved walk identity and a pose guide; one background-only correction replaced baked checkerboard with chroma-green for the existing extraction pipeline. Sources, prompts, transparent2048x1024 candidate, contact sheet, GIF and offline comparison are in output/imagegen/asha-run-2026-09-11/.
- Supporting feet align to496 by small integer translations; flight frames retain41/40px clearance. Shared scale, eight512px cells, no clipping or anatomy edits. Existing preview helpers gained accurate labels and explicit transparent/shared-floor/grounded-contact options with preserved defaults.
- Browser verified playback, pause, frame/speed controls, loop wrap and all four comparison views; no JavaScript errors, only favicon404. Screenshots and independent review confirm a distinct running silhouette with compression and flight. Full leg alternation remains a visual review question; similar contacts/flights prevent independent certification. Details and exact hashes: output/imagegen/asha-run-2026-09-11/verification.md.
- Candidate SHA256:1efc1410d03f5359c1889815587294bcfa90098cfff13681baa66b731af50a66. Active grounded-walk PNG/JSON hashes unchanged. No runtime changes, commit, push or deployment; other unfinished Asha/Journey work preserved. Full game build/lint not repeated for preview-only artwork. Next: owner judges the moving run, then only approved art goes through the existing builder into run row2.

2026-09-11 approved Asha walk imported locally:
- Owner confirmed: "the walk looks good and legs alternate". Accepted this as visual approval of the exact posture-revision PNG, superseding its prior candidate-only status. Copied approved PNG, prompt and dated approval/hash record into asset-sources/expedition/player/asha-reference-warrior-source/.
- Extended the existing reference-warrior builder with --approved-walk-only; generated a new grounded-walk atlas pair from the unchanged dodge-preview baseline. All3 grounded movement rows use the approved8 poses because normal held-arrow speed260 selects run. Whole512px cells are halved and translated by(67,-12), preserving anchor(195,236), with no per-body fitting/recoloring. Existing row cadence, size, physics and controls remain unchanged.
- Changed Egypt's canonical atlas selection/version and its existing fallback config. The previous dodge-preview pair is untouched and now the immediate fallback for new-art load failure. All12 nonmovement rows are raw-RGBA identical; all91 nonmovement regions and pose references are unchanged. Builder rejects visible clipping and validates layout before writing.
- Verification:252 focused movement/grounding/renderer/Journey tests, lint, build and diff checks pass. Both built PNG/JSON hashes match public outputs. Browser observed all8 new movement poses, survey/walk/run acceleration, movement both directions, stopping, jump/landing, J/K attack and L dodge. Screenshot inspection confirms the approved posture renders on the Egypt opening path. Forced blocking of the new PNG successfully loads the previous Asha through the existing fallback. Normal-game console has no errors; prior optional-mask/audio warnings remain.
- The supplemental bundled headless client stalled without producing a capture; stopped only its verified process tree. The complete Playwright CLI checks above supply the gameplay verification. Closed this pass's CLI browser. Left the pre-existing port5173 server(PID13632) running; HTTP source check confirmed it serves this checkout.
- This is local and uncommitted only: no push or deployment. Existing unfinished Asha movement/grounding and residual Journey/Mural changes remain in this local checkout. Next owner playtest: refresh http://127.0.0.1:5173/Archaeology-Dig-App/, choose Dev: Skip to Desert Entry, hold left/right and stop to judge the new walk in context. Evidence: output/playwright/asha-approved-walk/ and scratch/frame-captures/asha-approved-walk-*.png.

2026-09-10 Asha upright-walk feedback revision (preview only):
- Owner said the walk was unnatural and Asha's body too upright. One focused image-generation edit revised all8 candidate poses with a clearer shoulder/pelvis forward lean, more settled chest, softer knees and compact bent-leg passing poses. Preserved character references and kept all new artwork under output/imagegen/asha-movement-2026-09-10/posture-revision/.
- Independent QA confirms the posture improvement but still rejects a finished-walk claim: contacts1/5 do not prove opposite leg exchange, passing3/7 remain similar, knees2/6 fairly straight and foot clearance4/8 uneven. No identity or runtime approval implied.
- Saved raw source/prompt, transparent2048x1024 candidate, contact sheet, layout/alpha report, and before/after GIF plus offline HTML against the previous upright study. Exact4x2 grid; one uniform full-sheet resize; same fixed anchors/scale; all clipping checks pass. Browser playback and controls pass at game size/enlarged; only temporary favicon404. Review server/browser closed.
- No runtime/public asset or game-code changes, no commit/push/deployment, existing unfinished work preserved. Full game build/lint not repeated for this preview-only pass. Next: owner judges the forward posture in the moving comparison; controlled opposite-leg/foot-contact cleanup remains necessary before import.

2026-09-10 Asha individual-pose follow-up (preview only):
- User requested the next step: authored individual poses from the fixed Asha reference and anatomy guides. Nine image generations produced eight final poses plus one superseded push-off. All sources/prompts, ordered manifest, transparent sheet, contact sheet, mechanical packer and current-vs-candidate GIF/offline HTML are under output/imagegen/asha-movement-2026-09-10/individual-poses/.
- Replaced the first hybrid assembly's older side-on poses and corrected push-off frames4/8 so the advancing foot is visibly airborne. Final opaque heights442–455px, eight512px cells in a2048x1024 RGBA PNG; fixed x, one whole-square scale, integer sole translation to496, no source or destination clipping. The first hybrid assembly remains archived inside that folder.
- Independent final motion QA still rejects runtime import: contacts1/5 do not establish opposite leg exchange from visible anatomy; recovery2/6 and passing3/7 are uneven; torso/cloth/hair still wobble. New pose labels are intended roles, not evidence of correct leg identity. This is a better pose study, not a completed smooth walk.
- Verified final browser playback, pause, next/previous, frame/speed controls and all four game-size/enlarged views. Only temporary-server favicon404. Packing checks pass; no full game build/lint repeated because this step changed no runtime assets or game source. git diff --check passes. Temporary review browser and port5187 server closed.
- No active PNG, atlas or loader changes, no Asha commit/push/deployment; existing local movement work and concurrent Mural work preserved. Next: controlled continuity cleanup using fixed-body references and explicit hip/knee/ankle tracking for both legs, then owner identity/visual review and the canonical import pipeline. Do not keep regenerating the whole sheet or install this study as-is.

2026-09-10 Asha artwork study (preview only):
- User requested beginning artwork improvement. Inspected the active Reference Warrior atlas and approved references; created a dedicated walk study outside public/runtime using built-in image_gen (initial call plus two focused regenerations).
- Saved all prompts, source candidates, a clean RGBA study, fixed-grid extraction metadata, an offline interactive comparison and a looping GIF under output/imagegen/asha-movement-2026-09-10/. Kept one shared scale and aligned planted soles without independent frame resizing.
- The final drawing has steadier proportions and ground contact, but fails the actual walking cycle: the second half repeats the same leading leg. Independent visual QA confirmed missing opposite-leg contact/passing poses. Keep this a look/pose study; no identity or runtime approval is implied.
- Verified2048x1024 RGBA, eight512x512 cells, no frame cropping in final packaging, and interactive browser pause/frame/speed controls at130px plus enlarged. No game PNG, atlas, loader or runtime code changed; previous movement and Mural work remains intact. No commit, push or deployment. Temporary preview browser/server closed.
- Next: owner reviews Asha's appearance in comparison.gif/review.html; then create the missing opposite-leg poses individually from the fixed pose guide. Do not run the existing builder unmodified (it overwrites active atlases), approve this loop, or retry the same full sheet indefinitely.

2026-09-10 Asha movement and grounding pass:
- Request: start the next recommended improvement after the PNG/movement review. Kept the approved Asha PNGs and existing Journey simulation/renderer; no regenerated art or asset-manifest changes.
- Preserved normalized stride phase through survey/walk/run transitions using each active atlas row's actual cadence, so acceleration and braking no longer choose an unrelated leg pose. Landing pose is resolved after collision in the same frame.
- Added player-only support-aware visual grounding to carry the ravine's visual offset through takeoff, apex and landing; blend to raised supports and handle midair support changes without the old 112px altitude-band snap. Enemy, prop and combat coordinates are unchanged. Actual render grounding is exposed through the existing debug snapshot.
- Reused the player's native-resolution lighting scratch canvas/gradient; pixel-output comparisons verify the same appearance. Camera follow now scales with elapsed time while preserving original 60Hz tuning.
- Browser checks cover ordinary running, stopping, reversing, jumping, light/heavy attacks and dodging; ravine jumps retain the -112px offset and raised-threshold jumps return to the same support. Interior transitions clear the exterior visual offset. Screenshots in scratch/frame-captures/asha-*-after.png and output/playwright/asha-motion were inspected. The bundled game client also completed.
- Corrected the stale flat opening ramp assist at y595 to use the active edited floor (y608 at the opening), including collapse fragments and gaps. Browser confirmed the first landing now reaches y608 immediately and stays there. Other civilizations and future authored slopes retain their existing behavior.
- Final verification: all 255 selected grounding, stride, camera, renderer, ramp, collapse and Journey source tests pass; full lint and production build pass. Browser checks report zero console errors (existing optional-mask/audio warnings remain). Temporary diagnostic logging was removed. Closed this task's browser and port-5173 test server after verification.
- Remaining art limitation: the existing walk/run rows reuse the same eight poses and retain their original per-frame proportions. This pass does not establish a measured frame-rate increase or replace those poses.
- This shared local checkout also contains a separate concurrent Mural Guardian prototype. Preserve that work; no commit, push or deployment was requested for Asha.

2026-09-10 scoped Mural release verification:
- Prepared this release from current origin/main with only the Mural encounter and polish. Separate Asha movement, grounding, camera, opening-ramp and artwork work remains in the original local checkout.
- The isolated release passed 283 focused tests, full lint, production build, diff checks and browser clue/restoration/barrier/J-K victory checks. The final review found no missing integration dependencies.

2026-09-10 Mural encounter polish:
- Replaced numbered floating clue sprites with quiet wall markers and a compact E key prompt. Placement choices appear after all three details are read; pickup and wrong placement now show readable Asha feedback instead of leaving an earlier clue caption on screen.
- The existing Queen painting fades in over 1.2 seconds with feathered edges cached once per image. Removed the extra glowing frame. Its protective barrier grows using the same reveal progress; story captions use a restrained fading subtitle.
- Clarified the protected floor edge, charging blast, four-second counter timing and retreat warning. Combat cues sit above the guardian's rendered sprite, and the existing shared enemy health bar remains the only health display. The room HUD names the Mural Chamber and updates during the attack opening.
- The stationary guardian now uses its approved Idle pose, preserving normal windup, attack, hit and defeat frames. No new artwork, character identity, hitboxes, attack balance or save systems.
- Final verification passed: 283 focused tests, full lint, production build and git diff --check. Browser sequence passed fresh shortcut entry, all clues, pickup, wrong placement retaining the fragment, reveal, barrier block, normal J/K combos and victory. Inspected initial/mid/final reveal, caption, counter and victory screenshots in output/playwright/mural-polish-*.png. Bundled web-game client also passed after restarting the stopped local server; its screenshot was inspected. No browser console errors; existing optional mask/audio warnings remain. Verification logs: output/mural-polish-tests.log, mural-polish-lint.log and mural-polish-build.log.
- Existing unrelated Asha movement/grounding/camera work is preserved in this local checkout. No commit, push or deployment. Port 5173 was restarted from this repo (PID 13632); keep it available for the user's playtest.

2026-09-10 Mural Chamber memory-protection prototype:
- Request: implement the approved first encounter where discovering the truth changes survival. Room contract: docs/mural-guardian-prototype.md.
- Extended existing Journey interactions, normal enemy combat, restoration evidence and chamber renderer. Three in-world clues unlock a carried wing fragment; wrong placement keeps it, correct placement restores the existing Queen memory reveal and creates a blue barrier.
- Added a room-scoped Memory Guardian using the approved Stone Guardian atlas. Its amber blast damages exposed Asha, stops at the sheltered alcove, and opens a four-second ordinary J/K counter window only when the restored barrier intercepts it. No route-boss rewards or new inventory/save system.
- Chamber retry resets unfinished combat, restores practical Endurance and preserves clue/carry/restoration progress. Completion and Anubis response are one-time within the current Journey. Refresh still starts a fresh Journey; durable Journey saves are outside this prototype.
- Corrected the existing mural floor from a stale off-screen position to the chamber camera origin and constrained the room to its fixed view. The chamber HUD now shows the actual next action. Local development shortcut: Mural Guardian in the top Dev Jump bar / Dev Panel.
- Browser verified real damage, sheltered safety, protected ordinary hits, all three E inspections, pickup, recoverable wrong placement, Queen reveal, barrier block, running to counter with J then K, retreat and a second block/normal combo defeating the guardian. Screenshots in output/playwright/mural-*.png were inspected.
- Preserve the concurrently changing Asha movement, player grounding, sprite-buffer and camera work. This checkout includes those unfinished local changes; no commit, push or deployment is part of this prototype request.
- Final verification passed: 248 focused regressions, full lint, latest-file lint, production build and git diff --check. Actual browser deaths before/after restoration retried at 75 Endurance with appropriate progress retained; ordinary doorway exit/re-entry preserved the completed encounter without repeating the reveal/reaction. Refresh plus a real click on Mural Guardian now preserves the fixed camera and starts a fresh playable room.
- Bundled web-game client was run with installed Chrome and its screenshots inspected. Its startup click proved timing-sensitive; one run exposed the opening-camera carryover, now corrected. The final Playwright CLI fresh-click, room interactions, J/K victory, retry and doorway captures supply the complete gameplay verification. No browser console errors; existing optional mask/audio warnings remain. Final build logs: output/mural-final-*.log. Final reference screenshots: output/playwright/mural-ready-to-play.png, mural-restored.png, mural-block.png, mural-victory.png, mural-rescue.png and mural-reentry.png.
- Next playtest: refresh the port-5173 local game, move the pointer to the top Dev Jump bar and click Mural Guardian. Judge whether clue -> protection -> counterattack reads clearly and feels satisfying. This proves the mechanic; target duration, difficulty and art polish still need playtester feedback. Leave the user's existing port-5173 server running; close only this pass's verification browsers.

2026-09-09 main release preparation:
- Combined the verified frame-pacing and enemy-alignment changes with the existing local ravine/editor and Asha-clarity fixes, preserving the editor fix already on GitHub main.
- Kept private local credential material outside the published history; retained the original unpublished history in a local-only backup.

2026-09-09 Asha/enemy ground alignment:
- Reproduced the supplied Desert Entry screenshot. Asha follows the edited opening track at y=608; the scorpion's source feet remain at y=593 and an old extra enemy lift raised it another 7px.
- Grounded Desert Entry enemies now use the active edited floor surface for their rendered position, shadow and tell. Removed the separate family lift. Existing sprite artwork, padding compensation, combat bodies, attack ranges and movement remain unchanged.
- The existing ground-contact band and active-floor filters keep the fix out of interiors, other expeditions, airborne enemies, raised platforms and the custom nest. Gaps and collapsed/inactive floor pieces remain excluded; shared ravine visual offsets are retained.
- Added two floor-alignment regressions covering the edited opening floor, exclusions and unchanged combat coordinates. All 258 enemy-sprite, collapse and Journey-secret tests passed; browser screenshots verified the opening scorpion aligned beside Asha with no console errors (existing audio/mask warnings remain).
- Full lint and production build passed. The supplemental bundled game client stalled again on this host and was stopped; the completed Playwright CLI before/after screenshots provide the visual verification. Closed the verification browser; keep the user's port-5173 game server open.
- Preserve the earlier local frame-pacing upgrade. No commit, push, or publication requested. Next playtest: the opening scorpion and scarab encounters on the path in front of the large temple.

2026-09-09 Egypt combat frame-pacing upgrade:
- Request: start the first recommended combat smoothness upgrade, reducing repeated frame work before changing attack timing or artwork.
- Kept the existing Journey simulation and canvas draw running every frame. Routine HUD and background snapshots now publish about ten times a second; important feedback, scene changes, cinematics, manual debug advances and explicit interactions retain immediate updates.
- Flush the current snapshot when pausing and before the existing completion handoff; on-demand game-state inspection reads the live Journey state.
- Reuse normalized prop, platform and hazard placements only within one synchronous simulation/draw pass. Scene/route/collision filters still run normally, and every new frame or outside-frame editor read sees fresh edits.
- Added eleven focused publication/cache regressions. All 274 selected combat, room, secret, collapse, route-gate and new regression tests pass; full lint passes. Production build passes with the existing large-bundle warning.
- Browser checks verified movement/manual state inspection, light/heavy attacks, dodge, pause/resume and immediate mural slide-puzzle feedback; gameplay and puzzle screenshots were inspected.
- The supplemental bundled game client could not find its expected Chromium version; retrying with installed Chrome stalled and was stopped. The completed Playwright CLI gameplay checks above provide the browser verification. Existing optional mask/audio warnings remain.
- Development-browser timing samples improved after the change, but machine load and long stalls make the before/after numbers unsuitable for a reliable percentage claim. Stable 60fps is not yet established. A full expedition completion was not replayed in this scoped pass.
- Local changes only. No art, combat balance, route geometry, placement overrides, or unrelated work changed. Keep the user's requested local server on port 5173 running.
- Next playtest: opening Desert Entry scorpion encounter, moving and dodging while attacking. Judge remaining stutter before proceeding to the separate knockback/attack-animation polish upgrade.

2026-07-12 Ravine prop editor visibility and selection fix:
- Kept collapse ravine art behind bridge platforms and route-edge props so newly placed foreground props are not painted over.
- Aligned foreground palette props and restored browser drafts to the route-edge depth when no explicit depth was saved.
- Prevented invisible collapse collision platforms from stealing normal prop clicks; they remain available through explicit Floors mode.
- Focused Journey/collapse tests and touched-file lint pass.

2026-07-12 Journey editor prop visibility fix:
- Reproduced palette placement showing only the editor selection box while the placed prop depended on the shared atmosphere atlas.
- Preserved each registry prop's direct PNG path in editor-created prop data and allowed atmosphere props to use that path as the existing standalone-image fallback.
- Added a focused palette contract assertion and verified a newly placed Broken Column renders visibly in the live Journey editor; the browser-only test prop was not written to source.

2026-07-11 Deployment size reduction Phase 1:
- Moved 334.9 MB of confirmed source-only artwork, rejected candidates, build inputs, and development previews from `public/` into `asset-sources/`, keeping the files tracked without shipping them to GitHub Pages.
- Updated the existing Asha and Bes atlas-building scripts to read from the new source location while preserving all runtime outputs, atlas filenames, dimensions, and loader paths.
- Kept China Stage Select art and trailer-dependent Asha Option A art in `public/`; no runtime assets were compressed, resized, renamed, or removed.

2026-07-11 Lossless deployed PNG optimization:
- Recompressed the deployed PNG surface with Oxipng's moderate lossless preset and appearance-safe metadata handling, reducing PNG storage by 52.93 MB (5.86%).
- Preserved every filename, image dimension, PNG color mode, alpha result, and decoded RGBA pixel; 696 images passed exact before/after contract verification and 648 files became smaller.
- Did not resize sprites, change atlas coordinates, apply palette reduction, convert formats, or modify runtime loaders.

2026-07-06 Scorpion venom mobility fix:
- Let scorpions keep normal patrol/chase movement while their venom spit is winding up or firing, instead of freezing in place during the spit.
- Kept recovery and classic committed attacks planted, so the anti-air/tail-style attack and punish windows still read clearly.
- Added focused combat and scorpion source guards for the venom-movement rule; the broader Journey secrets guard still has an unrelated current-worktree failure around first secret route visibility.

2026-07-06 Egypt combat counterplay readability tune:
- Retuned the existing global Wisp/Bat Aerial Dive and Snake Ambush Lunge patterns in `journeyCombat.js` so the first Egypt counterplay reads more clearly: wisp dives now give a longer visible tell and recovery, while snake lunges are slower, more deliberate, and leave a wider punish opening.
- Kept the change to combat values only; no enemy placement, health, damage, player air-J values, route data, assets, or duplicate combat systems were changed.
- Verified focused combat tests, enemy sprite/readability tests, the broader Journey source guard, lint, production build, and a short local browser smoke at the scaled Desert Entry combat pocket.

2026-07-06 Egypt Journey opening spawn reset:
- Moved the real Desert Entry start and first retry checkpoint from the late Scribe/Scarab Queen approach back to the opening pyramid / first building doorway.
- Reframed the quick-play opening camera around that first doorway and removed the old startup shortcut that pre-marked the Scribe route as already discovered.
- Added focused Journey guards so Asha cannot quietly start near the Scarab Queen again when quick-play or checkpoint startup uses the shared spawn constant.

2026-07-06 Temple Threshold Hall handoff restored:
- Removed the temporary build-disable on the existing Temple Approach doorway handoff, so the real exterior route can enter Temple Threshold Hall again through the shared chamber doorway/room transition system.
- Re-anchored the Hall trigger to the live Desert Map Seal / Temple Approach gatehouse doorway instead of the old pre-rebuild coordinate and removed the stale deleted-platform pointer.
- Kept the existing scene return, interior floor, and Temple Threshold Hall room code; added a Desert Map Seal readiness check so the Hall cannot bypass the locked exterior gate.
- Updated the focused Journey source guard so this doorway cannot quietly return to the disabled or stale-coordinate build state.

2026-07-06 Scribe exterior asset pointer correction:
- Confirmed the game was still wired to the older `house-of-life-per-ankh` / `final-nostairs` Scribe exterior file, even though the later progress note identified the monumental Keeper of Names Archive as the intended replacement.
- Repointed the canonical Scribe exterior runtime asset to `public/assets/expedition/environment/desert-temple/scribe-locked-chamber-keeper-names-archive-monumental-2026-07-05.png`.
- Shifted the Scribe structure center and doorway ratio together so the central glowing archive door still lines up with the real entry trigger and Asha's doorway-apron start.
- Verified the live local opening route requests the monumental asset and captured it at `output/playwright/scribe-asset-check/live-opening-scribe-monumental-check.png`, then ran focused Journey tests, touched-file lint, and production build.

2026-07-05 Scribe exterior true opening visibility fix:
- Fixed the real `?play=1` game start path so it starts on the Scribe doorway apron, not hundreds of pixels left of the building.
- Updated the opening camera focus and startup camera snap to frame the Scribe exterior immediately; the previous route start could place Asha near Scribe while the camera still looked at the old Desert Entry focus.
- Marked the Scribe route as already known only for this intentional start so the first screen does not get covered by a "Secret Route Discovered" banner.
- Verified focused Journey tests, targeted lint, production build, and live local `5174` opening capture at `output/playwright/scribe-visibility-debug/port5174-opening-start-scribe-doorway-final.png`.

2026-07-05 Scribe exterior grounding and doorway-apron start:
- Re-anchored the Scribe exterior visible building, hidden route, doorway threshold, and developer exterior start around the same real doorway instead of the old detached route/building centre.
- Added a realistic localized ground pocket, rubble contact, sediment apron, and foreground occlusion around the Scribe doorway/base; avoided a broad haze/quick-fix dust veil.
- Set the Scribe exterior start/return point on the doorway apron so Asha appears directly in front of the lower doorway without immediately auto-entering the chamber; the Scribe doorway keeps a tighter explicit trigger while other chamber doors keep the shared resolved-platform behavior.
- Verified focused Journey placement/source/room-interaction tests, targeted lint, production build, and enemy-off browser capture at `output/playwright/scribe-exterior-grounding/scribe-exterior-apron-clean-verified.png`.

2026-07-05 Desert Entry ground-tile seam breakup finish:
- Finished the active renderer pass in `rendererBackgrounds.js` by overlapping the tiled Desert Entry ground layers and adding irregular dust/crack strokes at tile joins, so the opening route floor should read less like repeated pasted panels.
- Kept the work inside the existing layered Desert Entry background path; no collision, route data, player movement, enemies, or asset manifests were changed.
- Verified focused Journey source/placement tests, direct lint on the touched renderer/test files, `git diff --check`, production build, and live quick-play canvas captures at `output/playwright/desert-entry-seam-breakup/after-x1179-camera744.png` and `after-x1289-camera853.png`.

2026-07-05 Journey opening dramatic entrance pass:
- Staged the Egypt quick-play/opening handoff with the existing Journey opening camera, notice/event card, and ambience hooks so the first playable seconds pan across the route before settling back on Asha.
- Moved only the first checkpoint marker out of the initial camera frame while keeping the actual retry checkpoint early, so the opening shot is less checkpoint-dominated without making failure recovery longer.
- Verified the new focused Journey guard, full `journeySecrets.test.js`, touched-file lint, production build, and a live quick-play browser capture at `output/playwright/journey-opening-entrance-active-final-2026-07-05.png`.

2026-07-05 Scribe exterior visibility fix:
- Fixed the Scribe Chamber exterior not appearing by keeping `scribe-chamber-doorway-structure` out of both the generated placement deletion list and the retired Desert Entry background prop filter.
- Added direct Scribe exterior/chamber dev jumps and renamed the top Journey building shortcut to "Scribe Exterior" so playtesting lands at the outside building instead of inside the room.
- Verified routed scene data, focused Journey placement/source tests, lint, production build, live serving of the PNG, and a Chrome screenshot at `output/web-game/scribe-exterior-visibility/scribe-exterior-after-dom-click-canvas.png` showing Asha at x=14149 beside the visible glowing Scribe exterior.

2026-07-05 Scribe exterior smoother asset:
- Replaced the noisy/high-texture Scribe exterior runtime PNG with a smoother generated cutout at `public/assets/expedition/environment/desert-temple/scribe-locked-chamber-keeper-names-archive-smoother-2026-07-05.png`; kept the chroma source beside it.
- Rejected earlier smoother candidates that formed too much of a normal stair path, then used the cleaner ledge-based version that keeps the raised glowing door and calmer block shapes.
- Verified PNG dimensions/alpha/green cleanup, focused Journey source and placement tests, lint, production build, local asset serving, and a Chrome canvas grab at `output/web-game/scribe-exterior-smoother/scribe-exterior-smoother-canvas.png`.

2026-07-05 Scribe exterior monumental asset:
- Replaced the smoother-only Scribe exterior runtime PNG with a grander "fallen civic centre" version at `public/assets/expedition/environment/desert-temple/scribe-locked-chamber-keeper-names-archive-monumental-2026-07-05.png`; kept the chroma source beside it.
- Art direction: taller side towers, broader sandstone/mudbrick civic massing, stronger blue/gold ceremonial doorway, visible side returns, and broken ledges so it reads as an important archive that was once central to society.
- Verified PNG dimensions/alpha/green cleanup, focused Journey source and placement tests, lint, production build, local asset serving, and a Chrome canvas grab at `output/web-game/scribe-exterior-monumental/scribe-exterior-monumental-canvas.png`.

2026-07-05 Scorpion venom animation readability fix:
- Split the scorpion venom-spit read from the physical sting read: venom now keeps the raised/aimed tail pose during release instead of falling into the generic tail-whip attack pose, while close sting/anti-air still keep the forward tail strike.
- Moved the venom-spit visual effect to the attack release moment instead of spawning it at windup start, so the sequence should read as wind up -> spit -> recover rather than spit -> tail whip.
- Kept the fallback canvas scorpion renderer aligned with the same rule in case the painted scorpion atlas is unavailable.
- Verified focused combat/sprite tests, lint, production build, and a dev Journey canvas load/control smoke check. Browser policy blocked a direct debug-position jump to the scorpion; the exact venom-vs-sting behavior is covered by the new automated guard.

2026-07-05 Scribe Chamber story-room pass:
- Retuned the existing Scribe Locked Chamber puzzle around the scratched name-line, witness record, and Queen contradiction instead of the older generic Sun/Water/Ankh/Door symbol riddle.
- Updated the tablet/wall notices and in-room tablet label so the room reads as name / identity / record / protector evidence.
- Added a dev-only Scribe Chamber jump for focused QA through the existing Journey developer tools; no new room system, movement system, or art pipeline was added.
- Kept "decoded" separate from the sacred-fragment "restored" state: solving the chamber puzzle unlocks the door, while the three name fragments still own the full record-restoration evidence flag.
- Verified focused Scribe/Journey tests, room-interaction tests, placement override tests, lint, production build, and a browser check at `http://127.0.0.1:5174/Archaeology-Dig-App/?play=1` with screenshot output at `output/playwright/scribe-chamber-pass.png`.

2026-07-05 Quick-play URL start fix:
- Fixed `?play=1` so local quick-play starts directly in Journey at Desert Entry, with no Arrival Threshold room, no opening cinematic, and no Journey briefing overlay.
- Kept Arrival Threshold available for explicit `?play=threshold` checks.
- Verified the focused Journey guard, browser state at `http://127.0.0.1:5173/Archaeology-Dig-App/?play=1`, lint, and production build.

2026-07-04 Stuck-chase watchdog:
- Playtest feedback: enemies froze mid-chase. Cause: pursuit is leashed to patrolMin/Max plus ENEMY_AGGRO_PATROL_PADDING, and many opening-route enemies have very narrow patrol zones, so a chasing enemy pinned at the leash clamp stood facing Asha at an invisible wall indefinitely.
- Added a watchdog in the standoff movement branch: if the leash clamp holds the enemy away from Asha and it has already reached the clamped spot for ~0.9s, it drops aggro, turns toward its patrol centre, and walks home under a 2.2s patrolReturnTimer that gates pressing/chasing (attack initiation while defending is unaffected).
- Verified combat/enemy-sprite/source-guard suites (261 tests) and a production build.

2026-07-04 Combat readability pass (timing windows + grounded telegraphs):
- Playtest feedback: fights were hard to time and the colour telegraphs looked artificial. Raised the fast enemy windups so tells are humanly readable (default strike 0.38->0.55, scarab charge 0.42->0.58, bat swoop 0.36->0.5, looter dash 0.3->0.46; scorpion/snake/guardian were already 0.6+), widened the parry window 0.12->0.2, and extended dodge invulnerability 0.18->0.22.
- Replaced the floating telegraph rectangles and body-outline auras in the enemy renderer with grounded cues: a soft danger pool on the sand under the strike zone that grows with the windup, a reach tick/dot at the strike's far edge, a red expanding ground ring for unblockables, and a gold ground flash plus counter ring during the parry window. The gold/orange/red danger colour language is unchanged.
- Updated the source-guard pin for the scarab charge windup; verified combat/enemy-sprite/source-guard suites (261 tests), eslint, and a production build.
- Environment fix: machine-wide NODE_ENV=production had caused npm to strip dev tools (eslint/vite) from node_modules; reinstalled with --include=dev. The env var is still set globally and can bite again.

2026-07-04 Combat feel pass (attack buffering, dodge economy, snappier light hit):
- Added a 0.3s attack input buffer: J/K presses made while Asha is still mid-swing or recovering now fire the moment she is ready instead of being silently dropped; buffered presses expire if held too long, and the existing heavy follow-up buffering path is unchanged.
- Cut the dodge Endurance cost from 8 to 4 so dodging is clearly cheaper than eating a hit (enemy hits cost ~6-10); the perfect-dodge reward still refunds more than the dodge costs.
- Made the opening light attack snappier (windup 0.10 / swing 0.30 / recoil 0.14 / cooldown 0.30, was 0.12/0.42/0.18/0.38) so J feels quick and decisive; heavy, finisher, and air attack timings are untouched.
- Verified focused combat tests (23), enemy sprite/combat guards (51 with the combat suite), the full Journey source-guard suite (210), eslint, and a production build on the working machine.

2026-07-04 Legacy sand snake runtime cleanup:
- Deleted the old `sand-snake-sprites.json` and `sand-snake-sprites.png` runtime atlas files after the live enemy renderer and validator were already moved to the painted viper atlas.
- Kept the painted viper runtime atlas, source/candidate PNGs, and archived metadata because those still document the approved asset path and provenance.

2026-07-04 Painted viper candidate metadata archive:
- Moved the promoted Sand Viper candidate metadata into `public/assets/expedition/enemies/candidates/archive/` and marked it `archived-promoted`.
- Kept the candidate PNG/source PNG in place because the live painted viper runtime atlas still records the candidate image as provenance.

2026-07-04 Journey debug snapshot enemy atlas readout fix:
- Updated the AI/debug snapshot so enemy sprite reporting includes family-specific atlas paths and pack status instead of only the generic fallback enemy atlas path.
- The visible families map now shows when snakes are using the promoted painted viper atlas, while the older `enemySpriteAtlasPath` remains as the primary fallback path for compatibility.

2026-07-04 Snake ambush live-asset readability pass:
- Promoted the painted sand-viper candidate into a cleaned runtime atlas and wired the live snake renderer to `sand-viper-painted-sprites-2026-07-04.json` instead of the older snake sheet.
- Retuned the snake ambush as a clearer low-line threat: longer coil/read, slightly slower lunge, longer recovery, and a longer punish opening after the strike.
- Added a low amber threat line during snake attack tells so the incoming ground-level danger is easier to read without changing enemy health or damage.
- Verified focused snake sprite/combat tests, the snake ambush slice test, lint, build, the focused new atlas validator, and local serving of the new snake JSON/PNG through the app path.

2026-07-01 Desert Entry screenshot polish pass:
- Kept the pass on the existing Journey renderer and active layered Desert Entry image contract; no duplicate scene path and no new SVG particle layer.
- Added canvas-based atmospheric grading over the temple/background layer so the huge backdrop sits farther back and competes less with the playable foreground.
- Added canvas-based playable-floor occlusion/warmth near the ground lane so Asha, enemies, and props read as sitting in the same sand/stone space.
- Added a subtle warm enemy sprite rim/drop-shadow so dark enemies belong to the sunset lighting without changing their silhouettes or combat behavior.
- Quieted the local dev jump overlay until hover/focus so screenshots and playtesting read more like the actual game composition.
- Follow-up quick win: derived `desert-entry-necropolis-stitched-pushed-back-2026-07-01.png` from the active stitched mid-necropolis layer and wired it into the manifest, pushing the ruins back with lower contrast, softer detail, cooler colour, and darker buried bases.
- Dry plaza pass: replaced the smooth, pale `groundBacking` with `desert-entry-dry-plaza-ground-backing-2026-07-01.png`, a matte cracked-sand/rubble layer so the space between the gameplay path and ruins no longer reads as a river.
- Extended the same dry-plaza treatment into the world-locked `groundLane` via `desert-entry-dry-plaza-groundlane-2026-07-01.png`, breaking up the old flat orange top strip with cracks, stones, rubble, and dry grass while keeping the combat floor readable.
- Pushed the dry plaza layer upward toward the ruins and added a small canvas seam-breakup pass so the dry ground blends into the necropolis base instead of forming a ruler-straight horizontal platform edge.

2026-07-02 Desert Entry sky replacement pass:
- Generated and normalized `desert-entry-generated-sunburst-sky-2026-07-02.png` as a 2172x724 replacement for the active `skyLight` layer, matching the reference image's brighter sun-break clouds and warm cinematic amber tone.
- Retuned the selected sky into `desert-entry-generated-sunburst-sky-balanced-2026-07-02.png` after review because the first pass was too orange; the active version keeps the sun break but shifts the cloud mass toward cooler bronze/umber and dusty gold.
- Wired the new sky through `public/assets/expedition/backgrounds/desert-entry/desert-entry-parallax-pack.json` without adding a parallel background path.
- Ground layer follow-up: replaced the active `groundBacking` with `desert-entry-dry-plaza-ground-backing-softened-2026-07-02.png` and `foregroundRubble` with `desert-entry-foreground-rubble-integrated-2026-07-02.png`; tuned the backing lower/softer and the rubble lower/less opaque so the playable lane remains readable while the ruins-to-path join has more natural dusty support.
- Regenerated the unsuitable ground support assets instead of continuing narrow tweaks: `desert-entry-generated-dry-plaza-ground-backing-2026-07-02.png` is a fully opaque matte dry plaza backing, and `desert-entry-generated-foreground-rubble-solid-2026-07-02.png` is a chroma-key cleaned rubble strip with solid stone interiors and transparent gaps.
- Fixed the generated rubble draw order after playtest feedback: `foregroundRubble` is no longer drawn in the early atmosphere pass before `groundBacking`; it is now drawn in the Desert Entry ground-lane pass after backing/lane, so the solid rocks appear in front of the ground backing instead of being covered by it.

2026-07-04 Desert Entry ground-backing detail pass:
- Reworked the active non-colliding `groundBacking` into `desert-entry-warm-detailed-ground-backing-2026-07-04.png`, keeping the same layer slot but warming the colour and strengthening larger cracks/ruin texture so it should no longer read as a grey flat backing in-game.
- Wired the new PNG through the existing Desert Entry parallax manifest and updated the focused manifest guard; collision, player movement, enemies, and layer order were not changed.
- Baked the pasted Ritual Temple layer tuning into `desertLayerTuning.js`: parallax 1, height 764, width scale 1.1, base Y 605, and softer brightness/saturation/contrast so the temple should sit closer to the gameplay plane without dominating the scene.
- Replaced the active `skyLight` layer with `desert-entry-sky-only-cracked-gold-2026-07-04.png`, an opaque 2172x724 warm amber/gold sunset sky with subtle cracked-gold shimmer and no terrain baked into the layer.

2026-06-28 Mummification Lab local save and classroom support pass:
- Extended the existing `src/components/mummification-quest/` implementation; no duplicate app, no drawing canvas, no AI chat, and no Lost Site Expedition gameplay changes.
- Added device-local autosave for group responses using `archaeologyDigApp:mummificationQuest:v1`, plus a visible saved indicator and Reset Mummification Lab Progress action.
- Added the student glossary, success criteria panel, and collapsible Teacher Notes panel requested for the Year 7 classroom workflow.
- Improved the generated Field Report so it compiles group name, mummy name, prediction, practical checklist, observations, sarcophagus design choices, future archaeologist interpretation, and final reflection.

2026-06-28 Mummification Lab UI/UX polish pass:
- Kept the polish scoped to the new classroom mode and main menu card; Lost Site Journey gameplay was not changed.
- Updated the Mummification Lab menu card to use the generated lab briefing artwork instead of the generic investigation artwork.
- Improved lab readability, responsive layout, image fallback cards, hover/focus affordances, and stage navigation behavior.
- Fixed stage switching so moving between lab stages scrolls back to the current task instead of leaving students halfway down the previous screen.

2026-06-28 Mummification Lab MVP field-and-asset pass:
- Extended the existing feature-folder Mummification Lab rather than adding a duplicate root component or touching Lost Site Journey gameplay.
- Updated Evidence Sort to use the requested categories: preservation, ritual/belief, archaeological evidence, and causes decay.
- Added required observation, sarcophagus design, future archaeologist, and final report prompts, including "I predict the orange will change because..." and "My thinking changed because..."
- Wired the four tracked evidence-card images from `public/assets/mummification-quest/evidence-cards/` and added placeholder fallback cards for missing background, orange-practical, sarcophagus, CT scan, and decay-condition images.
- Verified focused lab tests, `npm.cmd run lint`, and `npm.cmd run build`.

2026-06-28 Mummification Lab generated asset pass:
- Generated the five previously missing classroom images with the built-in image generator and copied them into `public/assets/mummification-quest/`.
- Added `backgrounds/mummification-lab-briefing.png`, `orange-practical/orange-practical-materials.png`, `evidence-cards/ct-scan.png`, `orange-practical/decay-conditions.png`, and `sarcophagus/sarcophagus-design-studio.png`.
- Confirmed the saved images are classroom-friendly: orange model focus, no graphic human remains, no readable in-image labels, and consistent warm Egyptian classroom style.
- Updated the lab data test so primary image candidates now have to exist in the project.

2026-06-28 Mummification Lab classroom MVP:
- Added a new main-menu classroom mode: Mummification Lab / Orange Mummy Quest.
- The MVP is text/card based only, with no image generation, no canvas drawing, no new dependencies, and no changes to Lost Site Journey gameplay.
- It includes seven classroom stages: Briefing, Evidence Sort, Orange Practical Checklist, Observation Log, Sarcophagus Design Studio, Future Archaeologist Mode, and Field Report.
- The new mode uses local React state only for this first pass and skips autosave so it does not interfere with existing investigation or Bureau saves.
- Added a teacher safety note, respectful human-remains language, sarcophagus design prompts, metacognition prompts, Copy Report and Print Report actions, a data integrity test, and the brief at `docs/mummification-orange-sarcophagus-quest-brief.md`.

2026-06-25 China background bleed fix:
- Found a route-switch/loading weakness where the China Journey could fall through to the old generic temple backdrop before its `china-river-valley` PNG pack was ready.
- Patched the canonical China background renderer so China owns the frame with a China-coloured opaque base during PNG loading and before alpha-keyed parallax layers draw.
- Added a focused guard test for the loading path so Ancient China cannot display Egypt background art while the China pack is still resolving.

2026-06-27 Egypt true parallax rebuild:
- Superseded the older four-slot necropolis/skyPlate experiment with the active eight-layer Desert Entry contract in `public/assets/expedition/backgrounds/desert-entry/desert-entry-parallax-pack.json`.
- Active layer keys are now `skyLight`, `farPyramids`, `distantCliffs`, `midNecropolisRuins`, `groundBacking`, `groundLane`, `foregroundRubble`, and `foregroundDepth`.
- The regenerated PNGs use the `desert-entry-egypt-true-...-2026-06-27.png` filenames. The runtime draws the background layers at separate parallax speeds, draws `groundBacking` as non-colliding visual support, and keeps `groundLane` world-locked to the collision floor.
- The art direction is warm semi-realistic Valley of the Kings plus Memphite Necropolis with subtle mirror-world corruption. Avoid river scenery, heavy underworld palettes, cutout ruin plates, and pasted platform floors in future passes.
- Alignment polish pass: lowered the non-colliding `groundBacking` draw slot so it supports the route without rising into Asha's feet, slightly expanded the visible `groundLane` surface so the collision line sits inside the stone path, removed the old Egypt-only `-42px` visual ground offset that lifted Asha above the rebuilt route, softened the lane's lower lip so it no longer reads like a raised ledge, and removed residual chroma-key green from regenerated transparent layers.
- Temporary build-flow fix remains active: the Temple Threshold Hall auto-entry is disabled while the exterior route is being rebuilt, so Asha can run through the Temple Approach area without immediately entering the room.

2026-06-25 Civilisation separation audit pass 4:
- Separated China/Rome/Egypt Journey field-kit identity through the existing Journey data router instead of adding a parallel tool system.
- Added China-specific Journey tool names such as Soft Bamboo Brush, River Measuring Cord, and Dynasty Field Guide while preserving the canonical tool ids used by saves, pickups, scoring, and HUD state.
- Updated Expedition field-kit descriptions, Asha's explorer profile line, the China Journey start briefing, and generic objective-progress fallback so China/Rome no longer inherit Egypt-specific field-guide, Lost Map Tablet, or undefined objective copy.
- Added a source guard covering China tools, China route gates, China objectives, China start briefing copy, and Rome/Egypt tool routing so the three expedition identities stay separated.
- Updated the China asset audit: the next conflict pass should move to the China weapon/collectible visual reuse, especially replacing the Egypt khopesh weapon pack through the existing player weapon loader.

2026-06-24 Ancient Rome Section One production pass:
- Built Rome as a playable Journey section first, not an archive review screen: Ancient Rome now starts directly in the side-scrolling expedition flow with Rome-specific briefing copy.
- Created and wired real PNG assets for Rome backgrounds, route props, evidence icons, transparent enemy/boss atlases, Asha's Rome variant, gladius weapon art, and the Rome opening cinematic.
- Replaced Egypt/Anubis leakage in the Rome start path: the opening cinematic now uses Forum, Legate, Asha, and vault-sigil PNGs, and the skip-intro notice names the Legate.
- Added the Rome evidence spine for Republic-to-Empire discoveries and a timeline-locked vault gate so the HASS content is embedded through exploration/progression.
- Removed the unsupported Rome milestone from the Egypt doorway renderer and upgraded the Via Sacra playable background so the first gameplay screen reads as Ancient Rome.
- Verified focused Rome/prologue tests, a 29-file PNG alpha/existence audit, lint, production build, and a live browser playthrough from Ancient Rome start to playable Via Sacra.
- Follow-up Rome visual cleanup: replaced the Via Sacra opening source with `public/assets/expedition/backgrounds/rome-via-sacra/rome-via-sacra-source-no-temple-2026-06-24.png`, regenerated the active Rome Via Sacra parallax PNGs from that no-temple Roman street source, and added a Rome test guard so the opening does not regress to the old temple-front approach.
- Also routed Rome shard-gate hints through Rome-specific copy so the first Forum gate no longer inherits Egypt's ravine-bridge guidance in the playable Rome state.

2026-06-24 Civilisation separation audit first pass:
- Added an explicit Egypt-only Journey runtime guard so Temple Threshold, Mummification Chamber, Forgotten Mural, Scribe Chamber, Scarab Seal, Scarab Queen intro, and the opening first-shard echo no longer use the old "not China" shortcut.
- Cleaned Journey debug/fallback reporting so Rome does not report missing China guardian enemy sprites, and background fallback checks are scoped to the active civilisation's background pack list.
- Updated Rome production guards and Journey source guards to protect the separation and the civ-aware Rome/Egypt opening notice split.
- Verified: Rome production section tests, full Journey source-guard test file, targeted lint on changed files, production build, and a short Chrome browser state/screenshot check for Ancient China and Ancient Rome.
- Remaining separation work: Ancient China still uses the Egypt/Anubis opening cinematic and the shared debug scene id `egypt-exterior-route`; Rome still reports the Egypt environment pack id even though its Rome background pack and gladius weapon load correctly.

2026-06-24 Civilisation separation audit pass 3:
- Found the first playable China screen was falling back to a bare sky/ground look because the shared background readiness contract still expected the retired `farValley` key.
- Fixed the renderer handoff so China receives both `backgroundPackId` and `environmentPackId`; the China background draw path now recognises the active `china-river-valley` pack instead of falling through to canvas fallback.
- Rejected the active layered China PNG after browser review because its transparent bands exposed checkerboard blocks; switched the live manifest to the clean full rectangular `china-river-valley-parallax-pack.png` backdrop with `single-composited-backdrop` runtime mode.
- Separated China from the Egypt/Anubis opening path: China now has a short Watchtower/River Valley Seal intro, China-specific skip/aftershock notice, China overlay styling, and real PNG assets for the opening background, Asha cutscene sprite, watchtower, and sealed timber gate.
- Added `public/assets/expedition/player/china-asha-cutscene-2026-06-24.png`, derived from the cleaned China player atlas, so the intro uses the same hero identity as the playable China route instead of the generic stage-select character.
- Added focused China production guards for the clean background contract, renderer pack-id handoff, China opening copy, PNG asset existence, and no Anubis/Duat/scarab leakage in the China opening block.
- Verified focused Journey/Rome/China guards, `git diff --check`, lint, production build, and browser screenshots for the China opening overlay plus the first playable China screen.

2026-06-24 Desert Entry full background reset:
- Replaced several rejected Desert Entry background experiments and retired the old single panorama prop from generated placement overrides.
- The active Desert Entry exterior is now owned by the layered atlas path, with a dedicated world-locked gameplay ground lane instead of pasted-on background strips.
- A dev-only `?play=exterior` shortcut remains available to bypass the Arrival Threshold for visual checks while keeping normal `?play` behavior unchanged.
- The rejected intermediate background files were later removed during the 2026-06-25 Egypt necropolis cleanup pass so only the current necropolis layer slots remain in the active Desert Entry asset folder.
- Follow-up cleanup removed the old primary panorama renderer fallback and stale integrated-temple version labels. Future Desert Entry art work should replace the active necropolis layer PNGs/manifest contract, not resurrect the retired single-panorama path.

2026-06-24 Desert Entry layered game-art rebuild:
- Replaced the temporary single-strip ground approach with layered Desert Entry art: separate background plate, world-locked playable floor, rubble seam mask, and light foreground depth.
- Runtime now loads the active background from `journeyPlacementOverrides.generated.js` and draws the playable floor/mask/depth through the existing Journey renderer, leaving collision and platform data unchanged.
- New PNG assets live under `public/assets/expedition/backgrounds/desert-entry/` and are recorded in `desert-entry-parallax-pack.json` as the active layered game-art contract.
- Corrected the first layered-art haze pass by making the playable floor crisp and opaque at Asha's foot height, reducing the rubble mask to the seam, and keeping foreground depth limited to the lower screen edge.
- Verified Asha walking across Desert Entry in browser screenshots, then passed focused Desert Entry guards, full Journey guard files, lint, and build before any commit or publish.

2026-06-23 Desert Entry ground-plane integration:
- Reworked the Desert Entry route floor from a pasted-on bottom strip into a camera-view perspective plaza plane that blends into the existing painted panorama.
- Asha, her dodge trail, normal enemies, mini-bosses, attack tells, and key combat effects now render on the same raised visual ground plane while the proven collision floor remains unchanged.
- Added subtle run-motion ground streaks so Asha's speed is easier to read after the visual raise.
- No new background was generated in this pass; the existing Desert Entry panorama already had the correct plaza perspective once the overlay and actor render positions were fixed.
- Verified Journey source-contract tests, targeted changed-file lint, production build, and a headless Chrome gameplay capture with Asha running beside active scorpion enemies on the shared floor.

2026-06-21 Arrival Threshold Duat Echo Trial:
- Implemented the Arrival Threshold as Asha's first playable Duat threshold after the scarab transport, using the new high-resolution threshold chamber art and existing Journey opening flow.
- Added a story-tied practice combat sequence in the room: still echo, moving echo, and striking echo. The broken scarab breach stays locked until the trial is complete.
- Anubis now acknowledges the room trial before the main confrontation: "The threshold measured you", "It found motion. Not innocence", and "Do not mistake survival for passage."
- Fixed the dev quick-start path so `?play` starts in Arrival Threshold instead of jumping straight into the old Anubis cinematic.
- Verified focused opening tests, lint, production build, and a browser Journey check confirming blocked early exit, all three echo steps, breach exit, and Anubis handoff.

2026-06-20 Temple Approach ramp editor prop:
- Added the approved Temple Approach Gatehouse Ramp PNG to the Journey prop editor registry under a new `Temple Approach` category.
- Extended the editor palette template path so registry image props can preserve grounded depth, z-index, scene blend, contact ratio, shadow sizing, width scale, and non-collidable settings when stamped from the editor.
- Verified the ramp appears in `createJourneyPropPalette` as `Temple Approach Gatehouse Ramp` with the correct PNG path and grounded/no-sand defaults.
- `npm.cmd run build` passed. Broad Journey placement tests still have unrelated active-WIP failures around older scarab/Mummification route-history expectations.
- Follow-up alignment tweak: shifted the smooth Temple Approach ramp assist start from the far-left flat approach to the painted lower ramp lip, so Asha should stay on the flat ground until she actually reaches the stone ramp surface.
- Follow-up snap fix: changed the smooth ramp surface to begin at true `GROUND_Y` and lowered the snap-up tolerance from 340 to 72, so Asha should ease onto the first ramp stones instead of jumping upward at the ramp base.
- Lower-path bypass: ramp assist now requires climb intent (`Jump`/`W`/`ArrowUp`) or an already-raised foot position, so simply holding right should keep Asha on the lower foreground path under the Temple Approach instead of forcing her up the ramp.

2026-06-15 Asha heavy attack scale normalization:
- Fixed Asha's heavy attack visual scale in the existing Journey hero atlas renderer instead of replacing or regenerating character art.
- Added atlas metadata for row-level scaling on the heavy follow-up sweep and frame-level scaling on the plain K heavy mid-swing frames, preserving combat timing, collision, and the approved Asha sprite atlas.
- Updated the Asha reference-warrior atlas builder so future atlas rebuilds keep the same scale metadata.
- Verified focused Asha atlas tests, JSON metadata checks, Python builder syntax, targeted lint, production build, and a local browser Journey load with no console errors. Full `npm.cmd run lint` timed out in this dirty worktree, so targeted lint was used for the changed JS files.

2026-06-15 Asha run scale normalization:
- Continued the same existing Journey hero-atlas scale metadata path after play-test feedback that Asha looked larger while running.
- Measured idle at 135.22 rendered pixels high and walk/run/survey-walk at 138.71 before tuning; after play-test feedback that 0.975 still looked slightly too tall, lowered the movement row scale to 0.965 for `walk`, `run`, and `survey_walk`, bringing movement rows to about 133.85 rendered pixels high without changing collision, movement speed, animation timing, or source art.
- Updated both Asha reference-warrior atlas JSONs, the builder script, and focused atlas tests so the run-scale correction survives future rebuilds.

2026-06-14 Desert Entry first two area production pass:
- Replaced the fake Desert Entry full-canvas background morph with a single-plate camera-panned renderer mode, so the route cuts cleanly instead of fading one painting into another.
- Added high-resolution transparent PNG scene objects for the first Anubis trigger and the ravine-to-Mummification transition under `public/assets/expedition/environment/egypt-opening/desert-entry-production-2026-06-14/`.
- The first Asha area now has a physical scarab threshold aligned to the real Anubis trigger, and the ravine exit now has an enterable Mummification doorway aligned to the existing hidden route and doorway floor.
- Retired the old Mummification route-gate front/back props and suppressed the old abstract Guardian Prep Seal visual where the physical doorway now carries the transition read.
- Added focused Journey placement tests to protect the physical threshold, physical doorway, PNG transparency/assets, and clean-transition renderer contract.

2026-06-14 Desert Entry continuous background rebuild:
- Added a canonical continuous panel contract in `src/components/expedition-journey/journeyDesertBackgroundPanels.js` while restoring the generated PNG plates as the primary full-canvas route art.
- The Desert Entry route now has seven ordered panels from opening through Queen gateway, each with sky, far, mid, ground, and foreground layer roles, shared horizon/ground/light/style values, and explicit natural transition masks.
- `ExpeditionJourney.jsx` drew the continuous panels as fallback/structure, then rendered the PNG plates through a full-canvas camera-panned crossfade path; the later first-two-area pass replaced that morph with a clean single-plate handoff.
- Collision/platform data was scoped only where the ravine floor was tied to the broken visual read: the lower floor/recovery helpers under the bridge were split/removed so the bridge remains the safe crossing and the ravine reads as a real drop.
- Added `journeyDesertBackgroundPanels.test.mjs` plus updated placement/secret assertions for the new background contract. Focused panel and placement tests pass; the broad `journeySecrets.test.js` still has unrelated active-WIP failures in mummification exterior, Scarab Queen staging, registry/contact-layer expectations, and scorpion nest placement.

2026-06-13 Desert Entry first-spawn visual grounding:
- Confirmed the Journey renderer already supports standalone PNG props through `imageAssetKey` and `assetPath`, with depth, shadow, colour grading, and sand-overlap controls, so no new rendering system was needed.
- Added a quiet four-prop Asha/world grounding cluster at the first Desert Entry spawn using the existing `image-prop` path and cropped PNGs under `public/assets/expedition/environment/egypt-atmosphere/props/grounding-kit-2026-06-13-final/`.
- Removed two visual-only premium rubble contact-shadow props that read as floating distant ruins in the first viewport.
- Added focused placement test coverage so the first-spawn grounding props remain low, local to Asha, non-interactive, and real PNG-backed.
- Locked the opening-to-ravine far background to the first regenerated plate through the ravine approach so the sky, pyramids, sphinx, and distant temple mass no longer swap to a different painting while Asha moves through the first stretch.

2026-06-12 Desert Entry ravine bridge polish:
- Kept the bridge-route motivation in the existing Journey seal/shard guidance path rather than adding a separate tutorial.
- The required Temple Approach Seal shard now sits on the upper ravine bridge route, and the locked-seal HUD hint explicitly tells players to climb the bridge for the next shard while treating the lower path as recovery.
- Added focused test coverage so the bridge reward stays visible, required, and above the recovery path.
- Verified the focused Journey route tests, nearby Journey regression tests, targeted eslint, and production build.
- Fixed the missing visible room landmark at the Mummification exterior: the generated entrance prop is no longer retired behind the background plate and now renders as a route-edge structure again, with focused placement/room-entry tests updated to protect visible sacred-room exteriors.

2026-06-11 Desert Entry transition guidance update:
- Continued the Desert Entry rebuild follow-up by tightening route-gate guidance after the Mummification, Mural, Scribe, Queen, Desert Seal, and Ruined Temple gateway stretch.
- Added a reusable next-route-gate helper so HUD/debug/shard guidance ignores editor-only route markers and skips stale gates that are already behind Asha after the rebuilt path.
- Added focused route-gate tests alongside the existing placement-rebuild tests.
- Continued the transition pass by moving chamber entry/return math into tested Journey helpers; Mummification, Mural, and Scribe room returns now share the same verified doorway-platform centering contract.

2026-06-11 Desert Entry regenerated background batch:
- Generated four new Desert Entry route background plates for the rebuilt path: Mummification-to-Mural, Mural-to-Scribe, Scribe-to-Queen, and Queen/Seal-to-Ruined-Temple-gateway.
- Saved raw and normalized PNGs under `public/assets/expedition/backgrounds/desert-entry-regenerated/`; the normalized gameplay files are `2172x724` and had lower-right generated signature marks cropped out where needed.
- Wired the normalized plates into the existing Journey `image-prop` rendering path in `journeyPlacementOverrides.generated.js`, with non-colliding background-depth placements behind the rebuilt route beats.
- Added focused placement test coverage so the routed Desert Entry data keeps the regenerated plates, file paths, ordering, and disk assets intact.
- Browser debug capture verified the first regenerated plate in the live Journey canvas at the Mummification-to-Mural stretch; subsequent automated screenshots hit the animated-canvas capture timeout, so the remaining route points are covered by route-state checks, asset serving checks, dimensions, and renderer camera-window tests.

2026-06-05 Markdown audit update:
- Promoted `docs/docs-status.md` as the repo's Markdown interpretation map: what is absolute, what is current supporting context, what is specialist source, and what is historical/reference.
- Confirmed the absolute current docs are the Production Bible, Standalone Game Rule, Story Bible, Story Arc, and Egypt Act 1 Room Order.
- Updated `README.md` and `AGENTS.md` so future Codex passes see the docs-status guide and current source-of-truth hierarchy sooner.
- Corrected `AGENTS.md` current WIP notes: the active branch is `mummification-ritual-lock-upgrade`, with Journey/mummification-room files dirty, not the older Training Phase layout pass.
- No gameplay code, asset loaders, room data, or runtime systems were changed during this documentation audit.

2026-06-20 Desert Entry background recovery:
- Fast-forwarded local `main` to the remote clean-canyon fix, then restored the known-good Desert Entry recovery slice from `codex/journey-split-task-9-renderer-slice-next`.
- Reinstated the story-route mega panorama and purpose-built Temple Approach gatehouse ramp PNGs through the canonical Journey override path instead of adding a parallel background system.
- Restored matching Desert Entry renderer/data/test files so the clean causeway, no-sand-sheet rendering, purposeful combat metadata, and gatehouse/ramp placement remain aligned.
- Verified `journeyPlacementOverrides.test.mjs`, `journeySecrets.test.js`, and `journeyDesertBackgroundPanels.test.mjs`; next check is browser screenshot/build.

2026-06-20 Temple Threshold Hall first chunk:
- Wired the Temple Approach gatehouse door into a new playable Threshold Hall scene using the existing Journey sacred-room transition path instead of creating a parallel room system.
- Reused the approved dark interior threshold artwork as the full room background, added an invisible floor for Asha, and suppressed extra fake door art so the generated PNG remains the visual source of truth.
- Added first-pass room logic: exterior doorway entry, interior left-side return, right-side sealed-door warning beat, QA dev jump, and state flags for entered/cleared/active.
- Verified focused Journey tests, production build, and a browser screenshot showing Asha grounded inside the room with no browser errors. Next chunk should tune the exterior ramp/door approach so normal play reliably gets Asha to the doorway.

2026-06-20 Temple Approach ramp walk-up chunk:
- Converted the gatehouse approach from four large jump-style invisible ledges into a safer walk-up path by adding hidden contact steps under the purpose-built ramp art.
- Added a narrowly scoped Temple Approach ramp surface assist so holding right carries Asha up the realistic ramp to the gatehouse door without making the PNG itself collidable or changing the rest of the movement system.
- Added a QA-only `journey-temple-approach-ramp` jump for future browser checks of this exact area.
- Verified focused placement/secret tests, production build, a clean ramp screenshot, and a movement screenshot where Asha reaches the Threshold Hall from the ramp with no browser errors.
- Follow-up after play-test feedback: the first QA check started Asha too high on the ramp and missed the lower-approach failure. The ramp assist now catches Asha from the lower ground approach, no longer depends on the section flag, and the QA jump starts before the ramp. Verified again from before the ramp into the Threshold Hall.

2026-06-27 Egypt parallax step 1:
- Split the active Desert Entry necropolis rebuild into explicit depth-layer slots for the Journey renderer: `skyLight`, `farPyramids`, `distantCliffs`, and `midNecropolisRuins`.
- Replaced the old active `skyPlate` contract in the Desert Entry parallax manifest and asset loader so future work must provide separate background depth layers.
- Updated the renderer to draw the Egypt background at layered camera speeds before the existing non-colliding ground backing and world-locked playable floor are drawn.
- Kept collision, player placement, Temple Threshold Hall build-disable behavior, and the current playable floor alignment unchanged for this step.

2026-06-05 Mummification ritual-lock upgrade:
- Upgraded the existing Mummification Chamber (no new room/puzzle/progression system) from a guided "walk to glow and press interact" sequence into a tense, story-driven ritual lock, extending the in-place Journey chamber logic in `ExpeditionJourney.jsx` and the reusable interact primitives in `journeyUtils.js`.
- Reduced hand-holding: removed the auto-glow that revealed the correct plinth and softened the "next object" glow, so jar/fragment matching is genuine symbol inference; kept one short atmospheric hint per rite so it stays fair.
- Added a chamber "disturbance" reaction that reuses existing atmosphere systems — careless/wrong actions flare the candles, dim-flash the room, pulse the seal, and shake the camera (`mummificationChamberDisturbanceTimer` + `stirChamber`).
- Added a cold, judgement-only Anubis who speaks sparingly on repeated carelessness (`MUMMIFICATION_ANUBIS_WARNINGS`), never friendly, never revealing the larger theme.
- Rite 3 now offers three vessels (thin, bitter, sacred) with distinct wrong-clues; Rite 5 became a three-fragment ordering that restores a deliberately scratched-out name, planting the "the name was damaged by hand" beat without revealing the memory theme.
- Wrong jar/oil/fragment gives feedback but never resets completed rites; the exit seal stays locked until all five rites and their sub-steps are done.
- Revised chamber copy to stay sacred/tense/mysterious and avoid early "memory/teaching" framing.
- Updated and extended the focused mummification tests; verified lint and production build.

Original prompt: Implement "Lost Site Expedition" as a small MVP game mode in the Archaeology-Dig-App repo.

2026-05-31 update:
- Started Phase 1 developer visual prop placement mode by extending the existing Journey `STORY_PROPS` path instead of adding a new room format or editor.
- Added helper coverage for prop placement edit/export serialization, then wired dev-only `E` edit mode, click selection, mouse dragging, `G` grid snapping, `Delete` removal confirmation, and `Ctrl+S` export JSON for current-room canonical prop objects.
- Extended the same Phase 1 prop editor for Phase 2 creation and transforms: `P` opens a palette derived from current `STORY_PROPS`, palette clicks arm a prop, room clicks spawn into the same runtime/export list, `Ctrl+D` duplicates selected props, `Q`/`R` rotate, and scale/rotation export on the existing prop object shape when changed.
- Added Phase 3 editor polish: snap mode now draws a visual grid, selected props can adjust depth/layer/z-index directly in the existing editor panel, and `npm run journey:apply-prop-export -- <export.json>` applies the Phase 1/2 export JSON back into the canonical `STORY_PROPS` source path.
- Replaced the Mummification Chamber interior runtime background with the side-on puzzle-ready PNG `public/assets/expedition/environment/desert-temple/mummification-chamber-interior-side-scroll-2026-05-31.png`.
- Kept the existing Journey chamber system and interaction atlas, then realigned the chamber readable zones, inspection hitboxes, exit seal trigger, and entry spawn to the new shallower room layout.
- Verified the updated room in the browser through the existing Journey dev shortcut; the chamber rendered with the new art and no browser console warnings.
- Upgraded the Mummification Chamber ritual puzzle in the existing Journey chamber code instead of adding a parallel puzzle.
- The active ritual order now follows the readable rite sequence: embalming table, canopic jars, oils and resins, linen wrappings, then ritual tablet.
- Added an in-room next-rite guide and current-object glow so the puzzle teaches the next action.
- Wrong-order interactions now keep completed progress and give a next-step clue instead of resetting the ritual.
- Verified the new puzzle guard test, the focused mummification tests, lint, and production build. Browser-control canvas screenshots timed out, but the live app mounted the Journey shell and retained only the existing audio autoplay warnings.
- Started the Forgotten Mural Room upgrade: collecting all three broken scarab relic fragments now opens a slide-puzzle overlay instead of immediately restoring the mural.
- Added a 3x3 scarab-seal slide puzzle with movable relic-piece buttons, reset support, solve detection, and restoration payoff once solved.
- Added a dev-panel smoke shortcut for the Mural Slide Puzzle so the overlay can be checked without a long playthrough.
- Verified the focused mural puzzle test, lint, production build, and a live browser smoke check showing the 9-tile overlay with two movable pieces and the reset control. The browser still reports existing audio autoplay warnings.
- Upgraded the Forgotten Mural slide puzzle art from labelled placeholder tiles to a generated scarab-seal mural PNG at `public/assets/expedition/environment/desert-temple/forgotten-mural-relic-slide-puzzle-2026-06-01.png`; the overlay now slices that artwork across the 3x3 board.
- Reframed the Mural Room puzzle text around restoring a rearranged scarab seal image rather than taking treasure; completion now reveals the hidden mural clue that the Queen may have been gathering memory anchors to protect the dead.
- Added generated hidden mural reveal artwork at `public/assets/expedition/environment/desert-temple/forgotten-mural-hidden-memory-reveal-2026-06-01.png`; after the scarab slide puzzle is solved, the Mural Room wall now displays the new PNG art with a glow so the chamber change is obvious.
- Added Scribe Chamber exterior ground-blending props using existing Egypt atlas assets: jars, fallen tablet, rubble, collapsed stair stones, papyrus cases, column cap, pebble scatter, and sand drift now anchor the base without changing the room or puzzle logic.
- Replaced the Scribe Chamber exterior structure PNG in-place with the supplied blue/gold scarab-door building sheet crop while preserving the existing Journey asset key, prop entry, and room logic; polished the transparent silhouette so the sheet edge reads cleaner against the Egypt sky.
- Added the Phase 3 reusable trap/hazard system on the existing Journey `HAZARDS` path rather than creating a parallel room format.
- Added `journeyTraps.js` with typed trap defaults, trigger-zone math, editor-created trap objects, and runtime state transitions for Collapsing Stone Floor, Hidden Sand Pit, and Dart Launcher.
- Extended the developer placement editor so the palette has Props/Traps tabs, traps can be placed/dragged, selected traps expose type, size, trigger area, damage, cooldown, reset, depth, linked ids, and dart launcher direction/position, and trigger zones can be shown/hidden.
- Seeded the first three Egypt entry traps into the canonical room data as typed reusable traps while preserving the old hazard array and export path.
- Verified focused trap helper tests, export merge tests, lint, production build, `git diff --check`, and a live menu screenshot at `output/trap-system-smoke-2026-06-01.png`; broader `journeySecrets.test.js` still has unrelated active-WIP failures outside the trap helper surface.

2026-05-29 update:
- Began the immersion cleanup pass for artificial in-world labels and markers.
- Removed the generated text residue from `public/assets/expedition/excavation/egypt-gateway-pack.png` by making unused atlas areas transparent while preserving registered regions.
- Added generated Egypt exit-gate art into the existing gateway atlas as `exitArch` and `closedGateSlab`.
- Wired the excavation exit gate so the arch remains in-world and the stone slab appears only while mission objectives are incomplete, replacing the modern padlock/unlock overlay.
- Added source-level test coverage to prevent canvas text labels and padlock overlays from returning to the Expedition map draw path.
- Corrected the target to the side-scrolling Journey progress gates after screenshot review.
- Added `public/assets/expedition/environment/egypt-opening/route-gate-arch-pack.png` and wired `drawRouteGate` so every Journey progress gate renders as an in-world arch with a stone slab while closed, then an open arch when requirements are complete.
- Removed the route-gate padlock, glowing artificial ring, and in-world gate label from the Journey progress-gate renderer.
- Enlarged and split the Journey route-gate rendering into base and foreground layers so open gates read as walk-through arches: Asha can pass through the transparent opening while the stone frame occludes correctly.
- Kept already-opened Journey route gates visible as open arches instead of removing the prop, so the world still contains a doorway after the route unlocks.

2026-05-28 update:
- Added `docs/lost-site-expedition-production-bible.md` as the top-level production and implementation guide for Lost Site Expedition.
- Clarified the source-of-truth hierarchy between the Production Bible, Story Arc, Standalone Game Rule, Design Brief, Asset Audit, and Progress notes.
- Updated the README to reflect that Lost Site Expedition is now the primary standalone archaeology adventure direction inside the repo.
- Updated the design brief so it supports the Production Bible instead of competing with it.
- No gameplay systems, Journey logic, loaders, or assets were changed during this documentation consolidation pass.
- Added `docs/character-sprite-pipeline.md` as the source of truth for future character, enemy, NPC, boss, and sprite-sheet work.
- Added an `AGENTS.md` pointer requiring future sprite-related tasks to read the pipeline before editing assets or runtime loaders.
- The pipeline separates human visual approval from Codex implementation, keeps candidates out of runtime loaders until approved, requires contact sheets/previews, and forbids broad scripted data rewrites without explicit approval.

2026-05-27 update:
- Started the Training / Field Certification survey-to-excavation rework with a focused first slice.
- Added three inspectable survey zones for Training: Central Depression, Ridge Scatter, and Washout Edge.
- Survey now reveals field evidence and requires choosing an excavation area before moving to Grid.
- The selected survey area now seeds the Training board with a safe starter probe while preserving the classic Beginner, Intermediate, and Expert hidden-find counts.
- Training save normalization now preserves the exact saved excavation board instead of regenerating hidden-find positions on restore.
- Added focused Training logic tests for survey-zone clue safety, board sizing, survey score, and save/restore behavior.
- Verified `node --test src\utils\gameLogic.training.test.js`, `npm.cmd run lint`, `npm.cmd run build`, and a browser Training flow from Start Training through Survey, Grid, and Excavate.
- Browser check confirmed no console errors and no horizontal layout overflow in the checked Training flow.

2026-07-03 combat air-attack slice:
- Added an airborne J attack profile to the existing Journey combat system instead of creating a new combat path.
- Airborne J now uses quicker timing, a taller downward hitbox, a small forward/downward commitment, and an air-hit result that does not prime the grounded K heavy follow-up.
- Landing an air strike refunds its small Endurance cost and gives Asha a slight lift, so jump becomes a combat answer without replacing dodge/parry/ground combos.
- Verified focused combat tests, Journey source guards, enemy sprite/combat guards, lint, and a production build.
- Next tuning target: playtest whether air J feels useful against wisps and committed enemies without making scorpion anti-air irrelevant.

2026-07-03 combat wisp-dive slice:
- Added a shared Wisp/Bat Aerial Dive combat pattern so flying enemies can actively harass Asha from above instead of waiting to be run past.
- Wisps and bats now choose the dive when Asha is close underneath them, dip downward during the swing, show a pressure cue, and leave a clear counter window afterward.
- The dive tells the player to jump-strike with J or dodge through it, giving the previous airborne attack slice a real enemy role to answer.
- Verified the new combat helper test, Journey source guards, enemy sprite/combat guards, lint, production build, and a headless browser smoke load of the app menu.
- Next tuning target: play the first Sand Wisp pocket and adjust dive range/speed if it feels unfair or too easy to outrun.

2026-07-03 combat snake-ambush slice:
- Added a shared Snake Ambush Lunge pattern so snakes can coil and attack from mid-range instead of only acting like another close-range obstacle.
- Snakes now choose the low committed lunge when Asha is near but not already in melee range, with a clear warning line: jump or dodge the lunge, then punish the miss.
- Existing snake venom-on-hit remains in the runtime, so getting clipped by the lunge has a stress consequence instead of only a small bump.
- Created a non-runtime painted Sand Viper candidate at `public/assets/expedition/enemies/candidates/sand-viper-painted-candidate-2026-07-03-alpha.png`; it is deliberately not wired until the user approves the visual direction and it is repacked into the exact runtime atlas.
- Verified combat tests, Journey source guards, enemy sprite/combat guards, lint, production build, candidate alpha metadata, and a headless browser smoke load of the app menu.
- Next tuning target: play the first Sand Snake pocket and decide whether the painted candidate should replace the current cartoonish runtime snake sheet.

2026-07-03 combat scarab-stun teaching slice:
- Kept scarabs as armored front-shell enemies, but opened their armor while stunned, skidding, or in a counter window so Asha can damage them from either side after creating the opening.
- Extended the existing jump-vault answer with a longer skid/punish window and added a perfect-dodge scarab-charge skid that uses impact, sand-skid, and counter-window effects instead of explicit tutorial text.
- Removed the scarab-specific instructional notices for frontal shell hits and venom-boosted charges so players learn from deflect/skid visuals rather than a realism-breaking message.
- Verified focused combat rules, Journey source guards, enemy sprite/combat guards, lint, production build, and a headless Chrome smoke load into the Journey canvas.

2026-07-05 Scribe exterior House of Life asset:
- Replaced the active Scribe exterior cutout with a cleaner Per-Ankh / House of Life archive facade.
- The new art keeps the three-level archive tower, shaded loggias, hypostyle lower hall, thick side returns, and faint glowing sealed door while avoiding a clean staircase/ramp path.
- Runtime asset: `public/assets/expedition/environment/desert-temple/scribe-locked-chamber-house-of-life-per-ankh-2026-07-05.png`.

2026-05-25 update:
- Completed the UI makeover for the "Archeologist Training" screen (Training Phase).
- Implemented the "Vintage Explorer Journal" aesthetic, featuring parchment textures, leather stitched borders, and classic serif typography.
- Updated `src/index.css` to add the vintage styles to the training phase components.
- Updated `src/components/TrainingPhase.jsx` to replace `glass-card` classes with the new `vintage-panel` classes.
- Expanded the width of the game to full screen by removing max-width constraints on `.expedition-shell` and updating `.expedition-layout` to use `1fr`.
- Completely rewrote `src/components/TrainingPhase.jsx` to replace the static drag-and-drop card game with a playable "Field Certification" mini-simulation, directly teaching the player the mechanics of surveying, gridding, excavating, mapping, and lab analysis.
- Completely overhauled `src/components/DigPhase.jsx` to function as a Minesweeper-style deduction puzzle. Empty tiles reveal adjacency numbers.

2026-07-08 Egypt Desert Entry sky background generation:
- Generated a new 4096x724 wide seamless sky-only sunset background image at `public/assets/expedition/backgrounds/desert-entry/desert-entry-sky-only-sunset-4096-2026-07-08.png` using user-approved art generation criteria.
- Updated `public/assets/expedition/backgrounds/desert-entry/desert-entry-parallax-pack.json` manifest to reference the new skyLight asset and set its width to 4096.
- Verified workspace integrity with npm run lint and npm run build.

2026-07-08 Egypt opening combat readability finish:
- Finished the narrow combat-readability pass in the existing Journey combat path: scorpion venom now has a longer readable aim, a clearer green pressure cue, and a direct dodge/move warning while still moving during the spit.
- Kept the already-started wisp dive and snake lunge retuning in place: wisps dive more slowly with a longer counter window, and snakes coil longer, lunge more deliberately, and stay punishable after missing.
- Verified focused combat and enemy-sprite/source guards for the venom, wisp, and snake opening-threat contracts.

2026-07-09 Desert Entry playable route replacement:
- Replaced the active Desert Entry `groundLane` art with the approved `desert-entry-playable-route-clear-middle-D-wide-path-and-side-rubble-candidate-2026-07-09.png` layer so the walkable route has a clearer middle path with rubble pushed to the sides.
- Follow-up correction: replaced the stretched 4096-wide conversion with `desert-entry-playable-route-clear-middle-D-native-detail-2026-07-09.png`, a native-detail tiled strip that preserves the centre path, side rubble, cracks, and stone texture in the visible gameplay band.
- Fixed the Desert Entry ground-layer height controls so Height behaves like image scale instead of shrinking a hidden crop window and cutting off the bottom of ground art.
- Replaced the active `groundTransition` with the approved B soft buried-slope apron candidate, so the layer supports the temple/necropolis base without reading as a second playable road.
- Replaced the active `templeFoundationTransition` with the approved C low dusty ruin-lip candidate, so the necropolis support reads as buried/collapsed backing rather than a shelf-like platform.
- Baked the latest live layer-panel JSON into the Desert Entry defaults, including the raised ground backing, lower/shallower temple foundation lip, lower ground transition, and fully opaque background temple.
- Cleaned the active C temple foundation layer into a stricter no-green-edge v3 PNG after a remaining green diagonal seam was still visible in-game.
- Replaced the active `groundTransition` with a crisper no-haze version of the approved B apron and removed the extra dust/shadow wash from that layer's default grade.
- Replaced the attached opaque threshold-foundation rectangle with a solid cutout foundation layer: the rubble/masonry pixels are mostly opaque, but the empty space around them stays transparent so no full-width slab is glued to the scene.
- Kept the change inside the existing layered Desert Entry parallax manifest; no collision, enemy placement, player movement, or route logic changed.

2026-07-12 Desert Entry ravine bridge approach alignment:
- Added a collapse-only visual ground lift around the ravine shoulders so Asha and other ground-contact visuals sit on the raised painted bridge approach instead of the lower Desert Entry floor.
- Kept central slab collision and the rest of Desert Entry unchanged; the offset is localized to the collapsed/fracturing fissure shoulder zone.
- Focused collapse, platform, and Journey source checks pass. Standalone headless Chromium could not start on this Windows session, and the in-app browser opened the app shell without exposing the Journey debug helpers, so exact fresh-frame visual capture remains the only verification gap.

2026-07-12 Desert Entry collapse ravine editor placement:
- Registered the active painted collapse ravine in the existing Ravine Bridge palette and placed it canonically in `STORY_PROPS` as `desert-entry-collapse-ravine-art`.
- Updated the collapse renderer to use that prop's editor-controlled X, Y, width, height, alpha, and colour grade while keeping the gameplay fissure and collision fixed.
- Verified in the live Journey editor that the placed ravine appears in the Scene outliner, selects with the editor overlay, exposes transform controls, moves from X 4344 to 4354, and restores cleanly with Undo.
- Verification passed: 224 focused Journey/collapse tests, lint, production build, and live browser check with no console errors.

2026-07-12 Asha gameplay clarity pass:
- Kept the approved Asha Reference Warrior atlas and native-resolution lighting buffer; no character artwork, frame alignment, collision, movement, or gameplay size changed.
- Added atlas-controlled clarity settings that reduce the soft amber rim glow, reduce the warm lighting wash, and apply a restrained final contrast/saturation pass.
- Updated the active dodge-preview atlas, its fallback atlas, and the canonical builder so regenerated metadata preserves the clarity settings.
- Verified 219 focused Journey tests, lint, production build, and the live Desert Entry scene with no console errors; face, braids, armour trim, cloth edges, and khopesh read more cleanly against the desert.

2026-07-12 collapsed platform editor-control repair:
- Fixed the Journey editor hit test so collapsed/invisible bridge slabs remain selectable through their visible green editor boxes while invisible floor collision still stays behind placed props in normal selection mode.
- Made selected-platform controls resolve from the same live platform list used by the overlay, and tagged collapse-split floor pieces with their original editor source ID.
- Follow-up for wide custom floors such as `desert-entry-platform-9`: selection, highlight, lock state and pointer dragging now consistently use that original source ID instead of the temporary `-collapse-left` / `-collapse-right` runtime IDs and drag offsets are calculated from the original full platform.
- Live-verified `lost-bridge-slab-2` selection at the collapsed ravine: the Platform panel now retains X, Y, Width, Height, Layer and Collision controls; transform input and Undo work with no console errors.
- Verification passed: 224 focused Journey/collapse tests, lint, and production build.

2026-07-12 editor-authored ravine bridge support:
- Editor-created platforms, including restored browser-draft platforms such as `desert-entry-platform-9`, are now explicitly marked as authored level geometry.
- The Desert Entry collapse keeps authored platforms intact and collidable across the fissure instead of cutting their middle section away.
- Authored platforms render in the post-ravine platform pass, so their gameplay surface is no longer layered behind the painted ravine insert.
- Added an exact 1920px crossing-platform regression case; 225 focused Journey/collapse tests, lint, and production build pass.

2026-07-12 smooth ravine bridge crossing:
- Replaced the binary 112px ravine-shoulder render lift with a smooth eased ascent and descent across the 340px approach zones.
- Asha now rises progressively onto the painted bridge plane, stays aligned over the crossing, and eases back down instead of visually jumping at the zone boundary.
- Collision and editor-authored bridge geometry are unchanged. All 225 focused Journey/collapse tests pass and the transition rendered in the live Desert Entry scene with no console errors.
