import test from 'node:test';
import assert from 'node:assert/strict';
import { findPlayerLandingSurface, resolvePlayerVisualGrounding } from './journeyPlayerGrounding.js';

const gravity = 1850;
const getGroundOffset = (_x, footY) => Math.abs(footY - 595) <= 26 ? -112 : 0;
const makePlayer = (footY = 595) => ({ x: 0, y: footY - 42, width: 28, height: 42, vx: 0, vy: 0, onGround: true });
const platform = (y, x = -1000, width = 2000) => ({ x, y, width });
const resolve = (player, options = {}) => resolvePlayerVisualGrounding({ player, gravity, getGroundOffset, ...options });

test('leaving the former foot-height band preserves the launch support offset', () => {
  const player = makePlayer();
  player.visualGrounding = resolve(player);
  let previousPlayer = { ...player };
  player.onGround = false;
  player.vy = -500;
  player.y = 570 - player.height;
  player.visualGrounding = resolve(player, { previousPlayer, platforms: [platform(595)] });
  const before = player.y + player.visualGrounding.offset;
  previousPlayer = { ...player };
  player.y -= 2;
  player.visualGrounding = resolve(player, { previousPlayer, platforms: [platform(595)] });
  assert.equal(player.visualGrounding.offset, -112);
  assert.equal(player.y + player.visualGrounding.offset - before, -2);
});

test('landing prediction respects the actual raised support and horizontal landing position', () => {
  const player = { ...makePlayer(), onGround: false, vy: -620, vx: 270 };
  const landing = findPlayerLandingSurface(player, [platform(595), platform(520, 70, 200)], p => p.y, gravity);
  assert.equal(landing.surfaceY, 520);
  assert.ok(landing.worldX > 70);
});

test('landing prediction ignores walls, ceilings and non-collidable decoration', () => {
  const player = { ...makePlayer(), onGround: false, vy: -620 };
  const landing = findPlayerLandingSurface(player, [
    { ...platform(520), collision: 'blocker' },
    { ...platform(510), collidable: false },
    platform(595),
  ], p => p.y, gravity);
  assert.equal(landing.surfaceY, 595);
});

const jump = (launchY, landingY) => {
  const player = makePlayer(launchY);
  player.visualGrounding = resolve(player);
  const samples = [{ foot: launchY + player.visualGrounding.offset, vy: -620 }];
  let previousPlayer = { ...player };
  player.onGround = false;
  player.vy = -620;
  for (let i = 0; i < 120; i += 1) {
    player.vy += gravity / 120;
    player.y += player.vy / 120;
    if (player.vy >= 0 && player.y + player.height >= landingY) {
      player.y = landingY - player.height;
      player.vy = 0;
      player.onGround = true;
    }
    player.visualGrounding = resolve(player, { previousPlayer, platforms: [platform(landingY)], dt: 1 / 120 });
    samples.push({ foot: player.y + player.height + player.visualGrounding.offset, vy: player.vy });
    if (player.onGround) break;
    previousPlayer = { ...player };
  }
  assert.ok(player.onGround);
  return samples;
};

for (const [from, to] of [[595, 595], [595, 520], [520, 595], [520, 520]]) {
  test(`jump ${from} -> ${to} stays continuous at the apex and lands on the surface`, () => {
    const samples = jump(from, to);
    assert.equal(samples.at(-1).foot, to + getGroundOffset(0, to));
    for (let i = 1; i < samples.length; i += 1) {
      const difference = samples[i].foot - samples[i - 1].foot;
      assert.ok(Math.abs(difference) < 12, `frame ${i} moved ${difference}px`);
      if (samples[i - 1].vy > 0 && samples[i].vy >= 0) {
        assert.ok(difference >= -0.05, `descending frame ${i} moved upward ${difference}px`);
      }
    }
  });
}

test('interiors and debug teleports discard stale launch offsets', () => {
  const player = makePlayer();
  player.visualGrounding = resolve(player);
  assert.equal(resolve(player, { enabled: false, sceneId: 'chamber' }).offset, 0);
  player.x = 800;
  player.y = 520 - player.height;
  player.onGround = false;
  assert.equal(resolve(player).offset, 0);
  assert.equal(resolve(player, { dt: 0 }).offset, 0);
});

test('walking off a raised ledge starts from its support without an invented jump apex', () => {
  const player = makePlayer(520);
  player.visualGrounding = resolve(player);
  const previousPlayer = { ...player };
  player.y += 0.13;
  player.vy = gravity / 120;
  player.onGround = false;
  const result = resolve(player, { previousPlayer, platforms: [platform(595)], dt: 1 / 120 });
  assert.equal(result.jumpArc, false);
  assert.ok(Math.abs(result.offset) < 0.01);
});

test('changing the prospective support in midair continues from the existing visual position', () => {
  const player = makePlayer();
  player.visualGrounding = resolve(player);
  let previousPlayer = { ...player };
  player.onGround = false;
  player.vy = -100;
  player.y = 495 - player.height;
  player.visualGrounding = resolve(player, { previousPlayer, platforms: [platform(520)] });
  const before = player.visualGrounding.offset;
  previousPlayer = { ...player };
  player.y -= 0.5;
  const result = resolve(player, { previousPlayer, platforms: [platform(595)] });
  assert.ok(Math.abs(result.offset - before) < 1);
});

test('reversing near the apex also preserves continuity on the following descending frame', () => {
  const player = { ...makePlayer(), x: 86, vx: 270 };
  const platforms = [platform(595), platform(520, 140, 200)];
  player.visualGrounding = resolve(player);
  let previousPlayer = { ...player };
  player.onGround = false;
  player.y = 490 - player.height;
  player.vy = -20;
  player.visualGrounding = resolve(player, { previousPlayer, platforms });
  assert.ok(Math.abs(player.visualGrounding.offset - (-5.5267)) < 0.001);
  previousPlayer = { ...player };
  player.vx = -270;
  player.visualGrounding = resolve(player, { previousPlayer, platforms });
  const reversedOffset = player.visualGrounding.offset;
  previousPlayer = { ...player };
  player.vy += gravity / 60;
  player.y += player.vy / 60;
  player.visualGrounding = resolve(player, { previousPlayer, platforms });
  assert.ok(Math.abs(player.visualGrounding.offset - reversedOffset) < 0.1);
});

test('grounding resolution leaves collision coordinates and input data unchanged', () => {
  const player = makePlayer(520);
  const before = structuredClone(player);
  assert.equal(resolve(player).offset, 0);
  assert.deepEqual(player, before);
});
