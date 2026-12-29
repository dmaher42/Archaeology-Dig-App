import assert from 'node:assert/strict';
import test from 'node:test';

const makeFakeCanvasDocument = () => {
  const created = [];
  const document = {
    createElement(tag) {
      assert.equal(tag, 'canvas');
      const calls = [];
      const ctx = {
        filter: 'none',
        globalCompositeOperation: 'source-over',
        fillStyle: '#000',
        save() { calls.push(['save']); },
        restore() { calls.push(['restore']); },
        drawImage(...args) { calls.push(['drawImage', this.filter, ...args.slice(1)]); },
        fillRect(...args) { calls.push(['fillRect', this.globalCompositeOperation, this.fillStyle, ...args]); },
      };
      const canvas = { width: 0, height: 0, calls, getContext: () => ctx };
      created.push(canvas);
      return canvas;
    },
  };
  return { document, created };
};

const { resolveDesertLayerSource } = await import('./journeyBackgroundAssets.js');

test('layers with no colour filter or tone grade are drawn from the original image', () => {
  const image = { width: 400, height: 100 };
  const region = { x: 0, y: 0, w: 400, h: 100 };
  const source = resolveDesertLayerSource(image, region, null, { shadowLift: 0, highlightClamp: 1, dustHaze: 0 });
  assert.equal(source.baked, false);
  assert.equal(source.image, image);
  assert.equal(source.region, region);
});

test('without a canvas to bake into, the original filter and grade are kept', () => {
  const image = { width: 400, height: 100 };
  const region = { x: 0, y: 0, w: 400, h: 100 };
  const grade = { shadowLift: 0.04, highlightClamp: 0.92, dustHaze: 0 };
  const source = resolveDesertLayerSource(image, region, 'sepia(4%)', grade);
  assert.equal(source.baked, false);
  assert.equal(source.filter, 'sepia(4%)');
  assert.equal(source.grade, grade);
});

test('filtered and graded layers are baked once and reused until their look changes', () => {
  const { document, created } = makeFakeCanvasDocument();
  globalThis.document = document;
  try {
    const image = { width: 400, height: 100 };
    const region = { x: 10, y: 0, w: 300, h: 100 };
    const grade = { shadowLift: 0.04, highlightClamp: 0.92, dustHaze: 0 };

    const first = resolveDesertLayerSource(image, region, 'sepia(4%) contrast(1.18)', grade);
    assert.equal(first.baked, true);
    assert.equal(first.filter, null);
    assert.equal(first.grade, null);
    assert.deepEqual(first.region, { x: 0, y: 0, w: 300, h: 100 });
    assert.equal(created.length, 1);
    const [bakeCanvas] = created;
    assert.equal(bakeCanvas.width, 300);
    assert.equal(bakeCanvas.height, 100);
    assert.deepEqual(bakeCanvas.calls.find(call => call[0] === 'drawImage'), [
      'drawImage', 'sepia(4%) contrast(1.18)', 10, 0, 300, 100, 0, 0, 300, 100,
    ]);
    const gradeFills = bakeCanvas.calls.filter(call => call[0] === 'fillRect');
    assert.equal(gradeFills.length, 2, 'shadow lift and highlight clamp are both baked in');
    assert.ok(gradeFills.every(call => call[1] === 'source-atop'));

    const again = resolveDesertLayerSource(image, region, 'sepia(4%) contrast(1.18)', { ...grade });
    assert.equal(again.image, first.image, 'the same look reuses the baked copy');
    assert.equal(created.length, 1);

    const retuned = resolveDesertLayerSource(image, region, 'sepia(4%) contrast(1.2)', grade);
    assert.notEqual(retuned.image, first.image, 'a retuned filter bakes a fresh copy');
    assert.equal(created.length, 2);
  } finally {
    delete globalThis.document;
  }
});
