import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { updatePlayerAnimation } from './journeyUtils.js';
import { getHeroSpriteFrameKey, getPlayerHeroSpriteConfig } from './journeyPlayerVisuals.js';
import { PLAYER_HERO_SPRITE_ATLAS_JSON, PLAYER_HERO_PRE_RUN_SPRITE_ATLAS_JSON } from './journeyConstants.js';

const atlas = JSON.parse(readFileSync(new URL(`../../../public/${PLAYER_HERO_SPRITE_ATLAS_JSON}`, import.meta.url)));
const previousAtlas = JSON.parse(readFileSync(new URL(`../../../public/${PLAYER_HERO_PRE_RUN_SPRITE_ATLAS_JSON}`, import.meta.url)));
const makeCurrent = () => ({ player: {
  vx: 260, vy: 0, onGround: true, walkCycleDistance: 10000, walkCyclePhase: 0.4,
} });

test('Egypt loads the approved run atlas with the approved walk atlas as fallback', () => {
  for (const characterPresetId of ['auto', 'asha-reference-warrior']) {
    const config = getPlayerHeroSpriteConfig({ targetCivilisation: 'Egypt', characterPresetId });
    assert.equal(config.atlasPath, PLAYER_HERO_SPRITE_ATLAS_JSON);
    assert.equal(config.fallbackAtlasPath, PLAYER_HERO_PRE_RUN_SPRITE_ATLAS_JSON);
    assert.equal(config.fallbackCharacterId, 'asha-reference-warrior');
  }
  assert.notEqual(atlas.image, previousAtlas.image);
});

test('run uses its approved poses while slower movement retains the approved walk and fixed anchors', () => {
  for (const rowName of ['walk', 'run', 'survey_walk']) {
    const row = atlas.rows.find(item => item.name === rowName);
    assert.equal(row.frameCount, 8);
    for (const key of row.frames) {
      assert.match(atlas.poseSources[key], rowName === 'run' ? /grounded-run-approved/ : /grounded-walk-approved/);
      assert.deepEqual(atlas.regions[key].drawBounds, { x: 0, y: 0, w: 390, h: 256 });
      assert.equal(atlas.regions[key].groundLineY, 236);
    }
  }
  assert.deepEqual(atlas.draw, previousAtlas.draw);
});

test('the run import preserves every other frame and row including walk and survey', () => {
  for (const row of previousAtlas.rows) {
    assert.deepEqual(atlas.rows.find(item => item.name === row.name), row);
    if (row.name === 'run') continue;
    for (const key of row.frames) {
      assert.deepEqual(atlas.regions[key], previousAtlas.regions[key]);
      assert.equal(atlas.poseSources[key], previousAtlas.poseSources[key]);
    }
  }
});

test('acceleration and braking retain stride phase across movement rows', () => {
  const current = makeCurrent();
  for (const [speed, row] of [[90, 'survey_walk'], [100, 'walk'], [260, 'run'], [180, 'walk'], [80, 'survey_walk']]) {
    current.player.vx = speed;
    updatePlayerAnimation(current, 0, atlas);
    assert.equal(getHeroSpriteFrameKey(current, atlas, 0), `${row}_03`);
    assert.equal(current.player.walkCyclePhase, 0.4);
  }
});

test('run cadence still follows distance and has equal phase at 30, 60 and 120 updates per second', () => {
  const phases = [];
  for (const rate of [30, 60, 120]) {
    const current = makeCurrent();
    current.player.walkCyclePhase = 0;
    current.player.walkCycleDistance = 0;
    for (let i = 0; i < rate; i++) updatePlayerAnimation(current, 1 / rate, atlas);
    phases.push(current.player.walkCyclePhase);
    assert.ok(Math.abs(current.player.walkCycleDistance - 260) < 1e-8);
    assert.ok(Math.abs(current.player.walkCyclePhase - 0.25) < 1e-8);
  }
  assert.ok(Math.max(...phases) - Math.min(...phases) < 1e-8);
});

test('stopping, jumping and landing do not advance or reset the stride', () => {
  const current = makeCurrent();
  for (const state of [
    { vx: 0 },
    { vx: 260, onGround: false, vy: -300 },
    { onGround: false, vy: 300 },
    { onGround: true, landingFeedbackTimer: 0.1 },
  ]) {
    Object.assign(current.player, state);
    updatePlayerAnimation(current, 1 / 60, atlas);
    assert.equal(current.player.walkCyclePhase, 0.4);
  }
  current.player.landingFeedbackTimer = 0;
  updatePlayerAnimation(current, 0, atlas);
  assert.equal(getHeroSpriteFrameKey(current, atlas, 0), 'run_03');
});

test('older state without a phase retains the distance-based rendering fallback', () => {
  const current = makeCurrent();
  delete current.player.walkCyclePhase;
  current.player.animationState = 'run';
  current.player.walkCycleDistance = 26 * 5;
  assert.equal(getHeroSpriteFrameKey(current, atlas, 0), 'run_05');
  updatePlayerAnimation(current, 0, atlas);
  assert.equal(getHeroSpriteFrameKey(current, atlas, 0), 'run_05');
});
