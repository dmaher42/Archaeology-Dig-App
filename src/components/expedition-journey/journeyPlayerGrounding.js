const clamp01 = value => Math.max(0, Math.min(1, value));
const smoothstep = value => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

// Rendering data only. Neither the player nor a platform's collision position changes.
export const findPlayerLandingSurface = (player, platforms, getSurfaceY, gravity) => {
  const footY = player.y + player.height;
  const centerX = player.x + player.width / 2;
  let nearest = null;
  for (const platform of platforms) {
    if (platform.collidable === false || platform.collision === 'blocker') continue;
    if (!Number.isFinite(platform.x) || !Number.isFinite(platform.width)) continue;
    let surfaceY = getSurfaceY(platform, centerX);
    let time = 0;
    let landingX = centerX;
    // One refinement accommodates the existing sloped-platform surface helper.
    for (let pass = 0; pass < 2; pass += 1) {
      const discriminant = player.vy ** 2 + 2 * gravity * (surfaceY - footY);
      time = discriminant >= 0 ? (-player.vy + Math.sqrt(discriminant)) / gravity : -1;
      landingX = centerX + player.vx * time;
      surfaceY = getSurfaceY(platform, landingX);
    }
    if (time < 0 || !Number.isFinite(time) || !Number.isFinite(surfaceY)) continue;
    if (landingX + player.width / 2 <= platform.x || landingX - player.width / 2 >= platform.x + platform.width) continue;
    if (!nearest || time < nearest.time) nearest = {
      surfaceY,
      worldX: landingX,
      time,
      id: platform.id || `${platform.x}:${platform.y}:${platform.width}`,
    };
  }
  return nearest;
};

export const isPlayerGroundingPoseCurrent = (player, state = player.visualGrounding) => Boolean(
  state && Math.abs(state.x - player.x) < 0.01 && Math.abs(state.y - player.y) < 0.01
  && state.onGround === Boolean(player.onGround)
);

export const resolvePlayerVisualGrounding = ({
  player,
  previousPlayer = player,
  platforms = [],
  getSurfaceY = platform => platform.y,
  getGroundOffset = () => 0,
  enabled = true,
  sceneId = 'exterior',
  gravity = 1600,
  dt = 1 / 60,
}) => {
  const footY = player.y + player.height;
  const centerX = player.x + player.width / 2;
  const old = player.visualGrounding;
  const movedUnexpectedly = old && (
    Math.abs(previousPlayer.x - old.x) > Math.max(40, Math.abs(previousPlayer.vx || 0) * dt * 3)
    || Math.abs(previousPlayer.y - old.y) > Math.max(40, Math.abs(previousPlayer.vy || 0) * dt * 3)
  );
  const fresh = !old || old.sceneId !== sceneId || movedUnexpectedly;
  const state = fresh ? null : old;
  const result = { x: player.x, y: player.y, onGround: Boolean(player.onGround), sceneId, offset: 0 };
  if (!enabled) return result;
  if (player.onGround) {
    result.offset = getGroundOffset(centerX, footY);
    return result;
  }

  // Carry the launch surface's offset through the old +/-26px altitude boundary.
  // A debug teleport has no launch surface, so it starts at its actual location.
  const takingOff = state?.onGround || (!state && previousPlayer.onGround && !movedUnexpectedly);
  let launchFootY = takingOff
    ? previousPlayer.y + previousPlayer.height
    : state?.launchFootY ?? footY;
  let launchOffset = takingOff
    ? state?.offset ?? getGroundOffset(previousPlayer.x + previousPlayer.width / 2, launchFootY)
    : state?.launchOffset ?? getGroundOffset(centerX, footY);
  const predictedApexY = player.vy < 0 ? footY - player.vy ** 2 / (2 * gravity) : footY;
  const apexY = player.vy < 0 ? predictedApexY : Math.min(state?.apexY ?? footY, footY);
  result.launchFootY = launchFootY;
  result.launchOffset = launchOffset;
  result.apexY = apexY;
  result.jumpArc = takingOff ? player.vy < 0 : state?.jumpArc ?? player.vy < 0;
  result.offset = launchOffset;

  const landing = findPlayerLandingSurface(player, platforms, getSurfaceY, gravity);
  if (!landing) return result;
  const targetOffset = getGroundOffset(landing.worldX, landing.surfaceY);
  // Releasing/reversing movement may change the prospective support. Start that
  // transition at the current visual position instead of switching curves abruptly.
  if (state && !takingOff && state.landingSurfaceId !== landing.id
    && Math.abs(targetOffset - state.offset) > 1) {
    launchFootY = footY;
    launchOffset = state.offset;
    result.launchFootY = launchFootY;
    result.launchOffset = launchOffset;
    // If already above the new support, preserve this offset through any tiny
    // remaining ascent, then blend from this same height on descent. Re-entering
    // the original apex curve here would jump on the first descending frame.
    result.jumpArc = player.vy < 0 && landing.surfaceY < footY;
  }
  const difference = targetOffset - launchOffset;
  const blendDistance = Math.max(160, Math.abs(difference) * 2);
  const blendAtHeight = height => smoothstep(1 - Math.max(0, landing.surfaceY - height) / blendDistance);
  const ascentProgress = clamp01((launchFootY - footY) / Math.max(1, launchFootY - apexY));
  // Meet the descending curve continuously at the apex, even for short jumps.
  const blend = !result.jumpArc
    ? smoothstep((footY - launchFootY) / Math.max(1, landing.surfaceY - launchFootY))
    : player.vy < 0
      ? smoothstep(ascentProgress) * blendAtHeight(apexY)
      : blendAtHeight(footY);
  result.offset = launchOffset + difference * blend;
  result.landingSurfaceY = landing.surfaceY;
  result.landingSurfaceId = landing.id;
  result.landingOffset = targetOffset;
  return result;
};
