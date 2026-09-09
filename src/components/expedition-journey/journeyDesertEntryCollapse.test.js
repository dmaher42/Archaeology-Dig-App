import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createDesertEntryCollapseState,
  applyDesertEntryCollapseCollision,
  DESERT_ENTRY_COLLAPSE,
  DESERT_ENTRY_COLLAPSE_SAFE_FLOOR,
  DESERT_ENTRY_COLLAPSE_SLAB_SURFACE_Y,
  DESERT_ENTRY_COLLAPSE_APPROACH_VISUAL_LIFT,
  getDesertEntryCollapseVisualGroundOffset,
  isDesertEntryCollapsePlatformActive,
  updateDesertEntryCollapse,
} from './journeyDesertEntryCollapse.js';

const templates = [
  { id: 'scarab-template', name: 'Scarab', type: 'scarab', width: 36, height: 26 },
  { id: 'scorpion-template', name: 'Scorpion', type: 'scorpion', width: 46, height: 30 },
];

const makeCurrent = () => ({
  player: { x: DESERT_ENTRY_COLLAPSE.triggerX - 80, width: 30 },
  enemies: [],
  desertEntryCollapseState: createDesertEntryCollapseState(),
});

test('collapse cuts the active edited floor even when it spans the retired bridge route', () => {
  const collapse = createDesertEntryCollapseState({ state: 'collapsed' });
  const pieces = applyDesertEntryCollapseCollision([
    { id: 'desert-entry-floor-opening', x: 20, y: 595, width: 4298, height: 60 },
  ], collapse);
  assert.equal(pieces.length, 1);
  assert.equal(pieces[0].x + pieces[0].width, DESERT_ENTRY_COLLAPSE.fissureStartX);
  assert.equal(pieces[0].editorSourceId, 'desert-entry-floor-opening');
});

test('editor-authored platforms remain intact and collidable across the ravine', () => {
  const collapse = createDesertEntryCollapseState({ state: 'collapsed' });
  const editorBridge = {
    id: 'desert-entry-platform-9',
    sectionId: 'desert-entry',
    editorAuthored: true,
    x: DESERT_ENTRY_COLLAPSE.fissureStartX - 390,
    y: 476,
    width: 1920,
    height: 18,
  };
  const platforms = applyDesertEntryCollapseCollision([editorBridge], collapse);
  assert.deepEqual(platforms, [editorBridge]);
});

test('collapse progresses once while keeping early fracture collision safe', () => {
  const current = makeCurrent();
  assert.equal(isDesertEntryCollapsePlatformActive(DESERT_ENTRY_COLLAPSE_SAFE_FLOOR, current.desertEntryCollapseState), true);
  current.player.x = DESERT_ENTRY_COLLAPSE.triggerX;
  assert.deepEqual(updateDesertEntryCollapse(current, 0.1, templates), ['fracture-start']);
  assert.equal(current.desertEntryCollapseState.state, 'fracturing');
  assert.equal(isDesertEntryCollapsePlatformActive(DESERT_ENTRY_COLLAPSE_SAFE_FLOOR, current.desertEntryCollapseState), true);
  updateDesertEntryCollapse(current, DESERT_ENTRY_COLLAPSE.collisionReleaseTime, templates);
  assert.equal(isDesertEntryCollapsePlatformActive(DESERT_ENTRY_COLLAPSE_SAFE_FLOOR, current.desertEntryCollapseState), false);
  updateDesertEntryCollapse(current, DESERT_ENTRY_COLLAPSE.fractureDuration, templates);
  assert.equal(current.desertEntryCollapseState.state, 'collapsed');
  assert.equal(isDesertEntryCollapsePlatformActive({ id: 'lost-bridge-slab-1' }, current.desertEntryCollapseState), true);
  assert.equal(isDesertEntryCollapsePlatformActive({ id: 'lost-bridge-approach-step-1' }, current.desertEntryCollapseState), false);
  const [collapsedSlab] = applyDesertEntryCollapseCollision([
    { id: 'lost-bridge-slab-1', x: 4322, y: 365, width: 150, height: 14 },
  ], current.desertEntryCollapseState);
  assert.equal(collapsedSlab.y, DESERT_ENTRY_COLLAPSE_SLAB_SURFACE_Y);
  assert.equal(collapsedSlab.invisible, true);
  assert.equal(updateDesertEntryCollapse(current, 1, templates).includes('collapse-complete'), false);
});

test('scarabs emerge first and one scorpion escalates after most are defeated', () => {
  const current = makeCurrent();
  current.desertEntryCollapseState = createDesertEntryCollapseState({ state: 'collapsed' });
  const firstEvents = updateDesertEntryCollapse(current, 0, templates);
  assert.deepEqual(firstEvents, ['scarabs-emerge']);
  assert.equal(current.enemies.filter(enemy => enemy.type === 'scarab').length, 4);
  assert.equal(current.enemies.some(enemy => enemy.type === 'scorpion'), false);
  current.enemies.filter(enemy => enemy.type === 'scarab').slice(0, 3).forEach(enemy => { enemy.defeated = true; });
  const secondEvents = updateDesertEntryCollapse(current, 0, templates);
  assert.deepEqual(secondEvents, ['scorpion-emerges']);
  assert.equal(current.enemies.filter(enemy => enemy.type === 'scorpion').length, 1);
  assert.equal(updateDesertEntryCollapse(current, 0, templates).includes('scorpion-emerges'), false);
});

test('saved collapsed completion normalizes without replaying the event', () => {
  const restored = createDesertEntryCollapseState({
    state: 'collapsed', scarabWaveTriggered: true, scorpionTriggered: true, encounterCleared: true,
  });
  assert.deepEqual(restored, {
    state: 'collapsed', timer: DESERT_ENTRY_COLLAPSE.fractureDuration,
    scarabWaveTriggered: true, scorpionTriggered: true, encounterCleared: true,
  });
});

test('collapsed ravine shoulders lift ground-contact visuals into the painted bridge approach', () => {
  const collapsed = createDesertEntryCollapseState({ state: 'collapsed' });
  const approachStart = DESERT_ENTRY_COLLAPSE.fissureStartX - 340;
  const quarterLift = getDesertEntryCollapseVisualGroundOffset(approachStart + 85, collapsed);
  const halfLift = getDesertEntryCollapseVisualGroundOffset(approachStart + 170, collapsed);
  const threeQuarterLift = getDesertEntryCollapseVisualGroundOffset(approachStart + 255, collapsed);
  assert.ok(quarterLift < 0 && quarterLift > halfLift);
  assert.equal(halfLift, -DESERT_ENTRY_COLLAPSE_APPROACH_VISUAL_LIFT / 2);
  assert.ok(threeQuarterLift < halfLift && threeQuarterLift > -DESERT_ENTRY_COLLAPSE_APPROACH_VISUAL_LIFT);
  assert.equal(
    getDesertEntryCollapseVisualGroundOffset(DESERT_ENTRY_COLLAPSE.fissureStartX, collapsed),
    -DESERT_ENTRY_COLLAPSE_APPROACH_VISUAL_LIFT,
  );
  assert.equal(getDesertEntryCollapseVisualGroundOffset(DESERT_ENTRY_COLLAPSE.fissureStartX - 500, collapsed), 0);
  assert.equal(
    getDesertEntryCollapseVisualGroundOffset(DESERT_ENTRY_COLLAPSE.fissureStartX, createDesertEntryCollapseState()),
    0,
  );
});
