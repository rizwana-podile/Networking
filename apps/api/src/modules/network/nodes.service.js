const db = require('../../database/database-adapter');

const ALLOWED_UPDATE_FIELDS = ['name', 'hostname', 'ipAddress', 'type', 'status', 'monitoringIntervalSeconds', 'isSimulated'];

class NetworkNodesService {
  async listNodes(query = {}) {
    let nodes = await db.query('network_nodes');
    if (!Array.isArray(nodes)) nodes = [];
    if (query?.type) nodes = nodes.filter(n => n.type === query.type);
    if (query?.status) nodes = nodes.filter(n => n.status === query.status);
    if (typeof query?.search === 'string' && query.search.trim()) {
      const s = query.search.trim().toLowerCase();
      nodes = nodes.filter(n =>
        String(n.name || '').toLowerCase().includes(s) ||
        String(n.ipAddress || '').includes(s)
      );
    }
    return { items: nodes, total: nodes.length };
  }

  async getNodeById(id) {
    return db.findById('network_nodes', id);
  }

  async createNode(data = {}) {
    if (typeof data?.name !== 'string' || !data.name.trim()) {
      throw new Error('Node name is required');
    }
    if (typeof data?.ipAddress !== 'string' || !data.ipAddress.trim()) {
      throw new Error('Node ipAddress is required');
    }
    const cleanName = data.name.trim();
    const interval = Number(data.monitoringIntervalSeconds);
    const monitoringIntervalSeconds = Number.isInteger(interval) && interval >= 5 && interval <= 3600 ? interval : 30;
    const node = {
      name: cleanName,
      hostname: (typeof data.hostname === 'string' && data.hostname.trim())
        ? data.hostname.trim()
        : `${cleanName.toLowerCase().replace(/\s+/g, '-')}.geonet.net`,
      ipAddress: data.ipAddress.trim(),
      type: data.type || 'SERVER',
      status: 'ONLINE',
      monitoringIntervalSeconds,
      lastCheckAt: new Date().toISOString(),
      latencyMs: 12.0,
      packetLossPercent: 0.0,
      uptimePercent: 99.95,
      healthScore: 100,
      cpuUtilizationPercent: 25.0,
      memoryUtilizationPercent: 40.0,
      diskUtilizationPercent: 35.0,
      activeIncidentsCount: 0,
      isSimulated: Boolean(data.isSimulated)
    };
    return db.insert('network_nodes', node);
  }

  async updateNode(id, data = {}) {
    const sanitized = {};
    for (const key of ALLOWED_UPDATE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(data || {}, key) && data[key] !== undefined) {
        sanitized[key] = typeof data[key] === 'string' ? data[key].trim() : data[key];
      }
    }
    if (Object.keys(sanitized).length === 0) {
      throw new Error('No valid node fields provided for update');
    }
    return db.update('network_nodes', id, sanitized);
  }

  async deleteNode(id) {
    return db.delete('network_nodes', id);
  }
}

module.exports = new NetworkNodesService();
