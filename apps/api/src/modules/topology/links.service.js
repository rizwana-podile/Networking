const db = require('../../database/database-adapter');

const ALLOWED_LINK_TYPES = new Set(['ETHERNET', 'FIBER', 'WIRELESS', 'VPN', 'MPLS', 'SATELLITE']);

class LinksService {
  async listLinks() {
    return db.query('network_links');
  }

  async createLink(data = {}) {
    if (!data || typeof data !== 'object') {
      throw new Error('Link payload must be an object');
    }
    const sourceNodeId = typeof data.sourceNodeId === 'string' ? data.sourceNodeId.trim() : '';
    const targetNodeId = typeof data.targetNodeId === 'string' ? data.targetNodeId.trim() : '';
    if (!sourceNodeId || !targetNodeId) {
      throw new Error('sourceNodeId and targetNodeId are required');
    }
    if (sourceNodeId === targetNodeId) {
      throw new Error('Self-loop links are not allowed');
    }

    const linkType = data.linkType === undefined ? 'ETHERNET' : String(data.linkType).trim().toUpperCase();
    if (!ALLOWED_LINK_TYPES.has(linkType)) {
      throw new Error(`Invalid linkType '${linkType}'`);
    }

    const bandwidthMbps = data.bandwidthMbps === undefined ? 1000 : Number(data.bandwidthMbps);
    if (!Number.isFinite(bandwidthMbps) || bandwidthMbps <= 0) {
      throw new Error('bandwidthMbps must be a positive finite number');
    }

    const latencyMs = data.latencyMs === undefined ? 2.0 : Number(data.latencyMs);
    if (!Number.isFinite(latencyMs) || latencyMs < 0) {
      throw new Error('latencyMs must be a non-negative finite number');
    }

    const link = {
      sourceNodeId,
      targetNodeId,
      linkType,
      bandwidthMbps,
      latencyMs,
      packetLossPercent: 0.0,
      status: 'OPTIMAL'
    };
    return db.insert('network_links', link);
  }

  async deleteLink(id) {
    if (typeof id !== 'string' || !id.trim()) {
      throw new Error('Link id is required');
    }
    return db.delete('network_links', id.trim());
  }
}

module.exports = new LinksService();
