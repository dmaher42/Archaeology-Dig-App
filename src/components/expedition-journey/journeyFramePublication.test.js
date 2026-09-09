import assert from 'node:assert/strict';
import test from 'node:test';
import { createJourneyFramePublication } from './journeyFramePublication.js';

const makeState = () => ({
  player: {}, resources: { stamina: 100 }, notice: 'Follow the path.',
  currentSectionId: 'desert-entry', relicShardCount: 0,
});

test('routine HUD work is bounded while every simulation frame can advance', () => {
  const publication = createJourneyFramePublication();
  const current = makeState();
  assert.equal(publication.shouldPublish(current, 0), true);
  let publications = 0;
  for (let frame = 0; frame < 60; frame += 1) {
    current.player.x = frame;
    current.resources.stamina -= 0.001;
    if (publication.shouldPublish(current, 1000 / 60)) publications += 1;
  }
  assert.equal(current.player.x, 59);
  assert.ok(publications >= 8 && publications <= 10, `routine publications: ${publications}`);
});

test('combat feedback and modal changes publish on the same frame', () => {
  for (const mutate of [
    s => { s.heavyFollowupReadyTimer = 0.72; },
    s => { s.activeGuardianChallenge = { id: 'scribe', currentIndex: 0 }; },
    s => { s.forgottenMuralRelicSlidePuzzleOpen = true; },
    s => { s.failed = true; },
    s => { s.completed = true; },
    s => { s.lastStaminaDelta = -10; s.staminaFeedbackTimer = 1; },
    s => { s.player.hitFeedbackTimer = 0.75; },
    s => { s.relicShardCount += 1; },
    s => { s.currentSectionId = 'ruined-temple'; },
    s => { s.notice = 'The door opens.'; },
  ]) {
    const publication = createJourneyFramePublication();
    const current = makeState();
    publication.shouldPublish(current, 0);
    mutate(current);
    assert.equal(publication.shouldPublish(current, 1), true);
  }
});

test('changes inside mutable state are compared with previous primitive values', () => {
  const publication = createJourneyFramePublication();
  const current = makeState();
  current.activeGuardianChallenge = { id: 'scribe', currentIndex: 0 };
  current.heavyFollowupReadyTimer = 0.72;
  publication.shouldPublish(current, 0);
  current.activeGuardianChallenge.currentIndex = 1;
  assert.equal(publication.shouldPublish(current, 1), true);
  current.heavyFollowupReadyTimer = 0;
  assert.equal(publication.shouldPublish(current, 1), true);
  current.activeGuardianChallenge = null;
  assert.equal(publication.shouldPublish(current, 1), true);
});

test('manual advances and cinematics publish without waiting for the interval', () => {
  const publication = createJourneyFramePublication();
  const current = makeState();
  publication.shouldPublish(current, 0);
  assert.equal(publication.shouldPublish(current, 0, true), true);
  for (const key of ['openingCinematic', 'openingThresholdScene', 'templeThresholdTransition']) {
    current[key] = { timer: 2 };
    assert.equal(publication.shouldPublish(current, 1), true);
    current[key] = null;
  }
  assert.equal(publication.shouldPublish(current, 100), true);
});
