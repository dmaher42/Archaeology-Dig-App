import assert from 'node:assert/strict';
import test from 'node:test';
import { createCanvas } from 'canvas';

import { drawPlayerSpriteFrame } from './rendererPlayer.js';

function installCanvasDocument(t, { contextAvailable = true } = {}) {
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const buffers = [];
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      createElement(tag) {
        assert.equal(tag, 'canvas');
        const canvas = createCanvas(1, 1);
        const context = canvas.getContext('2d');
        const buffer = { canvas, context, gradients: 0 };
        const createLinearGradient = context.createLinearGradient.bind(context);
        context.createLinearGradient = (...args) => {
          buffer.gradients += 1;
          return createLinearGradient(...args);
        };
        if (!contextAvailable) canvas.getContext = () => null;
        buffers.push(buffer);
        return canvas;
      },
    },
  });
  t.after(() => {
    if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument);
    else delete globalThis.document;
  });
  return buffers;
}

function makeFixture() {
  const image = createCanvas(48, 32);
  const source = image.getContext('2d');
  source.fillStyle = '#d34324';
  source.fillRect(0, 0, 16, 16);
  source.fillStyle = '#35b06d';
  source.fillRect(16, 4, 8, 8);
  source.fillStyle = '#236abe';
  source.fillRect(32, 0, 16, 32);
  const atlas = {
    draw: { height: 32, sourceHeight: 16, suppressExternalWeapon: true, rimLightBlur: 0, warmLightStrength: 0.65 },
    regions: {
      idle_0: { x: 0, y: 0, w: 16, h: 16, groundLineY: 16 },
      run_0: { x: 16, y: 0, w: 16, h: 16, groundLineY: 16 },
      jump_0: { x: 32, y: 0, w: 16, h: 32, groundLineY: 32 },
    },
  };
  const current = {
    player: { x: 50, y: 40, width: 16, height: 32, onGround: true, frameKey: 'idle_0' },
    renderStats: {},
  };
  const deps = {
    PLAYER_DODGE_DURATION: 0.3,
    PLAYER_SPRITE_DRAW_HEIGHT: 32,
    PLAYER_SPRITE_FRAME_COUNT: 1,
    PLAYER_SPRITE_FRAME_HEIGHT: 16,
    PLAYER_SPRITE_FRAME_WIDTH: 16,
    clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    getHeroSpriteFrameKey: (state) => state.player.frameKey,
    getHeroSpriteFrameRowName: (_atlas, key) => key.split('_')[0],
    getHeroSpriteFrameScale: () => 1,
    getHeroSpriteRowScale: () => 1,
    getPlayerAttackState: () => 'idle',
    drawContactShadow: () => {},
    isPlayerAttackVisualPhase: () => false,
    playerSpriteRef: { current: { loaded: true, image, mode: 'hero-atlas', atlas } },
    stateRef: { current },
  };
  return { atlas, current, deps };
}

function draw(ctx, deps) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  drawPlayerSpriteFrame(ctx, 50, 40, 16, 32, 1, 0, 0, deps);
  return ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data;
}

function assertMatchesFreshBuffer(ctx, deps) {
  const freshContext = createCanvas(128, 128).getContext('2d');
  assert.deepEqual(draw(ctx, deps), draw(freshContext, deps));
}

test('lighting reuses one canvas and gradient across poses and clears old opaque pixels', (t) => {
  const buffers = installCanvasDocument(t);
  const { current, deps } = makeFixture();
  const ctx = createCanvas(128, 128).getContext('2d');
  draw(ctx, deps);
  current.player.frameKey = 'run_0';
  for (let frame = 0; frame < 12; frame += 1) draw(ctx, deps);

  assert.equal(buffers.length, 1);
  assert.equal(buffers[0].gradients, 1);
  assert.equal(buffers[0].context.getImageData(12, 8, 1, 1).data[3], 0);
  assertMatchesFreshBuffer(ctx, deps);
});

test('lighting rebuilds the gradient for resized frames and changed light strength', (t) => {
  const buffers = installCanvasDocument(t);
  const { atlas, current, deps } = makeFixture();
  const ctx = createCanvas(128, 128).getContext('2d');
  draw(ctx, deps);
  current.player.frameKey = 'jump_0';
  assertMatchesFreshBuffer(ctx, deps);
  assert.equal(buffers[0].canvas.height, 32);
  assert.equal(buffers[0].gradients, 2);

  atlas.draw.warmLightStrength = 0;
  assertMatchesFreshBuffer(ctx, deps);
  assert.equal(buffers[0].gradients, 3);
  current.player.frameKey = 'run_0';
  assertMatchesFreshBuffer(ctx, deps);
  assert.equal(buffers[0].canvas.height, 16);
  assert.equal(buffers[0].gradients, 4);
});

test('lighting redraws replacement sprite images without leaving stale frame pixels', (t) => {
  const buffers = installCanvasDocument(t);
  const { deps } = makeFixture();
  const ctx = createCanvas(128, 128).getContext('2d');
  draw(ctx, deps);
  deps.playerSpriteRef.current.image = createCanvas(48, 32);
  const pixels = draw(ctx, deps);
  assert.ok(pixels.every((value) => value === 0));
  assert.equal(buffers.length, 1);
  assert.equal(buffers[0].gradients, 1);
});

test('lighting keeps scratch compositing and caller drawing state isolated', (t) => {
  const buffers = installCanvasDocument(t);
  const { atlas, deps } = makeFixture();
  const ctx = createCanvas(128, 128).getContext('2d');
  ctx.globalAlpha = 0.5;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(3, 4);
  atlas.draw.imageSmoothingQuality = 'high';
  draw(ctx, deps);
  assert.equal(ctx.globalAlpha, 0.5);
  assert.equal(ctx.imageSmoothingEnabled, false);
  assert.equal(ctx.getTransform().e, 3);
  assert.equal(ctx.getTransform().f, 4);
  assert.equal(buffers[0].context.globalCompositeOperation, 'source-over');
  assert.equal(buffers[0].context.globalAlpha, 1);
});

test('unavailable scratch context keeps the direct sprite fallback and reuses its canvas', (t) => {
  const buffers = installCanvasDocument(t, { contextAvailable: false });
  const { deps } = makeFixture();
  const ctx = createCanvas(128, 128).getContext('2d');
  draw(ctx, deps);
  const pixels = draw(ctx, deps);
  assert.ok(pixels.some((value) => value > 0));
  assert.equal(buffers.length, 1);
});
