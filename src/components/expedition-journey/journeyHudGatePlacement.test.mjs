import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (name) => readFileSync(new URL(`../../styles/index/${name}`, import.meta.url), 'utf8');

test('next-seal box stays at the top of the screen, off the ground where enemies walk in', () => {
  const css = `${read('09-expedition-dark.css')}\n${read('10-hud-combat.css')}`;
  const rules = [...css.matchAll(/\.journey-floating-hud-gate \{([^}]*)\}/g)].map((match) => match[1]);

  assert.equal(rules.length, 2, 'one base rule and one narrow-window rule');
  rules.forEach((rule) => {
    assert.match(rule, /\n\s*top:/);
    assert.doesNotMatch(rule, /\n\s*bottom:/);
  });
});
