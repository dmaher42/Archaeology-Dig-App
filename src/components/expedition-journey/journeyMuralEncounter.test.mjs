import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ensureMuralEncounter,
  finishMuralGuardian,
  getMuralRevealProgress,
  interactMuralEncounter,
  MURAL_CLUES,
  MURAL_ENCOUNTER,
  MURAL_FRAGMENT_ID,
  MURAL_GUARDIAN_ID,
  resetMuralEncounter,
  stepMuralGuardian,
} from './journeyMuralEncounter.js';
import { FORGOTTEN_MURAL_CHAMBER_RESTORATION_IDS } from './journeySacredRooms.js';
import { PLATFORMS } from './journeyLevelData.js';
import { getEnemySpriteFrame } from './journeyEnemySprites.js';

const state = () => ({
  currentSceneId: MURAL_ENCOUNTER.sceneId,
  player: { x: MURAL_ENCOUNTER.cameraX + 300, y: 493, width: 32, height: 60, vx: 0, vy: 0 },
  enemies: [], defeatedEnemies: new Set(), collectedSecretIds: new Set(),
  completedCollectionSetIds: new Set(), resources: { stamina: 100 }, cinematicTimer: 0,
});
const inspectClues = current => MURAL_CLUES.forEach(clue => interactMuralEncounter(current, clue.localX, true));
const restore = (current) => {
  inspectClues(current);
  interactMuralEncounter(current, MURAL_ENCOUNTER.fragmentX, true);
  return interactMuralEncounter(current, MURAL_ENCOUNTER.barrierX, true);
};
const runUntil = (current, guardian, predicate, callbacks = {}, maxSeconds = 10) => {
  for (let seconds = 0; seconds < maxSeconds; seconds += 1 / 60) {
    stepMuralGuardian(current, guardian, 1 / 60, callbacks);
    if (predicate()) return;
  }
  assert.fail('Expected encounter state was not reached within the time limit');
};

test('stationary mural guardian holds its idle pose without losing attack and damage reactions', () => {
  const guardian = ensureMuralEncounter(state());
  for (const time of [0, 180, 360, 540]) {
    assert.equal(getEnemySpriteFrame(guardian, 'cooldown', time), 'stoneGuardianEnemyIdle');
  }
  for (const [mode, frame] of [['windup', 'Windup'], ['attacking', 'Attack'], ['stunned', 'Hit'], ['defeated', 'Defeated']]) {
    assert.equal(getEnemySpriteFrame(guardian, mode, 180), `stoneGuardianEnemy${frame}`);
  }
  assert.equal(getEnemySpriteFrame({ ...guardian, combatPurpose: undefined }, 'patrol', 180), 'stoneGuardianEnemyWalk2');
});

test('the chamber floor connects the entrance, clues, protection and guardian on one visible plane', () => {
  const floor = PLATFORMS.find(platform => platform.id === 'forgotten-mural-alcove-floor');
  assert.equal(floor.sceneId, MURAL_ENCOUNTER.sceneId);
  assert.equal(floor.y, MURAL_ENCOUNTER.floorY);
  const guardian = ensureMuralEncounter(state());
  for (const x of [125, MURAL_ENCOUNTER.spawnX, ...MURAL_CLUES.map(clue => clue.localX), MURAL_ENCOUNTER.barrierX, MURAL_ENCOUNTER.guardianX + guardian.width]) {
    assert.ok(MURAL_ENCOUNTER.cameraX + x >= floor.x && MURAL_ENCOUNTER.cameraX + x <= floor.x + floor.width, 'every encounter action must be reachable without falling off the chamber floor');
  }
});

test('repeated setup creates one room-scoped normal enemy without resetting its health', () => {
  const current = state();
  const unrelated = { id: 'unrelated-enemy', health: 17 };
  current.enemies.push(unrelated);
  const guardian = ensureMuralEncounter(current);
  guardian.health -= 10;
  for (let frame = 0; frame < 120; frame += 1) assert.equal(ensureMuralEncounter(current), guardian);
  assert.equal(current.enemies.length, 2);
  assert.equal(guardian.sceneId, MURAL_ENCOUNTER.sceneId);
  assert.equal(guardian.type, 'guardian');
  assert.equal(guardian.maxHealth, 60);
  assert.equal(guardian.health, 50);
  assert.equal(guardian.shards, 0);
  assert.deepEqual(unrelated, { id: 'unrelated-enemy', health: 17 });
});

test('placement choices appear only after reading all clues; pickup still needs a deliberate interaction', () => {
  const current = state();
  const result = interactMuralEncounter(current, MURAL_ENCOUNTER.barrierX, true);
  assert.equal(result, null);
  assert.equal(current.muralInteraction.activePrompt, '');
  assert.equal(current.forgottenMuralChamberRestored, undefined);
  interactMuralEncounter(current, MURAL_ENCOUNTER.fragmentX, true);
  interactMuralEncounter(current, MURAL_ENCOUNTER.fragmentX, true);
  assert.equal(current.muralInteraction.carriedItemId, null);
  assert.equal(current.collectedSecretIds.size, 0);
  inspectClues(current);
  assert.equal(interactMuralEncounter(current, MURAL_ENCOUNTER.barrierX, true).kind, 'hint');
  assert.equal(interactMuralEncounter(current, MURAL_ENCOUNTER.fragmentX, true).kind, 'picked-up');
  assert.equal(current.muralInteraction.carriedItemId, MURAL_FRAGMENT_ID);
});

test('restored painting and barrier share a bounded reveal that does not replay on re-entry', () => {
  const current = state();
  assert.equal(getMuralRevealProgress(current), 0);
  restore(current);
  assert.equal(getMuralRevealProgress(current), 0);
  current.cinematicTimer = 3.6;
  assert.ok(Math.abs(getMuralRevealProgress(current) - 0.5) < 0.001);
  current.cinematicTimer = 2;
  assert.equal(getMuralRevealProgress(current), 1);
  resetMuralEncounter(current);
  assert.equal(getMuralRevealProgress(current), 1);
});

test('wrong recess preserves carried fragment and clues, then correct restoration grants existing evidence once', () => {
  const current = state();
  inspectClues(current);
  interactMuralEncounter(current, MURAL_ENCOUNTER.fragmentX, true);
  const wrong = interactMuralEncounter(current, MURAL_ENCOUNTER.accusationX, true);
  assert.equal(wrong.kind, 'wrong-place');
  assert.equal(current.muralInteraction.feedback.type, 'wrong-target');
  assert.equal(current.muralInteraction.carriedItemId, MURAL_FRAGMENT_ID);
  MURAL_CLUES.forEach(clue => assert.equal(current.muralInteraction.objectStates[clue.id], 'inspected'));
  assert.equal(current.collectedSecretIds.size, 0);
  assert.equal(interactMuralEncounter(current, MURAL_ENCOUNTER.barrierX, true).restored, true);
  assert.equal(current.forgottenMuralChamberRestored, true);
  assert.equal(current.forgottenMuralRelicSlidePuzzleSolved, true);
  assert.equal(current.forgottenMuralRelicSlidePuzzleOpen, false);
  assert.equal(current.muralInteraction.carriedItemId, null);
  assert.deepEqual([...current.collectedSecretIds], FORGOTTEN_MURAL_CHAMBER_RESTORATION_IDS);
  const reveal = current.cinematicEvent;
  current.cinematicTimer = 0;
  assert.equal(interactMuralEncounter(current, MURAL_ENCOUNTER.barrierX, true), null);
  assert.equal(current.cinematicEvent, reveal);
  assert.equal(current.collectedSecretIds.size, 3);
});

test('walking away clears the prompt; holding no interaction cannot discover clues', () => {
  const current = state();
  interactMuralEncounter(current, MURAL_CLUES[0].localX, false);
  assert.match(current.muralInteraction.activePrompt, /E Inspect/);
  assert.equal(current.muralInteraction.objectStates[MURAL_CLUES[0].id], undefined);
  interactMuralEncounter(current, 780, false);
  assert.equal(current.muralInteraction.activePrompt, '');
  assert.equal(current.muralInteraction.activePromptId, null);
});

test('guardian telegraphs a real blast which damages an exposed player once', () => {
  const current = state();
  current.player.x = MURAL_ENCOUNTER.cameraX + 750;
  const guardian = ensureMuralEncounter(current);
  let damageCount = 0;
  const callbacks = { onDamage: (amount, message, direction, source, options) => {
    damageCount += 1;
    current.resources.stamina -= amount;
    assert.equal(direction, -1);
    assert.equal(source, guardian.name);
    assert.equal(options.canOverwhelm, true);
    assert.match(message, /blast/);
  } };
  runUntil(current, guardian, () => guardian.attackWindup > 0, callbacks);
  assert.equal(current.muralBlast, undefined);
  assert.equal(guardian.attackWindup, 1.4);
  runUntil(current, guardian, () => damageCount > 0, callbacks);
  assert.equal(damageCount, 1);
  assert.equal(current.resources.stamina, 100 - guardian.damage);
  assert.equal(current.muralBlast, null);
  assert.equal(guardian.muralCounterTimer, 0);
});

test('unrestored shelter blocks repeated blasts without creating a combat opening', () => {
  const current = state();
  const guardian = ensureMuralEncounter(current);
  let sheltered = 0;
  runUntil(current, guardian, () => sheltered === 2, {
    onDamage: () => assert.fail('Sheltered player was hit'),
    onBlocked: event => {
      assert.equal(event.kind, 'shelter');
      sheltered += 1;
    },
  }, 14);
  assert.equal(guardian.muralCounterTimer, 0);
  assert.equal(guardian.vulnerabilityTimer, 0);
});

test('restored barrier intercepts blast and gives four seconds to approach for a normal counterattack', () => {
  const current = state();
  restore(current);
  current.cinematicTimer = 0;
  const guardian = ensureMuralEncounter(current);
  let blocks = 0;
  runUntil(current, guardian, () => blocks === 1, {
    onDamage: () => assert.fail('Barrier let damage through'),
    onBlocked: event => { assert.equal(event.kind, 'barrier'); blocks += 1; },
  });
  assert.equal(guardian.muralCounterTimer, 4);
  assert.equal(guardian.vulnerabilityTimer, 4);
  assert.equal(guardian.shieldTimer, 0);
  assert.ok(current.muralBarrierFlash > 0);
  // Ordinary hits change shared timers; the encounter-owned window remains intact.
  guardian.vulnerabilityTimer = 0.35;
  guardian.knockbackTimer = 0.3;
  guardian.knockbackDirection = 1;
  stepMuralGuardian(current, guardian, 1);
  assert.equal(guardian.muralCounterTimer, 3);
  assert.equal(guardian.vulnerabilityTimer, 3);
  assert.equal(guardian.x, MURAL_ENCOUNTER.cameraX + MURAL_ENCOUNTER.guardianX);
  stepMuralGuardian(current, guardian, 3);
  assert.equal(guardian.muralCounterTimer, 0);
  assert.ok(guardian.shieldTimer > 0);
});

test('a long simulation step stops at cover and still hits a player standing in front of the restored barrier', () => {
  for (const localX of [300, 690]) {
    const current = state();
    current.forgottenMuralChamberRestored = true;
    current.player.x = MURAL_ENCOUNTER.cameraX + localX;
    const guardian = ensureMuralEncounter(current);
    current.muralBlast = { x: MURAL_ENCOUNTER.cameraX + 890, y: 519, width: 36, height: 30 };
    let damaged = 0;
    let blocked = 0;
    stepMuralGuardian(current, guardian, 0.8, {
      onDamage: () => { damaged += 1; },
      onBlocked: () => { blocked += 1; },
    });
    assert.equal(damaged, localX > MURAL_ENCOUNTER.barrierX ? 1 : 0);
    assert.equal(blocked, localX > MURAL_ENCOUNTER.barrierX ? 0 : 1);
    assert.equal(current.muralBlast, null);
  }
});

test('jumping over a blast or standing behind its source does not cause a hit', () => {
  for (const position of [{ x: 750, y: 410 }, { x: 1000, y: 493 }]) {
    const current = state();
    current.player.x = MURAL_ENCOUNTER.cameraX + position.x;
    current.player.y = position.y;
    const guardian = ensureMuralEncounter(current);
    current.muralBlast = { x: MURAL_ENCOUNTER.cameraX + 890, y: 519, width: 36, height: 30 };
    stepMuralGuardian(current, guardian, 0.2, { onDamage: () => assert.fail('Blast hit outside its swept body path') });
    assert.ok(current.muralBlast);
    assert.equal(current.resources.stamina, 100);
  }
});

test('a dodged blast delegates to existing invulnerability handling and is consumed only once', () => {
  const current = state();
  current.player.x = MURAL_ENCOUNTER.cameraX + 750;
  current.player.invulnerable = 0.2;
  const guardian = ensureMuralEncounter(current);
  current.muralBlast = { x: MURAL_ENCOUNTER.cameraX + 800, y: 519, width: 36, height: 30 };
  let callbackCount = 0;
  const onDamage = amount => {
    callbackCount += 1;
    if (current.player.invulnerable <= 0) current.resources.stamina -= amount;
  };
  stepMuralGuardian(current, guardian, 0.1, { onDamage });
  current.player.invulnerable = 0;
  stepMuralGuardian(current, guardian, 0.1, { onDamage });
  assert.equal(callbackCount, 1);
  assert.equal(current.muralBlast, null);
  assert.equal(current.resources.stamina, 100);
});

test('scene transitions, narrative reveal, failure and other scenes cannot tick or damage', () => {
  const current = state();
  const guardian = ensureMuralEncounter(current);
  current.player.x = MURAL_ENCOUNTER.cameraX + 750;
  current.muralBlast = { x: MURAL_ENCOUNTER.cameraX + 800, y: 519, width: 36, height: 30 };
  for (const pause of [{ cinematicTimer: 2 }, { sceneTransition: { timer: 1 } }, { failed: true }, { currentSceneId: 'exterior' }]) {
    const paused = { ...current, ...pause };
    const before = JSON.stringify(guardian);
    const blastX = current.muralBlast.x;
    stepMuralGuardian(paused, guardian, 1, { onDamage: () => assert.fail('Paused encounter caused damage') });
    assert.equal(JSON.stringify(guardian), before);
    assert.equal(current.muralBlast.x, blastX);
  }
  current.currentSceneId = 'exterior';
  assert.equal(interactMuralEncounter(current, MURAL_CLUES[0].localX, true), null);
  assert.equal(current.muralInteraction.objectStates[MURAL_CLUES[0].id], undefined);
});

test('retry keeps discovered clues and a carried fragment while resetting the unfinished threat', () => {
  const current = state();
  inspectClues(current);
  interactMuralEncounter(current, MURAL_ENCOUNTER.fragmentX, true);
  const guardian = ensureMuralEncounter(current);
  guardian.health = 10;
  guardian.attackWindup = 0.8;
  guardian.muralCounterTimer = 2;
  current.muralBlast = { x: 1, y: 1 };
  resetMuralEncounter(current);
  assert.equal(guardian.health, guardian.maxHealth);
  assert.equal(guardian.attackWindup, 0);
  assert.equal(guardian.muralCounterTimer, 0);
  assert.equal(current.muralBlast, null);
  assert.equal(current.muralInteraction.carriedItemId, MURAL_FRAGMENT_ID);
  assert.equal(current.player.x + current.player.width / 2, MURAL_ENCOUNTER.cameraX + MURAL_ENCOUNTER.spawnX);
  assert.equal(current.player.y + current.player.height, MURAL_ENCOUNTER.floorY);
  MURAL_CLUES.forEach(clue => assert.equal(current.muralInteraction.objectStates[clue.id], 'inspected'));
});

test('rescue clears failure and combat effects, keeps upgrades and unrelated enemies, and caps recovery', () => {
  const current = state();
  current.resources.stamina = 3;
  current.upgradeEffects = { maxStamina: 60 };
  current.failed = true;
  current.failureReason = 'Endurance depleted';
  current.failureDetail = 'Guardian blast';
  current.enduranceExhausted = true;
  current.cinematicEvent = { id: 'old-event' };
  current.cinematicTimer = 3;
  current.attackQueued = true;
  current.attackTimer = 0.5;
  current.attackHitIds = new Set(['old-target']);
  current.dodgeTimer = 0.2;
  current.dodgeTrail = [{ x: 1, y: 1 }];
  current.hitStopTimer = 0.1;
  current.player.poisonTimer = 4;
  current.player.venomSlowTimer = 3;
  current.enemies.push({ id: 'other-room-enemy', health: 12 });
  resetMuralEncounter(current, { recover: true });
  assert.equal(current.failed, false);
  assert.equal(current.failureReason, '');
  assert.equal(current.failureDetail, '');
  assert.equal(current.cinematicEvent, null);
  assert.equal(current.cinematicTimer, 0);
  assert.equal(current.resources.stamina, 60);
  assert.equal(current.enduranceExhausted, false);
  assert.equal(current.attackQueued, false);
  assert.equal(current.attackTimer, 0);
  assert.equal(current.attackHitIds.size, 0);
  assert.equal(current.dodgeTimer, 0);
  assert.deepEqual(current.dodgeTrail, []);
  assert.equal(current.hitStopTimer, 0);
  assert.equal(current.player.poisonTimer, 0);
  assert.equal(current.player.venomSlowTimer, 0);
  assert.equal(current.player.invulnerable, 1.2);
  assert.equal(current.cameraX, MURAL_ENCOUNTER.cameraX);
  assert.equal(current.targetCameraX, MURAL_ENCOUNTER.cameraX);
  assert.equal(current.enemies[0].health, 12);
  assert.deepEqual(current.upgradeEffects, { maxStamina: 60 });
  current.resources.stamina = 12;
  resetMuralEncounter(current);
  assert.equal(current.resources.stamina, 12, 'ordinary entry does not grant recovery');
});

test('restoration survives retry and re-entry, and a defeated guardian and Anubis response never repeat', () => {
  const current = state();
  restore(current);
  const guardian = ensureMuralEncounter(current);
  assert.equal(finishMuralGuardian(current), null);
  resetMuralEncounter(current);
  assert.equal(current.forgottenMuralChamberRestored, true);
  assert.equal(current.collectedSecretIds.size, 3);
  guardian.health = 0;
  guardian.defeated = true;
  const finished = finishMuralGuardian(current);
  assert.equal(finished.kind, 'completed');
  assert.equal(current.muralGuardianDefeated, true);
  assert.equal(current.cinematicEvent.name, 'Anubis');
  assert.equal(current.notice, finished.message);
  current.currentSceneId = 'exterior';
  current.currentSceneId = MURAL_ENCOUNTER.sceneId;
  resetMuralEncounter(current);
  assert.equal(guardian.health, 0);
  assert.equal(guardian.defeated, true);
  assert.equal(current.defeatedEnemies.has(MURAL_GUARDIAN_ID), true);
  assert.equal(finishMuralGuardian(current), null);
  assert.equal(current.cinematicEvent, null, 'completed reaction is not replayed on re-entry');
  assert.equal(current.relicShardCount, undefined);
});
