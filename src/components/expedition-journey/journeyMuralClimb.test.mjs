import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AIR_ACCELERATION,
  GRAVITY,
  GROUND_Y,
  JUMP_SPEED,
  MOVE_ACCELERATION,
  MOVE_SPEED,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
} from './journeyConstants.js';
import { CHAMBER_DOOR_VISUALS_BY_ID } from './journeyChamberTriggers.js';
import {
  HIDDEN_ROUTES,
  PLATFORMS,
  setExpeditionJourneyCiv,
} from './journeyDataRouter.js';
import {
  hasLeftJourneyChamberDoorway,
  isLandingOnPlatform,
  resolveJourneyChamberEntryTrigger,
  resolveJourneyChamberReturnPoint,
} from './journeyUtils.js';

// Asha's first way up to the Forgotten Mural door, without the later Rope Launcher.
const CLIMB = [
  'forgotten-mural-broken-warning-step',
  'forgotten-mural-priest-passage-shelf',
  'forgotten-mural-lower-return',
  'forgotten-mural-column-shelf',
  'forgotten-mural-forward-passage-step',
  'forgotten-mural-upper-doorway-floor',
];

const approach = (value, target, step) => (
  value < target ? Math.min(target, value + step) : Math.max(target, value - step)
);

// Hold right (after an optional run-up) and tap jump once, using the live movement numbers.
const jumpRight = ({ startX, footY, runUp, fps, target, platforms }) => {
  const dt = 1 / fps;
  const player = { x: startX, y: footY - PLAYER_HEIGHT, width: PLAYER_WIDTH, height: PLAYER_HEIGHT, vx: 0, vy: 0 };
  for (let run = 0; run < runUp; run += dt) {
    player.vx = approach(player.vx, MOVE_SPEED, MOVE_ACCELERATION * dt);
    player.x += player.vx * dt;
  }
  player.vy = -JUMP_SPEED;
  for (let t = 0; t < 1.4; t += dt) {
    const previous = { ...player };
    player.vx = approach(player.vx, MOVE_SPEED, AIR_ACCELERATION * dt);
    player.vy += GRAVITY * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    const landed = platforms.find(platform => isLandingOnPlatform(player, previous, platform));
    if (landed) return landed.id === target.id;
  }
  return false;
};

test('Asha can climb from the sand to the Forgotten Mural door with ordinary jumps', () => {
  setExpeditionJourneyCiv('Ancient Egypt');
  const platforms = PLATFORMS.filter(platform => (
    !platform.sceneId && !platform.requiresUpgrade && platform.id?.startsWith('forgotten-mural-')
  ));
  const byId = id => platforms.find(platform => platform.id === id);
  const first = byId(CLIMB[0]);
  const rungs = [{ id: 'sand', x: first.x - 240, width: 240, y: GROUND_Y }, ...CLIMB.map(byId)];

  [60, 30].forEach((fps) => {
    rungs.slice(1).forEach((target, index) => {
      const from = rungs[index];
      let goodTakeOffs = 0;
      for (let startX = from.x; startX <= from.x + from.width - PLAYER_WIDTH; startX += 4) {
        if (jumpRight({ startX, footY: from.y, runUp: 0, fps, target, platforms })) goodTakeOffs += 1;
      }
      assert.ok(
        goodTakeOffs >= 4,
        `${from.id} to ${target.id} should be a forgiving standing jump at ${fps} fps (found ${goodTakeOffs} take-off spots)`,
      );
    });
  });

  const door = CHAMBER_DOOR_VISUALS_BY_ID['forgotten-mural-entry-door'];
  const doorway = byId(door.entryPlatformId);
  const trigger = resolveJourneyChamberEntryTrigger({
    door,
    route: HIDDEN_ROUTES.find(route => route.id === door.routeId),
    platform: doorway,
  });
  assert.equal(doorway.id, CLIMB.at(-1));
  assert.ok(Math.abs(doorway.y - trigger.footY) <= trigger.footTolerance);
  assert.ok(doorway.x + doorway.width / 2 > trigger.minX && doorway.x + doorway.width / 2 < trigger.maxX);
});

test('leaving a climbed chamber never drags Asha straight back in', () => {
  setExpeditionJourneyCiv('Ancient Egypt');
  ['mummification-chamber-entry-door', 'forgotten-mural-entry-door'].forEach((doorId) => {
    const door = CHAMBER_DOOR_VISUALS_BY_ID[doorId];
    const placement = {
      door,
      route: HIDDEN_ROUTES.find(route => route.id === door.routeId),
      platform: PLATFORMS.find(platform => platform.id === door.entryPlatformId),
    };
    const trigger = resolveJourneyChamberEntryTrigger(placement);
    const returnPoint = resolveJourneyChamberReturnPoint(placement);
    const player = {
      x: returnPoint.x - PLAYER_WIDTH / 2,
      y: returnPoint.y - PLAYER_HEIGHT,
      width: PLAYER_WIDTH,
      height: PLAYER_HEIGHT,
      onGround: true,
    };

    assert.equal(hasLeftJourneyChamberDoorway(player, trigger), false, `${doorId} should stay quiet where the exit puts Asha`);
    assert.equal(hasLeftJourneyChamberDoorway({ ...player, y: player.y - 60, onGround: false }, trigger), false, `${doorId} should stay quiet for a hop on the spot`);
    assert.equal(hasLeftJourneyChamberDoorway({ ...player, x: trigger.minX - 40 }, trigger), true, `${doorId} should work again once she walks off`);
    assert.equal(hasLeftJourneyChamberDoorway({ ...player, y: GROUND_Y - PLAYER_HEIGHT }, trigger), true, `${doorId} should work again once she drops down`);
  });
});
