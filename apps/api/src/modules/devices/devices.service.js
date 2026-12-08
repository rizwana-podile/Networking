const crypto = require('node:crypto');
const db = require('../../database/database-adapter');
const deviceKeyService = require('./device-key.service');

const ALLOWED_UPDATE_FIELDS = ['name', 'type', 'status', 'tags', 'latitude', 'longitude', 'batteryLevel'];

function validateCoordinates(latitude, longitude) {
  const lat = latitude === undefined || latitude === null ? 37.7749 : Number(latitude);
  const lon = longitude === undefined || longitude === null ? -122.4194 : Number(longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw new Error('Latitude must be a finite number between -90 and 90');
  }
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new Error('Longitude must be a finite number between -180 and 180');
  }
  return { latitude: lat, longitude: lon };
}

class DevicesService {
  async listDevices(query = {}) {
    let list = await db.query('devices');
    if (query.type) list = list.filter(d => d.type === query.type);
    if (query.status) list = list.filter(d => d.status === query.status);
    if (typeof query.search === 'string' && query.search.trim()) {
      const s = query.search.trim().toLowerCase();
      list = list.filter(d =>
        String(d.name || '').toLowerCase().includes(s) ||
        String(d.deviceId || '').toLowerCase().includes(s)
      );
    }
    return { items: list, total: list.length };
  }

  async createDevice(data = {}) {
    if (!data || typeof data.name !== 'string' || !data.name.trim()) {
      throw new Error('Device name is required');
    }
    const cleanName = data.name.trim();
    const { latitude, longitude } = validateCoordinates(data.latitude, data.longitude);
    const { rawKey, hash } = deviceKeyService.generateCredentials(cleanName);
    const deviceId = `DEV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const newDevice = {
      deviceId,
      name: cleanName,
      type: data.type || 'GPS_TRACKER',
      status: 'ONLINE',
      batteryLevel: 100,
      latitude,
      longitude,
      speedKph: 0.0,
      headingDegrees: 0,
      accuracyMeters: 3.5,
      apiKeyHash: hash,
      tags: Array.isArray(data.tags) ? data.tags : ['fleet'],
      isSimulated: Boolean(data.isSimulated),
      lastSeenAt: new Date().toISOString()
    };
    const created = await db.insert('devices', newDevice);
    return { device: created, apiKey: rawKey };
  }

  async updateDevice(id, data = {}) {
    const patch = {};
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(data, field) && data[field] !== undefined) {
        patch[field] = data[field];
      }
    }
    if (patch.latitude !== undefined || patch.longitude !== undefined) {
      const coords = validateCoordinates(
        patch.latitude !== undefined ? patch.latitude : 0,
        patch.longitude !== undefined ? patch.longitude : 0
      );
      if (patch.latitude !== undefined) patch.latitude = coords.latitude;
      if (patch.longitude !== undefined) patch.longitude = coords.longitude;
    }
    return db.update('devices', id, patch);
  }

  async deleteDevice(id) { return db.delete('devices', id); }
}

module.exports = new DevicesService();
module.exports.validateCoordinates = validateCoordinates;
