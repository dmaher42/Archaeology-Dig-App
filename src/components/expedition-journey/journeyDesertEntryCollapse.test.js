import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
import { GRAVITY, GROUND_Y, MOVE_SPEED, PLAYER_HEIGHT, PLAYER_WIDTH } from './journeyConstants.js';
import { CHECKPOINTS, DESERT_ENTRY_COLLAPSE_PLATFORMS, PLATFORMS, STORY_PROPS } from './journeyDataRouter.js';
import { getPlatformSurfaceYAtX, isLandingOnPlatform, makeEnemy } from './journeyUtils.js';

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

// Walks Asha right with the game's own landing rules and the published level data.
const walkAcrossRavine = ({ startX, startFootY, collapse, fps = 60 }) => {
  const level = [...new Map([...PLATFORMS, ...DESERT_ENTRY_COLLAPSE_PLATFORMS]
    .filter(platform => !platform.sceneId && !platform.requiresUpgrade && !platform.requiresObjective)
    .map(platform => [platform.id || platform.label, platform])).values()];
  const current = {
    player: { x: startX, y: startFootY - PLAYER_HEIGHT, width: PLAYER_WIDTH, height: PLAYER_HEIGHT, vx: MOVE_SPEED, vy: 0 },
    enemies: [],
    desertEntryCollapseState: createDesertEntryCollapseState(collapse),
  };
  const { player } = current;
  const goalX = DESERT_ENTRY_COLLAPSE.fissureEndX + 300;
  const dt = 1 / fps;
  for (let time = 0; time < 20 && player.x < goalX && player.y < GROUND_Y + 200; time += dt) {
    const previousPlayer = { ...player };
    updateDesertEntryCollapse(current, dt, []);
    player.vy += GRAVITY * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    applyDesertEntryCollapseCollision(
      level.filter(platform => isDesertEntryCollapsePlatformActive(platform, current.desertEntryCollapseState)),
      current.desertEntryCollapseState,
    ).forEach((platform) => {
      if (!isLandingOnPlatform(player, previousPlayer, platform)) return;
      player.y = getPlatformSurfaceYAtX(platform, player.x + player.width / 2) - player.height;
      player.vy = 0;
    });
  }
  return { crossed: player.x >= goalX, x: Math.round(player.x), footY: player.y + player.height };
};

test('Asha can walk across the painted ravine bridge while and after the road collapses', () => {
  [undefined, { state: 'collapsed' }].forEach((collapse) => {
    [60, 30, 12].forEach((fps) => {
      const result = walkAcrossRavine({ startX: 3100, startFootY: 608, collapse, fps });
      assert.ok(result.crossed, `Asha fell at x ${result.x} (${collapse?.state || 'fresh'}, ${fps} fps)`);
      assert.equal(result.footY, GROUND_Y);
    });
  });
});

test('retrying at the ravine checkpoint puts Asha on the bridge, not back in the drop', () => {
  const checkpoint = CHECKPOINTS.find(entry => entry.id === 'mummification-bridge');
  const result = walkAcrossRavine({
    startX: checkpoint.x, startFootY: checkpoint.y, collapse: { state: 'collapsed' },
  });
  assert.ok(result.crossed, `retry fell at x ${result.x}`);
});

test('the painted ravine bridge meets the height Asha is drawn at', () => {
  const art = STORY_PROPS.find(prop => prop.id === 'desert-entry-collapse-ravine-art');
  // Placed image props anchor by their bottom edge. The walkable stone tops sit
  // 46-49% of the way down this picture.
  const stoneTopY = ratio => art.y - art.height * (1 - ratio);
  const drawnFootY = GROUND_Y - DESERT_ENTRY_COLLAPSE_APPROACH_VISUAL_LIFT;
  assert.ok(stoneTopY(0.46) <= drawnFootY && stoneTopY(0.49) >= drawnFootY,
    `bridge stones drawn at ${stoneTopY(0.46)}-${stoneTopY(0.49)}, Asha at ${drawnFootY}`);
  assert.equal(DESERT_ENTRY_COLLAPSE_SLAB_SURFACE_Y, GROUND_Y);
});

test('a lost fight in the desert can be read, retried and won', () => {
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
  assert.match(read('../ExpeditionJourney.jsx'), /const cp = current\.activeCheckpoint;[\s\S]{0,600}?maxStamina \|\| 100, 75\)/);
  assert.match(read('../../styles/index/10-hud-combat.css'), /\.failure-card \.premium-action-btn \{\s*background: #7f1d1d !important;/);
  assert.match(read('./renderer/rendererEffectsOverlays.js'), /ctx\.strokeText\(`-\$\{player\.lastDamage\} ENDURANCE`[\s\S]{0,40}?ctx\.fillText\(`-\$\{player\.lastDamage\} ENDURANCE`/);
});

test('enemies that climb out of the rubble can fight and be beaten like placed ones', () => {
  const current = makeCurrent();
  current.player.x = DESERT_ENTRY_COLLAPSE.triggerX;
  const placed = templates.map(template => ({ ...template, y: 560, health: 2, damage: 5, speed: 40 }));
  for (let i = 0; i < 120; i += 1) updateDesertEntryCollapse(current, 0.1, placed, makeEnemy);
  current.player.x = DESERT_ENTRY_COLLAPSE.fissureEndX + 60;
  for (let i = 0; i < 40; i += 1) updateDesertEntryCollapse(current, 0.1, placed, makeEnemy);
  assert.ok(current.enemies.length >= 4, `only ${current.enemies.length} enemies appeared`);
  for (const enemy of current.enemies) {
    for (const field of ['x', 'y', 'health', 'attackCooldown', 'attackTimer', 'attackWindup']) {
      assert.ok(Number.isFinite(enemy[field]), `${enemy.id} has no usable ${field}`);
    }
  }
  const simulation = readFileSync(new URL('./useJourneySimulation.js', import.meta.url), 'utf8');
  assert.match(simulation, /updateDesertEntryCollapse\(current, dt, ENEMIES, makeEnemy\)/);
});
