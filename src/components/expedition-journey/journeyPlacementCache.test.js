import test from 'node:test';
import assert from 'node:assert/strict';
import { createJourneyPlacementCache } from './journeyPlacementCache.js';
import {
  applyJourneyPropPlacementEdit,
  applyJourneyPlatformPlacementEdit,
  applyJourneyHazardPlacementEdit,
} from './journeyUtils.js';

test('repeated placements normalize once per frame while preserving canonical results', () => {
  const cache = createJourneyPlacementCache();
  const source = { id: 'prop', x: 10, width: 30, height: 20 };
  const edit = { width: 24.7, alpha: 2, rotation: 12.34 };
  let calls = 0;
  const normalize = (...args) => {
    calls += 1;
    return applyJourneyPropPlacementEdit(...args);
  };
  let first;
  cache.run(() => {
    first = cache.apply(normalize, source, edit);
    assert.deepEqual(first, applyJourneyPropPlacementEdit(source, edit));
    assert.equal(cache.apply(normalize, source, edit), first);
  });
  assert.equal(calls, 1);
  cache.run(() => assert.notEqual(cache.apply(normalize, source, edit), first));
  assert.equal(calls, 2);
  assert.deepEqual(source, { id: 'prop', x: 10, width: 30, height: 20 });
});

test('new edits, undo, redo and deleting an edit produce the current placement', () => {
  const cache = createJourneyPlacementCache();
  const source = { id: 'platform', x: 10, width: 30 };
  const firstEdit = { x: 20, width: -2 };
  const nextEdit = { x: 40, width: 80.6 };
  for (const edit of [firstEdit, nextEdit, firstEdit, nextEdit, undefined]) {
    cache.run(() => {
      assert.deepEqual(
        cache.apply(applyJourneyPlatformPlacementEdit, source, edit),
        applyJourneyPlatformPlacementEdit(source, edit),
      );
    });
  }
  cache.run(() => {
    const first = cache.apply(applyJourneyPlatformPlacementEdit, source, firstEdit);
    const changed = cache.apply(applyJourneyPlatformPlacementEdit, source, nextEdit);
    assert.notEqual(changed, first);
    assert.equal(changed.x, 40);
  });
});

test('in-place source and edit changes between frames cannot reuse stale placements', () => {
  const cache = createJourneyPlacementCache();
  const source = { id: 'prop', x: 10, height: 20 };
  const edit = { width: 30, groundContactLayer: [{ assetKey: 'dust', width: 20 }] };
  const before = cache.run(() => cache.apply(applyJourneyPropPlacementEdit, source, edit));
  source.height = 45;
  edit.width = 65;
  edit.groundContactLayer[0].width = 80;
  const after = cache.run(() => cache.apply(applyJourneyPropPlacementEdit, source, edit));
  assert.notEqual(after, before);
  assert.equal(after.height, 45);
  assert.equal(after.width, 65);
  assert.equal(before.groundContactLayer[0].width, 20);
  assert.equal(after.groundContactLayer[0].width, 80);
  assert.deepEqual(after, applyJourneyPropPlacementEdit(source, edit));
});

test('editor reads outside a frame remain fresh after in-place changes', () => {
  const cache = createJourneyPlacementCache();
  const source = { id: 'platform', x: 10 };
  const edit = { x: 20 };
  const first = cache.apply(applyJourneyPlatformPlacementEdit, source, edit);
  edit.x = 50;
  assert.equal(cache.apply(applyJourneyPlatformPlacementEdit, source, edit).x, 50);
  assert.equal(first.x, 20);
});

test('absent edits still run each canonical normalizer and never return raw source', () => {
  const cache = createJourneyPlacementCache();
  for (const [normalize, source] of [
    [applyJourneyPropPlacementEdit, { id: 'prop', x: 2 }],
    [applyJourneyPlatformPlacementEdit, { id: 'platform', x: 3 }],
    [applyJourneyHazardPlacementEdit, { id: 'trap', type: 'collapsing-stone-floor', x: 4 }],
  ]) {
    cache.run(() => {
      const value = cache.apply(normalize, source);
      assert.notEqual(value, source);
      assert.deepEqual(value, normalize(source, {}));
      assert.equal(cache.apply(normalize, source), value);
      for (const emptyEdit of [null, false, 0, '']) {
        assert.equal(cache.apply(normalize, source, emptyEdit), value);
      }
    });
  }
});

test('source identity and normalizer identity keep equal IDs separate', () => {
  const cache = createJourneyPlacementCache();
  const source = { id: 'same', x: 1 };
  const replacement = { id: 'same', x: 2 };
  cache.run(() => {
    const original = cache.apply(applyJourneyPropPlacementEdit, source);
    assert.equal(cache.apply(applyJourneyPropPlacementEdit, replacement).x, 2);
    const platform = cache.apply(applyJourneyPlatformPlacementEdit, source);
    assert.notEqual(platform, original);
  });
});

test('thrown frames release the cache before the next editor read', () => {
  const cache = createJourneyPlacementCache();
  const source = { id: 'prop', x: 1 };
  assert.throws(() => cache.run(() => {
    cache.apply(applyJourneyPropPlacementEdit, source);
    throw new Error('draw failed');
  }), /draw failed/);
  source.x = 5;
  assert.equal(cache.apply(applyJourneyPropPlacementEdit, source).x, 5);
});
