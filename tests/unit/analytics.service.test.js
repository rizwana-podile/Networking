const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const analyticsService = require('../../apps/api/src/modules/analytics/analytics.service');

describe('AnalyticsService overview metrics', () => {
  const origQuery = db.query;
  afterEach(() => { db.query = origQuery; });

  it('computes real uptime and average latency from node records', async () => {
    db.query = async (col) => {
      if (col === 'devices') return [{ status: 'MOVING' }, { status: 'OFFLINE' }];
      if (col === 'network_nodes') return [
        { status: 'ONLINE', latencyMs: 10 },
        { status: 'ONLINE', latencyMs: 20 },
        { status: 'OFFLINE', latencyMs: NaN },
        { status: 'ONLINE', latencyMs: 30 }
      ];
      if (col === 'alerts') return [{ severity: 'CRITICAL', status: 'OPEN' }, { severity: 'LOW', status: 'RESOLVED' }];
      return [];
    };
    const m = await analyticsService.getOverviewMetrics();
    assert.equal(m.overallUptime, 75);
    assert.equal(m.avgLatencyMs, 20);
    assert.equal(m.activeAlerts, 1);
    assert.equal(m.criticalAlerts, 1);
  });

  it('returns zero uptime and latency when no nodes exist', async () => {
    db.query = async () => [];
    const m = await analyticsService.getOverviewMetrics();
    assert.equal(m.overallUptime, 0);
    assert.equal(m.avgLatencyMs, 0);
  });
});
