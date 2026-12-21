const db = require('../../database/database-adapter');
const { haversineDistanceMeters } = require('../../../../../packages/utils/src/geo');

class RouteService {
  async getRoute(deviceId, startDate, endDate) {
    if (!deviceId || typeof deviceId !== 'string' || !deviceId.trim()) {
      throw new Error('deviceId is required');
    }
    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
      throw new Error('Valid startDate and endDate are required');
    }
    if (startMs > endMs) {
      throw new Error('startDate cannot be after endDate');
    }

    const all = await db.query('device_locations');
    const filtered = (Array.isArray(all) ? all : []).filter(p => {
      if (!p || p.deviceId !== deviceId) return false;
      const t = new Date(p.timestamp).getTime();
      return Number.isFinite(t) && t >= startMs && t <= endMs;
    }).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    let totalDist = 0;
    for (let i = 1; i < filtered.length; i++) {
      const prev = filtered[i - 1];
      const curr = filtered[i];
      if (
        Number.isFinite(prev.latitude) && Number.isFinite(prev.longitude) &&
        Number.isFinite(curr.latitude) && Number.isFinite(curr.longitude)
      ) {
        const seg = haversineDistanceMeters(prev.latitude, prev.longitude, curr.latitude, curr.longitude);
        if (Number.isFinite(seg)) totalDist += seg;
      }
    }

    return {
      deviceId,
      totalPoints: filtered.length,
      totalDistanceKm: (totalDist / 1000).toFixed(2),
      points: filtered
    };
  }
}

module.exports = new RouteService();
