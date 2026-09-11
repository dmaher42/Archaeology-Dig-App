import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTempleApproachRampSurfaceY,
  TEMPLE_APPROACH_RAMP_WALK_SURFACE,
} from './journeyChamberTriggers.js';
import { PLATFORMS } from './journeyDataRouter.js';
import {
  applyDesertEntryCollapseCollision,
  createDesertEntryCollapseState,
} from './journeyDesertEntryCollapse.js';

test('flat temple assist lands directly on the actual edited opening floor', () => {
  assert.equal(getTempleApproachRampSurfaceY(814, [...PLATFORMS]), 608);
  const floor = { id: 'desert-entry-floor-opening', x: 0, width: 1000, y: 595 };
  assert.equal(getTempleApproachRampSurfaceY(814, [floor]), 595);
  assert.equal(getTempleApproachRampSurfaceY(814), 595);
});

test('flat assist uses active collapse fragments and never fills their gaps', () => {
  const floors = applyDesertEntryCollapseCollision(
    [{ id: 'desert-entry-floor-opening', x: 20, y: 608, width: 5000, height: 58 }],
    createDesertEntryCollapseState({ state: 'collapsed' }),
  );
  assert.equal(getTempleApproachRampSurfaceY(814, floors), 608);
  assert.ok(Number.isNaN(getTempleApproachRampSurfaceY(3900, floors)));
  assert.ok(Number.isNaN(getTempleApproachRampSurfaceY(0, floors)));
  assert.ok(Number.isNaN(getTempleApproachRampSurfaceY(814, [])));
});

test('flat assist ignores interior, non-collidable and blocker floors', () => {
  const floor = { id: 'desert-entry-floor-opening', x: 0, width: 1000, y: 608 };
  for (const extra of [{ sceneId: 'chamber' }, { collidable: false }, { collision: 'blocker' }]) {
    assert.ok(Number.isNaN(getTempleApproachRampSurfaceY(814, [{ ...floor, ...extra }])));
  }
});

test('an actual future ramp slope keeps its authored interpolation', () => {
  const last = TEMPLE_APPROACH_RAMP_WALK_SURFACE.at(-1);
  const oldY = last.y;
  try {
    last.y = 495;
    const centerX = (TEMPLE_APPROACH_RAMP_WALK_SURFACE[0].x + last.x) / 2;
    assert.equal(getTempleApproachRampSurfaceY(centerX, [...PLATFORMS]), 545);
  } finally {
    last.y = oldY;
  }
});
