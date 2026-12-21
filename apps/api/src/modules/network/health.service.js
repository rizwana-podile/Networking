const db = require('../../database/database-adapter');

const toNum = (val) => (Number.isFinite(Number(val)) ? Number(val) : 0);

class NetworkHealthService {
  async calculateHealthScore(node) {
    if (!node || typeof node !== 'object') return 0;
    if (node.status === 'OFFLINE') return 0;
    let score = 100;
    const latencyMs = toNum(node.latencyMs);
    const packetLossPercent = toNum(node.packetLossPercent);
    const cpuUtilizationPercent = toNum(node.cpuUtilizationPercent);
    const memoryUtilizationPercent = toNum(node.memoryUtilizationPercent);

    if (latencyMs > 100) score -= 25;
    else if (latencyMs > 50) score -= 10;
    if (packetLossPercent > 5) score -= 30;
    else if (packetLossPercent > 0) score -= 15;
    if (cpuUtilizationPercent > 90) score -= 20;
    if (memoryUtilizationPercent > 90) score -= 15;
    return Math.max(0, Math.min(100, score));
  }

  async updateNodeHealth(nodeId, metrics = {}) {
    const node = await db.findById('network_nodes', nodeId);
    if (!node) return null;
    const safeMetrics = metrics && typeof metrics === 'object' ? metrics : {};
    const merged = { ...node, ...safeMetrics };
    const healthScore = await this.calculateHealthScore(merged);
    const status = merged.status === 'OFFLINE'
      ? 'OFFLINE'
      : (healthScore < 40 ? 'DEGRADED' : 'ONLINE');
    return db.update('network_nodes', nodeId, {
      ...safeMetrics,
      healthScore,
      status,
      lastCheckAt: new Date().toISOString()
    });
  }
}

module.exports = new NetworkHealthService();
