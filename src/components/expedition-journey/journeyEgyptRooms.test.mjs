import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  CANVAS_WIDTH,
  GROUND_Y,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
  RESCUE_TIME_SECONDS,
} from './journeyConstants.js';
import {
  FORGOTTEN_MURAL_CHAMBER_BOUNDS,
  FORGOTTEN_MURAL_CHAMBER_CAMERA_X,
  FORGOTTEN_MURAL_CHAMBER_EXIT_TRIGGER,
  MUMMIFICATION_CHAMBER_BOUNDS,
  MUMMIFICATION_CHAMBER_CAMERA_X,
  MUMMIFICATION_CHAMBER_EXIT_TRIGGER,
  SCRIBE_CHAMBER_BOUNDS,
  SCRIBE_CHAMBER_CAMERA_X,
  SCRIBE_CHAMBER_ENTRY_TRIGGER,
  SCRIBE_CHAMBER_EXIT_TRIGGER,
  SCRIBE_CHAMBER_RETURN_FALLBACK,
  SCRIBE_CHAMBER_TABLET_REGION,
  TEMPLE_THRESHOLD_HALL_BOUNDS,
  TEMPLE_THRESHOLD_HALL_CAMERA_X,
  TEMPLE_THRESHOLD_HALL_EXIT_TRIGGER,
  TEMPLE_THRESHOLD_HALL_SEAL_TRIGGER,
} from './journeyChamberTriggers.js';
import { getJourneyMiniBosses, SECRET_COLLECTIBLES, setExpeditionJourneyCiv } from './journeyDataRouter.js';
import { getBossArenaCameraX } from './journeyLayout.js';
import { hasLeftJourneyChamberDoorway } from './journeyUtils.js';

const readSource = path => readFileSync(new URL(path, import.meta.url), 'utf8');

// Each room is one painted screen with a fixed camera.
const ROOMS = [
  { sceneId: 'temple-threshold-hall', cameraX: TEMPLE_THRESHOLD_HALL_CAMERA_X, bounds: TEMPLE_THRESHOLD_HALL_BOUNDS, spots: [TEMPLE_THRESHOLD_HALL_EXIT_TRIGGER, TEMPLE_THRESHOLD_HALL_SEAL_TRIGGER] },
  { sceneId: 'mummification-chamber', cameraX: MUMMIFICATION_CHAMBER_CAMERA_X, bounds: MUMMIFICATION_CHAMBER_BOUNDS, spots: [MUMMIFICATION_CHAMBER_EXIT_TRIGGER] },
  { sceneId: 'forgotten-mural-chamber', cameraX: FORGOTTEN_MURAL_CHAMBER_CAMERA_X, bounds: FORGOTTEN_MURAL_CHAMBER_BOUNDS, spots: [FORGOTTEN_MURAL_CHAMBER_EXIT_TRIGGER] },
  { sceneId: 'scribe-locked-chamber', cameraX: SCRIBE_CHAMBER_CAMERA_X, bounds: SCRIBE_CHAMBER_BOUNDS, spots: [SCRIBE_CHAMBER_EXIT_TRIGGER] },
];

test('Asha cannot walk out of sight inside an Egypt room, and everything she needs is on screen', () => {
  setExpeditionJourneyCiv('Ancient Egypt');
  for (const room of ROOMS) {
    const screenRight = room.cameraX + CANVAS_WIDTH;
    assert.ok(room.bounds.minX >= room.cameraX, `${room.sceneId} lets Asha leave on the left`);
    assert.ok(room.bounds.maxX <= screenRight, `${room.sceneId} lets Asha leave on the right`);
    for (const spot of room.spots) {
      const reachMin = room.bounds.minX + PLAYER_WIDTH / 2;
      const reachMax = room.bounds.maxX - PLAYER_WIDTH / 2;
      assert.ok(
        Math.min(spot.maxX, reachMax) - Math.max(spot.minX, reachMin) >= PLAYER_WIDTH,
        `${room.sceneId} has a doorway Asha cannot stand in`,
      );
    }
    for (const secret of SECRET_COLLECTIBLES.filter(item => item.sceneId === room.sceneId)) {
      assert.ok(secret.x > room.bounds.minX && secret.x < room.bounds.maxX - PLAYER_WIDTH, `${secret.id} is off screen`);
    }
  }
  assert.ok(
    SCRIBE_CHAMBER_TABLET_REGION.x + SCRIBE_CHAMBER_TABLET_REGION.width < SCRIBE_CHAMBER_EXIT_TRIGGER.minX,
    'the scribe tablet should come before the way out',
  );
});

test('the Scribe door lets Asha walk on after she leaves it', () => {
  const player = {
    x: SCRIBE_CHAMBER_RETURN_FALLBACK.x - PLAYER_WIDTH / 2,
    y: GROUND_Y - PLAYER_HEIGHT,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    onGround: true,
  };
  const source = readSource('./useJourneySimulation.js');
  const clearance = Number(source.match(/SCRIBE_LOCKED_CHAMBER \? (\d+) : 0/)?.[1]);
  // The door must stay quiet from where the exit puts her until she is past it.
  for (let x = player.x; x + PLAYER_WIDTH / 2 <= SCRIBE_CHAMBER_ENTRY_TRIGGER.maxX; x += 4) {
    assert.equal(hasLeftJourneyChamberDoorway({ ...player, x }, SCRIBE_CHAMBER_ENTRY_TRIGGER, clearance), false, `door woke up at ${x}`);
  }
  assert.equal(
    hasLeftJourneyChamberDoorway({ ...player, x: SCRIBE_CHAMBER_ENTRY_TRIGGER.maxX + clearance + 20 }, SCRIBE_CHAMBER_ENTRY_TRIGGER, clearance),
    true,
  );
  assert.match(source, /scribeDoorwayActive = scopedJourneyAssetPacks\.isEgyptJourney\s+&& current\.exitedChamberSceneId !== JOURNEY_SCENE_IDS\.SCRIBE_LOCKED_CHAMBER/);
});

test('retrying after Time runs out gives Asha time to play on', () => {
  assert.ok(RESCUE_TIME_SECONDS >= 120, 'a retry should start above the low-time warning');
  assert.match(
    readSource('../ExpeditionJourney.jsx'),
    /const respawnAtCheckpoint = [\s\S]*?resources\.time <= 0[\s\S]*?resources\.time = RESCUE_TIME_SECONDS[\s\S]*?current\.failed = false/,
  );
});

test('the threshold hall tells the player how to leave', () => {
  const hud = readSource('./JourneyHudOverlays.jsx');
  assert.match(hud, /thresholdHallActive = gameState\.currentSceneId === 'temple-threshold-hall'/);
  assert.match(hud, /Leave through the broken wall on the left/);
});

test('boss fights keep Asha and the boss on screen, even in the wide arenas', () => {
  // Rome and China share this camera, so check their arenas too.
  const bosses = ['Ancient Egypt', 'Ancient China', 'Ancient Rome'].flatMap(getJourneyMiniBosses);
  assert.ok(bosses.length >= 5);
  for (const boss of bosses) {
    const arenaStart = boss.arenaStart ?? boss.x - 160;
    const arenaEnd = boss.arenaEnd ?? boss.x + 180;
    const isVisible = (x, cameraX) => x >= cameraX && x <= cameraX + CANVAS_WIDTH;
    for (let playerCenterX = arenaStart + 30; playerCenterX <= arenaEnd - 30; playerCenterX += 40) {
      for (const gap of [-500, -120, 120, 500]) {
        const bossCenterX = Math.min(arenaEnd - 50, Math.max(arenaStart + 90, playerCenterX + gap));
        const cameraX = getBossArenaCameraX({ arenaStart, arenaEnd, playerCenterX, bossCenterX });
        assert.ok(isVisible(playerCenterX, cameraX), `${boss.id}: Asha is off screen at ${playerCenterX}`);
        assert.ok(isVisible(bossCenterX, cameraX), `${boss.id}: the boss is off screen at ${bossCenterX}`);
      }
      const alone = getBossArenaCameraX({ arenaStart, arenaEnd, playerCenterX, bossCenterX: playerCenterX + 3000 });
      assert.ok(isVisible(playerCenterX, alone), `${boss.id}: Asha is off screen walking back after a retry`);
    }
  }
});
