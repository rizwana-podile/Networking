const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const faultInjector = require('../../apps/api/src/modules/simulation/fault.injector');

describe('FaultInjector validation', () => {
  const origUpdate = db.update;
  afterEach(() => { db.update = origUpdate; });

  it('rejects invalid nodeId, latency spikes, and packet loss ranges', async () => {
    await assert.rejects(() => faultInjector.injectLatencySpike(''), /nodeId/);
    await assert.rejects(() => faultInjector.injectLatencySpike('n1', -5), /spikeMs/);
    await assert.rejects(() => faultInjector.injectLatencySpike('n1', NaN), /spikeMs/);
    await assert.rejects(() => faultInjector.injectPacketLoss('n1', 150), /lossPercent/);
    await assert.rejects(() => faultInjector.injectPacketLoss('n1', -1), /lossPercent/);
  });

  it('throws when target node does not exist and preserves 0 values', async () => {
    db.update = async () => null;
    await assert.rejects(() => faultInjector.injectNodeDown('missing'), /not found/);

    let captured = null;
    db.update = async (col, id, patch) => { captured = { col, id, patch }; return { id, ...patch }; };
    await faultInjector.injectLatencySpike('n1', 0);
    assert.equal(captured.patch.latencyMs, 0);
    await faultInjector.injectPacketLoss('n1', 0);
    assert.equal(captured.patch.packetLossPercent, 0);
  });
});
