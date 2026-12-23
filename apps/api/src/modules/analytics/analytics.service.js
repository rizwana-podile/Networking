const db = require('../../database/database-adapter');

class AnalyticsService {
  async getOverviewMetrics() {
    const [devices, nodes, alerts] = await Promise.all([
      db.query('devices'),
      db.query('network_nodes'),
      db.query('alerts')
    ]);
    const safeDevices = Array.isArray(devices) ? devices : [];
    const safeNodes = Array.isArray(nodes) ? nodes : [];
    const safeAlerts = Array.isArray(alerts) ? alerts : [];

    const onlineDevs = safeDevices.filter((d) => d && d.status !== 'OFFLINE').length;
    const movingDevs = safeDevices.filter((d) => d && d.status === 'MOVING').length;
    const onlineNodes = safeNodes.filter((n) => n && n.status === 'ONLINE').length;
    const criticalAlerts = safeAlerts.filter((a) => a && a.severity === 'CRITICAL' && a.status === 'OPEN').length;

    const overallUptime = safeNodes.length > 0
      ? Number(((onlineNodes / safeNodes.length) * 100).toFixed(2))
      : 0;

    const latencySamples = safeNodes
      .map((n) => (n ? Number(n.latencyMs) : NaN))
      .filter((v) => Number.isFinite(v) && v >= 0);

    const avgLatencyMs = latencySamples.length > 0
      ? Number((latencySamples.reduce((sum, v) => sum + v, 0) / latencySamples.length).toFixed(2))
      : 0;

    return {
      totalDevices: safeDevices.length,
      onlineDevices: onlineDevs,
      movingDevices: movingDevs,
      totalNodes: safeNodes.length,
      onlineNodes,
      activeAlerts: safeAlerts.filter((a) => a && a.status === 'OPEN').length,
      criticalAlerts,
      overallUptime,
      avgLatencyMs
    };
  }
}

module.exports = new AnalyticsService();
