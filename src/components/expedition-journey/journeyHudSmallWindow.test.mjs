import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CANVAS_WIDTH } from './journeyConstants.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const css = read('../../styles/index/10-hud-combat.css');
const smallWindow = css.match(/@media \(max-width: (\d+)px\) \{\n(?:(?!\n\}).)*?\.journey-floating-hud \{[^}]*align-content: start;[\s\S]*?\n\}/s);

test('small windows pack the status plates to the top and stack them under the ledger', () => {
  assert.ok(smallWindow, 'one small-window rule packs the status rows to the top');
  const meters = smallWindow[0].match(/\.journey-floating-hud \.journey-floating-hud-meters \{([^}]*)\}/)?.[1];
  assert.match(meters, /display: grid;/);
  assert.match(meters, /grid-template-columns: 1fr;/);
  assert.match(meters, /grid-column: 1;/);
});

test('the side-by-side plates only appear once they clear the boss health bar', () => {
  const renderer = read('./renderer/rendererEnemies.js');
  const barWidth = Number(renderer.match(/barWidth = boss\.awakened \? Math\.min\((\d+), CANVAS_WIDTH - 120\)/)[1]);
  const firstWideWindow = Number(smallWindow[1]) + 1;
  const bossBarEnd = ((CANVAS_WIDTH + barWidth) / 2 / CANVAS_WIDTH) * firstWideWindow;
  const platesStart = firstWideWindow - (0.72 + 19) * 16;

  assert.ok(platesStart > bossBarEnd, `plates start at ${platesStart}, boss bar ends at ${bossBarEnd}`);
});
