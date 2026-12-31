import { GROUND_Y, scaleJourneyX } from './journeyConstants.js';

export const DESERT_ENTRY_COLLAPSE = Object.freeze({
  triggerX: scaleJourneyX(372),
  fissureStartX: scaleJourneyX(405),
  fissureEndX: scaleJourneyX(580),
  fractureDuration: 3.2,
  collisionReleaseTime: 1.55,
  scarabReleaseTime: 3.55,
  bridgePlatformPrefix: 'lost-bridge-',
});

// The painted stones sit on the same walking plane as the crossing deck below.
export const DESERT_ENTRY_COLLAPSE_SLAB_SURFACE_Y = GROUND_Y;
export const DESERT_ENTRY_COLLAPSE_APPROACH_VISUAL_LIFT = 112;

export const getDesertEntryCollapseVisualGroundOffset = (worldX, collapse) => {
  if (!collapse || collapse.state === 'intact' || !Number.isFinite(worldX)) return 0;
  const shoulderPad = 340;
  const approachStartX = DESERT_ENTRY_COLLAPSE.fissureStartX - shoulderPad;
  const departureEndX = DESERT_ENTRY_COLLAPSE.fissureEndX + shoulderPad;
  if (worldX <= approachStartX || worldX >= departureEndX) return 0;
  let bridgeProgress = 1;
  if (worldX < DESERT_ENTRY_COLLAPSE.fissureStartX) {
    bridgeProgress = (worldX - approachStartX) / shoulderPad;
  } else if (worldX > DESERT_ENTRY_COLLAPSE.fissureEndX) {
    bridgeProgress = (departureEndX - worldX) / shoulderPad;
  }
  const smoothProgress = bridgeProgress * bridgeProgress * (3 - 2 * bridgeProgress);
  return -DESERT_ENTRY_COLLAPSE_APPROACH_VISUAL_LIFT * smoothProgress;
};

export const createDesertEntryCollapseState = (saved = {}) => ({
  state: saved.state === 'collapsed' ? 'collapsed' : 'intact',
  timer: saved.state === 'collapsed' ? DESERT_ENTRY_COLLAPSE.fractureDuration : 0,
  scarabWaveTriggered: Boolean(saved.scarabWaveTriggered),
  scorpionTriggered: Boolean(saved.scorpionTriggered),
  encounterCleared: Boolean(saved.encounterCleared),
});

export const DESERT_ENTRY_COLLAPSE_CROSSING_ID = 'desert-entry-collapse-crossing-floor';

export const isDesertEntryCollapseBridgePlatform = platform =>
  String(platform?.id || '').startsWith(DESERT_ENTRY_COLLAPSE.bridgePlatformPrefix);

export const isJourneyEditorAuthoredPlatform = (platform = {}) => (
  platform.editorAuthored === true
  || /-platform-\d+$/.test(String(platform.id || ''))
);

export const isDesertEntryCollapsePlatformActive = (platform, collapse) => {
  const state = collapse || createDesertEntryCollapseState();
  if (platform?.id === 'desert-entry-collapse-safe-floor') {
    return state.state === 'intact'
      || (state.state === 'fracturing' && state.timer < DESERT_ENTRY_COLLAPSE.collisionReleaseTime);
  }
  // Takes over from the intact road the moment it breaks, so the painted bridge
  // stones always hold Asha and the route after the ravine stays reachable.
  if (platform?.id === DESERT_ENTRY_COLLAPSE_CROSSING_ID) {
    return !isDesertEntryCollapsePlatformActive({ id: 'desert-entry-collapse-safe-floor' }, state);
  }
  if (String(platform?.id || '').startsWith('lost-bridge-approach-')) return false;
  if (isDesertEntryCollapseBridgePlatform(platform)) return state.state === 'collapsed';
  return true;
};

export const applyDesertEntryCollapseCollision = (platforms, collapse) => {
  if (!collapse || collapse.state === 'intact'
    || (collapse.state === 'fracturing' && collapse.timer < DESERT_ENTRY_COLLAPSE.collisionReleaseTime)) {
    return platforms;
  }
  return platforms.flatMap((platform) => {
    if (isJourneyEditorAuthoredPlatform(platform)) return [platform];
    if (isDesertEntryCollapseBridgePlatform(platform)) return [{
      ...platform,
      y: String(platform.id || '').includes('-slab-')
        ? DESERT_ENTRY_COLLAPSE_SLAB_SURFACE_Y
        : GROUND_Y,
      slopeStartY: undefined,
      slopeEndY: undefined,
      invisible: true,
    }];
    if (platform.id === 'desert-entry-collapse-safe-floor' || platform.id === DESERT_ENTRY_COLLAPSE_CROSSING_ID) return [platform];
    const left = platform.x;
    const right = platform.x + platform.width;
    if (platform.sceneId || right <= DESERT_ENTRY_COLLAPSE.fissureStartX || left >= DESERT_ENTRY_COLLAPSE.fissureEndX) return [platform];
    const pieces = [];
    if (left < DESERT_ENTRY_COLLAPSE.fissureStartX) pieces.push({
      ...platform,
      id: `${platform.id || 'platform'}-collapse-left`,
      editorSourceId: platform.editorSourceId || platform.id || platform.label,
      width: DESERT_ENTRY_COLLAPSE.fissureStartX - left,
    });
    if (right > DESERT_ENTRY_COLLAPSE.fissureEndX) pieces.push({
      ...platform,
      id: `${platform.id || 'platform'}-collapse-right`,
      editorSourceId: platform.editorSourceId || platform.id || platform.label,
      x: DESERT_ENTRY_COLLAPSE.fissureEndX,
      width: right - DESERT_ENTRY_COLLAPSE.fissureEndX,
    });
    return pieces;
  });
};

export const DESERT_ENTRY_COLLAPSE_SAFE_FLOOR = Object.freeze({
  id: 'desert-entry-collapse-safe-floor',
  x: DESERT_ENTRY_COLLAPSE.fissureStartX,
  y: GROUND_Y,
  width: DESERT_ENTRY_COLLAPSE.fissureEndX - DESERT_ENTRY_COLLAPSE.fissureStartX,
  height: 60,
  invisible: true,
  label: 'temporary intact processional road over the future fissure',
});

export const DESERT_ENTRY_COLLAPSE_CROSSING = Object.freeze({
  id: DESERT_ENTRY_COLLAPSE_CROSSING_ID,
  x: DESERT_ENTRY_COLLAPSE.fissureStartX,
  y: GROUND_Y,
  width: DESERT_ENTRY_COLLAPSE.fissureEndX - DESERT_ENTRY_COLLAPSE.fissureStartX,
  height: 18,
  invisible: true,
  label: 'walkable painted stones across the collapsed ravine',
});

const spawnEnemy = (template, suffix, x) => ({
  ...template,
  id: `desert-collapse-${suffix}`,
  x,
  patrolMin: x - 70,
  patrolMax: x + 90,
  initialAttackCooldown: 1.25,
  emergenceTimer: suffix.startsWith('scorpion') ? 1.05 : 0.58,
  emergenceMaxTimer: suffix.startsWith('scorpion') ? 1.05 : 0.58,
});

// makeEnemy gives spawned enemies the same combat fields as placed ones. Without it
// their attack timers become NaN and Asha's hits never count.
export function updateDesertEntryCollapse(current, dt, enemyTemplates = [], makeEnemy = enemy => enemy) {
  current.desertEntryCollapseState ||= createDesertEntryCollapseState();
  const collapse = current.desertEntryCollapseState;
  const playerCenterX = current.player.x + current.player.width / 2;
  const events = [];

  if (collapse.state === 'intact' && playerCenterX >= DESERT_ENTRY_COLLAPSE.triggerX) {
    collapse.state = 'fracturing';
    collapse.timer = 0;
    events.push('fracture-start');
  }
  if (collapse.state === 'fracturing') {
    collapse.timer += dt;
    if (collapse.timer >= DESERT_ENTRY_COLLAPSE.fractureDuration) {
      collapse.state = 'collapsed';
      collapse.timer = DESERT_ENTRY_COLLAPSE.fractureDuration;
      events.push('collapse-complete');
    }
  }
  if (collapse.state === 'collapsed' && !collapse.scarabWaveTriggered) {
    collapse.scarabWaveTriggered = true;
    const scarab = enemyTemplates.find(enemy => enemy.type === 'scarab');
    if (scarab) current.enemies.push(
      makeEnemy(spawnEnemy(scarab, 'scarab-near-1', DESERT_ENTRY_COLLAPSE.fissureStartX - 105)),
      makeEnemy(spawnEnemy(scarab, 'scarab-near-2', DESERT_ENTRY_COLLAPSE.fissureStartX - 45)),
      makeEnemy(spawnEnemy(scarab, 'scarab-edge', DESERT_ENTRY_COLLAPSE.fissureEndX + 35)),
      makeEnemy(spawnEnemy(scarab, 'scarab-far', DESERT_ENTRY_COLLAPSE.fissureEndX + 125)),
    );
    events.push('scarabs-emerge');
  }
  const liveCollapseScarabs = current.enemies.filter(enemy =>
    enemy.id?.startsWith('desert-collapse-scarab-') && !enemy.defeated);
  if (collapse.scarabWaveTriggered && !collapse.scorpionTriggered && liveCollapseScarabs.length <= 1) {
    collapse.scorpionTriggered = true;
    const scorpion = enemyTemplates.find(enemy => enemy.type === 'scorpion');
    if (scorpion) current.enemies.push(makeEnemy(spawnEnemy(
      scorpion,
      'scorpion-far',
      DESERT_ENTRY_COLLAPSE.fissureEndX + 155,
    )));
    events.push('scorpion-emerges');
  }
  if (collapse.scorpionTriggered) {
    collapse.encounterCleared = !current.enemies.some(enemy =>
      enemy.id?.startsWith('desert-collapse-') && !enemy.defeated);
  }
  return events;
}
