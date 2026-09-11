# Approved Asha run generation record

Owner approved this exact run with: yes it looks natural
Final source SHA256:1efc1410d03f5359c1889815587294bcfa90098cfff13681baa66b731af50a66

## Original generation prompt

Use case: identity-preserve, sprite animation.
Create Asha's new RUN animation for the existing side-view Egyptian adventure game. This is one coherent 8-frame running cycle, an entirely separate action from the approved walk.
REFERENCE INPUTS: Image 1 is the approved WALK sprite artwork: authoritative face, hair, costume, gold armour, teal details, body proportions, weapon, rendering style and on-canvas size. Image 2 is ONLY a schematic RUN POSE guide, not an art style reference. Turn those action phases into fully painted Asha artwork matching image 1. The guide's PINK chain is always the camera-near leg, BLUE always the far leg; do not paint the legs those colours. Draw both in Asha's normal costume. Preserve camera-near/far leg identity across all eight poses.
OUTPUT: PNG with genuinely transparent alpha, exactly 2048x1024, an evenly divided 4-column by 2-row grid of eight 512x512 cells. No visible grid, no background, no floor line, no captions/numbers, no labels, no ghost poses, no shadows. Every full character and whole weapon safely within her own cell, min 8px lateral margin. All face RIGHT, fixed camera and lighting. Each cell is one complete character.
ANIMATION: natural purposeful two-handed-weapon RUN, not upright marching, not a fast walk. Maintain the approved forward drive, modest 15-20 degree torso lean, stable face and expressive effort. Deeper bent-knee compression, springy push-off, heel folding toward the buttock on recovery, leading knee drive, and clear brief airborne phases. Body rises and falls through the cycle, never resizing. Ponytail and cloth follow smoothly; no independent chaotic flapping.
FRAME ORDER left-to-right TOP row then BOTTOM row:
1 contact on CAMERA-NEAR foot slightly ahead of hips; far leg recovering bent behind, foot high;
2 near-foot support/compression: knee bends, hips lower, far knee swings through with heel tucked;
3 near toes pushing off BEHIND the hips, far knee drives forward, far foot airborne;
4 airborne toward FAR-foot landing: BOTH feet visibly clear the shared floor, far leg extends toward landing, near leg folds behind;
5 contact on FAR foot slightly ahead of hips; camera-near leg recovering bent behind;
6 far-foot support/compression: knee bends, hips lower, near knee swings through with heel tucked;
7 far toes pushing off BEHIND hips, near knee drives forward, near foot airborne;
8 airborne toward NEAR-foot landing: BOTH feet visibly clear the floor, near leg extends toward landing, far leg folds behind. This leads smoothly back into frame 1.
POSITIONING: Common invisible floor is local cell Y496 in EVERY cell. Only supporting feet reach Y496. In frames4 and8, lowest sole is at about Y466-474 (22-30px true flight clearance). Do NOT stretch airborne feet down to the floor. Hip X near224-240 and shoulder ahead of hip. Maintain common anatomical size from reference, with roughly 440px standing body height including hair. Frame compression and flight change body height via pose only.
CHARACTER: Match image1's adult Asha exactly: brown high ponytail, white sleeveless top, dark edging and teal amulet, leather waist belt, orange front drape with cream cloth and teal-gold trim, gold forearm guards and gold greaves with brown strapped sandals. Same illustrated high-quality game-sprite polish, clean edges, warm skin, controlled shading.
WEAPON: Same long dark brown shaft and curved gold khopesh head, exact same dimensions and orientation. Both hands keep their same grips at all times. Let the entire weapon bob slightly with shoulders; never bend, shorten, duplicate or detach it. Elbows absorb the run, do not swing arms freely with the weapon.
Do not copy the walk poses. The run must have two genuine flight frames and two opposite-foot support sequences. Do not duplicate the first four frames on the second row. Keep scale and visual identity unified across the full sheet.


## Background correction prompt

Edit the provided 8-frame Asha RUN sprite sheet. BACKGROUND-ONLY CORRECTION. Preserve every character pixel's appearance, all eight poses, facial identity, limb ordering, costume, gold armour, weapon shape and grips, original framing, character scale, camera and relative positions. Do not redraw or reinterpret anatomy. Keep the precise existing 4 columns x 2 rows layout.
The image has an unwanted gray checkerboard PAINTED INTO its background. Remove every part of that checkerboard, including within gaps between legs, arms, hair strands, body and weapon.
Replace the background everywhere with perfectly uniform flat solid chroma-key GREEN #00FF00, no gradient, no pattern, no shadow, no floor, no grid line. Keep crisp character silhouettes and do not apply green colour to Asha. The declared green background will be extracted by the established game pipeline. Do NOT draw a transparency checkerboard. Do NOT simulate transparency.
Maintain original 2:1 aspect ratio. Output at2048x1024 if possible. Full 8-pose sheet,512-square cells at2048x1024. DO NOT crop or move anything; flight frames4/8 must keep both feet ABOVE the same invisible floor as all other frames. No captions or text.


## Final preparation

Declared 4x2 grid normalized with one uniform whole-sheet resize to2048x1024. Existing green-key extraction; fixed horizontal anchor256. Grounded frames0,1,2,4,5,6 shifted vertically[-2,6,3,12,12,10] pixels so supporting soles meet496. Flightframes3/7 keep their shared floor and41/40px clearance. No anatomy changes, per-body resizing, or warping.
