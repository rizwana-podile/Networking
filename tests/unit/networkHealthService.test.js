const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const healthService = require('../../apps/api/src/modules/network/health.service');

describe('NetworkHealthService', () => {
  it('returns 0 for null or OFFLINE nodes and handles NaN metrics', async () => {
    assert.equal(await healthService.calculateHealthScore(null), 0);
    assert.equal(await healthService.calculateHealthScore({ status: 'OFFLINE' }), 0);
    assert.equal(await healthService.calculateHealthScore({ latencyMs: NaN, packetLossPercent: 6, cpuUtilizationPercent: 95 }), 50);
  });
});
