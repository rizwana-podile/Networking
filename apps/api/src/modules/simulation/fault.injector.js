const db = require('../../database/database-adapter');

class FaultInjector {
  _requireNodeId(nodeId) {
    if (typeof nodeId !== 'string' || !nodeId.trim()) {
      throw new Error('nodeId must be a non-empty string');
    }
    return nodeId.trim();
  }

  async injectLatencySpike(nodeId, spikeMs = 200) {
    const id = this._requireNodeId(nodeId);
    const ms = Number(spikeMs);
    if (!Number.isFinite(ms) || ms < 0 || ms > 60000) {
      throw new Error('spikeMs must be a finite number between 0 and 60000');
    }
    const updated = await db.update('network_nodes', id, { latencyMs: ms, status: 'DEGRADED' });
    if (!updated) throw new Error('Network node not found');
    return updated;
  }

  async injectPacketLoss(nodeId, lossPercent = 15) {
    const id = this._requireNodeId(nodeId);
    const pct = Number(lossPercent);
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      throw new Error('lossPercent must be a finite number between 0 and 100');
    }
    const updated = await db.update('network_nodes', id, { packetLossPercent: pct, status: 'DEGRADED' });
    if (!updated) throw new Error('Network node not found');
    return updated;
  }

  async injectNodeDown(nodeId) {
    const id = this._requireNodeId(nodeId);
    const updated = await db.update('network_nodes', id, { status: 'OFFLINE', healthScore: 0 });
    if (!updated) throw new Error('Network node not found');
    return updated;
  }

  async recoverNode(nodeId) {
    const id = this._requireNodeId(nodeId);
    const updated = await db.update('network_nodes', id, {
      latencyMs: 8.5,
      packetLossPercent: 0.0,
      status: 'ONLINE',
      healthScore: 98
    });
    if (!updated) throw new Error('Network node not found');
    return updated;
  }
}

module.exports = new FaultInjector();
