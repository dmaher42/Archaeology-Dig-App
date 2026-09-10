import { scaleJourneyX } from './journeyConstants.js';
import {
  beginEnemyAttackSwing,
  beginEnemyAttackWindup,
  openEnemyCounterWindow,
  updateEnemyCombatTimers,
} from './journeyCombat.js';
import { FORGOTTEN_MURAL_CHAMBER_RESTORATION_IDS } from './journeySacredRooms.js';
import {
  createJourneyRoomInteractionState,
  journeyInteractInspect,
  journeyInteractPickUp,
  journeyInteractPlace,
  makeEnemy,
} from './journeyUtils.js';

export const MURAL_GUARDIAN_ID = 'forgotten-mural-memory-guardian';
export const MURAL_FRAGMENT_ID = 'mural-protection-fragment';
export const MURAL_ENCOUNTER = Object.freeze({
  sceneId: 'forgotten-mural-chamber',
  // Same origin as FORGOTTEN_MURAL_CHAMBER_CAMERA_X; positions below are local.
  cameraX: scaleJourneyX(880),
  floorY: 553,
  shelterX: 550,
  barrierX: 640,
  guardianX: 920,
  spawnX: 335,
  fragmentX: 365,
  accusationX: 505,
  counterSeconds: 4,
  blastSpeed: 700,
});

export const MURAL_CLUES = Object.freeze([
  {
    id: 'mural-clue-overpaint', localX: 270, label: 'Fresh accusation',
    text: 'The accusation was painted over an older image. Someone changed the story.',
  },
  {
    id: 'mural-clue-hands', localX: 365, label: 'The Queen\'s hands',
    text: 'Her hands shelter the small figures. She is protecting what remained of the dead.',
  },
  {
    id: 'mural-clue-wings', localX: 460, label: 'Matching wing marks',
    text: 'The fallen wing belongs above the figures, where the rays break against a shield.',
  },
]);

// Share the reveal's easing between the wall painting and its protective light.
export const getMuralRevealProgress = (current) => {
  if (!current.forgottenMuralChamberRestored) return 0;
  if (current.cinematicEvent?.id !== 'forgotten-mural-protection-restored') return 1;
  const progress = Math.min(1, Math.max(0, (4.2 - (current.cinematicTimer || 0)) / 1.2));
  return progress * progress * (3 - 2 * progress);
};

const BLAST_PATTERN = Object.freeze({
  id: 'mural-memory-blast', label: 'Memory Blast', windup: 1.4, duration: 0.3,
  cooldown: 4.8, recovery: MURAL_ENCOUNTER.counterSeconds,
  vulnerableAfter: MURAL_ENCOUNTER.counterSeconds, shieldDuringWindup: true,
});
const inMuralScene = current => current?.currentSceneId === MURAL_ENCOUNTER.sceneId;
const allCluesInspected = current => MURAL_CLUES.every(clue => (
  current.muralInteraction?.objectStates?.[clue.id] === 'inspected'
));
const guardianDefinition = () => ({
  id: MURAL_GUARDIAN_ID, name: 'Memory Guardian', type: 'guardian',
  sceneId: MURAL_ENCOUNTER.sceneId,
  x: MURAL_ENCOUNTER.cameraX + MURAL_ENCOUNTER.guardianX,
  y: MURAL_ENCOUNTER.floorY - 64, width: 48, height: 64,
  patrolMin: MURAL_ENCOUNTER.cameraX + MURAL_ENCOUNTER.guardianX,
  patrolMax: MURAL_ENCOUNTER.cameraX + MURAL_ENCOUNTER.guardianX,
  speed: 0, health: 6, damage: 9, shards: 0, initialAttackCooldown: 1.2,
  combatPurpose: 'mural-memory-protection',
  pressureHint: 'Restore the protection image. Let its barrier catch the blast, then strike.',
});

export const ensureMuralEncounter = (current) => {
  current.muralEncounterEnabled = true;
  current.muralInteraction ??= createJourneyRoomInteractionState();
  current.muralGuardianDefeated ??= Boolean(current.defeatedEnemies?.has(MURAL_GUARDIAN_ID));
  current.muralQueenRevealSeen ??= Boolean(current.forgottenMuralChamberRestored);
  current.muralBarrierFlash ??= 0;
  current.enemies ??= [];
  let guardian = current.enemies.find(enemy => enemy.id === MURAL_GUARDIAN_ID);
  if (!guardian) {
    guardian = makeEnemy(guardianDefinition());
    guardian.muralCounterTimer = 0;
    guardian.direction = -1;
    guardian.attackDirection = -1;
    if (current.muralGuardianDefeated) {
      guardian.defeated = true;
      guardian.health = 0;
    }
    current.enemies.push(guardian);
  }
  return guardian;
};

const makeInteractionTargets = (current) => {
  const interaction = current.muralInteraction;
  const restored = current.forgottenMuralChamberRestored;
  if (restored) return [];
  const cluesReady = allCluesInspected(current);
  const targets = MURAL_CLUES.map(clue => ({
    ...clue, verb: 'inspect', prompt: `E Inspect ${clue.label}`, priority: 1,
  }));
  if (!restored && !interaction.carriedItemId && cluesReady) {
    targets.push({
      id: MURAL_FRAGMENT_ID, localX: MURAL_ENCOUNTER.fragmentX,
      verb: 'pick-up', prompt: 'E Pick up protection fragment', priority: 0,
    });
  }
  if (cluesReady || interaction.carriedItemId) {
    targets.push({
      id: 'mural-accusation-recess', localX: MURAL_ENCOUNTER.accusationX,
      verb: 'place', prompt: interaction.carriedItemId ? 'E Try accusation recess' : 'E Inspect accusation recess',
      acceptsItemId: 'mural-accusation-fragment', priority: 0,
    }, {
      id: 'mural-protection-recess', localX: MURAL_ENCOUNTER.barrierX,
      verb: 'place', prompt: interaction.carriedItemId ? 'E Restore protection' : 'E Inspect protection recess',
      acceptsItemId: MURAL_FRAGMENT_ID, priority: 0,
    });
  }
  return targets;
};

export const interactMuralEncounter = (current, localPlayerCenterX, pressed = false) => {
  if (!inMuralScene(current)) return null;
  ensureMuralEncounter(current);
  const target = makeInteractionTargets(current)
    .map(item => ({ ...item, distance: Math.abs(localPlayerCenterX - item.localX) }))
    .filter(item => item.distance <= 48)
    .sort((a, b) => a.distance - b.distance || a.priority - b.priority)[0];
  current.muralInteraction.activePrompt = target?.prompt || '';
  current.muralInteraction.activePromptId = target?.id || null;
  if (!pressed || !target) return null;

  if (target.verb === 'inspect') {
    current.muralInteraction = journeyInteractInspect(current.muralInteraction, target).interaction;
    return { kind: 'inspect', message: target.text };
  }
  if (target.verb === 'pick-up') {
    const result = journeyInteractPickUp(current.muralInteraction, target);
    current.muralInteraction = result.interaction;
    return {
      kind: result.ok ? 'picked-up' : 'hint',
      message: result.ok ? 'The wings match the older image. Find where they belong.' : 'Asha is already carrying a fragment.',
    };
  }
  if (!current.muralInteraction.carriedItemId || !allCluesInspected(current)) {
    current.muralInteraction = journeyInteractInspect(current.muralInteraction, target).interaction;
    return {
      kind: 'hint',
      message: target.id === 'mural-protection-recess'
        ? 'A wing-shaped gap shelters the small figures. Read the three details, then bring the fallen fragment.'
        : 'The accusation cuts across older wing marks. The three details in the alcove may explain why.',
    };
  }
  const result = journeyInteractPlace(current.muralInteraction, target);
  current.muralInteraction = result.interaction;
  if (!result.ok) {
    return { kind: 'wrong-place', message: 'The wings do not fit here. Asha keeps the fragment.' };
  }
  current.forgottenMuralChamberRestored = true;
  current.forgottenMuralRelicSlidePuzzleSolved = true;
  current.forgottenMuralRelicSlidePuzzleOpen = false;
  current.collectedSecretIds ??= new Set();
  FORGOTTEN_MURAL_CHAMBER_RESTORATION_IDS.forEach(id => current.collectedSecretIds.add(id));
  current.muralBarrierFlash = 1;
  if (!current.muralQueenRevealSeen) {
    current.muralQueenRevealSeen = true;
    current.cinematicEvent = {
      id: 'forgotten-mural-protection-restored', name: 'The hidden truth', temporary: true, duration: 4.2,
      message: 'The Queen sheltered the memories of the dead. This was a rescue.',
    };
    current.cinematicTimer = 4.2;
  }
  return { kind: 'restored', restored: true, message: 'Step left of the blue barrier. When it catches a blast, rush in with J / K.' };
};

export const stepMuralGuardian = (current, enemy, dt, { onDamage, onBlocked } = {}) => {
  if (!inMuralScene(current) || enemy?.id !== MURAL_GUARDIAN_ID || !Number.isFinite(dt) || dt <= 0) return null;
  if (enemy.defeated || current.muralGuardianDefeated) {
    current.muralBlast = null;
    return null;
  }
  if (current.sceneTransition || current.forgottenMuralChamberTransition || current.cinematicTimer > 0 || current.failed) return null;
  updateEnemyCombatTimers(enemy, dt);
  enemy.muralCounterTimer = Math.max(0, (enemy.muralCounterTimer || 0) - dt);
  enemy.vulnerabilityTimer = enemy.muralCounterTimer;
  enemy.shieldTimer = enemy.muralCounterTimer > 0 ? 0 : 0.1;
  enemy.x = MURAL_ENCOUNTER.cameraX + MURAL_ENCOUNTER.guardianX;
  enemy.y = MURAL_ENCOUNTER.floorY - enemy.height;
  enemy.direction = -1;
  enemy.attackDirection = -1;
  enemy.knockbackTimer = 0;
  enemy.knockbackDirection = 0;
  current.muralBarrierFlash = Math.max(0, (current.muralBarrierFlash || 0) - dt);

  let event = null;
  if (current.muralBlast) {
    const blast = current.muralBlast;
    const oldX = blast.x;
    blast.x -= MURAL_ENCOUNTER.blastSpeed * dt;
    const blockingX = MURAL_ENCOUNTER.cameraX + (current.forgottenMuralChamberRestored ? MURAL_ENCOUNTER.barrierX : MURAL_ENCOUNTER.shelterX);
    const player = current.player;
    const playerRight = player.x + player.width;
    const crossesPlayer = player.y < blast.y + blast.height && player.y + player.height > blast.y
      && playerRight >= blast.x && player.x <= oldX + blast.width;
    // Resolve the first contact along the swept path, so a long frame cannot
    // shoot through cover or protect Asha while she stands in front of it.
    if (crossesPlayer && playerRight > blockingX && player.x < oldX + blast.width) {
      current.muralBlast = null;
      onDamage?.(enemy.damage, 'The guardian\'s memory blast struck Asha', -1, enemy.name, { canOverwhelm: true });
      event = { kind: 'damage', message: 'The left alcove shelters Asha from the blast.' };
    } else if (oldX >= blockingX && blast.x <= blockingX) {
      current.muralBlast = null;
      const barrier = Boolean(current.forgottenMuralChamberRestored);
      if (barrier) {
        enemy.muralCounterTimer = MURAL_ENCOUNTER.counterSeconds;
        openEnemyCounterWindow(enemy, BLAST_PATTERN);
        enemy.shieldTimer = 0;
        current.muralBarrierFlash = 0.8;
      }
      event = {
        kind: barrier ? 'barrier' : 'shelter', x: blockingX, y: blast.y + blast.height / 2,
        message: barrier ? 'The restored image stops the blast. The guardian is exposed — strike now!' : 'The blast breaks against the sheltered alcove.',
      };
      onBlocked?.(event);
    }
  }

  if (enemy.attackReady && enemy.attackWindup <= 0 && enemy.attackTimer <= 0) {
    beginEnemyAttackSwing(enemy, BLAST_PATTERN);
    current.muralBlast = { x: enemy.x - 20, y: MURAL_ENCOUNTER.floorY - 34, width: 36, height: 30 };
  } else if (!current.muralBlast && enemy.muralCounterTimer <= 0 && enemy.stunTimer <= 0
    && enemy.attackCooldown <= 0 && enemy.attackTimer <= 0 && enemy.attackWindup <= 0) {
    beginEnemyAttackWindup(enemy, BLAST_PATTERN, { attackDirection: -1, attackCooldown: BLAST_PATTERN.cooldown });
  }
  return event;
};

export const resetMuralEncounter = (current, { recover = false } = {}) => {
  const guardian = ensureMuralEncounter(current);
  if (!current.muralGuardianDefeated) {
    Object.assign(guardian, makeEnemy(guardianDefinition()), { muralCounterTimer: 0, direction: -1, attackDirection: -1 });
    current.defeatedEnemies?.delete(MURAL_GUARDIAN_ID);
  }
  current.muralBlast = null;
  current.muralBarrierFlash = 0;
  current.muralInteraction.activePrompt = '';
  current.muralInteraction.activePromptId = null;
  current.muralInteraction.interactHeldPrev = false;
  current.muralInteraction.holdProgress = 0;
  current.forgottenMuralRelicSlidePuzzleOpen = false;
  current.failed = false;
  current.failureReason = '';
  current.failureDetail = '';
  current.cinematicEvent = null;
  current.cinematicTimer = 0;
  current.cameraX = MURAL_ENCOUNTER.cameraX;
  current.targetCameraX = MURAL_ENCOUNTER.cameraX;
  current.attackQueued = false;
  current.attackQueuedHeavyFollowupPrimed = false;
  current.attackQueuedType = 'light';
  current.attackType = 'light';
  current.attackPhase = 'ready';
  current.attackDamage = null;
  current.attackHitIds = new Set();
  current.playerAttackBox = null;
  current.attackComboLanded = false;
  current.attackComboPreserved = false;
  current.attackComboFinisherActive = false;
  current.attackRewarded = false;
  current.dodgeTrail = [];
  current.combatHitEffects = [];
  current.lastAttackResult = 'ready';
  current.lastDodgeResult = 'ready';
  current.shieldedHitFeedback = '';
  [
    'attackCooldown', 'attackTimer', 'attackWindupTimer', 'attackRecoilTimer',
    'attackQueuedBufferTimer', 'attackSequenceIndex', 'playerAttackStaminaCost',
    'attackComboWindowTimer', 'attackComboStep', 'heavyFollowupReadyTimer',
    'heavyFollowupCueTimer', 'dodgeTimer', 'dodgeInvulnerableTimer',
    'dodgeRecoveryTimer', 'hitStopTimer', 'damageNoticeTimer', 'cameraShakeTimer',
    'cameraShakeStrength',
  ].forEach(key => { current[key] = 0; });
  if (recover && current.resources) {
    const maxStamina = current.upgradeEffects?.maxStamina || 100;
    current.resources.stamina = Math.min(maxStamina, Math.max(current.resources.stamina || 0, 75));
    current.enduranceExhausted = false;
  }
  if (current.player) {
    current.player.x = MURAL_ENCOUNTER.cameraX + MURAL_ENCOUNTER.spawnX - current.player.width / 2;
    current.player.y = MURAL_ENCOUNTER.floorY - current.player.height;
    current.player.vx = 0;
    current.player.vy = 0;
    current.player.onGround = true;
    current.player.direction = 1;
    current.player.knockbackTimer = 0;
    current.player.knockbackMaxTimer = 0;
    current.player.knockbackDirection = 0;
    current.player.hitFeedbackTimer = 0;
    current.player.impactShakeTimer = 0;
    current.player.poisonTimer = 0;
    current.player.poisonTickTimer = 0;
    current.player.venomSlowTimer = 0;
    current.player.venomSlowMultiplier = 1;
    current.player.jumpBufferTimer = 0;
    current.player.coyoteTimer = 0;
    current.player.airJumpsUsed = 0;
    current.player.damageCooldownTimer = 0;
    current.player.invulnerable = 1.2;
  }
  return guardian;
};

export const finishMuralGuardian = (current) => {
  const guardian = current.enemies?.find(enemy => enemy.id === MURAL_GUARDIAN_ID);
  if (!guardian || (!guardian.defeated && guardian.health > 0) || !current.forgottenMuralChamberRestored) return null;
  current.muralGuardianDefeated = true;
  current.defeatedEnemies ??= new Set();
  current.defeatedEnemies.add(MURAL_GUARDIAN_ID);
  current.muralBlast = null;
  current.muralBarrierFlash = 0;
  guardian.muralCounterTimer = 0;
  if (current.muralGuardianReactionSeen) return null;
  current.muralGuardianReactionSeen = true;
  const message = 'The image sheltered you. Perhaps I judged its keeper too quickly.';
  current.cinematicEvent = { id: 'mural-guardian-protection-proven', name: 'Anubis', message, temporary: true, duration: 3.8 };
  current.cinematicTimer = 3.8;
  const completion = { kind: 'completed', message: 'Protection proven. The Queen\'s rescued memories are safe.' };
  current.notice = completion.message;
  current.itemPurposeNoticeTimer = Math.max(current.itemPurposeNoticeTimer || 0, 3.8);
  return completion;
};
