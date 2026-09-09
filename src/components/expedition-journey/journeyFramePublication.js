// The canvas runs every animation frame. React HUD and background snapshots only
// need a regular refresh, except when an interaction changes what the player sees.
export const JOURNEY_FRAME_PUBLICATION_INTERVAL_MS = 100;

const getImmediateHudState = (current) => [
  current.failed,
  current.completed,
  current.currentSectionId,
  current.currentSceneId,
  current.activeGuardianChallenge?.id,
  current.activeGuardianChallenge?.currentIndex,
  Boolean(current.activeGuardianChallenge),
  current.forgottenMuralRelicSlidePuzzleOpen,
  (current.heavyFollowupReadyTimer || 0) > 0,
  current.postBossReward?.phase,
  Boolean(current.postBossReward),
  Boolean(current.openingCinematic),
  Boolean(current.openingThresholdScene),
  Boolean(current.templeThresholdTransition),
  current.notice,
  current.relicShardCount,
  current.lastStaminaDelta,
  current.staminaFeedbackTimer > 0,
  current.player?.hitFeedbackTimer > 0,
  current.player?.lastDamageTime,
];

export function createJourneyFramePublication() {
  let elapsedMs = 0;
  let previous = null;

  return {
    shouldPublish(current, frameMs = 0, force = false) {
      elapsedMs += Math.max(0, Number.isFinite(frameMs) ? frameMs : 0);
      const immediate = getImmediateHudState(current);
      const changed = !previous || immediate.some((value, index) => value !== previous[index]);
      // These sequences contain React-driven fades/progress, so preserve their
      // original visual cadence while normal action gameplay avoids that work.
      const cinematic = Boolean(current.openingCinematic || current.openingThresholdScene || current.templeThresholdTransition);
      if (!force && !changed && !cinematic && elapsedMs < JOURNEY_FRAME_PUBLICATION_INTERVAL_MS) return false;
      elapsedMs = 0;
      previous = immediate;
      return true;
    },
  };
}
