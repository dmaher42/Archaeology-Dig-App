import assert from 'node:assert/strict';
import test from 'node:test';

import { getCameraFollowStep, JOURNEY_CAMERA } from './journeyLayout.js';

const cameraTunings = [
  { mode: 'follow', smoothing: JOURNEY_CAMERA.followSmoothing, maxStep: JOURNEY_CAMERA.maxStep },
  { mode: 'boss-intro', smoothing: JOURNEY_CAMERA.bossIntroSmoothing, maxStep: JOURNEY_CAMERA.maxStep },
  { mode: 'opening-reveal', smoothing: 0.18, maxStep: 42 },
  { mode: 'stage-entrance', smoothing: 0.16, maxStep: 42 },
];

function followForSeconds(target, hz, seconds, { smoothing, maxStep }) {
  let position = 0;
  for (let frame = 0; frame < hz * seconds; frame += 1) {
    position += getCameraFollowStep(target - position, smoothing, maxStep, 1 / hz);
  }
  return position;
}

test('elapsed camera follow exactly preserves the existing 60Hz step in every mode', () => {
  for (const { mode, smoothing, maxStep } of cameraTunings) {
    for (const distance of [-10000, -123, -0.1, 0, 0.1, 123, 10000]) {
      assert.equal(
        getCameraFollowStep(distance, smoothing, maxStep, 1 / 60),
        Math.max(-maxStep, Math.min(distance * smoothing, maxStep)),
        `${mode}: ${distance}`,
      );
    }
  }
});

test('camera easing covers the same distance over elapsed time at 30, 60 and 120Hz', () => {
  for (const tuning of cameraTunings) {
    for (const target of [-100, 100]) {
      const reference = followForSeconds(target, 60, 0.5, tuning);
      for (const hz of [30, 120]) {
        const actual = followForSeconds(target, hz, 0.5, tuning);
        assert.ok(Math.abs(actual - reference) < 1e-10, `${tuning.mode} at ${hz}Hz`);
      }
    }
  }
});

test('camera catch-up speed limit remains unchanged per second at all refresh rates', () => {
  for (const tuning of cameraTunings) {
    for (const direction of [-1, 1]) {
      for (const hz of [30, 60, 120]) {
        assert.equal(
          followForSeconds(direction * 100000, hz, 1, tuning),
          direction * tuning.maxStep * 60,
          `${tuning.mode} at ${hz}Hz`,
        );
      }
    }
  }
});

test('camera remains stationary when no simulation time passes', () => {
  for (const dt of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(getCameraFollowStep(500, 0.11, 34, dt), 0);
  }
});

test('camera never overshoots nearby targets or exceeds its elapsed speed limit', () => {
  for (const { smoothing, maxStep } of cameraTunings) {
    for (const dt of [1 / 120, 1 / 60, 1 / 30, 0.05]) {
      for (const distance of [-10000, -0.25, 0, 0.25, 10000]) {
        const step = getCameraFollowStep(distance, smoothing, maxStep, dt);
        assert.ok(Math.abs(step) <= Math.abs(distance));
        assert.ok(Math.abs(step) <= maxStep * dt * 60 + 1e-10);
        if (distance !== 0) assert.equal(Math.sign(step), Math.sign(distance));
      }
    }
  }
});
