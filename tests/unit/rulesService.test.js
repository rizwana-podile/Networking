const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const rulesService = require('../../apps/api/src/modules/alerts/rules.service');

describe('RulesService evaluation', () => {
  it('matches threshold breaches and ignores NaN/Infinity safely', () => {
    assert.equal(rulesService.evaluate('LATENCY_MS', 150).length, 1);
    assert.equal(rulesService.evaluate('LATENCY_MS', 50).length, 0);
    assert.deepEqual(rulesService.evaluate('LATENCY_MS', NaN), []);
    assert.deepEqual(rulesService.evaluate('LATENCY_MS', Infinity), []);
  });

  it('returns defensive copies from getRules', () => {
    const rules = rulesService.getRules();
    rules[0].threshold = -1;
    assert.equal(rulesService.getRules()[0].threshold, 100);
  });
});
