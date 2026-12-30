import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../../styles/index/12-journey-controls.css', import.meta.url), 'utf8');

const rule = (selector) => {
  const start = css.indexOf(`\n${selector} {`);
  assert.notEqual(start, -1, `missing rule ${selector}`);
  return css.slice(start, css.indexOf('}', start));
};

test('opening cut scene side panel fades out instead of cutting a line down the sky', () => {
  assert.match(rule('.opening-cinematic-depth-left'), /\n {2}mask-image: linear-gradient\(90deg, #000 45%, transparent\)/);
});

test('Egypt judgement seal is trimmed to its circle with no square shadow', () => {
  const seal = rule('.opening-cinematic-overlay.is-egypt .opening-cinematic-seal');
  assert.match(seal, /\n {2}mask-image: radial-gradient\(circle closest-side/);
  assert.doesNotMatch(seal, /drop-shadow/);
});

test('China opening right panel fades in instead of cutting a line down the sky', () => {
  assert.match(
    rule('.opening-cinematic-overlay.is-china .opening-cinematic-depth-right'),
    /\n {2}mask-image: linear-gradient\(270deg, #000 45%, transparent\)/,
  );
});
