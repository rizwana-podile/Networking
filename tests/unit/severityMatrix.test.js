const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { SEVERITY_LEVELS, getSeverityConfig } = require('../../apps/api/src/modules/alerts/severity.matrix');

describe('getSeverityConfig', () => {
  it('normalizes casing and whitespace', () => {
    assert.deepEqual(getSeverityConfig(' critical '), SEVERITY_LEVELS.CRITICAL);
    assert.deepEqual(getSeverityConfig('high'), SEVERITY_LEVELS.HIGH);
  });

  it('guards against prototype property lookups and invalid types', () => {
    assert.deepEqual(getSeverityConfig('toString'), SEVERITY_LEVELS.INFO);
    assert.deepEqual(getSeverityConfig('__proto__'), SEVERITY_LEVELS.INFO);
    assert.deepEqual(getSeverityConfig(null), SEVERITY_LEVELS.INFO);
  });
});
